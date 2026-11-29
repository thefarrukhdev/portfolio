import type { ReactNode } from "react";
import { skills as SKILLS } from "@/lib/content";
import { DarkAboutSection, EditorialAboutSection } from "./about-section-shell";

export function Skills(): ReactNode {
  return (
    <DarkAboutSection title="Skills & Technologies">
      <div className="flex flex-wrap gap-3">
        {SKILLS.map((skill) => (
          <span
            key={skill}
            className="border-foreground/8 bg-background text-foreground/85 rounded-full border px-4 py-2 text-[14px] tracking-tight sm:text-[15px]"
          >
            {skill}
          </span>
        ))}
      </div>
    </DarkAboutSection>
  );
}

/**
 * Editorial Light Mode Skills section rendered as a clean two-column bullet list.
 */
export function SkillsEditorial(): ReactNode {
  return (
    <EditorialAboutSection
      id="about-skills-heading"
      title="Skills & Technologies"
    >
      <ul className="grid grid-cols-1 gap-x-8 gap-y-2 sm:grid-cols-2">
        {SKILLS.map((skill) => (
          <li
            key={skill}
            className="flex items-start gap-2.5 text-[16px] leading-[1.6] text-black/75"
          >
            <span
              aria-hidden="true"
              className="mt-[10px] h-[5px] w-[5px] shrink-0 rounded-full bg-black/75"
            />
            <span>{skill}</span>
          </li>
        ))}
      </ul>
    </EditorialAboutSection>
  );
}
