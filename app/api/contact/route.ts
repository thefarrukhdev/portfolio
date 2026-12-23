import { NextRequest, NextResponse } from "next/server";
import {
  asTrimmedString,
  extractClientIp,
  extractVercelGeo,
  formatLocalTimestamp,
  isPlainObject,
} from "@/lib/request-meta";
import { createRateLimiter } from "@/lib/rate-limit";
import { escapeHtml, sendTelegramNotification } from "@/lib/telegram";

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const MAX_NAME_LENGTH = 120;
const MAX_EMAIL_LENGTH = 200;
const MAX_MESSAGE_LENGTH = 2500;

const WINDOW_MS = 10 * 60 * 1000;
// Every attempt counts per visitor; only real messages count towards the total,
// so junk requests cannot use up everyone's quota.
const takeVisitorSlot = createRateLimiter({ limit: 8, windowMs: WINDOW_MS });
const takeMessageSlot = createRateLimiter({ limit: 30, windowMs: WINDOW_MS });

function tooManyRequests(retryAfterSeconds: number): NextResponse {
  return NextResponse.json(
    { ok: false, error: "Too many messages. Please try again later." },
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
        { ok: false, error: "Please enter your email address." },
        { status: 400 }
      );
    }

    const rawEmail =
      typeof rawBody.email === "string" ? rawBody.email.trim() : "";
    if (!rawEmail) {
      return NextResponse.json(
        { ok: false, error: "Please enter your email address." },
        { status: 400 }
      );
    }

    if (rawEmail.length > MAX_EMAIL_LENGTH || !EMAIL_REGEX.test(rawEmail)) {
      return NextResponse.json(
        { ok: false, error: "This email address doesn't look right." },
        { status: 400 }
      );
    }

    const email = rawEmail;
    const name =
      asTrimmedString(rawBody.name, MAX_NAME_LENGTH) || "Kiritilmadi";
    const userMessage =
      asTrimmedString(rawBody.message, MAX_MESSAGE_LENGTH) ||
      "Xabar matni yo'q (Faqat aloqa qoldirildi)";

    const ip = extractClientIp(req);
    const { country, city } = extractVercelGeo(req);
    const locationText =
      city && country
        ? `${city}, ${country}`
        : country
          ? country
          : "Lokal / Aniqlanmadi";

    const timeFormatted = formatLocalTimestamp();

    const telegramText = [
      `🚀 <b>YANGI ALOQA / XABAR (Lead)!</b>`,
      `───────────────────────`,
      `👤 <b>Ism:</b> ${escapeHtml(name)}`,
      `📧 <b>Email:</b> <code>${escapeHtml(email)}</code>`,
      ``,
      `💬 <b>Xabar:</b>`,
      `<i>${escapeHtml(userMessage)}</i>`,
      `───────────────────────`,
      `📍 <b>Joylashuv:</b> ${escapeHtml(locationText)}`,
      `🌐 <b>IP:</b> <code>${escapeHtml(ip)}</code>`,
      `⏰ <b>Vaqt:</b> ${timeFormatted} (Toshkent vaqti)`,
    ].join("\n");

    const total = takeMessageSlot("all");
    if (!total.allowed) return tooManyRequests(total.retryAfterSeconds);

    const result = await sendTelegramNotification(telegramText);

    if (!result.success) {
      console.error("[Contact-API] Telegram error:", result.error);
      return NextResponse.json(
        { ok: false, error: "The message was not sent. Please try again." },
        { status: 500 }
      );
    }

    return NextResponse.json({
      ok: true,
      message: "Message received.",
    });
  } catch (error: unknown) {
    console.error("[Contact-API] Exception:", error);
    return NextResponse.json(
      { ok: false, error: "Something went wrong. Please try again." },
      { status: 500 }
    );
  }
}
