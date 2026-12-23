/**
 * Text of the Telegram notifications. Free of imports so that it can be tested
 * with plain Node.
 */

/** Visitor actions worth a notification of their own. */
export const VISITOR_ACTIONS = {
  resume: "Rezyumeni ochdi",
  linkedin: "LinkedIn havolasini bosdi",
  github: "GitHub havolasini bosdi",
  demo: "Loyiha demosini ochdi",
  copy: "Matndan nusxa oldi",
  minute: "1 daqiqadan beri o'qiyapti",
} as const;

export type VisitorAction = keyof typeof VISITOR_ACTIONS;

export function isVisitorAction(value: unknown): value is VisitorAction {
  return typeof value === "string" && Object.hasOwn(VISITOR_ACTIONS, value);
}

export function escapeHtml(value: string): string {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#039;");
}

/** A short "system, browser" label for a user agent string. */
export function describeDevice(userAgent: string): string {
  // Order matters: iOS agents also say "Mac OS X", Android ones say "Linux".
  const system = [
    [/iphone/i, "iPhone"],
    [/ipad/i, "iPad"],
    [/android/i, "Android"],
    [/windows/i, "Windows"],
    [/macintosh|mac os x/i, "Mac"],
    [/linux/i, "Linux"],
  ] as const;
  // Most browsers also claim to be Chrome or Safari, so those come last.
  const browser = [
    [/edg/i, "Edge"],
    [/opr\/|opera/i, "Opera"],
    [/firefox|fxios/i, "Firefox"],
    [/chrome|crios/i, "Chrome"],
    [/safari/i, "Safari"],
  ] as const;

  const label = [system, browser]
    .map((rules) => rules.find(([pattern]) => pattern.test(userAgent))?.[1])
    .filter(Boolean)
    .join(", ");
  return label || "Noma'lum";
}

/** Joins the lines that apply; `null` marks one that does not. */
function compose(lines: ReadonlyArray<string | null>): string {
  return lines.filter((line) => line !== null).join("\n");
}

export interface VisitDetails {
  visitorId: string;
  visitCount: number;
  source: string;
  /** Where the visitor came from the first time; empty when unknown. */
  initialSource: string;
  location: string;
  isp: string;
  organization: string;
  /** Behind a VPN, a proxy or a hosting provider's network. */
  isProxy: boolean;
  device: string;
  path: string;
}

export function visitMessage(visit: VisitDetails): string {
  const returning = visit.visitCount > 1;
  const provider = [
    visit.isp,
    visit.organization === visit.isp ? "" : visit.organization,
  ]
    .filter(Boolean)
    .join(", ");

  return compose([
    returning
      ? `<b>Qayta tashrif (${visit.visitCount}-marta)</b>`
      : `<b>Yangi tashrif</b>`,
    "",
    `Manba: ${escapeHtml(visit.source)}`,
    returning && visit.initialSource && visit.initialSource !== visit.source
      ? `Birinchi marta: ${escapeHtml(visit.initialSource)}`
      : null,
    `Joylashuv: ${escapeHtml(visit.location)}`,
    provider ? `Provayder: ${escapeHtml(provider)}` : null,
    visit.isProxy ? "VPN yoki server orqali kirgan" : null,
    `Qurilma: ${escapeHtml(visit.device)}`,
    `Sahifa: ${escapeHtml(visit.path)}`,
    "",
    `ID: <code>${escapeHtml(visit.visitorId)}</code>`,
  ]);
}

export interface ActionDetails {
  action: VisitorAction;
  /** Copied text, project name or link; empty when there is nothing to add. */
  detail: string;
  visitorId: string;
  location: string;
  path: string;
}

export function actionMessage(event: ActionDetails): string {
  const detail =
    event.action === "copy" && event.detail
      ? `«${event.detail}»`
      : event.detail;

  return compose([
    `<b>${VISITOR_ACTIONS[event.action]}</b>`,
    detail ? escapeHtml(detail) : null,
    `${escapeHtml(event.location)} · ${escapeHtml(event.path)} · ID <code>${escapeHtml(event.visitorId)}</code>`,
  ]);
}

export interface ContactDetails {
  name: string;
  email: string;
  message: string;
  location: string;
  ip: string;
}

export function contactMessage(contact: ContactDetails): string {
  // The one notification with an emoji, so a real lead stands out in the chat.
  return compose([
    "📩 <b>Yangi xabar</b>",
    "",
    contact.name ? `Ism: ${escapeHtml(contact.name)}` : null,
    `Email: <code>${escapeHtml(contact.email)}</code>`,
    "",
    contact.message
      ? escapeHtml(contact.message)
      : "<i>Xabar yozilmagan, faqat email qoldirdi.</i>",
    "",
    `Joylashuv: ${escapeHtml(contact.location)}`,
    `IP: <code>${escapeHtml(contact.ip)}</code>`,
  ]);
}
