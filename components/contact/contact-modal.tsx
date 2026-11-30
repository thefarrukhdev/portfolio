"use client";

import { AnimatePresence, motion } from "motion/react";
import { Check, Loader2, Send, X } from "lucide-react";
import {
  useCallback,
  useEffect,
  useRef,
  useState,
  type FormEvent,
  type ReactNode,
  type RefObject,
} from "react";

import { useContact } from "./contact-context";
import {
  useContactSubmit,
  type ContactSubmitStatus,
} from "./use-contact-submit";
import { useIsDarkTheme } from "@/components/ui/use-is-mounted";
import { EASE, useReducedMotion } from "@/lib/motion";

const FOCUSABLE_SELECTOR = [
  "a[href]",
  "button:not([disabled])",
  'input:not([disabled]):not([type="hidden"])',
  "textarea:not([disabled])",
  "select:not([disabled])",
  '[tabindex]:not([tabindex="-1"])',
].join(", ");

type ThemeVariant = "light" | "dark";

interface ModalThemeTokens {
  readonly backdropClass: string;
  readonly panelClass: string;
  readonly headerClass: string;
  readonly closeButtonClass: string;
  readonly titleClass: string;
  readonly bodyClass: string;
  readonly labelClass: string;
  readonly inputClass: string;
  readonly errorClass: string;
  readonly submitButtonClass: string;
  readonly successIconClass: string;
  readonly successTitleClass: string;
  readonly successSubtitleClass: string;
  readonly panelInitial: { opacity: number; y: number; scale?: number };
  readonly panelAnimate: { opacity: number; y: number; scale?: number };
  readonly panelDuration: number;
}

const MODAL_THEMES: Record<ThemeVariant, ModalThemeTokens> = {
  light: {
    backdropClass: "fixed inset-0 bg-[#162232]/25 backdrop-blur-[2px]",
    panelClass:
      "relative z-10 my-auto w-full max-w-md overflow-hidden rounded-[6px] border border-black/10 bg-white shadow-[0_20px_50px_rgba(0,0,0,0.12)]",
    headerClass:
      "border-b border-[#eeeeee] bg-[#fafafc] px-6 py-4 pr-12 sm:px-7 sm:py-5",
    closeButtonClass:
      "focus-ring absolute top-4 right-4 inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded-[4.5px] text-black/45 opacity-75 transition-opacity hover:bg-black/5 hover:text-black/85 hover:opacity-100",
    titleClass:
      "text-[22px] leading-[1.2] font-semibold text-black/85 sm:text-[24px]",
    bodyClass: "p-6 sm:p-7",
    labelClass: "mb-1.5 block text-[13px] font-semibold text-black/75",
    inputClass:
      "w-full rounded-[4.5px] border border-[#dee2e6] bg-white px-3.5 py-2.5 text-[15px] text-black/85 placeholder:text-black/35 transition-[border-color,box-shadow] focus:border-[#1e90ff] focus:ring-2 focus:ring-[#1e90ff]/20 focus:outline-none",
    errorClass: "text-xs text-red-600",
    submitButtonClass:
      "focus-ring mt-1 inline-flex h-11 w-full cursor-pointer items-center justify-center gap-2 rounded-[4.5px] border border-[#1e90ff] bg-[#1e90ff] px-6 text-[16px] font-semibold text-white shadow-[0_5px_10px_0_rgba(0,0,0,0.15)] transition-opacity duration-150 hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-60 disabled:shadow-none",
    successIconClass:
      "flex h-12 w-12 items-center justify-center rounded-full bg-emerald-50 text-emerald-600",
    successTitleClass: "mt-3 text-lg font-semibold text-black/85",
    successSubtitleClass: "mt-1 text-sm text-black/60",
    panelInitial: { opacity: 0, y: 14 },
    panelAnimate: { opacity: 1, y: 0 },
    panelDuration: 0.25,
  },
  dark: {
    backdropClass: "bg-background/80 fixed inset-0 backdrop-blur-md",
    panelClass:
      "border-foreground/10 bg-background relative z-10 my-auto w-full max-w-md overflow-hidden rounded-3xl border p-6 shadow-2xl sm:p-7",
    headerClass: "mb-5 pr-10",
    closeButtonClass:
      "focus-ring border-foreground/8 text-foreground/60 hover:bg-foreground/5 hover:text-foreground absolute top-5 right-5 inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded-xl border transition-colors",
    titleClass:
      "text-foreground text-xl font-semibold tracking-tight sm:text-2xl",
    bodyClass: "",
    labelClass: "text-foreground/75 mb-1.5 block text-xs font-medium",
    inputClass:
      "border-foreground/10 bg-foreground/[0.02] text-foreground placeholder:text-foreground/35 focus:border-foreground/45 focus:ring-ring/30 w-full rounded-xl border px-4 py-2.5 text-sm transition-[border-color,box-shadow] focus:ring-2 focus:outline-none",
    errorClass: "text-xs text-red-400",
    submitButtonClass:
      "focus-ring bg-foreground text-background mt-1 inline-flex h-11 w-full cursor-pointer items-center justify-center gap-2 rounded-xl px-5 text-sm font-medium transition-opacity hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-50",
    successIconClass:
      "flex h-12 w-12 items-center justify-center rounded-2xl bg-emerald-500/20 text-emerald-500",
    successTitleClass: "text-foreground mt-3 text-lg font-medium",
    successSubtitleClass: "text-foreground/65 mt-1 text-sm",
    panelInitial: { opacity: 0, scale: 0.95, y: 15 },
    panelAnimate: { opacity: 1, scale: 1, y: 0 },
    panelDuration: 0.3,
  },
};

/**
 * Confirmation view shown after a contact form submission succeeds.
 */
function ContactSuccessView({
  theme,
  prefersReducedMotion,
}: {
  theme: ModalThemeTokens;
  prefersReducedMotion: boolean;
}): ReactNode {
  return (
    <motion.div
      role="status"
      initial={
        prefersReducedMotion ? { opacity: 0 } : { opacity: 0, scale: 0.94 }
      }
      animate={{ opacity: 1, scale: 1 }}
      transition={{ duration: prefersReducedMotion ? 0 : 0.25, ease: EASE }}
      className="flex flex-col items-center justify-center py-6 text-center"
    >
      <div className={theme.successIconClass}>
        <Check className="h-6 w-6" strokeWidth={2.5} aria-hidden="true" />
      </div>
      <h4 className={theme.successTitleClass}>Yuborildi!</h4>
      <p className={theme.successSubtitleClass}>
        Tez orada siz bilan bog&apos;lanaman.
      </p>
    </motion.div>
  );
}

/**
 * Minimal two-field contact form shared by both Light and Dark modal themes.
 */
function ContactFormFields({
  theme,
  emailInputRef,
  email,
  message,
  status,
  errorMessage,
  onEmailChange,
  onMessageChange,
  onSubmit,
}: {
  theme: ModalThemeTokens;
  emailInputRef: RefObject<HTMLInputElement | null>;
  email: string;
  message: string;
  status: ContactSubmitStatus;
  errorMessage: string;
  onEmailChange: (value: string) => void;
  onMessageChange: (value: string) => void;
  onSubmit: (e: FormEvent<HTMLFormElement>) => void;
}): ReactNode {
  return (
    <form onSubmit={onSubmit} className="flex flex-col gap-4">
      <div>
        <label htmlFor="contact-email" className={theme.labelClass}>
          Email <span className="text-red-500">*</span>
        </label>
        <input
          ref={emailInputRef}
          id="contact-email"
          name="email"
          type="email"
          autoComplete="email"
          required
          value={email}
          onChange={(e) => onEmailChange(e.target.value)}
          placeholder="ismingiz@gmail.com"
          className={theme.inputClass}
        />
      </div>

      <div>
        <label htmlFor="contact-message" className={theme.labelClass}>
          Xabar
        </label>
        <textarea
          id="contact-message"
          name="message"
          rows={3}
          value={message}
          onChange={(e) => onMessageChange(e.target.value)}
          placeholder="Qisqacha xabaringiz..."
          className={`${theme.inputClass} resize-none`}
        />
      </div>

      {status === "error" && (
        <p role="alert" className={theme.errorClass}>
          {errorMessage}
        </p>
      )}

      <button
        type="submit"
        disabled={status === "loading" || !email.trim()}
        className={theme.submitButtonClass}
      >
        {status === "loading" ? (
          <>
            <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
            Yuborilmoqda...
          </>
        ) : (
          <>
            <Send className="h-4 w-4" aria-hidden="true" />
            Yuborish
          </>
        )}
      </button>
    </form>
  );
}

/**
 * Theme-aware minimal contact modal adapting its surface and geometry
 * between editorial Light Mode and glassmorphic Dark Mode.
 */
export function ContactModal(): ReactNode {
  const { isOpen, closeContact } = useContact();
  const { status, errorMessage, submitContact, resetStatus } =
    useContactSubmit();
  const isDark = useIsDarkTheme();
  const prefersReducedMotion = useReducedMotion();
  const theme = MODAL_THEMES[isDark ? "dark" : "light"];

  const [email, setEmail] = useState("");
  const [message, setMessage] = useState("");

  const modalRef = useRef<HTMLDivElement>(null);
  const closeButtonRef = useRef<HTMLButtonElement>(null);
  const emailInputRef = useRef<HTMLInputElement>(null);
  const previousActiveElementRef = useRef<HTMLElement | null>(null);

  const closeTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const resetTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const wasOpenRef = useRef(false);
  const isOpenRef = useRef(false);

  const clearTimers = useCallback(() => {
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

  // Timer cleanup & delayed status reset across close/reopen transitions
  useEffect(() => {
    isOpenRef.current = isOpen;

    if (isOpen) {
      wasOpenRef.current = true;
      clearTimers();
      resetTimerRef.current = setTimeout(() => {
        resetStatus();
        resetTimerRef.current = null;
      }, 0);
      return;
    }

    if (!wasOpenRef.current) return;

    clearTimers();
    resetTimerRef.current = setTimeout(() => {
      resetStatus();
      resetTimerRef.current = null;
    }, 300);
  }, [isOpen, clearTimers, resetStatus]);

  // Dialog focus management, Escape handling, and Tab focus trap
  useEffect(() => {
    if (!isOpen) return;

    previousActiveElementRef.current =
      document.activeElement instanceof HTMLElement
        ? document.activeElement
        : null;

    const frameId = requestAnimationFrame(() => {
      (emailInputRef.current ?? closeButtonRef.current)?.focus({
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

  const handleEmailChange = (value: string) => {
    setEmail(value);
    if (status === "error") resetStatus();
  };

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!email.trim()) return;

    const ok = await submitContact({ email, message });
    if (!ok) return;

    setEmail("");
    setMessage("");

    if (!isOpenRef.current) return;
    if (closeTimerRef.current) {
      clearTimeout(closeTimerRef.current);
    }
    closeTimerRef.current = setTimeout(() => {
      closeTimerRef.current = null;
      if (isOpenRef.current) closeContact();
    }, 2000);
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <div
          data-lenis-prevent
          className="fixed inset-0 z-[60] flex items-center justify-center overflow-y-auto p-4 sm:p-6"
        >
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: prefersReducedMotion ? 0 : 0.2 }}
            onClick={closeContact}
            className={theme.backdropClass}
            aria-hidden="true"
          />

          <motion.div
            ref={modalRef}
            role="dialog"
            aria-modal="true"
            aria-labelledby="contact-modal-title"
            data-lenis-prevent
            initial={prefersReducedMotion ? { opacity: 0 } : theme.panelInitial}
            animate={theme.panelAnimate}
            exit={prefersReducedMotion ? { opacity: 0 } : theme.panelInitial}
            transition={{
              duration: prefersReducedMotion ? 0 : theme.panelDuration,
              ease: EASE,
            }}
            className={theme.panelClass}
          >
            <button
              ref={closeButtonRef}
              type="button"
              onClick={closeContact}
              className={theme.closeButtonClass}
              aria-label="Yopish"
            >
              <X className="h-4 w-4" aria-hidden="true" />
            </button>

            <div className={theme.headerClass}>
              <h3 id="contact-modal-title" className={theme.titleClass}>
                Bog&apos;lanish
              </h3>
            </div>

            <div className={theme.bodyClass}>
              {status === "success" ? (
                <ContactSuccessView
                  theme={theme}
                  prefersReducedMotion={prefersReducedMotion}
                />
              ) : (
                <ContactFormFields
                  theme={theme}
                  emailInputRef={emailInputRef}
                  email={email}
                  message={message}
                  status={status}
                  errorMessage={errorMessage}
                  onEmailChange={handleEmailChange}
                  onMessageChange={setMessage}
                  onSubmit={handleSubmit}
                />
              )}
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
