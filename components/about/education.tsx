import type { ReactNode } from "react";
import { education as ENTRIES } from "@/lib/content";
import {
  AboutBadgeLogo,
  DarkAboutSection,
  EDITORIAL_ROW_CLASS,
  EditorialAboutSection,
} from "./about-section-shell";

const ROW_HEIGHT = 64;

export function Education(): ReactNode {
  return (
    <DarkAboutSection title="Education & Training" cardClassName="relative">
      <ul className="flex flex-col gap-2">
        {ENTRIES.map((entry) => (
          <li
            key={`${entry.school}-${entry.period}`}
            className="bg-background border-foreground/5 flex items-center gap-4 rounded-3xl border p-2"
            style={{ minHeight: ROW_HEIGHT }}
          >
            <AboutBadgeLogo slug={entry.slug} name={entry.school} />
            <div className="flex min-w-0 flex-col">
              <span className="text-foreground text-[17px] font-semibold tracking-tight sm:text-[18px]">
                {entry.school}
              </span>
              <span className="text-foreground/65 mt-0.5 text-[14px] tracking-tight sm:text-[15px]">
                {entry.degree}
                <span className="text-foreground/30 mx-2">•</span>
                <span className="text-foreground/55">{entry.period}</span>
              </span>
            </div>
          </li>
        ))}
      </ul>
    </DarkAboutSection>
  );
}

/**
 * Editorial Light Mode Education section with unboxed hairline rows.
 */
export function EducationEditorial(): ReactNode {
  return (
    <EditorialAboutSection
      id="about-education-heading"
      title="Education & Training"
    >
      <ul>
        {ENTRIES.map((entry) => (
          <li
            key={`${entry.school}-${entry.period}`}
            className={EDITORIAL_ROW_CLASS}
          >
            <div className="flex min-w-0 flex-col gap-0.5">
              <span className="text-[18px] font-normal text-black/85">
                {entry.degree}
              </span>
              <span className="text-[16px] text-black/55">{entry.school}</span>
            </div>
            <span className="shrink-0 text-[16px] text-black/40">
              {entry.period}
            </span>
          </li>
        ))}
      </ul>
    </EditorialAboutSection>
  );
}
