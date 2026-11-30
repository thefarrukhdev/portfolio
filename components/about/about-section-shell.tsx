import Image from "next/image";
import type { ReactNode } from "react";
import { FadeIn } from "@/components/ui/motion-primitives";
import { cn } from "@/lib/utils";

/**
 * Shared hairline row layout for editorial Light Mode About list items.
 */
export const EDITORIAL_ROW_CLASS =
  "flex flex-col gap-1 border-t border-[#eee] py-[16px] last:border-b sm:flex-row sm:items-baseline sm:justify-between sm:gap-4";

export type DarkAboutSectionProps = {
  title: string;
  headerRight?: ReactNode | undefined;
  children: ReactNode;
  cardClassName?: string | undefined;
};

/**
 * Shared Dark Mode About section wrapper with heading, optional header slot, and rounded card shell.
 */
export function DarkAboutSection({
  title,
  headerRight,
  children,
  cardClassName,
}: DarkAboutSectionProps): ReactNode {
  return (
    <div className="flex flex-col gap-3">
      {headerRight ? (
        <div className="flex items-center justify-between gap-3">
          <h3 className="text-foreground text-[15px] font-semibold tracking-tight">
            {title}
          </h3>
          {headerRight}
        </div>
      ) : (
        <h3 className="text-foreground text-[15px] font-semibold tracking-tight">
          {title}
        </h3>
      )}
      <div
        className={cn(
          "border-foreground/5 bg-foreground/2 dark:bg-foreground/5 rounded-4xl border p-2 sm:p-4",
          cardClassName
        )}
      >
        {children}
      </div>
    </div>
  );
}

export type EditorialAboutSectionProps = {
  id: string;
  title: string;
  headingClassName?: string | undefined;
  children: ReactNode;
};

/**
 * Shared Light Mode editorial About section with accessible heading landmark.
 */
export function EditorialAboutSection({
  id,
  title,
  headingClassName,
  children,
}: EditorialAboutSectionProps): ReactNode {
  return (
    <section aria-labelledby={id}>
      <FadeIn duration={0.45} y={10} inView>
        <h2
          id={id}
          className={cn(
            "mb-4 text-[22px] font-bold text-[#212529]",
            headingClassName
          )}
        >
          {title}
        </h2>
        {children}
      </FadeIn>
    </section>
  );
}

export type AboutBadgeLogoProps = {
  slug?: string | undefined;
  name: string;
  brand?: string | undefined;
};

/**
 * Square 48x48 rounded badge rendering a SimpleIcons SVG or fallback monogram initial.
 */
export function AboutBadgeLogo({
  slug,
  name,
  brand,
}: AboutBadgeLogoProps): ReactNode {
  const initial = name.charAt(0);
  const hasBrand = brand !== undefined;

  return (
    <span
      className={cn(
        "inline-flex h-12 w-12 shrink-0 items-center justify-center rounded-[14px]",
        hasBrand
          ? "ring-foreground/8 bg-white ring-1 dark:ring-white/10"
          : "border-foreground/15 border"
      )}
      aria-hidden="true"
      style={hasBrand && !slug ? { backgroundColor: brand } : undefined}
    >
      {slug ? (
        <Image
          src={`https://cdn.simpleicons.org/${slug}`}
          alt=""
          width={24}
          height={24}
          unoptimized
          className="h-6 w-6"
          draggable={false}
        />
      ) : (
        <span
          className={cn(
            "text-[18px] font-semibold tracking-tight",
            hasBrand ? "text-white" : "text-foreground/60"
          )}
        >
          {initial}
        </span>
      )}
    </span>
  );
}
