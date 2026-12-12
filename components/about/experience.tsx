import type { ReactNode } from "react";

import { experience } from "@/lib/content";
import {
  AboutEntryList,
  DarkAboutSection,
  EditorialAboutSection,
} from "./about-section-shell";

export function Experience(): ReactNode {
  return (
    <DarkAboutSection title="Experience">
      <AboutEntryList entries={experience} />
    </DarkAboutSection>
  );
}

export function ExperienceEditorial(): ReactNode {
  return (
    <EditorialAboutSection id="about-experience-heading" title="Experience">
      <AboutEntryList entries={experience} />
    </EditorialAboutSection>
  );
}
