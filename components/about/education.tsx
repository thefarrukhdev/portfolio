import type { ReactNode } from "react";

import { education } from "@/lib/content";
import {
  AboutEntryList,
  DarkAboutSection,
  EditorialAboutSection,
} from "./about-section-shell";

export function Education(): ReactNode {
  return (
    <DarkAboutSection title="Education">
      <AboutEntryList entries={education} />
    </DarkAboutSection>
  );
}

export function EducationEditorial(): ReactNode {
  return (
    <EditorialAboutSection id="about-education-heading" title="Education">
      <AboutEntryList entries={education} />
    </EditorialAboutSection>
  );
}
