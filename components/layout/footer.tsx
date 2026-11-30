import type { ReactNode } from "react";

import { FadeIn } from "@/components/ui/motion-primitives";
import { contact } from "@/lib/content";

/**
 * Minimal editorial footer displayed in light mode only.
 */
export function LightFooter(): ReactNode {
  return (
    <footer className="block w-full dark:hidden">
      <div className="mx-auto flex h-20 max-w-[1040px] items-center justify-center px-5 sm:px-10">
        <FadeIn delay={0.28} duration={0.45} y={6}>
          <p className="text-[16px] text-black/50">{contact.copyright}</p>
        </FadeIn>
      </div>
    </footer>
  );
}
