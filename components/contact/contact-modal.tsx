"use client";

import { AnimatePresence, motion } from "motion/react";
import { Check, Copy, Loader2, Mail, Send, X } from "lucide-react";
import {
  useCallback,
  useEffect,
  useRef,
  useState,
  type FormEvent,
  type ReactNode,
} from "react";

import { useContact } from "./contact-context";
import { useContactSubmit } from "./use-contact-submit";
import { contact } from "@/lib/content";
import { EASE } from "@/lib/motion";

const FOCUSABLE_SELECTOR = [
  "a[href]",
  "button:not([disabled])",
  'input:not([disabled]):not([type="hidden"])',
  "textarea:not([disabled])",
  "select:not([disabled])",
  '[tabindex]:not([tabindex="-1"])',
].join(", ");

export function ContactModal(): ReactNode {
  const { isOpen, closeContact } = useContact();
  const { status, errorMessage, submitContact, resetStatus } =
    useContactSubmit();

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [message, setMessage] = useState("");
  const [copied, setCopied] = useState(false);

  const modalRef = useRef<HTMLDivElement>(null);
  const closeButtonRef = useRef<HTMLButtonElement>(null);
  const nameInputRef = useRef<HTMLInputElement>(null);
  const previousActiveElementRef = useRef<HTMLElement | null>(null);

  const copyTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const closeTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const resetTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const wasOpenRef = useRef(false);
  const isOpenRef = useRef(false);

  const clearTimers = useCallback(() => {
    if (copyTimerRef.current) {
      clearTimeout(copyTimerRef.current);
      copyTimerRef.current = null;
    }
    if (closeTimerRef.current) {
      clearTimeout(closeTimerRef.current);
      closeTimerRef.current = null;
    }
    if (resetTimerRef.current) {
      clearTimeout(resetTimerRef.current);
      resetTimerRef.current = null;
    }
  }, []);

  useEffect(() => {
    return () => {
      clearTimers();
    };
  }, [clearTimers]);

  // Body scroll lock only while open
  useEffect(() => {
    if (!isOpen) return;

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = previousOverflow;
    };
  }, [isOpen]);

  // Timer cleanup & delayed form status reset on close/reopen
  useEffect(() => {
    isOpenRef.current = isOpen;

    if (isOpen) {
      wasOpenRef.current = true;
      if (copyTimerRef.current) {
        clearTimeout(copyTimerRef.current);
        copyTimerRef.current = null;
      }
      if (closeTimerRef.current) {
        clearTimeout(closeTimerRef.current);
        closeTimerRef.current = null;
      }
      if (resetTimerRef.current) {
        clearTimeout(resetTimerRef.current);
        resetTimerRef.current = setTimeout(() => {
          resetStatus();
          setCopied(false);
          resetTimerRef.current = null;
        }, 0);
      }
      return;
    }

    if (!wasOpenRef.current) return;

    if (copyTimerRef.current) {
      clearTimeout(copyTimerRef.current);
      copyTimerRef.current = null;
    }
    if (closeTimerRef.current) {
      clearTimeout(closeTimerRef.current);
      closeTimerRef.current = null;
    }
    if (resetTimerRef.current) {
      clearTimeout(resetTimerRef.current);
    }
    resetTimerRef.current = setTimeout(() => {
      resetStatus();
      setCopied(false);
      resetTimerRef.current = null;
    }, 300);
  }, [isOpen, resetStatus]);

  // Dialog focus management, Escape key, and Tab focus trap
  useEffect(() => {
    if (!isOpen) return;

    previousActiveElementRef.current =
      document.activeElement instanceof HTMLElement
        ? document.activeElement
        : null;

    const frameId = requestAnimationFrame(() => {
      (nameInputRef.current ?? closeButtonRef.current)?.focus({
        preventScroll: true,
      });
    });

    const handleKeyDown = (e: KeyboardEvent): void => {
      if (e.key === "Escape") {
        e.preventDefault();
        closeContact();
        return;
      }

      if (e.key !== "Tab") return;

      const modal = modalRef.current;
      if (!modal) return;

      const focusables = Array.from(
        modal.querySelectorAll<HTMLElement>(FOCUSABLE_SELECTOR)
      ).filter(
        (el) => el.offsetParent !== null || el.getClientRects().length > 0
      );

      if (focusables.length === 0) {
        e.preventDefault();
        return;
      }

      const first = focusables[0];
      const last = focusables[focusables.length - 1];
      if (!first || !last) return;

      const active = document.activeElement;
      if (e.shiftKey) {
        if (active === first || !modal.contains(active)) {
          e.preventDefault();
          last.focus();
        }
      } else if (active === last || !modal.contains(active)) {
        e.preventDefault();
        first.focus();
      }
    };

    window.addEventListener("keydown", handleKeyDown);

    return () => {
      cancelAnimationFrame(frameId);
      window.removeEventListener("keydown", handleKeyDown);
      const previous = previousActiveElementRef.current;
      previousActiveElementRef.current = null;
      if (previous && previous.isConnected) {
        previous.focus({ preventScroll: true });
      }
    };
  }, [isOpen, closeContact]);

  const handleCopyEmail = async () => {
    try {
      await navigator.clipboard.writeText(contact.email);
      setCopied(true);
      if (copyTimerRef.current) {
        clearTimeout(copyTimerRef.current);
      }
      copyTimerRef.current = setTimeout(() => {
        setCopied(false);
        copyTimerRef.current = null;
      }, 2000);
    } catch {
      // fallback when clipboard API is blocked
    }
  };

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!email.trim()) return;

    const ok = await submitContact({ name, email, message });
    if (!ok) return;

    setName("");
    setEmail("");
    setMessage("");

    if (!isOpenRef.current) return;
    if (closeTimerRef.current) {
      clearTimeout(closeTimerRef.current);
    }
    closeTimerRef.current = setTimeout(() => {
      closeTimerRef.current = null;
      closeContact();
    }, 2500);
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6">
          {/* Backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.3 }}
            onClick={closeContact}
            className="bg-background/80 fixed inset-0 backdrop-blur-md"
            aria-hidden="true"
          />

          {/* Modal Container */}
          <motion.div
            ref={modalRef}
            role="dialog"
            aria-modal="true"
            aria-labelledby="contact-modal-title"
            data-lenis-prevent
            initial={{ opacity: 0, scale: 0.95, y: 15 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: 15 }}
            transition={{ duration: 0.35, ease: EASE }}
            className="border-foreground/10 bg-background relative w-full max-w-lg overflow-hidden rounded-3xl border p-6 shadow-2xl sm:p-8"
          >
            {/* Close Button */}
            <button
              ref={closeButtonRef}
              type="button"
              onClick={closeContact}
              className="focus-ring border-foreground/8 text-foreground/60 hover:bg-foreground/5 hover:text-foreground absolute top-5 right-5 inline-flex h-9 w-9 cursor-pointer items-center justify-center rounded-xl border transition-colors"
              aria-label="Yopish"
            >
              <X className="h-4 w-4" aria-hidden="true" />
            </button>

            {/* Header */}
            <div className="mb-6">
              <span className="border-foreground/10 bg-foreground/5 text-foreground/80 inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-medium">
                <Mail className="h-3.5 w-3.5" aria-hidden="true" /> Aloqaga
                chiqish
              </span>
              <h3
                id="contact-modal-title"
                className="text-foreground mt-3 text-2xl font-semibold tracking-tight sm:text-3xl"
              >
                Keling, birga ishlaymiz!
              </h3>
              <p className="text-foreground/65 mt-1.5 text-sm">
                Loyihangiz bormi yoki shunchaki fikr almashmoqchimisiz?
                Ma&apos;lumotingizni qoldiring, xabar
                to&apos;g&apos;ridan-to&apos;g&apos;ri Telegramimga yetib
                boradi.
              </p>
            </div>

            {/* Content or Success View */}
            {status === "success" ? (
              <motion.div
                role="status"
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                className="flex flex-col items-center justify-center py-8 text-center"
              >
                <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-emerald-500/10 text-emerald-500 dark:bg-emerald-500/20">
                  <Check
                    className="h-7 w-7"
                    strokeWidth={2.5}
                    aria-hidden="true"
                  />
                </div>
                <h4 className="text-foreground mt-4 text-xl font-medium">
                  Xabaringiz yetkazildi!
                </h4>
                <p className="text-foreground/65 mt-1 max-w-[28ch] text-sm">
                  Telegram botimga xabar keldi. Tez orada siz bilan
                  bog&apos;lanaman 🚀
                </p>
              </motion.div>
            ) : (
              <form onSubmit={handleSubmit} className="flex flex-col gap-4">
                <div>
                  <label
                    htmlFor="contact-name"
                    className="text-foreground/75 mb-1.5 block text-xs font-medium"
                  >
                    Ismingiz yoki Kompaniya (ixtiyoriy)
                  </label>
                  <input
                    ref={nameInputRef}
                    id="contact-name"
                    name="name"
                    type="text"
                    autoComplete="name"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="Masalan: Sardor yoki Tech Corp"
                    className="focus-ring border-foreground/10 bg-foreground/[0.02] text-foreground placeholder:text-foreground/35 focus:border-foreground/30 w-full rounded-xl border px-4 py-2.5 text-sm focus:outline-none"
                  />
                </div>

                <div>
                  <label
                    htmlFor="contact-email"
                    className="text-foreground/75 mb-1.5 block text-xs font-medium"
                  >
                    Email manzilingiz <span className="text-red-500">*</span>
                  </label>
                  <input
                    id="contact-email"
                    name="email"
                    type="email"
                    autoComplete="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="ismingiz@gmail.com"
                    className="focus-ring border-foreground/10 bg-foreground/[0.02] text-foreground placeholder:text-foreground/35 focus:border-foreground/30 w-full rounded-xl border px-4 py-2.5 text-sm focus:outline-none"
                  />
                </div>

                <div>
                  <label
                    htmlFor="contact-message"
                    className="text-foreground/75 mb-1.5 block text-xs font-medium"
                  >
                    Xabaringiz yoki taklifingiz (ixtiyoriy)
                  </label>
                  <textarea
                    id="contact-message"
                    name="message"
                    rows={3}
                    value={message}
                    onChange={(e) => setMessage(e.target.value)}
                    placeholder="Qanday loyiha yoki savol haqida gaplashamiz?"
                    className="focus-ring border-foreground/10 bg-foreground/[0.02] text-foreground placeholder:text-foreground/35 focus:border-foreground/30 w-full resize-none rounded-xl border px-4 py-2.5 text-sm focus:outline-none"
                  />
                </div>

                {status === "error" && (
                  <p
                    role="alert"
                    className="text-xs text-red-500 dark:text-red-400"
                  >
                    {errorMessage}
                  </p>
                )}

                <button
                  type="submit"
                  disabled={status === "loading" || !email.trim()}
                  className="focus-ring bg-foreground text-background mt-1 inline-flex h-11 w-full cursor-pointer items-center justify-center gap-2 rounded-xl px-5 text-sm font-medium transition-opacity hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-50"
                >
                  {status === "loading" ? (
                    <>
                      <Loader2
                        className="h-4 w-4 animate-spin"
                        aria-hidden="true"
                      />
                      Yuborilmoqda...
                    </>
                  ) : (
                    <>
                      <Send className="h-4 w-4" aria-hidden="true" />
                      Xabarni Yuborish
                    </>
                  )}
                </button>
              </form>
            )}

            {/* Direct copy footer */}
            <div className="border-foreground/8 mt-6 border-t pt-4">
              <div className="text-foreground/60 flex items-center justify-between text-xs">
                <span>Yoki to&apos;g&apos;ridan-to&apos;g&apos;ri email:</span>
                <button
                  type="button"
                  onClick={handleCopyEmail}
                  className="focus-ring text-foreground inline-flex cursor-pointer items-center gap-1.5 rounded-md font-medium hover:underline"
                >
                  {copied ? (
                    <>
                      <Check
                        className="h-3.5 w-3.5 text-emerald-500"
                        aria-hidden="true"
                      />
                      Nusxalandi!
                    </>
                  ) : (
                    <>
                      <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                      {contact.email}
                    </>
                  )}
                </button>
              </div>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
