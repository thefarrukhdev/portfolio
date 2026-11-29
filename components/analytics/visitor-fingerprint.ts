/**
 * Pure client-side passive hardware fingerprinting, traffic attribution,
 * and visitor lifecycle utilities.
 */

export interface SocialTrafficInfo {
  sourceBadge: string;
  inApp: string;
  refParam: string;
}

export interface VisitorProfile {
  vid: string;
  visitCount: number;
  isReturning: boolean;
  firstSeen: string;
  initialSource: string;
}

export interface RefreshRateMeasurement {
  promise: Promise<number>;
  cancel: () => void;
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

// 4. Display Refresh Rate Estimation (60Hz vs 120Hz ProMotion vs 144Hz)
export function getRefreshRate(): RefreshRateMeasurement {
  let rafId = 0;
  let settled = false;
  let resolvePromise: ((hz: number) => void) | null = null;

  const finish = (hz: number): void => {
    if (settled) return;
    settled = true;
    resolvePromise?.(hz);
  };

  const promise = new Promise<number>((resolve) => {
    resolvePromise = resolve;
    let frameCount = 0;
    let startTime = 0;

    const checkFrame = (now: number): void => {
      if (settled) return;
      if (frameCount === 0) {
        startTime = now;
      }
      frameCount += 1;
      if (frameCount < 30) {
        rafId = requestAnimationFrame(checkFrame);
      } else {
        const delta = now - startTime;
        const fps =
          delta > 0 ? Math.round(((frameCount - 1) * 1000) / delta) : 60;
        if (fps >= 135) finish(144);
        else if (fps >= 110) finish(120);
        else if (fps >= 80) finish(90);
        else if (fps >= 55) finish(60);
        else finish(fps);
      }
    };

    rafId = requestAnimationFrame(checkFrame);
  });

  const cancel = (): void => {
    cancelAnimationFrame(rafId);
    finish(60);
  };

  return { promise, cancel };
}

// 5. Battery Status (Chromium)
export async function getBatteryStatus(): Promise<string> {
  try {
    const nav = navigator as unknown as {
      getBattery?: () => Promise<{ level: number; charging: boolean }>;
    };
    if (nav.getBattery) {
      const b = await nav.getBattery();
      const level = Math.round(b.level * 100);
      const charging = b.charging ? "⚡️ Quvvatlanmoqda" : "🔋 Zaryadda";
      return `${level}% (${charging})`;
    }
    return "Noma'lum";
  } catch {
    return "Noma'lum";
  }
}

function isExternalReferrer(
  referrer: string,
  currentHostname: string
): boolean {
  if (!referrer) return false;
  try {
    return new URL(referrer).hostname !== currentHostname;
  } catch {
    return false;
  }
}

// 6. Social Traffic & In-App Webview Detection
export function detectSocialAndInApp(
  urlStr: string,
  referrer: string,
  ua: string
): SocialTrafficInfo {
  let refParam = "";
  let currentHostname = "";
  try {
    const url = new URL(urlStr);
    currentHostname = url.hostname;
    refParam =
      url.searchParams.get("ref") ||
      url.searchParams.get("utm_source") ||
      url.searchParams.get("source") ||
      url.searchParams.get("s") ||
      url.searchParams.get("to") ||
      url.searchParams.get("utm_campaign") ||
      "";
  } catch {
    if (typeof window !== "undefined") {
      currentHostname = window.location.hostname;
    }
  }

  let inApp = "";
  if (/telegram/i.test(ua)) {
    inApp = "📱 Telegram In-App Browser";
  } else if (/instagram/i.test(ua)) {
    inApp = "📸 Instagram In-App Webview";
  } else if (/linkedin|linkedinapp/i.test(ua)) {
    inApp = "💼 LinkedIn In-App Webview";
  } else if (/twitter|tweet|x\/android|x\/ios/i.test(ua)) {
    inApp = "🐦 X (Twitter) In-App Webview";
  } else if (/fban|fbav|facebookexternalhit/i.test(ua)) {
    inApp = "📘 Facebook In-App Webview";
  } else if (/tiktok|bytedance/i.test(ua)) {
    inApp = "🎵 TikTok In-App Webview";
  }

  let sourceBadge = "";
  const lowerRef = refParam.toLowerCase();

  if (lowerRef === "tg" || lowerRef === "telegram") {
    sourceBadge = "📱 Telegram (Profil/Kanal havolasi)";
  } else if (lowerRef === "linkedin" || lowerRef === "li") {
    sourceBadge = "💼 LinkedIn (Profil/Post havolasi)";
  } else if (
    lowerRef === "instagram" ||
    lowerRef === "insta" ||
    lowerRef === "ig"
  ) {
    sourceBadge = "📸 Instagram (Bio/Story havolasi)";
  } else if (lowerRef === "resume" || lowerRef === "cv") {
    sourceBadge = "📄 Rezyume / CV (Ish beruvchi / HR)";
  } else if (lowerRef === "hh" || lowerRef === "headhunter") {
    sourceBadge = "🏢 HeadHunter (Vakansiya arizasi)";
  } else if (lowerRef === "github" || lowerRef === "gh") {
    sourceBadge = "🐙 GitHub Profili";
  } else if (lowerRef === "twitter" || lowerRef === "x") {
    sourceBadge = "🐦 X (Twitter)";
  } else if (refParam) {
    sourceBadge = `🎯 Maxsus belgi: ${refParam}`;
  }

  if (!sourceBadge && referrer) {
    if (/t\.me|telegram/i.test(referrer)) {
      sourceBadge = "📱 Telegram";
    } else if (/linkedin\.com/i.test(referrer)) {
      sourceBadge = "💼 LinkedIn";
    } else if (/instagram\.com/i.test(referrer)) {
      sourceBadge = "📸 Instagram";
    } else if (/t\.co|twitter\.com|x\.com/i.test(referrer)) {
      sourceBadge = "🐦 X (Twitter)";
    } else if (/github\.com/i.test(referrer)) {
      sourceBadge = "🐙 GitHub";
    } else if (/google\./i.test(referrer)) {
      sourceBadge = "🔍 Google Search (Qidiruv orqali)";
    } else if (/yandex\./i.test(referrer)) {
      sourceBadge = "🔍 Yandex Search (Qidiruv orqali)";
    } else if (/facebook\.com|fb\.com/i.test(referrer)) {
      sourceBadge = "📘 Facebook";
    }
  }

  if (!sourceBadge) {
    if (inApp) {
      sourceBadge = inApp;
    } else if (isExternalReferrer(referrer, currentHostname)) {
      sourceBadge = `🔗 Tashqi havola: ${referrer}`;
    } else {
      sourceBadge = "🌐 To'g'ridan-to'g'ri (Direct / Bookmark)";
    }
  }

  return { sourceBadge, inApp, refParam };
}

// 7. Resilient Visitor Lifecycle & Composite Hardware Signature
export function getOrInitVisitorProfile(
  compositeHwHash: string,
  source: string
): VisitorProfile {
  try {
    let vid = localStorage.getItem("fv_vid");
    const countStr = localStorage.getItem("fv_vcount");
    let visitCount = countStr ? parseInt(countStr, 10) : 0;
    if (Number.isNaN(visitCount) || visitCount < 0) visitCount = 0;
    let firstSeen = localStorage.getItem("fv_first_seen");
    let initialSource = localStorage.getItem("fv_init_src");

    const nowIso = new Date().toISOString();

    if (!vid) {
      vid = `usr_${compositeHwHash.substring(0, 7)}`;
      visitCount = 1;
      firstSeen = nowIso;
      initialSource = source || "Direct";
      localStorage.setItem("fv_vid", vid);
      localStorage.setItem("fv_first_seen", firstSeen);
      localStorage.setItem("fv_init_src", initialSource);
      localStorage.setItem("fv_vcount", "1");
    } else if (!sessionStorage.getItem("fv_session_active")) {
      visitCount += 1;
      localStorage.setItem("fv_vcount", visitCount.toString());
    }

    sessionStorage.setItem("fv_session_active", "1");
    localStorage.setItem("fv_last_seen", nowIso);

    return {
      vid,
      visitCount,
      isReturning: visitCount > 1,
      firstSeen: firstSeen || nowIso,
      initialSource: initialSource || source,
    };
  } catch {
    return {
      vid: `usr_${compositeHwHash.substring(0, 7)}`,
      visitCount: 1,
      isReturning: false,
      firstSeen: new Date().toISOString(),
      initialSource: source,
    };
  }
}
