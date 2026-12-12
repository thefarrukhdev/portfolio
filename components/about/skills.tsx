import type { ReactNode } from "react";

import { skillGroups } from "@/lib/content";
import { DarkAboutSection, EditorialAboutSection } from "./about-section-shell";

function SkillGroupList(): ReactNode {
  return (
    <dl className="divide-border border-border dark:divide-foreground/8 divide-y border-y dark:border-y-0">
      {skillGroups.map((group) => (
        <div
          key={group.label}
          className="grid grid-cols-1 gap-1 py-4 sm:grid-cols-[150px_1fr] sm:gap-4 dark:px-5"
        >
          <dt className="text-foreground text-[16px] font-semibold dark:text-[15px] dark:tracking-tight">
            {group.label}
          </dt>
          <dd className="text-foreground/75 text-[16px] leading-[1.6] dark:text-[15px] dark:tracking-tight">
            {group.items.join(", ")}
          </dd>
        </div>
      ))}
    </dl>
  );
}

export function Skills(): ReactNode {
  return (
    <DarkAboutSection title="Skills">
      <SkillGroupList />
    </DarkAboutSection>
  );
}

export function SkillsEditorial(): ReactNode {
  return (
    <EditorialAboutSection id="about-skills-heading" title="Skills">
      <SkillGroupList />
    </EditorialAboutSection>
  );
}
