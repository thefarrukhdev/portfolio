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
  isPlainObject,
  isPrivateOrReservedIp,
} from "@/lib/request-meta";
import { createRateLimiter } from "@/lib/rate-limit";
import { sendTelegramNotification } from "@/lib/telegram";

interface IpEnrichment {
  isp?: string;
  org?: string;
  city?: string;
  country?: string;
  isProxy?: boolean;
}

type TrackPayload = {
  visitorId: string;
  path: string;
} & (
  | {
      type: "visit";
      visitCount: number;
      source: string;
      initialSource: string;
    }
  | { type: "event"; action: VisitorAction; detail: string }
);

async function enrichIp(ip: string): Promise<IpEnrichment> {
  if (net.isIP(ip) === 0 || isPrivateOrReservedIp(ip)) {
    return {};
  }

  try {
    const url = `http://ip-api.com/json/${encodeURIComponent(ip)}?fields=status,country,city,isp,org,proxy,hosting`;
    const res = await fetch(url, {
      signal: AbortSignal.timeout(1200),
    });
    if (!res.ok) return {};

    const raw: unknown = await res.json().catch(() => null);
    if (!isPlainObject(raw) || raw.status !== "success") return {};

    const enrichment: IpEnrichment = {
      isProxy: Boolean(raw.proxy || raw.hosting),
    };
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
  const base = {
    visitorId:
      asTrimmedString(rawBody.vid, 64).replace(/^usr_/, "") || "noma'lum",
    path: asTrimmedString(rawBody.path, 300).split("?")[0] || "/",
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

  const rawCount = rawBody.visitCount;
  return {
    ...base,
    type: "visit",
    visitCount:
      typeof rawCount === "number" && Number.isFinite(rawCount) && rawCount >= 1
        ? Math.min(Math.floor(rawCount), 1_000_000)
        : 1,
    source: asTrimmedString(rawBody.source, 200) || "Noma'lum",
    initialSource: asTrimmedString(rawBody.initialSource, 200),
  };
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

    const ipInfo = await enrichIp(extractClientIp(req));
    const geo = extractVercelGeo(req);
    const location =
      [ipInfo.city || geo.city, ipInfo.country || geo.country]
        .filter(Boolean)
        .join(", ") || "Noma'lum";

    const message =
      payload.type === "event"
        ? actionMessage({ ...payload, location })
        : visitMessage({
            ...payload,
            location,
            isp: ipInfo.isp ?? "",
            organization: ipInfo.org ?? "",
            isProxy: ipInfo.isProxy ?? false,
            device: describeDevice(req.headers.get("user-agent") ?? ""),
          });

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
