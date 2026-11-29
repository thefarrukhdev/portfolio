import net from "node:net";
import { LOCALE, TIMEZONE } from "@/lib/config";

export interface VercelGeo {
  country?: string;
  city?: string;
}

/**
 * Extracts the client IP address from `x-forwarded-for` (first hop) or
 * `x-real-ip`, falling back to `127.0.0.1` when neither header is present.
 */
export function extractClientIp(req: Request): string {
  const forwardedFor = req.headers.get("x-forwarded-for");
  if (forwardedFor) {
    const firstHop = forwardedFor.split(",")[0]?.trim();
    if (firstHop) return firstHop;
  }

  const realIp = req.headers.get("x-real-ip")?.trim();
  if (realIp) return realIp;

  return "127.0.0.1";
}

/**
 * Decodes a URI component safely without throwing `URIError` on malformed
 * percent-encoding.
 */
export function safeDecodeUriComponent(value: string): string {
  try {
    return decodeURIComponent(value);
  } catch {
    return value;
  }
}

/**
 * Extracts safely decoded Vercel geolocation headers (`x-vercel-ip-country`
 * and `x-vercel-ip-city`).
 */
export function extractVercelGeo(req: Request): VercelGeo {
  const rawCountry = req.headers.get("x-vercel-ip-country")?.trim();
  const rawCity = req.headers.get("x-vercel-ip-city")?.trim();

  const geo: VercelGeo = {};
  if (rawCountry) {
    geo.country = safeDecodeUriComponent(rawCountry);
  }
  if (rawCity) {
    geo.city = safeDecodeUriComponent(rawCity);
  }
  return geo;
}

/**
 * Formats a `Date` using the configured site locale and timezone.
 */
export function formatLocalTimestamp(date: Date = new Date()): string {
  return date.toLocaleString(LOCALE, {
    timeZone: TIMEZONE,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
  });
}

function isPrivateOrReservedIpv4Octets(
  a: number,
  b: number,
  _c: number,
  _d: number
): boolean {
  if (a === 0) return true; // 0.0.0.0/8 (unspecified / "this" network)
  if (a === 127) return true; // 127.0.0.0/8 (loopback)
  if (a === 10) return true; // 10.0.0.0/8 (RFC1918)
  if (a === 172 && b >= 16 && b <= 31) return true; // 172.16.0.0/12 (RFC1918)
  if (a === 192 && b === 168) return true; // 192.168.0.0/16 (RFC1918)
  if (a === 169 && b === 254) return true; // 169.254.0.0/16 (link-local)
  if (a === 100 && b >= 64 && b <= 127) return true; // 100.64.0.0/10 (CGNAT)
  if (a >= 224) return true; // 224.0.0.0/4 multicast & 240.0.0.0/4 reserved
  return false;
}

function parseIpv6Hextets(ip: string): number[] | null {
  const zoneIdx = ip.indexOf("%");
  const clean = (zoneIdx >= 0 ? ip.slice(0, zoneIdx) : ip).toLowerCase();
  const parts = clean.split("::");
  if (parts.length > 2) return null;

  const parseSide = (side: string): number[] | null => {
    if (!side) return [];
    const tokens = side.split(":");
    const out: number[] = [];

    for (let i = 0; i < tokens.length; i++) {
      const token = tokens[i];
      if (!token) return null;

      if (token.includes(".")) {
        if (i !== tokens.length - 1) return null;
        const octets = token.split(".").map(Number);
        if (
          octets.length !== 4 ||
          octets.some((n) => !Number.isInteger(n) || n < 0 || n > 255)
        ) {
          return null;
        }
        const [o0, o1, o2, o3] = octets as [number, number, number, number];
        out.push((o0 << 8) | o1, (o2 << 8) | o3);
      } else {
        if (!/^[0-9a-f]{1,4}$/.test(token)) return null;
        out.push(Number.parseInt(token, 16));
      }
    }

    return out;
  };

  const left = parseSide(parts[0] ?? "");
  const right = parts.length === 2 ? parseSide(parts[1] ?? "") : [];
  if (!left || !right) return null;

  if (parts.length === 1) {
    return left.length === 8 ? left : null;
  }

  const missing = 8 - (left.length + right.length);
  if (missing < 0) return null;

  return [...left, ...new Array<number>(missing).fill(0), ...right];
}

/**
 * Checks whether an IP address is invalid, loopback, RFC1918 private,
 * link-local, or IPv6 ULA/reserved using `net.isIP(ip)` validation.
 */
export function isPrivateOrReservedIp(ip: string): boolean {
  const version = net.isIP(ip);
  if (version === 0) return true;

  if (version === 4) {
    const octets = ip.split(".").map(Number);
    if (octets.length !== 4) return true;
    const [a, b, c, d] = octets as [number, number, number, number];
    return isPrivateOrReservedIpv4Octets(a, b, c, d);
  }

  const hextets = parseIpv6Hextets(ip);
  if (!hextets || hextets.length !== 8) return true;

  const [h0, h1, h2, h3, h4, h5, h6, h7] = hextets as [
    number,
    number,
    number,
    number,
    number,
    number,
    number,
    number,
  ];

  const firstSixZero =
    h0 === 0 && h1 === 0 && h2 === 0 && h3 === 0 && h4 === 0 && h5 === 0;

  // :: (unspecified) and ::1 (loopback)
  if (firstSixZero && h6 === 0 && (h7 === 0 || h7 === 1)) {
    return true;
  }

  // ::ffff:0:0/96 (IPv4-mapped) or ::/96 (IPv4-compatible)
  const isIpv4Mapped =
    h0 === 0 && h1 === 0 && h2 === 0 && h3 === 0 && h4 === 0 && h5 === 0xffff;
  if (isIpv4Mapped || firstSixZero) {
    return isPrivateOrReservedIpv4Octets(
      (h6 >> 8) & 0xff,
      h6 & 0xff,
      (h7 >> 8) & 0xff,
      h7 & 0xff
    );
  }

  // fe80::/10 (link-local)
  if ((h0 & 0xffc0) === 0xfe80) return true;

  // fc00::/7 (IPv6 Unique Local Addresses)
  if ((h0 & 0xfe00) === 0xfc00) return true;

  // ff00::/8 (multicast)
  if ((h0 & 0xff00) === 0xff00) return true;

  return false;
}

/**
 * Coerces an unknown value to a trimmed string bounded to `maxLen` characters.
 */
export function asTrimmedString(value: unknown, maxLen: number): string {
  if (typeof value !== "string" || maxLen <= 0) return "";
  const trimmed = value.trim();
  return trimmed.length > maxLen ? trimmed.slice(0, maxLen) : trimmed;
}

/**
 * Type guard verifying that a parsed JSON value is a non-null plain object.
 */
export function isPlainObject(
  value: unknown
): value is Record<string, unknown> {
  if (typeof value !== "object" || value === null || Array.isArray(value)) {
    return false;
  }
  const proto = Object.getPrototypeOf(value) as unknown;
  return proto === Object.prototype || proto === null;
}
