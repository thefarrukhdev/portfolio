/**
 * Pure client-side passive hardware fingerprinting, traffic attribution,
 * and visitor lifecycle utilities.
 */

export interface VisitorProfile {
  vid: string;
  visitCount: number;
  /** Source of the first visit; empty for visitors recorded before it was kept. */
  initialSource: string;
}

// cyrb53 fast 53-bit non-cryptographic hasher
export function cyrb53(str: string, seed = 0): string {
  let h1 = 0xdeadbeef ^ seed;
  let h2 = 0x41c6ce57 ^ seed;
  for (let i = 0; i < str.length; i += 1) {
    const ch = str.charCodeAt(i);
    h1 = Math.imul(h1 ^ ch, 2654435761);
    h2 = Math.imul(h2 ^ ch, 1597334677);
  }
  h1 =
    Math.imul(h1 ^ (h1 >>> 16), 2246822507) ^
    Math.imul(h2 ^ (h2 >>> 13), 3266489909);
  h2 =
    Math.imul(h2 ^ (h2 >>> 16), 2246822507) ^
    Math.imul(h1 ^ (h1 >>> 13), 3266489909);
  const hash = 4294967296 * (2097151 & h2) + (h1 >>> 0);
  return hash.toString(36);
}

// 1. Audio DSP Fingerprinting via OfflineAudioContext
export async function getAudioFingerprint(): Promise<string> {
  try {
    const AudioCtx =
      window.OfflineAudioContext ||
      (
        window as unknown as {
          webkitOfflineAudioContext?: typeof OfflineAudioContext;
        }
      ).webkitOfflineAudioContext;
    if (!AudioCtx) return "no-audio-ctx";

    const context = new AudioCtx(1, 5000, 44100);
    const oscillator = context.createOscillator();
    oscillator.type = "triangle";
    oscillator.frequency.value = 1000;

    const compressor = context.createDynamicsCompressor();
    compressor.threshold.value = -50;
    compressor.knee.value = 40;
    compressor.ratio.value = 12;
    compressor.attack.value = 0;
    compressor.release.value = 0.2;

    oscillator.connect(compressor);
    compressor.connect(context.destination);
    oscillator.start(0);

    const buffer = await context.startRendering();
    const channelData = buffer.getChannelData(0);
    let sum = 0;
    for (let i = 4500; i < 5000; i += 1) {
      sum += Math.abs(channelData[i] ?? 0);
    }
    return sum.toFixed(6);
  } catch {
    return "unsupported";
  }
}

// 2. Canvas 2D Subpixel Rendering Fingerprint
export function getCanvasFingerprint(): string {
  try {
    const canvas = document.createElement("canvas");
    canvas.width = 240;
    canvas.height = 60;
    const ctx = canvas.getContext("2d");
    if (!ctx) return "no-canvas";

    ctx.textBaseline = "top";
    ctx.font = "14px 'Arial', 'Times New Roman', sans-serif";
    ctx.fillStyle = "#f60";
    ctx.fillRect(125, 1, 62, 20);
    ctx.fillStyle = "#069";
    ctx.fillText("Farrukh Dev 🚀 😃", 2, 15);
    ctx.fillStyle = "rgba(102, 204, 0, 0.7)";
    ctx.fillText("Farrukh Dev 🚀 😃", 4, 17);

    return cyrb53(canvas.toDataURL());
  } catch {
    return "unsupported";
  }
}

// 3. WebGL / GPU Renderer (releasing temporary context immediately)
export function getGpuRenderer(): string {
  try {
    const canvas = document.createElement("canvas");
    const gl =
      canvas.getContext("webgl") ||
      (canvas.getContext("experimental-webgl") as WebGLRenderingContext | null);
    if (!gl) return "WebGL yo'q";

    try {
      const debugInfo = gl.getExtension("WEBGL_debug_renderer_info");
      if (!debugInfo) {
        const renderer: unknown = gl.getParameter(gl.RENDERER);
        return typeof renderer === "string" && renderer
          ? renderer
          : "Standart WebGL";
      }

      const renderer: unknown = gl.getParameter(
        debugInfo.UNMASKED_RENDERER_WEBGL
      );
      return typeof renderer === "string" ? renderer : "Standart GPU";
    } finally {
      gl.getExtension("WEBGL_lose_context")?.loseContext();
    }
  } catch {
    return "Noma'lum GPU";
  }
}

// 4. Traffic source
const REF_TAGS: Readonly<Record<string, string>> = {
  tg: "Telegram",
  telegram: "Telegram",
  linkedin: "LinkedIn",
  li: "LinkedIn",
  instagram: "Instagram",
  insta: "Instagram",
  ig: "Instagram",
  resume: "Rezyume",
  cv: "Rezyume",
  hh: "HeadHunter",
  headhunter: "HeadHunter",
  github: "GitHub",
  gh: "GitHub",
  twitter: "X (Twitter)",
  x: "X (Twitter)",
};

// Matched against the referrer's host name, never the whole address.
const REFERRER_HOSTS: ReadonlyArray<readonly [RegExp, string]> = [
  [/(^|\.)t\.me$|telegram/, "Telegram"],
  [/(^|\.)linkedin(\.|$)|(^|\.)lnkd\.in$/, "LinkedIn"],
  [/(^|\.)instagram(\.|$)/, "Instagram"],
  [/^t\.co$|(^|\.)x\.com$|(^|\.)twitter(\.|$)/, "X (Twitter)"],
  [/(^|\.)github\.com$/, "GitHub"],
  [/(^|\.)google(\.|$)/, "Google qidiruvi"],
  [/(^|\.)yandex(\.|$)/, "Yandex qidiruvi"],
  [/(^|\.)(facebook|fb)\.com$/, "Facebook"],
];

const IN_APP_BROWSERS: ReadonlyArray<readonly [RegExp, string]> = [
  [/telegram/i, "Telegram ilovasi"],
  [/instagram/i, "Instagram ilovasi"],
  [/linkedin/i, "LinkedIn ilovasi"],
  [/twitter|x\/android|x\/ios/i, "X ilovasi"],
  [/fban|fbav/i, "Facebook ilovasi"],
  [/tiktok|bytedance/i, "TikTok ilovasi"],
];

function parseUrl(value: string): URL | null {
  try {
    return new URL(value);
  } catch {
    return null;
  }
}

/** Where the visitor came from: a `?ref=` tag, the referrer or an in-app browser. */
export function detectSource(
  pageUrl: string,
  referrer: string,
  userAgent: string
): string {
  const page = parseUrl(pageUrl);
  const tag =
    ["ref", "utm_source", "source", "s", "to", "utm_campaign"]
      .map((key) => page?.searchParams.get(key))
      .find(Boolean) ?? "";
  if (tag) {
    return REF_TAGS[tag.toLowerCase()] ?? `${tag} (havola belgisi)`;
  }

  const host = parseUrl(referrer)?.hostname ?? "";
  const known = REFERRER_HOSTS.find(([pattern]) => pattern.test(host));
  if (known) return known[1];

  const inApp = IN_APP_BROWSERS.find(([pattern]) => pattern.test(userAgent));
  if (inApp) return inApp[1];

  return host && host !== page?.hostname ? host : "To'g'ridan-to'g'ri";
}

// 5. Resilient Visitor Lifecycle & Composite Hardware Signature
export function getOrInitVisitorProfile(
  compositeHwHash: string,
  source: string
): VisitorProfile {
  try {
    let vid = localStorage.getItem("fv_vid");
    const countStr = localStorage.getItem("fv_vcount");
    let visitCount = countStr ? parseInt(countStr, 10) : 0;
    if (Number.isNaN(visitCount) || visitCount < 0) visitCount = 0;
    let initialSource = localStorage.getItem("fv_first_source") ?? "";

    if (!vid) {
      vid = `usr_${compositeHwHash.substring(0, 7)}`;
      visitCount = 1;
      initialSource = source;
      localStorage.setItem("fv_vid", vid);
      localStorage.setItem("fv_first_source", source);
      localStorage.setItem("fv_vcount", "1");
    } else if (!sessionStorage.getItem("fv_session_active")) {
      visitCount += 1;
      localStorage.setItem("fv_vcount", visitCount.toString());
    }

    sessionStorage.setItem("fv_session_active", "1");

    return { vid, visitCount, initialSource };
  } catch {
    return {
      vid: `usr_${compositeHwHash.substring(0, 7)}`,
      visitCount: 1,
      initialSource: source,
    };
  }
}
