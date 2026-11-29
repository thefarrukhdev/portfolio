"use client";

import { Github, Linkedin, Mail, type LucideIcon } from "lucide-react";
import dynamic from "next/dynamic";
import Link from "next/link";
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

interface SocialItem {
  readonly href: string;
  readonly label: string;
  readonly icon: LucideIcon;
}

const SOCIAL_ITEMS: readonly SocialItem[] = [
  { href: contact.socials.email, label: "Email", icon: Mail },
  { href: contact.socials.linkedin, label: "LinkedIn", icon: Linkedin },
  { href: contact.socials.github, label: "GitHub", icon: Github },
];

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

              <div className="border-foreground/8 bg-background flex flex-col items-center justify-center gap-6 rounded-[1.1rem] border p-6 sm:p-8">
                <div className="flex items-center gap-3 opacity-75">
                  {SOCIAL_ITEMS.map((item) => (
                    <SocialIcon
                      key={item.label}
                      href={item.href}
                      label={item.label}
                      icon={item.icon}
                    />
                  ))}
                </div>
                <div className="flex flex-col items-center gap-1 text-center">
                  <p className="text-foreground/70 text-[13px] tracking-tight">
                    {contact.copyright}
                  </p>
                  <p className="text-foreground/45 text-[12px] tracking-tight">
                    {contact.role}
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </FadeIn>
    </section>
  );
}

function SocialIcon({
  href,
  label,
  icon: Icon,
}: {
  href: string;
  label: string;
  icon: LucideIcon;
}): ReactNode {
  const isExternal = href.startsWith("http");
  const props = isExternal
    ? { target: "_blank", rel: "noopener noreferrer" }
    : {};
  return (
    <Link
      href={href}
      aria-label={label}
      className="border-foreground/8 hover:border-foreground/15 focus-ring bg-background text-foreground/70 hover:text-foreground hover:bg-foreground/4 inline-flex h-11 w-11 items-center justify-center rounded-xl border transition-colors"
      {...props}
    >
      <Icon className="h-4 w-4" strokeWidth={2.2} aria-hidden="true" />
    </Link>
  );
}
