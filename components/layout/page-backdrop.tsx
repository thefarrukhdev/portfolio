"use client";

import dynamic from "next/dynamic";
import type { ReactNode } from "react";

import { useIsDarkTheme } from "@/components/ui/use-is-mounted";

const ShaderFlow = dynamic(
  () => import("@/components/shaders/shader-flow").then((m) => m.ShaderFlow),
  { ssr: false }
);

/**
 * Top ambient WebGL backdrop rendered exclusively in dark mode after mount.
 */
export function PageBackdrop(): ReactNode {
  const isDark = useIsDarkTheme();

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none absolute inset-x-0 top-0 -z-10 hidden h-225 overflow-hidden dark:block"
    >
      <div className="absolute inset-0 opacity-50 md:opacity-100">
        {isDark ? (
          <ShaderFlow brightness={3} iterations={10} flowSpeed={[0, 0.1]} />
        ) : null}
      </div>
    </div>
  );
}
