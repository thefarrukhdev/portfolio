"use client";

import { ArrowUpRight } from "lucide-react";
import dynamic from "next/dynamic";
import type { ReactNode } from "react";

import { ContactCardCtas } from "./contact-card-ctas";
import { QuickContactForm } from "./quick-contact-form";
import { FadeIn } from "@/components/ui/motion-primitives";
import { useIsDarkTheme } from "@/components/ui/use-is-mounted";
import { contact } from "@/lib/content";

const ShaderFlow = dynamic(
  () => import("@/components/shaders/shader-flow").then((m) => m.ShaderFlow),
  { ssr: false }
);

const CARD_FADE_MASK =
  "radial-gradient(ellipse 90% 110% at 50% 50%, rgba(0,0,0,1) 0%, rgba(0,0,0,0.92) 40%, rgba(0,0,0,0.7) 70%, rgba(0,0,0,0.4) 90%, rgba(0,0,0,0.15) 100%)";

const CONTACT_LINKS = [
  { label: "Email", value: contact.email, href: contact.socials.email },
  {
    label: "Telegram",
    value: "@Farrukh_Djumayev",
    href: contact.socials.telegram,
  },
  {
    label: "LinkedIn",
    value: "farrukhdjumayev",
    href: contact.socials.linkedin,
  },
  { label: "GitHub", value: "thefarrukhdev", href: contact.socials.github },
] as const;

function DarkShaderFlow(): ReactNode {
  const isDark = useIsDarkTheme();
  if (!isDark) return null;
  return <ShaderFlow scale={3} brightness={3} />;
}

export function ContactCard(): ReactNode {
  return (
    <section className="mx-auto my-12 hidden w-full max-w-275 px-6 sm:my-20 sm:px-10 dark:block">
      <FadeIn>
        <div className="border-foreground/8 bg-background relative w-full overflow-hidden rounded-4xl border p-1.5 shadow-sm">
          <div className="relative w-full overflow-hidden rounded-[1.6rem]">
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 opacity-45 dark:opacity-25"
              style={{
                WebkitMaskImage: CARD_FADE_MASK,
                maskImage: CARD_FADE_MASK,
              }}
            >
              <DarkShaderFlow />
            </div>

            <div className="relative grid gap-8 p-6 sm:gap-10 sm:p-7 md:grid-cols-[1.2fr_1fr] md:items-stretch md:gap-6 md:p-6">
              <div className="flex flex-col gap-5">
                <h2 className="text-foreground font-serif text-[2.25rem] leading-[1.05] font-medium tracking-tight sm:text-[2.75rem] lg:text-[3.25rem]">
                  {contact.heading}
                </h2>
                <p className="text-foreground/65 mb-2 max-w-[29ch] text-[18px] leading-[1.4] tracking-tight sm:text-[22px]">
                  {contact.subtitle}
                </p>
                <div className="mb-3">
                  <QuickContactForm />
                </div>
                <ContactCardCtas />
              </div>

              <div className="border-foreground/8 bg-background flex flex-col justify-between gap-6 rounded-[1.1rem] border p-5 sm:p-6">
                <ul className="divide-foreground/8 divide-y">
                  {CONTACT_LINKS.map((item) => (
                    <li key={item.label}>
                      <a
                        href={item.href}
                        {...(item.href.startsWith("http")
                          ? { target: "_blank", rel: "noopener noreferrer" }
                          : {})}
                        className="focus-ring group flex items-center justify-between gap-4 rounded-sm py-3.5"
                      >
                        <span className="min-w-0">
                          <span className="text-foreground/60 block text-[13px] tracking-tight">
                            {item.label}
                          </span>
                          <span className="text-foreground block truncate text-[16px] tracking-tight">
                            {item.value}
                          </span>
                        </span>
                        <ArrowUpRight
                          className="text-foreground/50 group-hover:text-foreground h-4 w-4 shrink-0 transition-colors"
                          aria-hidden="true"
                        />
                      </a>
                    </li>
                  ))}
                </ul>
                <p className="text-foreground/60 text-[13px] tracking-tight">
                  {contact.copyright}
                </p>
              </div>
            </div>
          </div>
        </div>
      </FadeIn>
    </section>
  );
}
