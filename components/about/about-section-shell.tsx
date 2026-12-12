import { ArrowRight } from "lucide-react";
import Link from "next/link";
import type { ReactNode } from "react";

import { FadeIn } from "@/components/ui/motion-primitives";
import type { AboutEntry } from "@/lib/content";
import { cn } from "@/lib/utils";

export type DarkAboutSectionProps = {
  title: string;
  children: ReactNode;
  cardClassName?: string | undefined;
};

/**
 * Dark Mode About section: heading plus a rounded card shell.
 */
export function DarkAboutSection({
  title,
  children,
  cardClassName,
}: DarkAboutSectionProps): ReactNode {
  return (
    <section className="flex flex-col gap-3">
      <h2 className="text-foreground text-[17px] font-semibold tracking-tight">
        {title}
      </h2>
      <div
        className={cn(
          "border-foreground/8 bg-foreground/3 overflow-hidden rounded-3xl border",
          cardClassName
        )}
      >
        {children}
      </div>
    </section>
  );
}

export type EditorialAboutSectionProps = {
  id: string;
  title: string;
  children: ReactNode;
};

/**
 * Light Mode editorial About section with an accessible heading landmark.
 */
export function EditorialAboutSection({
  id,
  title,
  children,
}: EditorialAboutSectionProps): ReactNode {
  return (
    <section aria-labelledby={id}>
      <FadeIn duration={0.45} y={10} inView>
        <h2 id={id} className="mb-4 text-[22px] font-bold text-[#212529]">
          {title}
        </h2>
        {children}
      </FadeIn>
    </section>
  );
}

function EntryBody({ entry }: { entry: AboutEntry }): ReactNode {
  return (
    <>
      <span className="flex min-w-0 flex-col gap-0.5">
        <span className="text-foreground inline-flex items-center gap-2 text-[18px] font-semibold dark:text-[17px] dark:tracking-tight">
          {entry.title}
          {entry.href ? (
            <ArrowRight
              className="text-foreground/50 group-hover:text-foreground h-4 w-4 transition-[color,transform] duration-300 group-hover:translate-x-0.5"
              aria-hidden="true"
            />
          ) : null}
        </span>
        <span className="text-foreground/70 text-[16px] dark:text-[15px] dark:tracking-tight">
          {entry.detail}
        </span>
      </span>
      <span className="text-foreground/65 shrink-0 text-[16px] dark:text-[14px] dark:tracking-tight">
        {entry.period}
      </span>
    </>
  );
}

const ENTRY_ROW_CLASS =
  "flex flex-col gap-1 py-4 sm:flex-row sm:items-baseline sm:justify-between sm:gap-4 dark:px-5";

/**
 * Hairline-separated rows shared by the Experience and Education sections.
 */
export function AboutEntryList({
  entries,
}: {
  entries: readonly AboutEntry[];
}): ReactNode {
  return (
    <ul className="divide-border border-border dark:divide-foreground/8 divide-y border-y dark:border-y-0">
      {entries.map((entry) => (
        <li key={entry.title}>
          {entry.href ? (
            <Link
              href={entry.href}
              className={cn(
                "focus-ring group dark:hover:bg-foreground/3 transition-colors",
                ENTRY_ROW_CLASS
              )}
            >
              <EntryBody entry={entry} />
            </Link>
          ) : (
            <div className={ENTRY_ROW_CLASS}>
              <EntryBody entry={entry} />
            </div>
          )}
        </li>
      ))}
    </ul>
  );
}
