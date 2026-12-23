import net from "node:net";
import { NextRequest, NextResponse } from "next/server";
import {
  actionMessage,
  describeDevice,
  isVisitorAction,
  visitMessage,
  type VisitorAction,
} from "@/lib/bot-messages";
import {
  asTrimmedString,
  extractClientIp,
  extractVercelGeo,
  formatLocalTimestamp,
  isPlainObject,
  isPrivateOrReservedIp,
  safeDecodeUriComponent,
} from "@/lib/request-meta";
import { createRateLimiter } from "@/lib/rate-limit";
import { sendTelegramNotification } from "@/lib/telegram";

interface IpEnrichment {
  isp?: string;
  org?: string;
  city?: string;
  country?: string;
  isProxy?: boolean;
  isMobile?: boolean;
  lat?: number;
  lon?: number;
}

/** Text fields a visit report carries, with their maximum lengths. */
const VISIT_FIELDS = {
  initialSource: 200,
  referrer: 300,
  refTag: 100,
  inApp: 100,
  connection: 100,
  timezone: 100,
  gpu: 200,
  cpu: 64,
  ram: 64,
  screen: 64,
  viewport: 64,
  refreshRate: 32,
  colorGamut: 64,
  battery: 64,
  languages: 120,
} as const;

type VisitFields = Record<keyof typeof VISIT_FIELDS, string>;

type TrackPayload = {
  visitorId: string;
  hardwareId: string;
  visitCount: number;
  source: string;
  path: string;
} & (
  | ({ type: "visit" } & VisitFields)
  | { type: "event"; action: VisitorAction; detail: string }
);

async function enrichIp(ip: string): Promise<IpEnrichment> {
  if (net.isIP(ip) === 0 || isPrivateOrReservedIp(ip)) {
    return {};
  }

  try {
    const url = `http://ip-api.com/json/${encodeURIComponent(ip)}?fields=status,country,city,lat,lon,isp,org,mobile,proxy,hosting`;
    const res = await fetch(url, {
      signal: AbortSignal.timeout(1200),
    });
    if (!res.ok) return {};

    const raw: unknown = await res.json().catch(() => null);
    if (!isPlainObject(raw) || raw.status !== "success") return {};

    const enrichment: IpEnrichment = {
      isProxy: Boolean(raw.proxy || raw.hosting),
      isMobile: Boolean(raw.mobile),
    };
    if (typeof raw.lat === "number" && Number.isFinite(raw.lat)) {
      enrichment.lat = raw.lat;
    }
    if (typeof raw.lon === "number" && Number.isFinite(raw.lon)) {
      enrichment.lon = raw.lon;
    }
    if (typeof raw.isp === "string" && raw.isp) enrichment.isp = raw.isp;
    if (typeof raw.org === "string" && raw.org) enrichment.org = raw.org;
    if (typeof raw.city === "string" && raw.city) enrichment.city = raw.city;
    if (typeof raw.country === "string" && raw.country) {
      enrichment.country = raw.country;
    }

    return enrichment;
  } catch {
    return {};
  }
}

/** Returns `null` for an event nobody needs to be told about. */
function parseTrackPayload(
  rawBody: Record<string, unknown>
): TrackPayload | null {
  const rawCount = rawBody.visitCount;
  const path = asTrimmedString(rawBody.path, 300) || "/";
  const base = {
    visitorId:
      asTrimmedString(rawBody.vid, 64).replace(/^usr_/, "") || "noma'lum",
    hardwareId: asTrimmedString(rawBody.hwHash, 64),
    visitCount:
      typeof rawCount === "number" && Number.isFinite(rawCount) && rawCount >= 1
        ? Math.min(Math.floor(rawCount), 1_000_000)
        : 1,
    source: asTrimmedString(rawBody.source, 200) || "Noma'lum",
    path,
  };

  if (rawBody.type === "event") {
    if (!isVisitorAction(rawBody.action)) return null;
    return {
      ...base,
      type: "event",
      action: rawBody.action,
      detail: asTrimmedString(rawBody.detail, 300),
    };
  }

  const fields = Object.fromEntries(
    Object.entries(VISIT_FIELDS).map(([key, maxLength]) => [
      key,
      asTrimmedString(rawBody[key], maxLength),
    ])
  ) as VisitFields;
  return { ...base, ...fields, type: "visit" };
}

const WINDOW_MS = 10 * 60 * 1000;
// One visit plus its events is about ten requests.
const takeVisitorSlot = createRateLimiter({ limit: 30, windowMs: WINDOW_MS });
const takeTotalSlot = createRateLimiter({ limit: 150, windowMs: WINDOW_MS });

function tooManyRequests(retryAfterSeconds: number): NextResponse {
  return NextResponse.json(
    { ok: false },
    { status: 429, headers: { "Retry-After": String(retryAfterSeconds) } }
  );
}

export async function POST(req: NextRequest): Promise<NextResponse> {
  try {
    const visitor = takeVisitorSlot(extractClientIp(req));
    if (!visitor.allowed) return tooManyRequests(visitor.retryAfterSeconds);

    const rawBody: unknown = await req.json().catch(() => null);
    if (!isPlainObject(rawBody)) {
      return NextResponse.json(
        { ok: false, error: "Invalid request payload" },
        { status: 400 }
      );
    }

    const payload = parseTrackPayload(rawBody);
    if (!payload) {
      return NextResponse.json(
        { ok: false, error: "Invalid request payload" },
        { status: 400 }
      );
    }

    // Counted only for requests that go on to ip-api and Telegram, so junk
    // cannot use up everyone's quota.
    const total = takeTotalSlot("all");
    if (!total.allowed) return tooManyRequests(total.retryAfterSeconds);

    const ip = extractClientIp(req);
    const ipInfo = await enrichIp(ip);
    const geo = extractVercelGeo(req);
    const region = safeDecodeUriComponent(
      req.headers.get("x-vercel-ip-country-region")?.trim() ?? ""
    );
    const city = ipInfo.city || geo.city || "";
    const location =
      [city, city.includes(region) ? "" : region, ipInfo.country || geo.country]
        .filter(Boolean)
        .join(", ") || "Noma'lum";
    const context = { location, ip, time: formatLocalTimestamp() };

    let message: string;
    if (payload.type === "event") {
      message = actionMessage({ ...payload, ...context });
    } else {
      const lat =
        ipInfo.lat ?? req.headers.get("x-vercel-ip-latitude")?.trim() ?? "";
      const lon =
        ipInfo.lon ?? req.headers.get("x-vercel-ip-longitude")?.trim() ?? "";
      message = visitMessage({
        ...payload,
        ...context,
        isp: ipInfo.isp ?? "",
        organization: ipInfo.org ?? "",
        isMobileNetwork: ipInfo.isMobile,
        isProxy: ipInfo.isProxy,
        mapUrl:
          lat !== "" && lon !== ""
            ? `https://maps.google.com/?q=${encodeURIComponent(lat)},${encodeURIComponent(lon)}`
            : "",
        device: describeDevice(req.headers.get("user-agent") ?? ""),
      });
    }

    const result = await sendTelegramNotification(message);
    if (!result.success) {
      console.error("[Track-Visit] Notification failed:", result.error);
    }

    return NextResponse.json({ ok: result.success });
  } catch (error: unknown) {
    console.error("[Track-Visit] Exception:", error);
    return NextResponse.json({ ok: false }, { status: 500 });
  }
}
