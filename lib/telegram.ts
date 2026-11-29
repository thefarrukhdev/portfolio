import { TELEGRAM_MAX_LENGTH } from "@/lib/config";
import { isPlainObject } from "@/lib/request-meta";

/**
 * Telegram Notification Helper for Portfolio Analytics and Leads.
 * Uses environment variables to securely dispatch messages to Farrukh's Telegram bot.
 */

export type TelegramResult = {
  success: boolean;
  error?: string;
};

export function escapeHtml(str: string): string {
  return str
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#039;");
}

function adjustCutIndex(text: string, limit: number): number {
  let cut = Math.min(text.length, Math.max(0, limit));
  if (cut === 0) return 0;

  // Do not split a UTF-16 surrogate pair
  const prevCode = text.charCodeAt(cut - 1);
  if (prevCode >= 0xd800 && prevCode <= 0xdbff) {
    cut -= 1;
  }

  // Back out of an incomplete HTML tag
  const lastOpenBracket = text.lastIndexOf("<", cut - 1);
  const lastCloseBracket = text.lastIndexOf(">", cut - 1);
  if (lastOpenBracket > lastCloseBracket) {
    cut = lastOpenBracket;
  }

  // Back out of an incomplete HTML entity
  const lastAmp = text.lastIndexOf("&", cut - 1);
  const lastSemi = text.lastIndexOf(";", cut - 1);
  if (lastAmp > lastSemi && cut - lastAmp <= 10) {
    cut = lastAmp;
  }

  return cut;
}

function buildClosingTags(slice: string): string {
  const stack: string[] = [];
  const tagRegex = /<\/?([a-zA-Z][a-zA-Z0-9]*)\b[^>]*>/g;
  let match: RegExpExecArray | null = tagRegex.exec(slice);

  while (match !== null) {
    const full = match[0];
    const tagName = match[1]?.toLowerCase();
    if (tagName) {
      if (full.startsWith("</")) {
        const idx = stack.lastIndexOf(tagName);
        if (idx !== -1) {
          stack.splice(idx, 1);
        }
      } else if (!full.endsWith("/>")) {
        stack.push(tagName);
      }
    }
    match = tagRegex.exec(slice);
  }

  return stack
    .reverse()
    .map((tag) => `</${tag}>`)
    .join("");
}

function truncateTelegramHtml(html: string, maxLength: number): string {
  if (html.length <= maxLength) return html;

  const suffix = "...";
  let budget = Math.max(0, maxLength - suffix.length);

  for (let attempt = 0; attempt < 5; attempt++) {
    const cut = adjustCutIndex(html, budget);
    const slice = html.slice(0, cut);
    const closing = buildClosingTags(slice);
    const candidate = `${slice}${suffix}${closing}`;
    if (candidate.length <= maxLength) {
      return candidate;
    }
    budget = Math.max(0, budget - (candidate.length - maxLength) - 4);
  }

  // Fallback: strip tags if deeply nested markup exceeded budget
  const plain = html.replace(/<[^>]*>/g, "");
  return `${plain.slice(0, Math.max(0, maxLength - suffix.length))}${suffix}`;
}

export async function sendTelegramNotification(
  htmlText: string
): Promise<TelegramResult> {
  const token = process.env.TELEGRAM_BOT_TOKEN;
  const chatId = process.env.TELEGRAM_CHAT_ID;

  if (!token || !chatId) {
    console.warn(
      "[Telegram] TELEGRAM_BOT_TOKEN or TELEGRAM_CHAT_ID is not configured."
    );
    return { success: false, error: "Credentials not configured" };
  }

  const text = truncateTelegramHtml(htmlText, TELEGRAM_MAX_LENGTH);

  try {
    const url = `https://api.telegram.org/bot${token}/sendMessage`;
    const res = await fetch(url, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        chat_id: chatId,
        text,
        parse_mode: "HTML",
        disable_web_page_preview: true,
      }),
      signal: AbortSignal.timeout(5000),
    });

    const rawBody = await res.text();
    let parsed: unknown = null;
    if (rawBody) {
      try {
        parsed = JSON.parse(rawBody) as unknown;
      } catch {
        parsed = null;
      }
    }

    const dataObj = isPlainObject(parsed) ? parsed : null;
    if (!res.ok || dataObj?.ok !== true) {
      const description =
        typeof dataObj?.description === "string" && dataObj.description.trim()
          ? dataObj.description
          : `Telegram API error (HTTP ${res.status})`;
      console.error("[Telegram] API error:", dataObj ?? rawBody.slice(0, 300));
      return { success: false, error: description };
    }

    return { success: true };
  } catch (err: unknown) {
    console.error("[Telegram] Network exception:", err);
    return {
      success: false,
      error: err instanceof Error ? err.message : "Unknown network error",
    };
  }
}
