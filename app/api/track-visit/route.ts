import net from "node:net";
import { NextRequest, NextResponse } from "next/server";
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
import { escapeHtml, sendTelegramNotification } from "@/lib/telegram";

interface DeviceInfo {
  os: string;
  browser: string;
  deviceType: string;
}

interface IpEnrichment {
  isp?: string;
  org?: string;
  city?: string;
  country?: string;
  lat?: number;
  lon?: number;
  isMobile?: boolean;
  isProxy?: boolean;
  asNumber?: string;
}

interface TrackPayload {
  type: "event" | "visit";
  vid: string;
  hwHash: string;
  visitCount: number;
  isReturning: boolean;
  initialSource: string;
  path: string;
  sourceBadge: string;
  inApp: string;
  refParam: string;
  referrer: string;
  screen: string;
  viewport: string;
  refreshRate: string;
  colorGamut: string;
  battery: string;
  gpu: string;
  cpu: string;
  ram: string;
  connection: string;
  timezone: string;
  languages: string;
  action: string;
  meta: Record<string, unknown>;
}

interface ReportContext {
  ip: string;
  locationText: string;
  lat: string;
  lon: string;
  timeFormatted: string;
  device: DeviceInfo;
}

function parseDevice(ua: string): DeviceInfo {
  let os = "Noma'lum OS";
  if (/windows/i.test(ua)) os = "Windows PC";
  else if (/macintosh|mac os x/i.test(ua)) os = "macOS (Apple Mac)";
  else if (/android/i.test(ua)) os = "Android";
  else if (/iphone/i.test(ua)) os = "Apple iPhone";
  else if (/ipad/i.test(ua)) os = "Apple iPad";
  else if (/linux/i.test(ua)) os = "Linux";

  let browser = "Noma'lum Brauzer";
  if (/edg/i.test(ua)) browser = "Edge";
  else if (/chrome|crios/i.test(ua) && !/opr|opera/i.test(ua)) {
    browser = "Chrome";
  } else if (/safari/i.test(ua) && !/chrome/i.test(ua)) browser = "Safari";
  else if (/firefox|fxios/i.test(ua)) browser = "Firefox";
  else if (/opera|opr/i.test(ua)) browser = "Opera";

  const isMobile = /mobile|iphone|android|ipad/i.test(ua);
  const deviceType = isMobile ? "📱 Mobil Qurilma" : "💻 Kompyuter (Desktop)";

  return { os, browser, deviceType };
}

async function enrichIp(ip: string): Promise<IpEnrichment> {
  if (net.isIP(ip) === 0 || isPrivateOrReservedIp(ip)) {
    return {};
  }

  try {
    const url = `http://ip-api.com/json/${encodeURIComponent(ip)}?fields=status,country,regionName,city,lat,lon,isp,org,as,mobile,proxy,hosting`;
    const res = await fetch(url, {
      signal: AbortSignal.timeout(1200),
    });
    if (!res.ok) return {};

    const raw: unknown = await res.json().catch(() => null);
    if (!isPlainObject(raw) || raw.status !== "success") return {};

    const enrichment: IpEnrichment = {
      isMobile: Boolean(raw.mobile),
      isProxy: Boolean(raw.proxy || raw.hosting),
    };

    if (typeof raw.isp === "string" && raw.isp) enrichment.isp = raw.isp;
    if (typeof raw.org === "string" && raw.org) enrichment.org = raw.org;
    if (typeof raw.city === "string" && raw.city) enrichment.city = raw.city;
    if (typeof raw.country === "string" && raw.country) {
      enrichment.country = raw.country;
    }
    if (typeof raw.lat === "number" && Number.isFinite(raw.lat)) {
      enrichment.lat = raw.lat;
    }
    if (typeof raw.lon === "number" && Number.isFinite(raw.lon)) {
      enrichment.lon = raw.lon;
    }
    if (typeof raw.as === "string" && raw.as) enrichment.asNumber = raw.as;

    return enrichment;
  } catch {
    return {};
  }
}

function parseTrackPayload(rawBody: Record<string, unknown>): TrackPayload {
  const rawCount = rawBody.visitCount;
  const visitCount =
    typeof rawCount === "number" && Number.isFinite(rawCount) && rawCount >= 1
      ? Math.min(Math.floor(rawCount), 1_000_000)
      : 1;

  return {
    type: rawBody.type === "event" ? "event" : "visit",
    vid: asTrimmedString(rawBody.vid, 64) || "usr_anon",
    hwHash: asTrimmedString(rawBody.hwHash, 64),
    visitCount,
    isReturning: rawBody.isReturning === true,
    initialSource: asTrimmedString(rawBody.initialSource, 200),
    path: asTrimmedString(rawBody.path, 300) || "/",
    sourceBadge:
      asTrimmedString(rawBody.sourceBadge, 200) || "🌐 Noma'lum manba",
    inApp: asTrimmedString(rawBody.inApp, 100),
    refParam: asTrimmedString(rawBody.refParam, 100),
    referrer: asTrimmedString(rawBody.referrer, 300) || "Bo'sh",
    screen: asTrimmedString(rawBody.screen, 64) || "Noma'lum",
    viewport: asTrimmedString(rawBody.viewport, 64) || "Noma'lum",
    refreshRate: asTrimmedString(rawBody.refreshRate, 32),
    colorGamut: asTrimmedString(rawBody.colorGamut, 64),
    battery: asTrimmedString(rawBody.battery, 64),
    gpu: asTrimmedString(rawBody.gpu, 200) || "Noma'lum GPU",
    cpu: asTrimmedString(rawBody.cpu, 64) || "Noma'lum",
    ram: asTrimmedString(rawBody.ram, 64) || "Noma'lum",
    connection: asTrimmedString(rawBody.connection, 100) || "Noma'lum",
    timezone: asTrimmedString(rawBody.timezone, 100) || "Noma'lum",
    languages: asTrimmedString(rawBody.languages, 120) || "en",
    action: asTrimmedString(rawBody.action, 200),
    meta: isPlainObject(rawBody.meta) ? rawBody.meta : {},
  };
}

function formatLocationText(
  country: string,
  city: string,
  region: string
): string {
  if (country === "Noma'lum") return "Lokal / Aniqlanmadi";

  const parts: string[] = [];
  if (city) parts.push(city);
  if (region && !city.includes(region)) parts.push(region);
  parts.push(country);
  return parts.join(", ");
}

function isValidCoordinate(value: string): boolean {
  return value.length > 0 && Number.isFinite(Number(value));
}

function formatEventReport(payload: TrackPayload, ctx: ReportContext): string {
  const metaLines: string[] = [];
  let count = 0;

  for (const [rawKey, rawValue] of Object.entries(payload.meta)) {
    if (count >= 10) break;
    if (
      typeof rawValue !== "string" &&
      typeof rawValue !== "number" &&
      typeof rawValue !== "boolean"
    ) {
      continue;
    }
    const key = asTrimmedString(rawKey, 64);
    const val = asTrimmedString(String(rawValue), 300);
    if (key && val) {
      metaLines.push(
        `• <b>${escapeHtml(key)}:</b> <code>${escapeHtml(val)}</code>`
      );
      count += 1;
    }
  }

  return [
    `🎯 <b>TASHRIFCHI HARAKATI (Signal)!</b>`,
    `━━━━━━━━━━━━━━━━━━━━`,
    `🔥 <b>Harakat:</b> ${escapeHtml(payload.action)}`,
    `👤 <b>Foydalanuvchi:</b> <code>#${escapeHtml(payload.vid)}</code> (${payload.visitCount}-tashrif)`,
    payload.hwHash
      ? `🧬 <b>Apparat kodi:</b> <code>#hw_${escapeHtml(payload.hwHash)}</code>`
      : "",
    `📌 <b>Manbasi:</b> ${escapeHtml(payload.sourceBadge)}`,
    `📄 <b>Joriy sahifa:</b> <code>${escapeHtml(payload.path)}</code>`,
    ...(metaLines.length > 0 ? [``, ...metaLines] : []),
    `━━━━━━━━━━━━━━━━━━━━`,
    `📍 <b>Joylashuv:</b> ${escapeHtml(ctx.locationText)}`,
    `🌐 <b>IP:</b> <code>${escapeHtml(ctx.ip)}</code>`,
    `⏰ <b>Vaqt:</b> ${ctx.timeFormatted} (Toshkent)`,
  ]
    .filter(Boolean)
    .join("\n");
}

function formatVisitReport(
  payload: TrackPayload,
  ctx: ReportContext,
  ipInfo: IpEnrichment
): string {
  const title = payload.isReturning
    ? `🔥 <b>QAYTA TASHRIF! (${payload.visitCount}-marta kirdi)</b>`
    : `⚡️ <b>YANGI TASHRIFCHI ANIQLANDI!</b>`;

  const mapsLink =
    isValidCoordinate(ctx.lat) && isValidCoordinate(ctx.lon)
      ? `🗺 <b>Xarita:</b> <a href="https://maps.google.com/?q=${escapeHtml(encodeURIComponent(ctx.lat))},${escapeHtml(encodeURIComponent(ctx.lon))}">Google Maps'da ko'rish</a>`
      : "";

  const networkTypeBadge = ipInfo.isMobile
    ? "📱 Mobil internet (4G/5G)"
    : "🏠 Simli Wi-Fi / Ofis interneti";

  const vpnBadge = ipInfo.isProxy
    ? "⚠️ VPN / Proksi aniqlandi"
    : "🟢 Haqiqiy IP (VPN yo'q)";

  const ispLine = ipInfo.isp
    ? `🏢 <b>Provayder:</b> ${escapeHtml(ipInfo.isp)}${
        ipInfo.org && ipInfo.org !== ipInfo.isp
          ? ` (${escapeHtml(ipInfo.org)})`
          : ""
      }`
    : "";

  return [
    title,
    `━━━━━━━━━━━━━━━━━━━━`,
    `📌 <b>Manba:</b> ${escapeHtml(payload.sourceBadge)}`,
    payload.inApp ? `📱 <b>Ilova:</b> ${escapeHtml(payload.inApp)}` : "",
    payload.refParam
      ? `🏷 <b>Teg (Parametr):</b> <code>${escapeHtml(payload.refParam)}</code>`
      : "",
    payload.referrer && payload.referrer !== "Bo'sh"
      ? `🔗 <b>Referrer:</b> ${escapeHtml(payload.referrer)}`
      : "",
    payload.isReturning && payload.initialSource
      ? `🕰 <b>Ilk kelgan manbasi:</b> ${escapeHtml(payload.initialSource)}`
      : "",
    ``,
    `🏢 <b>Tarmoq & Provayder:</b>`,
    ispLine,
    `• <b>Aloqa:</b> ${networkTypeBadge} | ${vpnBadge}`,
    `• <b>IP:</b> <code>${escapeHtml(ctx.ip)}</code>`,
    ``,
    `📍 <b>Geografiya:</b>`,
    `• <b>Joylashuv:</b> ${escapeHtml(ctx.locationText)}`,
    mapsLink,
    `• <b>Vaqt mintaqasi:</b> ${escapeHtml(payload.timezone)}`,
    ``,
    `💻 <b>Qurilma & Apparatli Barmoq Izi:</b>`,
    `• <b>Qurilma:</b> ${ctx.device.deviceType} — <b>${escapeHtml(ctx.device.os)}</b> / <b>${escapeHtml(ctx.device.browser)}</b>`,
    payload.hwHash
      ? `• <b>Silicon ID:</b> <code>#hw_${escapeHtml(payload.hwHash)}</code>`
      : "",
    `• <b>Videokarta (GPU):</b> <code>${escapeHtml(payload.gpu)}</code>`,
    `• <b>Tizim kuchi:</b> ${escapeHtml(payload.cpu)} | ${escapeHtml(payload.ram)}`,
    `• <b>Ekran:</b> ${escapeHtml(payload.screen)} (Viewport: ${escapeHtml(payload.viewport)}) ${
      payload.refreshRate ? `[${escapeHtml(payload.refreshRate)}]` : ""
    }`,
    payload.colorGamut
      ? `• <b>Rang formati:</b> ${escapeHtml(payload.colorGamut)}`
      : "",
    payload.battery && payload.battery !== "Noma'lum"
      ? `• <b>Batareya:</b> ${escapeHtml(payload.battery)}`
      : "",
    payload.connection && payload.connection !== "Noma'lum"
      ? `• <b>Aloqa tezligi:</b> ${escapeHtml(payload.connection)}`
      : "",
    `• <b>Tizim tillari:</b> ${escapeHtml(payload.languages)}`,
    ``,
    `📄 <b>Kirgan sahifasi:</b> <code>${escapeHtml(payload.path)}</code>`,
    `⏰ <b>Toshkent vaqti:</b> ${ctx.timeFormatted}`,
    `🆔 <b>Visitor ID:</b> <code>#${escapeHtml(payload.vid)}</code>`,
  ]
    .filter(Boolean)
    .join("\n");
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

    // Counted only for requests that go on to ip-api and Telegram, so junk
    // cannot use up everyone's quota.
    const total = takeTotalSlot("all");
    if (!total.allowed) return tooManyRequests(total.retryAfterSeconds);

    const payload = parseTrackPayload(rawBody);
    const ip = extractClientIp(req);
    const geo = extractVercelGeo(req);
    const vRegion = safeDecodeUriComponent(
      req.headers.get("x-vercel-ip-country-region")?.trim() ?? ""
    );
    const vLat = req.headers.get("x-vercel-ip-latitude")?.trim() ?? "";
    const vLon = req.headers.get("x-vercel-ip-longitude")?.trim() ?? "";

    const ipInfo = await enrichIp(ip);

    const country = ipInfo.country || geo.country || "Noma'lum";
    const city = ipInfo.city || geo.city || "";
    const lat = ipInfo.lat !== undefined ? String(ipInfo.lat) : vLat;
    const lon = ipInfo.lon !== undefined ? String(ipInfo.lon) : vLon;

    const ctx: ReportContext = {
      ip,
      locationText: formatLocationText(country, city, vRegion),
      lat,
      lon,
      timeFormatted: formatLocalTimestamp(),
      device: parseDevice(req.headers.get("user-agent") ?? ""),
    };

    const message =
      payload.type === "event"
        ? formatEventReport(payload, ctx)
        : formatVisitReport(payload, ctx, ipInfo);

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
