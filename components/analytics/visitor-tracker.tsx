"use client";

import { useEffect } from "react";

import { projects } from "@/lib/content";

import {
  cyrb53,
  detectSocialAndInApp,
  getAudioFingerprint,
  getBatteryStatus,
  getCanvasFingerprint,
  getGpuRenderer,
  getOrInitVisitorProfile,
  getRefreshRate,
} from "./visitor-fingerprint";

/**
 * Passive telemetry, silicon hardware fingerprinting, and behavioral intent tracker.
 * Runs silently in the background without UI interruption.
 */

function safeSessionGet(key: string): string | null {
  try {
    return sessionStorage.getItem(key);
  } catch {
    return null;
  }
}

function safeSessionSet(key: string, value: string): void {
  try {
    sessionStorage.setItem(key, value);
  } catch {
    // Ignore restricted storage environments (private browsing / iframes)
  }
}

// Safe payload transport via sendBeacon or keepalive fetch
function sendTelemetry(payload: Record<string, unknown>): void {
  try {
    const dataStr = JSON.stringify(payload);
    if (navigator.sendBeacon) {
      const blob = new Blob([dataStr], { type: "application/json" });
      const ok = navigator.sendBeacon("/api/track-visit", blob);
      if (ok) return;
    }
    fetch("/api/track-visit", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: dataStr,
      keepalive: true,
    }).catch(() => {});
  } catch {
    // Ignore serialization or transport failures
  }
}

export function VisitorTracker(): null {
  useEffect(() => {
    if (typeof window === "undefined") return;

    let cancelled = false;
    let botTimerId: ReturnType<typeof setTimeout> | null = null;
    let dwellIntervalId: ReturnType<typeof setInterval> | null = null;
    let cleanupListeners: (() => void) | null = null;

    const nav = navigator as Navigator & {
      deviceMemory?: number;
      connection?: {
        effectiveType?: string;
        downlink?: number;
        rtt?: number;
      };
    };

    const urlStr = window.location.href;
    const referrer = document.referrer || "";
    const ua = navigator.userAgent;

    const { sourceBadge, inApp, refParam } = detectSocialAndInApp(
      urlStr,
      referrer,
      ua
    );

    // Initial passive extraction
    const canvasHash = getCanvasFingerprint();
    const gpu = getGpuRenderer();
    const colorGamut = window.matchMedia("(color-gamut: p3)").matches
      ? "Display P3 (Wide Color)"
      : "sRGB";

    const timezone =
      Intl.DateTimeFormat().resolvedOptions().timeZone || "Noma'lum";
    const languages = navigator.languages
      ? Array.from(navigator.languages).join(", ")
      : navigator.language || "en";

    const screenRes = `${window.screen.width}x${window.screen.height} (@${window.devicePixelRatio || 1}x)`;
    const viewportRes = `${window.innerWidth}x${window.innerHeight}`;
    const cpuCores = navigator.hardwareConcurrency
      ? `${navigator.hardwareConcurrency} cores`
      : "Noma'lum";
    const ram = nav.deviceMemory ? `~${nav.deviceMemory} GB RAM` : "Noma'lum";

    let connectionInfo = "Noma'lum";
    if (nav.connection) {
      const parts: string[] = [];
      if (nav.connection.effectiveType) {
        parts.push(nav.connection.effectiveType.toUpperCase());
      }
      if (nav.connection.downlink) {
        parts.push(`${nav.connection.downlink} Mbps`);
      }
      if (nav.connection.rtt) {
        parts.push(`ping: ${nav.connection.rtt}ms`);
      }
      if (parts.length > 0) connectionInfo = parts.join(" / ");
    }

    const refreshRate = getRefreshRate();

    // Async extraction: Audio, Battery, Refresh Rate
    Promise.all([
      getAudioFingerprint(),
      getBatteryStatus(),
      refreshRate.promise,
    ])
      .then(([audioHash, battery, hz]) => {
        if (cancelled) return;

        const rawHardwareString = `${canvasHash}|${audioHash}|${gpu}|${screenRes}|${cpuCores}|${ram}`;
        const compositeHwHash = cyrb53(rawHardwareString);

        const profile = getOrInitVisitorProfile(compositeHwHash, sourceBadge);

        // --- PASSIVE EVENT GATING (BOT FILTER) ---
        // Wait for the first organic human interaction (touch, scroll, mousemove, keydown)
        // to filter out crawler preview bots (TelegramBot, Twitterbot, LinkedInBot)
        let beaconDispatched = false;
        const alreadyTrackedThisSession = safeSessionGet("fv_tracked");

        const dispatchVisitBeacon = (): void => {
          if (cancelled || beaconDispatched || alreadyTrackedThisSession) {
            return;
          }
          beaconDispatched = true;
          safeSessionSet("fv_tracked", "1");

          sendTelemetry({
            type: "visit",
            vid: profile.vid,
            hwHash: compositeHwHash,
            canvasHash,
            audioHash,
            visitCount: profile.visitCount,
            isReturning: profile.isReturning,
            initialSource: profile.initialSource,
            path: window.location.pathname + window.location.search,
            sourceBadge,
            inApp,
            refParam,
            referrer: referrer || "To'g'ridan-to'g'ri / Bo'sh",
            screen: screenRes,
            viewport: viewportRes,
            refreshRate: `${hz}Hz`,
            colorGamut,
            battery,
            gpu,
            cpu: cpuCores,
            ram,
            connection: connectionInfo,
            timezone,
            languages,
          });
        };

        const humanEvents = [
          "mousedown",
          "touchstart",
          "scroll",
          "keydown",
        ] as const;

        let humanHandler: (() => void) | null = null;
        let mouseMoveHandler: ((e: MouseEvent) => void) | null = null;

        const clearGate = (): void => {
          if (botTimerId !== null) {
            clearTimeout(botTimerId);
            botTimerId = null;
          }
          if (humanHandler) {
            const handler = humanHandler;
            humanEvents.forEach((ev) =>
              window.removeEventListener(ev, handler)
            );
            humanHandler = null;
          }
          if (mouseMoveHandler) {
            window.removeEventListener("mousemove", mouseMoveHandler);
            mouseMoveHandler = null;
          }
        };

        if (alreadyTrackedThisSession) {
          beaconDispatched = true;
        } else {
          const onHumanInteraction = (): void => {
            dispatchVisitBeacon();
            clearGate();
          };
          humanHandler = onHumanInteraction;
          humanEvents.forEach((ev) =>
            window.addEventListener(ev, onHumanInteraction, {
              once: true,
              passive: true,
            })
          );

          // Mouse move listener with minimum 10px delta
          let startX = -1;
          let startY = -1;
          const onMouseMove = (e: MouseEvent): void => {
            if (startX === -1) {
              startX = e.clientX;
              startY = e.clientY;
              return;
            }
            if (Math.hypot(e.clientX - startX, e.clientY - startY) > 10) {
              dispatchVisitBeacon();
              clearGate();
            }
          };
          mouseMoveHandler = onMouseMove;
          window.addEventListener("mousemove", onMouseMove, { passive: true });

          // Fallback timer: 4s (in case a real user reads without moving for 4 seconds)
          botTimerId = setTimeout(() => {
            botTimerId = null;
            dispatchVisitBeacon();
            clearGate();
          }, 4000);
        }

        // --- HIGH INTENT BEHAVIORAL SIGNALS ---
        const sendEvent = (
          actionName: string,
          meta?: Record<string, unknown>
        ): void => {
          if (cancelled) return;
          sendTelemetry({
            type: "event",
            vid: profile.vid,
            hwHash: compositeHwHash,
            visitCount: profile.visitCount,
            sourceBadge,
            action: actionName,
            path: window.location.pathname,
            meta,
          });
        };

        // 1. Text Selection & Copy Event (HR/Recruiter copying contact info or code)
        const handleCopy = (): void => {
          const selection = window.getSelection()?.toString().trim();
          if (selection) {
            const preview =
              selection.length > 80
                ? `${selection.substring(0, 80)}...`
                : selection;
            sendEvent("📋 Tashrifchi matndan nusxa oldi (Copy)", {
              copiedText: preview,
              length: selection.length,
            });
          }
        };
        document.addEventListener("copy", handleCopy);

        // 2. High-Intent Link Clicks (Resume, LinkedIn, Projects)
        const handleClick = (e: MouseEvent): void => {
          if (!(e.target instanceof Element)) return;
          const target = e.target.closest("a");
          if (!target) return;

          const href = target.getAttribute("href") || "";
          const text = target.textContent?.trim() || "";

          if (
            href.includes(".pdf") ||
            href.includes("Resume") ||
            text.toLowerCase().includes("resume")
          ) {
            sendEvent("📄 Rezyumeni (PDF) ko'rishga kirdi / yukladi", { href });
          } else if (href.includes("linkedin.com")) {
            sendEvent("💼 LinkedIn profilingiz havolasini ochdi", { href });
          } else if (href.includes("github.com")) {
            sendEvent("🐙 GitHub profilingiz havolasini ochdi", { href });
          } else if (projects.some((project) => project.liveUrl === href)) {
            sendEvent(`🚀 Loyiha demo havolasini ochdi: ${text || href}`, {
              href,
            });
          }
        };
        document.addEventListener("click", handleClick, { passive: true });

        // 3. Active Dwell Time (Only count when document is visible)
        let activeSeconds = 0;
        let sent30s = false;
        let sent60s = false;

        dwellIntervalId = setInterval(() => {
          if (cancelled) return;
          if (document.visibilityState === "visible") {
            activeSeconds += 1;

            if (activeSeconds === 30 && !sent30s) {
              sent30s = true;
              sendEvent("⏱ 30 soniya faol o'qish (Qiziqish boshlandi)", {
                activeDwellTime: "30 soniya",
              });
            } else if (activeSeconds === 60 && !sent60s) {
              sent60s = true;
              sendEvent("🔥 1 daqiqa chuqur o'qish (Yuqori qiziqish!)", {
                activeDwellTime: "60+ soniya",
              });
              if (dwellIntervalId !== null) {
                clearInterval(dwellIntervalId);
                dwellIntervalId = null;
              }
            }
          }
        }, 1000);

        // 4. Scroll Depth (50% and 90% read thresholds)
        let sent50 = false;
        let sent90 = false;
        let scrollActive = true;
        const onScroll = (): void => {
          const scrollTop =
            window.scrollY || document.documentElement.scrollTop;
          const docHeight =
            document.documentElement.scrollHeight - window.innerHeight;
          if (docHeight <= 0) return;
          const scrollPercent = (scrollTop / docHeight) * 100;

          if (scrollPercent >= 50 && !sent50) {
            sent50 = true;
            sendEvent("👀 Sahifani 50% ko'rib chiqdi", { depth: "50%" });
          }
          if (scrollPercent >= 90 && !sent90) {
            sent90 = true;
            sendEvent("🌟 Barcha loyihalarni oxirigacha ko'rdi (90%+ Scroll)", {
              depth: "90%",
            });
            window.removeEventListener("scroll", onScroll);
            scrollActive = false;
          }
        };
        window.addEventListener("scroll", onScroll, { passive: true });

        cleanupListeners = () => {
          clearGate();
          document.removeEventListener("copy", handleCopy);
          document.removeEventListener("click", handleClick);
          if (scrollActive) {
            window.removeEventListener("scroll", onScroll);
            scrollActive = false;
          }
        };
      })
      .catch(() => {
        // Ignore unexpected async fingerprinting failures
      });

    return () => {
      cancelled = true;
      refreshRate.cancel();
      if (botTimerId !== null) {
        clearTimeout(botTimerId);
        botTimerId = null;
      }
      if (dwellIntervalId !== null) {
        clearInterval(dwellIntervalId);
        dwellIntervalId = null;
      }
      cleanupListeners?.();
      cleanupListeners = null;
    };
  }, []);

  return null;
}
