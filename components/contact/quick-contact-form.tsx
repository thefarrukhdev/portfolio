"use client";

import { Check, Loader2, Send } from "lucide-react";
import { useState, type FormEvent, type ReactNode } from "react";

import { useContactSubmit } from "./use-contact-submit";

export type QuickContactFormProps = {
  placeholder?: string;
};

export function QuickContactForm({
  placeholder = "Emailingizni qoldiring (masalan: ism@kompaniya.uz)",
}: QuickContactFormProps = {}): ReactNode {
  const [email, setEmail] = useState("");
  const { status, errorMessage, submitContact, resetStatus } =
    useContactSubmit();

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!email.trim()) return;

    const ok = await submitContact({
      email,
      message:
        "Tashrifchi pastki 'Quick Connect' formasi orqali email qoldirdi.",
    });

    if (ok) {
      setEmail("");
    }
  };

  if (status === "success") {
    return (
      <div
        role="status"
        className="flex flex-wrap items-center justify-between gap-2 rounded-[4px] border border-emerald-500/25 bg-emerald-500/10 px-4 py-2.5 text-sm text-emerald-700 dark:rounded-xl dark:border-emerald-500/20 dark:text-emerald-400"
      >
        <div className="flex items-center gap-2">
          <Check className="h-4 w-4 shrink-0" aria-hidden="true" />
          <span>
            Rahmat! Emailingiz qabul qilindi, tez orada bog&apos;lanaman.
          </span>
        </div>
        <button
          type="button"
          onClick={resetStatus}
          className="focus-ring cursor-pointer text-xs font-medium underline underline-offset-2 transition-opacity hover:opacity-80"
        >
          Yana yuborish
        </button>
      </div>
    );
  }

  return (
    <form
      onSubmit={handleSubmit}
      className="relative flex w-full max-w-md flex-col gap-2"
    >
      <label htmlFor="quick-contact-email" className="sr-only">
        Email address
      </label>
      <div className="relative flex w-full items-center">
        <input
          id="quick-contact-email"
          name="email"
          type="email"
          autoComplete="email"
          required
          value={email}
          onChange={(e) => {
            setEmail(e.target.value);
            if (status === "error") resetStatus();
          }}
          placeholder={placeholder}
          className="focus-ring dark:border-foreground/12 dark:bg-background/60 dark:text-foreground dark:placeholder:text-foreground/35 dark:focus:border-foreground/35 w-full rounded-[4px] border border-[#ddd] bg-white py-2.5 pr-28 pl-3.5 text-xs text-black/85 transition-colors placeholder:text-black/40 focus:border-[#1e90ff] focus:outline-none sm:text-sm dark:rounded-xl dark:backdrop-blur-sm"
        />
        <button
          type="submit"
          disabled={status === "loading" || !email.trim()}
          className="focus-ring dark:bg-foreground dark:text-background absolute right-1.5 inline-flex cursor-pointer items-center gap-1.5 rounded-[3px] bg-[#1e90ff] px-3 py-1.5 text-xs font-medium text-white transition-opacity hover:opacity-90 disabled:opacity-50 dark:rounded-lg"
        >
          {status === "loading" ? (
            <Loader2 className="h-3.5 w-3.5 animate-spin" aria-hidden="true" />
          ) : (
            <>
              <Send className="h-3 w-3" aria-hidden="true" />
              <span>Yuborish</span>
            </>
          )}
        </button>
      </div>
      {status === "error" && (
        <span role="alert" className="text-xs text-red-600 dark:text-red-400">
          {errorMessage}
        </span>
      )}
    </form>
  );
}
