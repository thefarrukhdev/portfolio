"use client";

import { useTheme } from "next-themes";
import { useSyncExternalStore } from "react";

const emptySubscribe = () => () => {};

/**
 * Returns `false` during SSR and initial hydration, and `true` after client mount.
 */
export function useIsMounted(): boolean {
  return useSyncExternalStore(
    emptySubscribe,
    () => true,
    () => false
  );
}

/**
 * Returns `true` only after client mount when the resolved theme is `"dark"`.
 * Returns `false` during SSR and initial hydration to avoid hydration mismatches.
 */
export function useIsDarkTheme(): boolean {
  const mounted = useIsMounted();
  const { resolvedTheme } = useTheme();
  return mounted && resolvedTheme === "dark";
}
