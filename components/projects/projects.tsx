"use client";

import { ArrowRight } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import type { ReactNode } from "react";

import { useContact } from "@/components/contact/contact-context";
import { DrumFace } from "@/components/layout/drum-face";
import { FadeIn } from "@/components/ui/motion-primitives";
import { SpotlightCard } from "@/components/ui/spotlight-card";
import { projects as PROJECTS, type Project } from "@/lib/content";

const EDITORIAL_LINK_CLASS =
  "focus-ring rounded-sm text-[#007bff] transition-opacity hover:text-[#0056b3] hover:opacity-90";

export function Projects(): ReactNode {
  return (
    <section className="relative hidden w-full dark:block">
      <div className="mx-auto w-full max-w-275 px-6 sm:px-10">
        <div className="columns-1 gap-6 md:columns-2 md:gap-7">
          {PROJECTS.map((project, index) => (
            <ProjectCard key={project.id} project={project} index={index} />
          ))}
        </div>
      </div>
    </section>
  );
}

function groupProjectsByYear(
  items: readonly Project[]
): Array<{ year: string; items: Project[] }> {
  const groups = new Map<string, Project[]>();

  for (const project of items) {
    const existing = groups.get(project.year);
    if (existing) {
      existing.push(project);
    } else {
      groups.set(project.year, [project]);
    }
  }

  return Array.from(groups, ([year, groupItems]) => ({
    year,
    items: groupItems,
  })).sort((a, b) => Number(b.year) - Number(a.year));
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
  return (
    <Link
      href={`/projects/${project.id}`}
      className="focus-ring group relative flex items-center py-[20px] pr-[32px] transition-all duration-300 before:pointer-events-none before:absolute before:inset-0 before:opacity-0 before:shadow-[0_10px_20px_0_rgba(0,0,0,0.075)] before:transition-opacity before:duration-300 before:content-[''] hover:before:opacity-100"
    >
      <div className="relative mr-[20px] aspect-[16/10] w-[120px] shrink-0 overflow-hidden bg-[#fafafc] sm:w-[150px]">
        <Image
          src={project.cover.src}
          alt={project.cover.alt}
          fill
          sizes="(min-width: 640px) 150px, 120px"
          className="object-cover transition-transform duration-300 group-hover:scale-[1.03]"
          priority={priority}
        />
      </div>

      <div className="min-w-0 flex-1">
        <h3 className="text-[18px] leading-[1.5] font-semibold tracking-[0.4px] text-black/85">
          {project.name}
        </h3>
        <p className="text-[18px] leading-[1.5] tracking-[0.4px] text-black/75">
          {project.title}
        </p>
        <p className="mt-[2px] text-[16px] leading-[1.5] tracking-[0.4px] text-black/55">
          {project.stack.slice(0, 3).join(" · ")}
        </p>
      </div>

      <ArrowRight
        className="pointer-events-none absolute top-1/2 right-0 h-5 w-5 -translate-x-2.5 -translate-y-1/2 text-black/70 opacity-0 transition-all duration-300 group-hover:translate-x-0 group-hover:opacity-100"
        aria-hidden="true"
      />
    </Link>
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
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      className="focus-ring border-foreground/8 text-foreground/60 hover:text-foreground relative z-10 rounded-lg border px-2.5 py-1 text-[12px] font-medium tracking-tight transition-colors"
    >
      {label}
    </a>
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
    <DrumFace className="mb-6 break-inside-avoid md:mb-7">
      <FadeIn delay={Math.min(index * 0.06, 0.3)}>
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
                {project.name}
              </span>
            </header>

            <div className="w-full">
              <div className="project-card__image ring-foreground/5 bg-foreground/5 relative aspect-[16/10] w-full overflow-hidden rounded-2xl ring-1">
                <div className="project-card__image-inner">
                  <Image
                    src={project.cover.src}
                    alt={project.cover.alt}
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
                <Link
                  href={`/projects/${project.id}`}
                  className="focus-ring rounded-sm after:absolute after:inset-0 after:content-['']"
                >
                  {project.title}
                </Link>
              </h3>
              <p className="text-foreground/65 text-[14px] leading-normal tracking-tight sm:text-[15px]">
                {project.description}
              </p>
            </div>

            <div className="flex w-full items-center justify-between gap-4 px-1 pb-2">
              <p className="text-foreground/55 text-[12px] tracking-tight">
                {project.stack.join(" · ")}
              </p>
              <div className="flex shrink-0 items-center gap-2">
                {project.githubUrl ? (
                  <ProjectActionLink href={project.githubUrl} label="Code" />
                ) : null}
                <ProjectActionLink href={project.liveUrl} label="Live site" />
              </div>
            </div>
          </SpotlightCard>
        </div>
      </FadeIn>
    </DrumFace>
  );
}
