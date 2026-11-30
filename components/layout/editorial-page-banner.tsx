import type { ReactNode } from "react";

import { FadeIn } from "@/components/ui/motion-primitives";

/**
 * Light-mode editorial page banner matching the azimjon.com section title band.
 */
export function EditorialPageBanner({ title }: { title: string }): ReactNode {
  return (
    <section className="mb-5 block border-b border-black/5 bg-[#fafafc] pt-20 dark:hidden">
      <div className="mx-auto w-full max-w-[1040px] px-5 md:px-10">
        <div className="border-t border-black/5 py-5">
          <FadeIn duration={0.45} y={8}>
            <h1 className="text-center text-[34px] leading-[1.2] font-normal tracking-[2px] text-[#212529] uppercase md:text-[45px]">
              {title}
            </h1>
          </FadeIn>
        </div>
      </div>
    </section>
  );
}
