"use client";

import { ArrowRight } from "lucide-react";
import { LayoutGroup, motion } from "motion/react";
import Link from "next/link";
import type { ReactNode } from "react";

import { ContactButton } from "@/components/contact/contact-button";
import { useContact } from "@/components/contact/contact-context";
import { Magnet } from "@/components/ui/magnet";
import { hero } from "@/lib/content";
import { EASE } from "@/lib/motion";

export function HeroCtas(): ReactNode {
  return (
    <LayoutGroup>
      <motion.div
        layout
        transition={{ layout: { duration: 0.35, ease: EASE } }}
        className="mt-2 flex flex-wrap items-center gap-2.5 sm:flex-nowrap sm:gap-3"
      >
        <div className="shrink-0">
          <Magnet padding={30} magnetStrength={2}>
            <ContactButton />
          </Magnet>
        </div>

        <motion.div
          layout
          transition={{ layout: { duration: 0.35, ease: EASE } }}
          className="flex shrink-0 items-center gap-2.5 sm:gap-3"
        >
          <Magnet padding={30} magnetStrength={2}>
            <Link
              href={hero.ctas.primary.href}
              className="border-foreground/5 focus-ring group bg-background text-foreground hover:bg-foreground/4 inline-flex shrink-0 cursor-pointer items-center gap-2 rounded-xl border px-4 py-2.5 text-xs font-medium whitespace-nowrap shadow-2xl transition-colors sm:px-5 sm:text-sm"
            >
              {hero.ctas.primary.label}
              <ArrowRight
                className="h-4 w-4 shrink-0 transition-transform duration-300 group-hover:translate-x-0.5"
                aria-hidden="true"
              />
            </Link>
          </Magnet>

          <Magnet padding={30} magnetStrength={2}>
            <a
              href={hero.ctas.resume.href}
              download="Farrukh_Resume.pdf"
              className="border-foreground/8 focus-ring bg-background text-foreground/70 hover:text-foreground hover:bg-foreground/4 inline-flex shrink-0 cursor-pointer items-center gap-2 rounded-xl border px-4 py-2.5 text-xs font-medium whitespace-nowrap transition-colors sm:px-5 sm:text-sm"
            >
              {hero.ctas.resume.label}
            </a>
          </Magnet>
        </motion.div>
      </motion.div>
    </LayoutGroup>
  );
}

export function LightHeroCtas(): ReactNode {
  const { openContact } = useContact();

  return (
    <div className="flex flex-wrap items-center gap-[18px]">
      <Link
        href={hero.ctas.primary.href}
        className="focus-ring inline-flex items-center justify-center rounded-[4.5px] border border-[#1e90ff] bg-[#1e90ff] px-[30px] py-[6.75px] text-[18px] leading-[27px] font-semibold text-white shadow-[0_5px_10px_0_rgba(0,0,0,0.15)] transition-opacity duration-150 hover:opacity-90"
      >
        {hero.ctas.primary.label}
      </Link>

      <button
        type="button"
        onClick={openContact}
        className="focus-ring inline-flex cursor-pointer items-center justify-center rounded-[4.5px] border border-[#1e90ff] bg-transparent px-[30px] py-[6.75px] text-[18px] leading-[27px] font-semibold text-[#1e90ff] transition-opacity duration-150 hover:opacity-85"
      >
        Contact
      </button>

      <a
        href={hero.ctas.resume.href}
        target="_blank"
        rel="noopener noreferrer"
        className="focus-ring rounded-sm text-[18px] leading-[27px] font-semibold text-[#0069d9] transition-opacity duration-150 hover:opacity-80"
      >
        {hero.ctas.resume.label}
      </a>
    </div>
  );
}
