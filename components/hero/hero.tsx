"use client";

import { DrumFace } from "@/components/layout/drum-face";
import dynamic from "next/dynamic";
import Image from "next/image";
import type { ReactNode } from "react";

import { FadeIn, ScaleUnblur } from "@/components/ui/motion-primitives";
import { useIsDarkTheme } from "@/components/ui/use-is-mounted";
import { brandName, contact, hero } from "@/lib/content";
import { HeroCtas, LightHeroCtas } from "./hero-ctas";

function PortraitFallback(): ReactNode {
  return (
    <Image
      src={hero.portrait.src}
      alt={hero.portrait.alt}
      fill
      sizes="(min-width: 768px) 420px, 100vw"
      draggable={false}
      className="object-cover grayscale select-none"
    />
  );
}

const PortraitMorph = dynamic(
  () => import("./portrait-morph").then((m) => m.PortraitMorph),
  {
    ssr: false,
    loading: () => <PortraitFallback />,
  }
);

function DarkPortrait(): ReactNode {
  const isDark = useIsDarkTheme();
  if (!isDark) {
    return <PortraitFallback />;
  }
  return <PortraitMorph srcA={hero.portrait.src} alt={hero.portrait.alt} />;
}

function GithubSolidIcon(): ReactNode {
  return (
    <svg
      viewBox="0 0 24 24"
      className="h-[22px] w-[22px] fill-current"
      aria-hidden="true"
    >
      <path d="M12 .297c-6.63 0-12 5.373-12 12 0 5.303 3.438 9.8 8.205 11.385.6.113.82-.258.82-.577 0-.285-.01-1.04-.015-2.04-3.338.724-4.042-1.61-4.042-1.61C4.422 18.07 3.633 17.7 3.633 17.7c-1.087-.744.084-.729.084-.729 1.205.084 1.838 1.236 1.838 1.236 1.07 1.835 2.809 1.305 3.495.998.108-.776.417-1.305.76-1.605-2.665-.3-5.466-1.332-5.466-5.93 0-1.31.465-2.38 1.235-3.22-.135-.303-.54-1.523.105-3.176 0 0 1.005-.322 3.3 1.23.96-.267 1.98-.399 3-.405 1.02.006 2.04.138 3 .405 2.28-1.552 3.285-1.23 3.285-1.23.645 1.653.24 2.873.12 3.176.765.84 1.23 1.91 1.23 3.22 0 4.61-2.805 5.625-5.475 5.92.42.36.81 1.096.81 2.22 0 1.606-.015 2.896-.015 3.286 0 .315.21.69.825.57C20.565 22.092 24 17.592 24 12.297c0-6.627-5.373-12-12-12" />
    </svg>
  );
}

function LinkedInSolidIcon(): ReactNode {
  return (
    <svg
      viewBox="0 0 24 24"
      className="h-[22px] w-[22px] fill-current"
      aria-hidden="true"
    >
      <path d="M20.447 20.452h-3.554v-5.569c0-1.328-.027-3.037-1.852-3.037-1.853 0-2.136 1.445-2.136 2.939v5.667H9.351V9h3.414v1.561h.046c.477-.9 1.637-1.85 3.37-1.85 3.601 0 4.267 2.37 4.267 5.455v6.286zM5.337 7.433a2.062 2.062 0 0 1-2.063-2.065 2.064 2.064 0 1 1 2.063 2.065zm1.782 13.019H3.555V9h3.564v11.452zM22.225 0H1.771C.792 0 0 .774 0 1.729v20.542C0 23.227.792 24 1.771 24h20.451C23.2 24 24 23.227 24 22.271V1.729C24 .774 23.2 0 22.222 0h.003z" />
    </svg>
  );
}

function MailSolidIcon(): ReactNode {
  return (
    <svg
      viewBox="0 0 24 24"
      className="h-[22px] w-[22px] fill-current"
      aria-hidden="true"
    >
      <path d="M20 4H4c-1.1 0-2 .9-2 2v12c0 1.1.9 2 2 2h16c1.1 0 2-.9 2-2V6c0-1.1-.9-2-2-2zm0 4-8 5-8-5V6l8 5 8-5v2z" />
    </svg>
  );
}

function TelegramSolidIcon(): ReactNode {
  return (
    <svg
      viewBox="0 0 16 16"
      className="h-[22px] w-[22px] fill-current"
      aria-hidden="true"
    >
      <path d="M16 8A8 8 0 1 1 0 8a8 8 0 0 1 16 0zM8.287 5.906c-.778.324-2.334.994-4.666 2.01-.378.15-.577.298-.595.442-.03.243.275.339.69.47l.175.055c.408.133.958.288 1.243.294.26.006.549-.1.868-.32 2.179-1.471 3.304-2.214 3.374-2.23.05-.012.12-.026.166.016.047.041.042.12.037.141-.03.129-1.227 1.241-1.846 1.817-.193.18-.33.307-.358.336a8.154 8.154 0 0 1-.188.186c-.38.366-.664.64.015 1.088.327.216.589.393.85.571.284.194.568.387.936.629.093.06.183.125.27.187.331.236.63.448.997.414.214-.02.435-.22.547-.82.265-1.417.786-4.486.906-5.751a1.426 1.426 0 0 0-.013-.315.337.337 0 0 0-.114-.217.526.526 0 0 0-.31-.093c-.3.005-.763.166-2.984 1.09z" />
    </svg>
  );
}

const LIGHT_SOCIALS = [
  {
    href: contact.socials.github,
    label: "GitHub",
    icon: GithubSolidIcon,
    external: true,
  },
  {
    href: contact.socials.linkedin,
    label: "LinkedIn",
    icon: LinkedInSolidIcon,
    external: true,
  },
  {
    href: contact.socials.telegram,
    label: "Telegram",
    icon: TelegramSolidIcon,
    external: true,
  },
  {
    href: contact.socials.email,
    label: "Email",
    icon: MailSolidIcon,
    external: false,
  },
] as const;

export function Hero(): ReactNode {
  return (
    <>
      <section className="flex min-h-[calc(100vh-80px)] w-full items-center pt-20 dark:hidden">
        <div className="mx-auto w-full max-w-[1040px] px-5 py-8 md:px-10">
          <div className="max-w-[700px]">
            <div className="mb-[35px] flex flex-wrap items-center">
              <FadeIn
                duration={0.45}
                y={10}
                className="mb-[15px] shrink-0 md:mr-[40px] md:mb-0"
              >
                <Image
                  src={hero.portrait.src}
                  alt={hero.portrait.alt}
                  width={140}
                  height={140}
                  priority
                  className="h-[100px] w-[100px] rounded-full object-cover md:h-[140px] md:w-[140px]"
                />
              </FadeIn>

              <div className="w-full md:w-auto">
                <FadeIn delay={0.06} duration={0.45} y={10}>
                  <h1 className="mb-[3px] text-[30px] leading-[1.2] font-bold tracking-normal text-black/85 md:text-[45px]">
                    {brandName}
                  </h1>
                  <p className="text-[25px] leading-[1.2] font-normal text-black/50 md:text-[31.5px]">
                    {contact.role}
                  </p>
                </FadeIn>
                <FadeIn
                  delay={0.12}
                  duration={0.45}
                  y={8}
                  className="mt-[15px] flex items-center gap-[15px] text-black"
                >
                  {LIGHT_SOCIALS.map(
                    ({ href, label, icon: Icon, external }) => (
                      <a
                        key={label}
                        href={href}
                        aria-label={label}
                        {...(external
                          ? { target: "_blank", rel: "noopener noreferrer" }
                          : {})}
                        className="focus-ring transition-opacity duration-150 hover:opacity-80"
                      >
                        <Icon />
                      </a>
                    )
                  )}
                </FadeIn>
              </div>
            </div>

            <FadeIn delay={0.18} duration={0.45} y={10}>
              <p className="mb-[24px] max-w-[52ch] text-[20px] leading-[1.5] tracking-[0.4px] text-black/75">
                {hero.shortTagline}
              </p>
            </FadeIn>

            <FadeIn delay={0.24} duration={0.45} y={10}>
              <LightHeroCtas />
            </FadeIn>
          </div>
        </div>
      </section>

      <section className="relative hidden w-full dark:block">
        <div className="mx-auto w-full max-w-275 px-6 pt-44 pb-24 sm:px-10 sm:pt-56 sm:pb-32">
          <div className="grid grid-cols-1 items-center gap-8 md:grid-cols-2 md:gap-8">
            <FadeIn className="flex flex-col gap-4">
              <DrumFace>
                <p className="text-foreground text-[20px] leading-tight font-medium tracking-tight">
                  {hero.greeting}
                  <span aria-hidden="true" className="mx-0.5">
                    {hero.greetingEmoji}
                  </span>
                  , {hero.name}
                </p>
              </DrumFace>

              <DrumFace>
                <h1 className="text-foreground text-[2.2rem] leading-[1.05] font-medium tracking-tight sm:text-[2.75rem] md:text-[2.5rem] lg:text-[3.65rem]">
                  {hero.headingLines.map((line) => (
                    <span key={line} className="block">
                      {line}
                    </span>
                  ))}
                </h1>
              </DrumFace>

              <DrumFace>
                <p className="text-foreground/65 max-w-[34ch] text-[22px] leading-[1.4] tracking-tight">
                  {hero.tagline}
                </p>
              </DrumFace>

              <DrumFace>
                <HeroCtas />
              </DrumFace>
            </FadeIn>

            <DrumFace>
              <ScaleUnblur className="flex justify-stretch md:justify-end">
                <div className="border-foreground/8 bg-background relative aspect-square w-full overflow-hidden rounded-4xl border p-1.5 shadow-sm md:max-w-105">
                  <div className="relative h-full w-full overflow-hidden rounded-[1.6rem]">
                    <DarkPortrait />
                  </div>
                </div>
              </ScaleUnblur>
            </DrumFace>
          </div>
        </div>
      </section>
    </>
  );
}
