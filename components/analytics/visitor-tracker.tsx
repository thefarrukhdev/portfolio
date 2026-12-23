"use client";

import { useEffect } from "react";

import type { VisitorAction } from "@/lib/bot-messages";
import { projects } from "@/lib/content";

import {
  cyrb53,
  detectSource,
  getAudioFingerprint,
  getCanvasFingerprint,
  getGpuRenderer,
  getOrInitVisitorProfile,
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

    const nav = navigator as Navigator & { deviceMemory?: number };
    const source = detectSource(
      window.location.href,
      document.referrer,
      navigator.userAgent
    );

    // Inputs of the hardware signature behind the visitor ID. Changing their
    // format changes the ID of a visitor whose storage was cleared.
    const canvasHash = getCanvasFingerprint();
    const gpu = getGpuRenderer();
    const screenRes = `${window.screen.width}x${window.screen.height} (@${window.devicePixelRatio || 1}x)`;
    const cpuCores = navigator.hardwareConcurrency
      ? `${navigator.hardwareConcurrency} cores`
      : "Noma'lum";
    const ram = nav.deviceMemory ? `~${nav.deviceMemory} GB RAM` : "Noma'lum";

    getAudioFingerprint()
      .then((audioHash) => {
        if (cancelled) return;

        const compositeHwHash = cyrb53(
          `${canvasHash}|${audioHash}|${gpu}|${screenRes}|${cpuCores}|${ram}`
        );
        const profile = getOrInitVisitorProfile(compositeHwHash, source);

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
            visitCount: profile.visitCount,
            source,
            initialSource: profile.initialSource,
            path: window.location.pathname,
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
        const sendAction = (action: VisitorAction, detail = ""): void => {
          if (cancelled) return;
          sendTelemetry({
            type: "event",
            vid: profile.vid,
            action,
            detail,
            path: window.location.pathname,
          });
        };

        // 1. Text Selection & Copy Event (HR/Recruiter copying contact info or code)
        const handleCopy = (): void => {
          const selection = window.getSelection()?.toString().trim();
          if (selection) {
            sendAction(
              "copy",
              selection.length > 80
                ? `${selection.substring(0, 80)}...`
                : selection
            );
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
          const demo = projects.find((project) => project.liveUrl === href);

          if (
            href.includes(".pdf") ||
            href.includes("Resume") ||
            text.toLowerCase().includes("resume")
          ) {
            sendAction("resume");
          } else if (href.includes("linkedin.com")) {
            sendAction("linkedin");
          } else if (href.includes("github.com")) {
            sendAction("github", href);
          } else if (demo) {
            sendAction("demo", demo.name);
          }
        };
        document.addEventListener("click", handleClick, { passive: true });

        // 3. Active Dwell Time (Only count when document is visible)
        let activeSeconds = 0;
        dwellIntervalId = setInterval(() => {
          if (cancelled || document.visibilityState !== "visible") return;
          activeSeconds += 1;
          if (activeSeconds < 60) return;

          sendAction("minute");
          if (dwellIntervalId !== null) {
            clearInterval(dwellIntervalId);
            dwellIntervalId = null;
          }
        }, 1000);

        cleanupListeners = () => {
          clearGate();
          document.removeEventListener("copy", handleCopy);
          document.removeEventListener("click", handleClick);
        };
      })
      .catch(() => {
        // Ignore unexpected async fingerprinting failures
      });

    return () => {
      cancelled = true;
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
