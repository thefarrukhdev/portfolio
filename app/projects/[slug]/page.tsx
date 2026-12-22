import { DrumFace } from "@/components/layout/drum-face";
import { ArrowLeft, ArrowRight, ArrowUpRight } from "lucide-react";
import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import type { ReactNode } from "react";

import { FadeIn } from "@/components/ui/motion-primitives";
import { getNextProject, getProject, projects } from "@/lib/content";
import { createMetadata } from "@/lib/metadata";

type ProjectPageProps = {
  params: Promise<{ slug: string }>;
};

/** Only the projects listed in lib/content.ts exist; anything else is a 404. */
export const dynamicParams = false;

export function generateStaticParams(): Array<{ slug: string }> {
  return projects.map((project) => ({ slug: project.id }));
}

export async function generateMetadata({
  params,
}: ProjectPageProps): Promise<Metadata> {
  const { slug } = await params;
  const project = getProject(slug);
  if (!project) return {};

  return createMetadata({
    title: project.name,
    description: project.description,
    path: `/projects/${project.id}`,
    image: project.socialImage,
  });
}

const LINK_CLASS =
  "focus-ring inline-flex items-center gap-1 rounded-sm text-[#0069d9] transition-opacity hover:opacity-80 dark:text-foreground dark:underline dark:decoration-foreground/30 dark:underline-offset-4";

function ExternalLink({
  href,
  children,
}: {
  href: string;
  children: ReactNode;
}): ReactNode {
  return (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      className={LINK_CLASS}
    >
      {children}
      <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
    </a>
  );
}

function Fact({
  label,
  children,
}: {
  label: string;
  children: ReactNode;
}): ReactNode {
  return (
    <div>
      <dt className="text-foreground/60 text-[15px]">{label}</dt>
      <dd className="text-foreground mt-1 text-[17px] leading-[1.5]">
        {children}
      </dd>
    </div>
  );
}

function Section({
  title,
  children,
}: {
  title: string;
  children: ReactNode;
}): ReactNode {
  return (
    <section>
      <h2 className="text-foreground mb-3 text-[22px] leading-[1.3] font-bold dark:font-serif dark:text-[26px] dark:font-medium dark:tracking-tight">
        {title}
      </h2>
      {children}
    </section>
  );
}

export default async function ProjectPage({
  params,
}: ProjectPageProps): Promise<ReactNode> {
  const { slug } = await params;
  const project = getProject(slug);
  if (!project) notFound();

  const { caseStudy } = project;
  const next = getNextProject(project.id);
  const liveHost = new URL(project.liveUrl).hostname.replace(/^www\./, "");

  return (
    <main
      id="main-content"
      className="mx-auto w-full max-w-[1040px] flex-1 px-5 pt-28 pb-16 md:px-10 dark:pt-36 dark:sm:pt-44"
    >
      <article>
        <FadeIn duration={0.45} y={10}>
          <DrumFace>
            <Link
              href="/projects"
              className="focus-ring text-foreground/70 hover:text-foreground inline-flex items-center gap-2 rounded-sm text-[16px] transition-colors"
            >
              <ArrowLeft className="h-4 w-4" aria-hidden="true" />
              All projects
            </Link>
          </DrumFace>

          <DrumFace>
            <h1 className="text-foreground mt-6 text-[34px] leading-[1.15] font-bold md:text-[45px] dark:font-serif dark:font-medium dark:tracking-tight dark:md:text-[56px]">
              {project.name}
            </h1>
          </DrumFace>
          <DrumFace>
            <p className="text-foreground/75 mt-3 max-w-[34ch] text-[22px] leading-[1.4] md:text-[25px]">
              {project.title}
            </p>
          </DrumFace>

          <DrumFace>
            <dl className="border-border mt-8 grid grid-cols-1 gap-x-8 gap-y-5 border-t pt-6 sm:grid-cols-2 lg:grid-cols-4">
              <Fact label="Role">{caseStudy.role}</Fact>
              <Fact label="When">{caseStudy.period}</Fact>
              <Fact label="Stack">{project.stack.join(", ")}</Fact>
              <Fact label="Links">
                <span className="flex flex-wrap gap-x-4 gap-y-1">
                  <ExternalLink href={project.liveUrl}>{liveHost}</ExternalLink>
                  {project.githubUrl ? (
                    <ExternalLink href={project.githubUrl}>
                      Source code
                    </ExternalLink>
                  ) : null}
                </span>
              </Fact>
            </dl>
          </DrumFace>
        </FadeIn>

        <DrumFace>
          <div className="border-border relative mt-10 aspect-[16/10] w-full overflow-hidden border dark:rounded-2xl">
            <Image
              src={project.cover.src}
              alt={project.cover.alt}
              fill
              sizes="(min-width: 1040px) 960px, 100vw"
              className="object-cover"
              priority
            />
          </div>
        </DrumFace>

        <div className="text-foreground/80 mx-auto mt-14 max-w-[680px] space-y-12 text-[18px] leading-[1.6]">
          <DrumFace>
            <Section title="The problem">
              <p>{caseStudy.problem}</p>
            </Section>
          </DrumFace>

          <DrumFace>
            <Section title="My part">
              <p>{caseStudy.contribution}</p>
            </Section>
          </DrumFace>

          <DrumFace>
            <Section title="Highlights">
              <dl className="border-border border-t">
                {caseStudy.highlights.map((highlight) => (
                  <div
                    key={highlight.title}
                    className="border-border border-b py-5"
                  >
                    <dt className="text-foreground font-semibold">
                      {highlight.title}
                    </dt>
                    <dd className="mt-1">{highlight.text}</dd>
                  </div>
                ))}
              </dl>
            </Section>
          </DrumFace>
        </div>

        <DrumFace>
          <figure className="mt-14">
            <div className="border-border relative aspect-[16/10] w-full overflow-hidden border dark:rounded-2xl">
              <Image
                src={caseStudy.detailImage.src}
                alt={caseStudy.detailImage.alt}
                fill
                sizes="(min-width: 1040px) 960px, 100vw"
                className="object-cover"
              />
            </div>
            <figcaption className="text-foreground/65 pt-3 text-center text-[15px]">
              {caseStudy.detailImage.caption}
            </figcaption>
          </figure>
        </DrumFace>

        <DrumFace>
          <div className="text-foreground/80 mx-auto mt-14 max-w-[680px] text-[18px] leading-[1.6]">
            <Section title="Where it is now">
              <p>{caseStudy.outcome}</p>
              <p className="mt-4">
                <ExternalLink href={project.liveUrl}>
                  Visit {liveHost}
                </ExternalLink>
              </p>
            </Section>
          </div>
        </DrumFace>
      </article>

      {next ? (
        <DrumFace>
          <nav
            aria-label="Next project"
            className="border-border mx-auto mt-16 max-w-[680px] border-t pt-8"
          >
            <Link
              href={`/projects/${next.id}`}
              className="focus-ring group flex items-center justify-between gap-6 rounded-sm"
            >
              <span>
                <span className="text-foreground/65 block text-[15px]">
                  Next project
                </span>
                <span className="text-foreground mt-1 block text-[22px] leading-[1.3] font-semibold">
                  {next.name}
                </span>
              </span>
              <ArrowRight
                className="text-foreground/70 h-5 w-5 shrink-0 transition-transform duration-300 group-hover:translate-x-1"
                aria-hidden="true"
              />
            </Link>
          </nav>
        </DrumFace>
      ) : null}
    </main>
  );
}
