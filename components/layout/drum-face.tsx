"use client";

import { useEffect, useRef, type ReactNode } from "react";

import { useIsDarkTheme } from "@/components/ui/use-is-mounted";
import { features } from "@/lib/config";
import { useReducedMotion } from "@/lib/motion";
import { addDrumFace } from "./drum-engine";

/**
 * A piece of the page that lies on the scroll drum (dark theme only). Keep
 * faces small and never nest them: a tilted parent would skew the measurement.
 */
export function DrumFace({
  children,
  className,
}: {
  children: ReactNode;
  className?: string;
}): ReactNode {
  const reducedMotion = useReducedMotion();
  const isDark = useIsDarkTheme();
  const outerRef = useRef<HTMLDivElement>(null);
  const innerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const outer = outerRef.current;
    const inner = innerRef.current;
    const enabled = features.drumScroll && isDark && !reducedMotion;
    if (!enabled || !outer || !inner) return;
    return addDrumFace({ outer, inner });
  }, [isDark, reducedMotion]);

  return (
    <div ref={outerRef} className={className}>
      {/* flow-root keeps child margins inside, so both boxes always match. */}
      <div ref={innerRef} className="flow-root">
        {children}
      </div>
    </div>
  );
}
