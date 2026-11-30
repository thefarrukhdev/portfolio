"use client";

import { ArrowRight } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import type { ReactNode } from "react";

import { useContact } from "@/components/contact/contact-context";
import { FadeIn } from "@/components/ui/motion-primitives";
import { SpotlightCard } from "@/components/ui/spotlight-card";
import { projects as PROJECTS, type Project } from "@/lib/content";

const EDITORIAL_LINK_CLASS =
  "focus-ring rounded-sm text-[#007bff] transition-opacity hover:text-[#0056b3] hover:opacity-90";

export type ProjectsProps = {
  withHeadline?: boolean;
  viewMoreVisible?: boolean;
};

export function Projects({
  withHeadline = false,
  viewMoreVisible = false,
}: ProjectsProps): ReactNode {
  const items = viewMoreVisible ? PROJECTS.slice(0, 4) : PROJECTS;

  return (
    <section className="relative hidden w-full dark:block">
      <div className="mx-auto w-full max-w-275 px-6 sm:px-10">
        {withHeadline ? (
          <FadeIn className="flex flex-col items-center gap-5 pt-12 pb-10 text-center sm:pt-20 sm:pb-14">
            <h2 className="text-foreground font-serif text-[2.5rem] leading-[1.05] font-medium tracking-tight md:text-[3rem] lg:text-[3.5rem]">
              My projects
            </h2>
            <p className="text-foreground/65 max-w-[33ch] text-[18px] leading-[1.45] tracking-tight sm:text-[20px]">
              Real-world projects built with modern technologies — from
              university platforms to reusable component libraries.
            </p>
          </FadeIn>
        ) : null}

        <div className="columns-1 gap-6 md:columns-2 md:gap-7">
          {items.map((project, index) => (
            <ProjectCard key={project.id} project={project} index={index} />
          ))}
        </div>

        {viewMoreVisible ? (
          <div className="mt-12 flex justify-center sm:mt-16">
            <Link
              href="/projects"
              className="border-foreground/8 focus-ring group bg-background text-foreground hover:bg-foreground/5 inline-flex cursor-pointer items-center gap-2 rounded-xl border px-5 py-2.5 text-sm font-medium transition-colors"
            >
              View all projects
              <ArrowRight
                className="h-4 w-4 transition-transform duration-300 group-hover:translate-x-0.5"
                aria-hidden="true"
              />
            </Link>
          </div>
        ) : null}
      </div>
    </section>
  );
}

function parseProjectMeta(meta: string): { year: string; shortStack: string } {
  const yearMatch = meta.match(/(?:,\s*)?\b(20\d{2})\b\s*$/);
  const year = yearMatch?.[1] ?? "Recent";
  const rawStack =
    yearMatch && yearMatch.index !== undefined
      ? meta.slice(0, yearMatch.index).replace(/,\s*$/, "").trim()
      : meta;
  const parts = rawStack
    .split("·")
    .map((part) => part.trim())
    .filter(Boolean);
  const shortStack =
    parts.length > 0 ? parts.slice(0, 3).join(" · ") : rawStack || meta;
  return { year, shortStack };
}

function getProjectDisplayMeta(project: Project): {
  year: string;
  shortStack: string;
} {
  if (project.year && project.stack && project.stack.length > 0) {
    return {
      year: project.year,
      shortStack: project.stack.slice(0, 3).join(" · "),
    };
  }
  const parsed = parseProjectMeta(project.meta);
  return {
    year: project.year ?? parsed.year,
    shortStack:
      project.stack && project.stack.length > 0
        ? project.stack.slice(0, 3).join(" · ")
        : parsed.shortStack,
  };
}

function groupProjectsByYear(
  items: readonly Project[]
): Array<{ year: string; items: Project[] }> {
  const groups = new Map<string, Project[]>();

  for (const project of items) {
    const { year } = getProjectDisplayMeta(project);
    const existing = groups.get(year);
    if (existing) {
      existing.push(project);
    } else {
      groups.set(year, [project]);
    }
  }

  return Array.from(groups.entries())
    .sort(([a], [b]) => {
      const numA = Number(a);
      const numB = Number(b);
      if (!Number.isNaN(numA) && !Number.isNaN(numB)) return numB - numA;
      if (!Number.isNaN(numA)) return 1;
      if (!Number.isNaN(numB)) return -1;
      return a.localeCompare(b);
    })
    .map(([year, groupItems]) => ({ year, items: groupItems }));
}

export function LightConnectTrigger(): ReactNode {
  const { openContact } = useContact();

  return (
    <button
      type="button"
      onClick={openContact}
      className={`cursor-pointer ${EDITORIAL_LINK_CLASS}`}
    >
      contact form
    </button>
  );
}

export function ProjectsLightArchive(): ReactNode {
  const groups = groupProjectsByYear(PROJECTS);

  return (
    <div className="flex flex-col">
      {groups.map((group, groupIndex) => (
        <section
          key={group.year}
          aria-labelledby={`projects-year-${group.year}`}
        >
          <h2
            id={`projects-year-${group.year}`}
            className="sticky top-[100px] z-[2] mb-[20px] inline-block rounded-[50px] bg-[#eee] px-[25px] pt-[8px] pb-[11px] text-[20px] leading-[1.2] font-medium text-[#212529] xl:-translate-x-1/2"
          >
            {group.year}
          </h2>

          <div className="relative my-[20px] mb-[50px] bg-white md:before:pointer-events-none md:before:absolute md:before:top-0 md:before:bottom-px md:before:left-0 md:before:z-[1] md:before:w-[30px] md:before:-translate-x-full md:before:bg-white md:before:content-[''] md:after:pointer-events-none md:after:absolute md:after:top-0 md:after:right-0 md:after:bottom-px md:after:z-[1] md:after:w-[30px] md:after:translate-x-full md:after:bg-white md:after:content-['']">
            {group.items.map((project, index) => (
              <div
                key={project.id}
                className="border-t border-[#eee] last:border-b"
              >
                <FadeIn
                  delay={Math.min(index * 0.06, 0.24)}
                  duration={0.45}
                  y={10}
                  inView
                >
                  <ProjectLightRow
                    project={project}
                    priority={groupIndex === 0 && index < 2}
                  />
                </FadeIn>
              </div>
            ))}
          </div>
        </section>
      ))}
    </div>
  );
}

function ProjectLightRow({
  project,
  priority,
}: {
  project: Project;
  priority: boolean;
}): ReactNode {
  const { shortStack } = getProjectDisplayMeta(project);
  const href = project.demoUrl ?? project.githubUrl;

  const content = (
    <>
      <div className="relative mr-[20px] aspect-[16/10] w-[120px] shrink-0 overflow-hidden bg-[#fafafc] sm:w-[150px]">
        <Image
          src={project.image}
          alt={project.imageAlt}
          fill
          sizes="(min-width: 640px) 150px, 120px"
          className="object-cover transition-transform duration-300 group-hover:scale-[1.03]"
          priority={priority}
        />
      </div>

      <div className="min-w-0 flex-1">
        <p className="text-[16px] leading-[1.5] font-normal tracking-[0.4px] text-black/40">
          {project.iconLabel} · {shortStack}
        </p>
        <h3 className="text-[18px] leading-[1.5] font-normal tracking-[0.4px] text-black/85">
          {project.title}
        </h3>
      </div>
    </>
  );

  if (!href) {
    return (
      <div className="relative flex items-center py-[20px] pr-[32px]">
        {content}
      </div>
    );
  }

  return (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      className="focus-ring group relative flex items-center py-[20px] pr-[32px] transition-all duration-300 before:pointer-events-none before:absolute before:inset-0 before:opacity-0 before:shadow-[0_10px_20px_0_rgba(0,0,0,0.075)] before:transition-opacity before:duration-300 before:content-[''] hover:before:opacity-100"
    >
      {content}
      <ArrowRight
        className="pointer-events-none absolute top-1/2 right-0 h-5 w-5 -translate-x-2.5 -translate-y-1/2 text-black/70 opacity-0 transition-all duration-300 group-hover:translate-x-0 group-hover:opacity-100"
        aria-hidden="true"
      />
    </a>
  );
}

function ProjectActionLink({
  href,
  label,
}: {
  href: string;
  label: string;
}): ReactNode {
  return (
    <Link
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      className="focus-ring border-foreground/8 text-foreground/60 hover:text-foreground rounded-lg border px-2.5 py-1 text-[12px] font-medium tracking-tight transition-colors"
    >
      {label}
    </Link>
  );
}

function ProjectCard({
  project,
  index,
}: {
  project: Project;
  index: number;
}): ReactNode {
  const Icon = project.icon;
  return (
    <FadeIn
      delay={Math.min(index * 0.06, 0.3)}
      className="mb-6 break-inside-avoid md:mb-7"
    >
      <div className="block w-full py-0">
        <SpotlightCard className="project-card border-foreground/8 bg-background flex h-auto w-full cursor-pointer flex-col gap-4 rounded-3xl border p-3 transition-colors sm:p-3.5">
          <header className="flex w-full items-center gap-2.5 px-1 pt-2">
            <span className="border-foreground/10 bg-background inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border">
              <Icon
                className="text-foreground h-3.5 w-3.5"
                aria-hidden="true"
              />
            </span>
            <span className="text-foreground text-sm font-medium tracking-tight">
              {project.iconLabel}
            </span>
          </header>

          <div className="w-full">
            <div
              className="project-card__image ring-foreground/5 bg-foreground/5 relative w-full overflow-hidden rounded-2xl ring-1"
              style={{ aspectRatio: project.imageRatio }}
            >
              <div className="project-card__image-inner">
                <Image
                  src={project.image}
                  alt={project.imageAlt}
                  fill
                  sizes="(min-width: 1024px) 540px, (min-width: 768px) 45vw, 100vw"
                  className="object-cover"
                  priority={index < 2}
                />
              </div>
            </div>
          </div>

          <div className="flex w-full flex-col gap-2.5 px-1 pb-1">
            <h3 className="text-foreground text-[20px] leading-[1.2] font-medium tracking-tight sm:text-[22px]">
              {project.title}
            </h3>
            <p className="text-foreground/65 text-[14px] leading-normal tracking-tight sm:text-[15px]">
              {project.description}
            </p>
          </div>

          <div className="flex w-full items-center justify-between px-1 pb-2">
            <p className="text-foreground/50 text-[12px] tracking-tight">
              {project.meta}
            </p>
            <div className="flex items-center gap-2">
              {project.githubUrl ? (
                <ProjectActionLink href={project.githubUrl} label="Code" />
              ) : null}
              {project.demoUrl ? (
                <ProjectActionLink href={project.demoUrl} label="Demo" />
              ) : null}
            </div>
          </div>
        </SpotlightCard>
      </div>
    </FadeIn>
  );
}
