import { DrumFace } from "@/components/layout/drum-face";
import { ContactCard } from "@/components/contact/contact-card";
import { EditorialPageBanner } from "@/components/layout/editorial-page-banner";
import {
  LightConnectTrigger,
  Projects,
  ProjectsLightArchive,
} from "@/components/projects/projects";
import { FadeIn } from "@/components/ui/motion-primitives";
import { contact } from "@/lib/content";
import { createMetadata } from "@/lib/metadata";
import type { Metadata } from "next";
import type { ReactNode } from "react";

const EDITORIAL_LINK_CLASS =
  "focus-ring rounded-sm text-[#007bff] transition-opacity hover:text-[#0056b3] hover:opacity-90";

export const metadata: Metadata = createMetadata({
  title: "Projects",
  description:
    "Case studies: Safaar, KU Alumni, INTELLEX Group and CareerHub 21.",
  path: "/projects",
});

export default function ProjectsPage(): ReactNode {
  return (
    <main id="main-content" className="flex flex-1 flex-col">
      {/* Light Mode: Azimjon.com /blog/ & /talks/ editorial archive */}
      <div className="block dark:hidden">
        <EditorialPageBanner title="Projects" />

        <section className="mx-auto w-full max-w-[1040px] px-5 pt-4 pb-12 md:px-10">
          <div className="grid grid-cols-1 items-start gap-10 md:grid-cols-[1.5fr_1fr] lg:gap-16">
            <div>
              <ProjectsLightArchive />
            </div>

            <aside className="md:sticky md:top-[110px]">
              <FadeIn delay={0.12} duration={0.45} y={10}>
                <h2 className="mb-[15px] text-[18px] font-bold tracking-[1px] text-[#212529]">
                  Let&rsquo;s Connect
                </h2>
                <p className="text-[18px] leading-[1.5] tracking-[0.4px] text-black/75">
                  Open to engineering collaborations and opportunities. Reach
                  out via{" "}
                  <a
                    href={contact.socials.email}
                    className={EDITORIAL_LINK_CLASS}
                  >
                    Email
                  </a>
                  ,{" "}
                  <a
                    href={contact.socials.github}
                    target="_blank"
                    rel="noopener noreferrer"
                    className={EDITORIAL_LINK_CLASS}
                  >
                    GitHub
                  </a>
                  ,{" "}
                  <a
                    href={contact.socials.linkedin}
                    target="_blank"
                    rel="noopener noreferrer"
                    className={EDITORIAL_LINK_CLASS}
                  >
                    LinkedIn
                  </a>
                  , or the <LightConnectTrigger />.
                </p>
              </FadeIn>
            </aside>
          </div>
        </section>
      </div>

      {/* Dark Mode: Exact original design */}
      <div className="hidden dark:block">
        <section className="mx-auto w-full max-w-275 px-6 pt-44 pb-16 sm:px-10 sm:pt-56 sm:pb-20">
          <DrumFace>
            <FadeIn className="flex flex-col items-center gap-5 text-center">
              <h1 className="text-foreground font-serif text-[2.75rem] leading-[1.05] font-medium tracking-tight md:text-[3.25rem] lg:text-[3.75rem]">
                My recent work
              </h1>
              <p className="text-foreground/65 max-w-[33ch] text-[20px] leading-[1.4] tracking-tight sm:text-[22px]">
                Four live products, and what I did on each of them.
              </p>
            </FadeIn>
          </DrumFace>
        </section>
        <Projects />
        <DrumFace>
          <ContactCard />
        </DrumFace>
        <div className="h-12 sm:h-16" />
      </div>
    </main>
  );
}
