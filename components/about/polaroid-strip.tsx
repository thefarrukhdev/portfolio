"use client";

import { motion, useMotionValue, useSpring, useTransform } from "motion/react";
import Image from "next/image";
import Link from "next/link";
import { useRef, type PointerEvent, type ReactNode } from "react";

import { projects, type Project } from "@/lib/content";
import { EASE, useReducedMotion } from "@/lib/motion";

const ROTATIONS = [-5, 3, -3, 5] as const;
const MAX_OFFSET = 18;
const POINTER_PULL = 0.25;
const SPRING = { stiffness: 220, damping: 18, mass: 0.6 } as const;

function clampOffset(value: number): number {
  return Math.max(-MAX_OFFSET, Math.min(MAX_OFFSET, value * POINTER_PULL));
}

function PolaroidCard({
  project,
  index,
}: {
  project: Project;
  index: number;
}): ReactNode {
  const reducedMotion = useReducedMotion();
  const ref = useRef<HTMLDivElement | null>(null);
  const offsetX = useMotionValue(0);
  const offsetY = useMotionValue(0);
  const springX = useSpring(offsetX, SPRING);
  const springY = useSpring(offsetY, SPRING);
  const x = useTransform(springX, (v) => `${v}px`);
  const y = useTransform(springY, (v) => `${v}px`);

  const handleMove = (event: PointerEvent<HTMLDivElement>): void => {
    if (reducedMotion || !ref.current) return;
    const rect = ref.current.getBoundingClientRect();
    offsetX.set(clampOffset(event.clientX - (rect.left + rect.width / 2)));
    offsetY.set(clampOffset(event.clientY - (rect.top + rect.height / 2)));
  };

  const handleLeave = (): void => {
    offsetX.set(0);
    offsetY.set(0);
  };

  return (
    <motion.div
      initial={reducedMotion ? false : { opacity: 0, y: -60 }}
      animate={{ opacity: 1, y: 0 }}
      transition={
        reducedMotion
          ? { duration: 0.01 }
          : { duration: 0.8, delay: 0.05 + index * 0.08, ease: EASE }
      }
      className="w-[calc(50%-0.5rem)] max-w-[15rem] md:w-[15rem]"
    >
      <motion.div
        ref={ref}
        onPointerMove={handleMove}
        onPointerLeave={handleLeave}
        style={{ x, y, rotate: ROTATIONS[index % ROTATIONS.length] ?? 0 }}
      >
        <Link
          href={`/projects/${project.id}`}
          className="focus-ring block rounded-2xl border border-white/15 bg-neutral-900 p-2 transition-colors hover:border-white/35"
        >
          <span className="relative block aspect-[16/10] overflow-hidden rounded-[10px]">
            <Image
              src={project.cover.src}
              alt=""
              fill
              sizes="240px"
              className="object-cover"
              draggable={false}
            />
          </span>
          <span className="block px-1 pt-2.5 pb-1 text-[14px] font-medium tracking-tight text-white/85">
            {project.name}
          </span>
        </Link>
      </motion.div>
    </motion.div>
  );
}

/**
 * Dark-mode About header: tilted screenshots that link to the case studies.
 */
export function PolaroidStrip(): ReactNode {
  return (
    <div className="flex w-full flex-wrap items-start justify-center gap-4 px-6 md:flex-nowrap md:gap-3">
      {projects.map((project, index) => (
        <PolaroidCard key={project.id} project={project} index={index} />
      ))}
    </div>
  );
}
