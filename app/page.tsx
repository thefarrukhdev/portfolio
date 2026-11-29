import { ContactCard } from "@/components/contact/contact-card";
import { Hero } from "@/components/hero/hero";
import { Projects } from "@/components/projects/projects";
import { createMetadata } from "@/lib/metadata";
import type { Metadata } from "next";
import type { ReactNode } from "react";

export const metadata: Metadata = createMetadata({ path: "/" });

export default function HomePage(): ReactNode {
  return (
    <main
      id="main-content"
      className="flex flex-1 flex-col dark:gap-20 dark:sm:gap-28"
    >
      <Hero />
      <div className="hidden dark:flex dark:flex-col dark:gap-20 dark:sm:gap-28">
        <Projects withHeadline viewMoreVisible />
        <ContactCard />
        <div className="h-12 sm:h-16" />
      </div>
    </main>
  );
}
