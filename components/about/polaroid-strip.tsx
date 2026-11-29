"use client";

import { motion, useMotionValue, useSpring, useTransform } from "motion/react";
import { useRef, type ReactNode } from "react";
import { useIsDarkTheme } from "@/components/ui/use-is-mounted";
import { EASE, useReducedMotion } from "@/lib/motion";

type Polaroid = {
  id: string;
  rotate: number;
  label: string;
  gradient: string;
};

const PHOTOS: Polaroid[] = [
  {
    id: "a",
    rotate: -8,
    label: "React",
    gradient: "from-cyan-400 to-blue-500",
  },
  {
    id: "b",
    rotate: 6,
    label: "Next.js",
    gradient: "from-gray-700 to-gray-900",
  },
  {
    id: "c",
    rotate: -4,
    label: "TypeScript",
    gradient: "from-blue-500 to-blue-700",
  },
  {
    id: "d",
    rotate: 7,
    label: "Tailwind",
    gradient: "from-teal-400 to-cyan-500",
  },
  {
    id: "e",
    rotate: -6,
    label: "Redux",
    gradient: "from-purple-500 to-purple-700",
  },
  { id: "f", rotate: 5, label: "Git", gradient: "from-orange-500 to-red-500" },
];

function PolaroidCard({
  photo,
  index,
}: {
  photo: Polaroid;
  index: number;
}): ReactNode {
  const reducedMotion = useReducedMotion();
  const ref = useRef<HTMLDivElement | null>(null);
  const mx = useMotionValue(0);
  const my = useMotionValue(0);
  const sx = useSpring(mx, { stiffness: 220, damping: 18, mass: 0.6 });
  const sy = useSpring(my, { stiffness: 220, damping: 18, mass: 0.6 });
  const tx = useTransform(sx, (v) => `${v}px`);
  const ty = useTransform(sy, (v) => `${v}px`);

  const handleMove = (e: React.PointerEvent<HTMLDivElement>): void => {
    if (reducedMotion) return;
    const el = ref.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const cx = rect.left + rect.width / 2;
    const cy = rect.top + rect.height / 2;
    const dx = e.clientX - cx;
    const dy = e.clientY - cy;
    const max = 18;
    const k = 0.25;
    mx.set(Math.max(-max, Math.min(max, dx * k)));
    my.set(Math.max(-max, Math.min(max, dy * k)));
  };

  const handleLeave = (): void => {
    mx.set(0);
    my.set(0);
  };

  return (
    <motion.div
      ref={ref}
      onPointerMove={handleMove}
      onPointerLeave={handleLeave}
      initial={
        reducedMotion ? false : { opacity: 0, y: -120, filter: "blur(18px)" }
      }
      animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
      transition={
        reducedMotion
          ? { duration: 0.01 }
          : {
              duration: 0.9,
              delay: 0.05 + index * 0.08,
              ease: EASE,
            }
      }
      style={{
        x: tx,
        y: ty,
        rotate: photo.rotate,
      }}
      className="relative aspect-3/4 w-[clamp(6rem,11vw,9rem)] shrink-0 overflow-hidden rounded-2xl border-6 border-neutral-300/40 bg-white p-1.5 dark:border-white/15 dark:bg-neutral-900"
    >
      <div
        className={`relative flex h-full w-full items-center justify-center overflow-hidden rounded-xl bg-linear-to-br ${photo.gradient}`}
      >
        <span className="text-sm font-semibold tracking-tight text-white drop-shadow">
          {photo.label}
        </span>
      </div>
    </motion.div>
  );
}

export function PolaroidStrip(): ReactNode {
  const isDark = useIsDarkTheme();

  if (!isDark) {
    return (
      <div aria-hidden="true" className="h-[clamp(8rem,15vw,12rem)] w-full" />
    );
  }

  return (
    <div className="flex w-full flex-wrap items-start justify-center gap-1 px-4 sm:gap-1.5 sm:px-8">
      {PHOTOS.map((photo, i) => (
        <PolaroidCard key={photo.id} photo={photo} index={i} />
      ))}
    </div>
  );
}
