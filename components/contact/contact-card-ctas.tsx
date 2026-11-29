"use client";

import { ArrowRight } from "lucide-react";
import { LayoutGroup, motion } from "motion/react";
import Link from "next/link";
import type { ReactNode } from "react";

import { ContactButton } from "./contact-button";
import { contact } from "@/lib/content";
import { EASE } from "@/lib/motion";

export function ContactCardCtas(): ReactNode {
  return (
    <LayoutGroup>
      <motion.div
        layout
        transition={{ layout: { duration: 0.35, ease: EASE } }}
        className="mt-2 flex flex-wrap items-center gap-2.5 sm:flex-nowrap sm:gap-3"
      >
        <div className="shrink-0">
          <ContactButton />
        </div>

        <motion.div
          layout
          transition={{ layout: { duration: 0.35, ease: EASE } }}
          className="shrink-0"
        >
          <Link
            href={contact.cta.href}
            className="focus-ring group border-foreground/5 bg-background text-foreground hover:border-foreground/5 hover:text-foreground inline-flex shrink-0 cursor-pointer items-center gap-2 rounded-xl border px-4 py-2.5 text-xs font-medium whitespace-nowrap shadow-md/2 transition-colors sm:px-5 sm:text-sm"
          >
            {contact.cta.label}
            <ArrowRight
              className="h-4 w-4 shrink-0 transition-transform duration-300 group-hover:translate-x-0.5"
              aria-hidden="true"
            />
          </Link>
        </motion.div>
      </motion.div>
    </LayoutGroup>
  );
}
