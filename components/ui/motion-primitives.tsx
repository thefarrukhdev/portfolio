"use client";

import { motion } from "motion/react";
import type { ReactNode } from "react";

import { EASE, useReducedMotion } from "@/lib/motion";

const IN_VIEW_VIEWPORT = { once: true, amount: 0.08 } as const;

export function FadeIn({
  children,
  delay = 0,
  duration = 0.8,
  y = 12,
  inView = false,
  className,
}: {
  children: ReactNode;
  delay?: number;
  duration?: number;
  y?: number;
  inView?: boolean;
  className?: string;
}): ReactNode {
  const reducedMotion = useReducedMotion();
  const initialState = reducedMotion ? { opacity: 0 } : { opacity: 0, y };
  const targetState = { opacity: 1, y: 0 };
  const transition = reducedMotion
    ? { duration: 0.01 }
    : { duration, delay, ease: EASE };

  if (inView) {
    return (
      <motion.div
        initial={initialState}
        whileInView={targetState}
        viewport={IN_VIEW_VIEWPORT}
        transition={transition}
        className={className}
      >
        {children}
      </motion.div>
    );
  }

  return (
    <motion.div
      initial={initialState}
      animate={targetState}
      transition={transition}
      className={className}
    >
      {children}
    </motion.div>
  );
}

export function ScaleUnblur({
  children,
  delay = 0,
  duration = 1,
  className,
}: {
  children: ReactNode;
  delay?: number;
  duration?: number;
  className?: string;
}): ReactNode {
  const reducedMotion = useReducedMotion();

  return (
    <motion.div
      initial={
        reducedMotion
          ? { opacity: 0 }
          : { opacity: 0, scale: 0.7, filter: "blur(20px)" }
      }
      animate={{ opacity: 1, scale: 1, filter: "blur(0px)" }}
      transition={
        reducedMotion ? { duration: 0.01 } : { duration, delay, ease: EASE }
      }
      style={{ transformOrigin: "center" }}
      className={className}
    >
      {children}
    </motion.div>
  );
}
