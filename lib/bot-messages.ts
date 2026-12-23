/**
 * Text of the Telegram notifications. Free of imports so that it can be tested
 * with plain Node.
 *
 * What the reader needs first is on top; the rest sits in an expandable quote,
 * which Telegram shows folded until tapped.
 */

/** Visitor actions worth a notification of their own. */
export const VISITOR_ACTIONS = {
  resume: "Rezyumeni ochdi",
  linkedin: "LinkedIn havolasini bosdi",
  github: "GitHub havolasini bosdi",
  demo: "Loyiha demosini ochdi",
  copy: "Matndan nusxa oldi",
  halfMinute: "30 soniyadan beri o'qiyapti",
  minute: "1 daqiqadan beri o'qiyapti",
  scrollHalf: "Sahifaning yarmigacha tushdi",
  scrollEnd: "Sahifani oxirigacha ko'rdi",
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

/** A short "system, browser (kind)" label for a user agent string. */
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
  if (!label) return "Noma'lum";

  const mobile = /mobile|iphone|android|ipad/i.test(userAgent);
  return `${label} (${mobile ? "mobil" : "kompyuter"})`;
}

type Line = string | null;

/** Joins the lines that apply; `null` marks one that does not. */
function compose(lines: readonly Line[]): string {
  return lines.filter((line) => line !== null).join("\n");
}

/** A "Label: value" line, left out when there is nothing to say. */
function field(label: string, value: string): Line {
  return value && value !== "Noma'lum"
    ? `${label}: ${escapeHtml(value)}`
    : null;
}

/** The folded part of a message: titled groups, empty ones dropped. */
function fold(groups: ReadonlyArray<readonly [string, readonly Line[]]>): Line {
  const body = groups
    .map(([title, lines]) => {
      const text = compose(lines);
      if (!text) return "";
      return title ? `<b>${title}</b>\n${text}` : text;
    })
    .filter(Boolean)
    .join("\n\n");
  return body ? `<blockquote expandable>${body}</blockquote>` : null;
}

/** What every notification about a visitor knows. */
export interface VisitorContext {
  visitorId: string;
  /** Signature of the hardware; survives cleared storage. */
  hardwareId: string;
  visitCount: number;
  source: string;
  location: string;
  path: string;
  ip: string;
  time: string;
}

export interface VisitDetails extends VisitorContext {
  /** Where the visitor came from the first time; empty when unknown. */
  initialSource: string;
  referrer: string;
  refTag: string;
  inApp: string;
  isp: string;
  organization: string;
  /** `undefined` when the address could not be looked up. */
  isMobileNetwork: boolean | undefined;
  /** Behind a VPN, a proxy or a hosting provider's network. */
  isProxy: boolean | undefined;
  mapUrl: string;
  connection: string;
  timezone: string;
  device: string;
  gpu: string;
  cpu: string;
  ram: string;
  screen: string;
  viewport: string;
  refreshRate: string;
  colorGamut: string;
  battery: string;
  languages: string;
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
    field("Manba", visit.source),
    returning && visit.initialSource !== visit.source
      ? field("Birinchi marta", visit.initialSource)
      : null,
    field("Joylashuv", visit.location),
    field("Provayder", provider),
    visit.isProxy ? "VPN yoki server orqali kirgan" : null,
    field("Qurilma", visit.device),
    field("Sahifa", visit.path),
    fold([
      [
        "Tarmoq",
        [
          visit.isMobileNetwork === undefined
            ? null
            : `Aloqa: ${visit.isMobileNetwork ? "mobil internet" : "Wi-Fi yoki simli"}`,
          visit.isProxy === false ? "VPN: yo'q" : null,
          field("IP", visit.ip),
          field("Tezlik", visit.connection),
          field("Vaqt mintaqasi", visit.timezone),
          visit.mapUrl
            ? `<a href="${escapeHtml(visit.mapUrl)}">Xaritada ko'rish</a>`
            : null,
        ],
      ],
      [
        "Qurilma",
        [
          field("Videokarta", visit.gpu),
          field("Protsessor", visit.cpu),
          field("Xotira", visit.ram),
          field("Ekran", visit.screen),
          field("Oyna", visit.viewport),
          field("Chastota", visit.refreshRate),
          field("Rang", visit.colorGamut),
          field("Batareya", visit.battery),
          field("Tillar", visit.languages),
        ],
      ],
      [
        "Qo'shimcha",
        [
          field("Referrer", visit.referrer),
          field("Havola belgisi", visit.refTag),
          field("Ilova", visit.inApp),
          field("Apparat kodi", visit.hardwareId),
          field("Vaqt", visit.time),
        ],
      ],
    ]),
    `ID: <code>${escapeHtml(visit.visitorId)}</code>`,
  ]);
}

export interface ActionDetails extends VisitorContext {
  action: VisitorAction;
  /** Copied text or link; empty when there is nothing to add. */
  detail: string;
}

export function actionMessage(event: ActionDetails): string {
  return compose([
    `<b>${VISITOR_ACTIONS[event.action]}</b>`,
    event.detail ? escapeHtml(event.detail) : null,
    "",
    field("Manba", event.source),
    field("Joylashuv", event.location),
    field("Sahifa", event.path),
    fold([
      [
        "",
        [
          field("IP", event.ip),
          field("Apparat kodi", event.hardwareId),
          field("Vaqt", event.time),
        ],
      ],
    ]),
    `ID: <code>${escapeHtml(event.visitorId)}</code> (${event.visitCount}-tashrif)`,
  ]);
}

export interface ContactDetails {
  name: string;
  email: string;
  message: string;
  location: string;
  ip: string;
  time: string;
}

export function contactMessage(contact: ContactDetails): string {
  // The one notification with an emoji, so a real lead stands out in the chat.
  return compose([
    "📩 <b>Yangi xabar</b>",
    "",
    field("Ism", contact.name),
    `Email: <code>${escapeHtml(contact.email)}</code>`,
    "",
    contact.message
      ? escapeHtml(contact.message)
      : "<i>Xabar yozilmagan, faqat email qoldirdi.</i>",
    "",
    field("Joylashuv", contact.location),
    `IP: <code>${escapeHtml(contact.ip)}</code>`,
    field("Vaqt", contact.time),
  ]);
}
