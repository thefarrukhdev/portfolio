"use client";

import { useEffect, useRef, type CSSProperties, type ReactNode } from "react";

/*
 * Entrance animations are CSS (see `[data-enter]` in globals.css), so the
 * server-rendered page is readable without waiting for JavaScript.
 */

/**
 * Holds back an element that is still below the screen and lets it animate in on
 * arrival. Returns the cleanup, if it had to hold anything.
 */
function revealOnScroll(element: HTMLElement): (() => void) | undefined {
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  // Anything already on screen has been seen: hiding it now would be a blink.
  if (element.getBoundingClientRect().top < window.innerHeight) return;

  const release = (): void => {
    delete element.dataset.waiting;
  };
  const observer = new IntersectionObserver(
    ([entry]) => {
      if (!entry?.isIntersecting) return;
      release();
      observer.disconnect();
    },
    { threshold: 0.08 }
  );
  element.dataset.waiting = "";
  observer.observe(element);

  return () => {
    observer.disconnect();
    release();
  };
}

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
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!inView || !ref.current) return;
    return revealOnScroll(ref.current);
  }, [inView]);

  const style = {
    "--enter-delay": `${delay}s`,
    "--enter-duration": `${duration}s`,
    "--enter-y": `${y}px`,
  } as CSSProperties;

  return (
    <div ref={ref} data-enter="fade" className={className} style={style}>
      {children}
    </div>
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
  const style = {
    "--enter-delay": `${delay}s`,
    "--enter-duration": `${duration}s`,
  } as CSSProperties;

  return (
    <div data-enter="unblur" className={className} style={style}>
      {children}
    </div>
  );
}
