"use client";

import { AnimatePresence, motion } from "motion/react";
import { Mail, MessageSquare } from "lucide-react";
import { useEffect, useRef, useState, type ReactNode } from "react";

import { useContact } from "./contact-context";
import { StarBorder } from "@/components/ui/star-border";
import { useIsDarkTheme } from "@/components/ui/use-is-mounted";
import { EASE } from "@/lib/motion";

export function ContactButton(): ReactNode {
  const [open, setOpen] = useState(false);
  const closeTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const { openContact } = useContact();
  const isDark = useIsDarkTheme();

  const handleMouseEnter = () => {
    if (closeTimeoutRef.current) {
      clearTimeout(closeTimeoutRef.current);
      closeTimeoutRef.current = null;
    }
    setOpen(true);
  };

  const handleMouseLeave = () => {
    if (closeTimeoutRef.current) {
      clearTimeout(closeTimeoutRef.current);
    }
    closeTimeoutRef.current = setTimeout(() => {
      closeTimeoutRef.current = null;
      setOpen(false);
    }, 200);
  };

  useEffect(() => {
    return () => {
      if (closeTimeoutRef.current) {
        clearTimeout(closeTimeoutRef.current);
        closeTimeoutRef.current = null;
      }
    };
  }, []);

  return (
    <StarBorder
      as={motion.button}
      onClick={openContact}
      onMouseEnter={handleMouseEnter}
      onMouseLeave={handleMouseLeave}
      onFocus={() => {
        if (closeTimeoutRef.current) {
          clearTimeout(closeTimeoutRef.current);
          closeTimeoutRef.current = null;
        }
        setOpen(true);
      }}
      onBlur={() => setOpen(false)}
      aria-label="Open contact form"
      layout
      transition={{ layout: { duration: 0.35, ease: EASE } }}
      radius={12}
      thickness={1.2}
      duration={4}
      glow={0.55}
      stars={1}
      hover="lap"
      clickPulse={true}
      color={isDark ? "#ffffff" : "#0a0a0a"}
      trailColor={isDark ? "rgba(255, 255, 255, 0.7)" : "rgba(10, 10, 10, 0.7)"}
      className="focus-ring relative inline-flex h-11 items-center justify-center px-4 text-sm font-medium shadow-sm transition-opacity select-none [--star-border-surface:#ffffff] [--star-border-text:#09090b] [--star-border-track:rgba(10,10,10,0.1)] hover:opacity-95 sm:px-5 dark:[--star-border-surface:#09090b] dark:[--star-border-text:#fafafa] dark:[--star-border-track:rgba(255,255,255,0.12)]"
    >
      <motion.span
        layout="position"
        className="relative inline-flex items-center overflow-hidden"
      >
        <AnimatePresence initial={false} mode="popLayout">
          {open ? (
            <motion.span
              key="send"
              layout="position"
              initial={{ opacity: 0, y: 14, filter: "blur(4px)" }}
              animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
              exit={{ opacity: 0, y: -14, filter: "blur(4px)" }}
              transition={{ duration: 0.28, ease: EASE }}
              className="inline-flex items-center gap-2 whitespace-nowrap"
            >
              <MessageSquare className="h-4 w-4 shrink-0" aria-hidden="true" />
              <span>Leave a message</span>
            </motion.span>
          ) : (
            <motion.span
              key="contact"
              layout="position"
              initial={{ opacity: 0, y: 14, filter: "blur(4px)" }}
              animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
              exit={{ opacity: 0, y: -14, filter: "blur(4px)" }}
              transition={{ duration: 0.28, ease: EASE }}
              className="inline-flex items-center gap-2 whitespace-nowrap"
            >
              <Mail className="h-4 w-4 shrink-0" aria-hidden="true" />
              <span>Contact</span>
            </motion.span>
          )}
        </AnimatePresence>
      </motion.span>
    </StarBorder>
  );
}
