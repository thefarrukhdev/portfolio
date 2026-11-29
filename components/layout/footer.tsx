import type { ReactNode } from "react";

import { contact } from "@/lib/content";

/**
 * Minimal editorial footer displayed in light mode only.
 */
export function LightFooter(): ReactNode {
  return (
    <footer className="block w-full dark:hidden">
      <div className="mx-auto flex h-20 max-w-[1040px] items-center justify-center px-5 sm:px-10">
        <p className="text-[16px] text-black/50">{contact.copyright}</p>
      </div>
    </footer>
  );
}
