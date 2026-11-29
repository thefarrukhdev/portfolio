"use client";

import { ChevronDown } from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import { useState, type ReactNode } from "react";
import { experience as ENTRIES } from "@/lib/content";
import { EASE, useReducedMotion } from "@/lib/motion";
import { cn } from "@/lib/utils";
import {
  AboutBadgeLogo,
  DarkAboutSection,
  EDITORIAL_ROW_CLASS,
  EditorialAboutSection,
} from "./about-section-shell";

const COLLAPSED_COUNT = 3;
const ROW_HEIGHT = 64;
const ROW_GAP = 8;

export function Experience(): ReactNode {
  const [open, setOpen] = useState(false);
  const reducedMotion = useReducedMotion();
  const collapsedHeight =
    COLLAPSED_COUNT * ROW_HEIGHT + (COLLAPSED_COUNT - 1) * ROW_GAP;
  const hiddenCount = ENTRIES.length - COLLAPSED_COUNT;

  return (
    <DarkAboutSection
      title="Experience"
      cardClassName={cn(
        "relative overflow-hidden px-2 pt-2 sm:px-4 sm:pt-4",
        open ? "pb-2 sm:pb-4" : "pb-0"
      )}
    >
      <motion.div
        className="relative"
        initial={false}
        animate={{
          height: open || hiddenCount <= 0 ? "auto" : collapsedHeight,
        }}
        transition={
          reducedMotion ? { duration: 0.01 } : { duration: 0.5, ease: EASE }
        }
        style={{ overflow: "hidden" }}
      >
        <ul className="flex flex-col gap-2">
          {ENTRIES.map((entry) => (
            <li
              key={`${entry.company}-${entry.period}`}
              className="bg-background border-foreground/5 flex items-center gap-4 rounded-3xl border p-2"
              style={{ minHeight: ROW_HEIGHT }}
            >
              <AboutBadgeLogo
                slug={entry.slug}
                name={entry.company}
                brand={entry.brand}
              />
              <div className="flex min-w-0 flex-col">
                <span className="text-foreground text-[17px] font-semibold tracking-tight sm:text-[18px]">
                  {entry.company}
                </span>
                <span className="text-foreground/65 mt-0.5 text-[14px] tracking-tight sm:text-[15px]">
                  {entry.role}
                  <span className="text-foreground/30 mx-2">•</span>
                  <span className="text-foreground/55">{entry.period}</span>
                </span>
              </div>
            </li>
          ))}
        </ul>
      </motion.div>

      <AnimatePresence>
        {!open && hiddenCount > 0 && (
          <motion.div
            key="fade"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={reducedMotion ? { duration: 0.01 } : { duration: 0.25 }}
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-0 bottom-0"
            style={{
              height: ROW_HEIGHT,
              backdropFilter: "blur(10px)",
              WebkitBackdropFilter: "blur(10px)",
              maskImage:
                "linear-gradient(to bottom, transparent 0%, black 80%)",
              WebkitMaskImage:
                "linear-gradient(to bottom, transparent 0%, black 80%)",
            }}
          />
        )}
      </AnimatePresence>

      {hiddenCount > 0 && (
        <button
          type="button"
          onClick={() => setOpen((v) => !v)}
          aria-expanded={open}
          className={`focus-ring text-foreground flex w-full cursor-pointer items-center justify-center gap-1.5 bg-transparent text-[15px] font-medium tracking-tight ${
            open
              ? "relative mt-4"
              : "absolute inset-x-0 bottom-0 z-10 py-3 sm:py-4"
          }`}
        >
          {open ? "Show less" : `Show ${hiddenCount} more`}
          <motion.span
            animate={{ rotate: open ? 180 : 0 }}
            transition={reducedMotion ? { duration: 0.01 } : { duration: 0.25 }}
            className="inline-flex"
          >
            <ChevronDown className="h-4 w-4" aria-hidden="true" />
          </motion.span>
        </button>
      )}
    </DarkAboutSection>
  );
}

/**
 * Editorial Light Mode Experience section with unboxed hairline rows.
 */
export function ExperienceEditorial(): ReactNode {
  return (
    <EditorialAboutSection id="about-experience-heading" title="Experience">
      <ul>
        {ENTRIES.map((entry) => (
          <li
            key={`${entry.company}-${entry.period}`}
            className={EDITORIAL_ROW_CLASS}
          >
            <div className="flex min-w-0 flex-col gap-0.5">
              <span className="text-[18px] font-normal text-black/85">
                {entry.role}
              </span>
              <span className="text-[16px] text-black/55">{entry.company}</span>
            </div>
            <span className="shrink-0 text-[16px] text-black/40">
              {entry.period}
            </span>
          </li>
        ))}
      </ul>
    </EditorialAboutSection>
  );
}
