import { DrumFace } from "@/components/layout/drum-face";
import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { Fragment, type ReactNode } from "react";
import { Education, EducationEditorial } from "@/components/about/education";
import { Experience, ExperienceEditorial } from "@/components/about/experience";
import { PolaroidStrip } from "@/components/about/polaroid-strip";
import { Skills, SkillsEditorial } from "@/components/about/skills";
import { Stack } from "@/components/about/stack";
import { ContactCard } from "@/components/contact/contact-card";
import { EditorialPageBanner } from "@/components/layout/editorial-page-banner";
import { FadeIn } from "@/components/ui/motion-primitives";
import { about, type AboutLink, type BioSegment } from "@/lib/content";
import { createMetadata } from "@/lib/metadata";

export const metadata: Metadata = createMetadata({
  title: "About",
  description:
    "Full stack software engineer from Uzbekistan: experience, education and skills.",
  path: "/about",
});

const EDITORIAL_LINK_CLASS =
  "focus-ring rounded-sm text-[#007bff] transition-opacity hover:text-[#0056b3] hover:opacity-90";

function BioParagraph({
  segments,
  strongClassName,
}: {
  segments: readonly BioSegment[];
  strongClassName: string;
}): ReactNode {
  return (
    <p>
      {segments.map((segment, index) =>
        segment.strong ? (
          <strong key={index} className={strongClassName}>
            {segment.text}
          </strong>
        ) : (
          <Fragment key={index}>{segment.text}</Fragment>
        )
      )}
    </p>
  );
}

function AboutLinkAnchor({ link }: { link: AboutLink }): ReactNode {
  if (link.external) {
    return (
      <a
        href={link.href}
        target="_blank"
        rel="noopener noreferrer"
        className={EDITORIAL_LINK_CLASS}
      >
        {link.label}
      </a>
    );
  }
  return (
    <Link href={link.href} className={EDITORIAL_LINK_CLASS}>
      {link.label}
    </Link>
  );
}

function AboutLinksList({ links }: { links: readonly AboutLink[] }): ReactNode {
  return (
    <div className="flex flex-wrap items-center gap-5 text-[16px]">
      {links.map((link) => (
        <AboutLinkAnchor key={link.label} link={link} />
      ))}
    </div>
  );
}

export default function AboutPage(): ReactNode {
  const [firstParagraph, ...remainingParagraphs] = about.paragraphs;

  return (
    <main id="main-content" className="flex flex-1 flex-col">
      {/* Light Mode: Clean editorial reading layout matching azimjon.com/about/ */}
      <div className="block dark:hidden">
        <EditorialPageBanner title={about.bannerTitle} />

        <section className="mx-auto w-full max-w-[1040px] px-5 py-10 pb-16 md:px-10">
          <article className="mx-auto max-w-[680px]">
            <div className="space-y-[30px] text-[18px] leading-[1.5] tracking-[0.4px] text-black/75">
              <FadeIn
                delay={0.05}
                duration={0.45}
                y={10}
                className="space-y-[30px]"
              >
                {firstParagraph ? (
                  <BioParagraph
                    segments={firstParagraph}
                    strongClassName="font-bold text-black/85"
                  />
                ) : null}
              </FadeIn>

              <FadeIn delay={0.12} duration={0.5} y={12}>
                <figure>
                  <div className="relative mx-auto aspect-[16/10] w-full overflow-hidden bg-[#fafafc]">
                    <Image
                      src={about.figure.src}
                      alt={about.figure.alt}
                      fill
                      sizes="(min-width: 768px) 680px, 100vw"
                      className="object-cover object-[50%_20%]"
                      priority
                    />
                  </div>
                </figure>
              </FadeIn>

              <FadeIn duration={0.45} y={10} inView className="space-y-[30px]">
                {remainingParagraphs.map((segments, index) => (
                  <BioParagraph
                    key={index}
                    segments={segments}
                    strongClassName="font-bold text-black/85"
                  />
                ))}
              </FadeIn>
            </div>

            <div className="mt-14 space-y-12">
              <ExperienceEditorial />
              <EducationEditorial />
              <SkillsEditorial />

              <FadeIn duration={0.45} y={8} inView>
                <div className="flex flex-wrap items-center justify-between gap-4">
                  <p className="text-[16px] text-black/65">
                    {about.closingPrompt}
                  </p>
                  <AboutLinksList links={about.links} />
                </div>
              </FadeIn>
            </div>
          </article>
        </section>
      </div>

      {/* Dark Mode: Exact original showcase layout */}
      <div className="hidden dark:block">
        <section className="mx-auto w-full max-w-312 pt-40 sm:pt-56">
          <DrumFace>
            <PolaroidStrip />
          </DrumFace>
        </section>

        <section className="mx-auto w-full max-w-160 px-6 pt-20 pb-16 sm:px-10 sm:pt-28 sm:pb-24">
          <DrumFace>
            <FadeIn delay={0.5}>
              <div className="border-foreground/5 bg-foreground/1.5 dark:bg-foreground/3 rounded-4xl border p-8 sm:p-12">
                <h1 className="text-foreground font-serif text-[1.75rem] font-medium tracking-tight sm:text-[2rem]">
                  {about.headingPrefix}
                  <span className="border-foreground/30 border-b pb-0.5">
                    {about.headingName}
                  </span>
                  .
                </h1>
                <div className="text-foreground/75 mt-8 space-y-6 text-[17px] leading-[1.7] tracking-tight sm:text-[18px]">
                  {about.paragraphs.map((segments, index) => (
                    <BioParagraph
                      key={index}
                      segments={segments}
                      strongClassName="font-semibold text-foreground"
                    />
                  ))}
                </div>
              </div>
            </FadeIn>
          </DrumFace>
        </section>

        <section className="mx-auto w-full max-w-[40rem] px-6 pb-20 sm:px-10 sm:pb-28">
          <FadeIn delay={0.1}>
            <div className="flex flex-col gap-10">
              <DrumFace>
                <Experience />
              </DrumFace>
              <DrumFace>
                <Education />
              </DrumFace>
              <DrumFace>
                <Skills />
              </DrumFace>
              <DrumFace>
                <Stack />
              </DrumFace>
            </div>
          </FadeIn>
        </section>

        <DrumFace>
          <ContactCard />
        </DrumFace>
        <div className="h-12 sm:h-16" />
      </div>
    </main>
  );
}
