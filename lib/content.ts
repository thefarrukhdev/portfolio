import {
  BookOpen,
  Boxes,
  Briefcase,
  Building2,
  Wallet,
  type LucideIcon,
} from "lucide-react";

/**
 * Single source of truth for all site copy and structured content.
 */

/* -------------------------------------------------------------------------- */
/* Brand & Navigation                                                         */
/* -------------------------------------------------------------------------- */

export const brandName = "Farrukh Jumayev";

export type NavItem = {
  readonly label: string;
  readonly href: string;
};

export const navItems = [
  { label: "Home", href: "/" },
  { label: "Projects", href: "/projects" },
  { label: "About", href: "/about" },
] as const satisfies readonly NavItem[];

/* -------------------------------------------------------------------------- */
/* Hero                                                                       */
/* -------------------------------------------------------------------------- */

export const hero = {
  greeting: "Hey",
  greetingEmoji: "👋",
  name: "I\u2019m Farrukh",
  headingLines: ["I build things", "for the web."] as const,
  tagline:
    "Full Stack Software Engineer specializing in scalable web systems, resilient backend APIs, and high-performance interfaces with Next.js 16, TypeScript, Node.js/NestJS, Python, and PostgreSQL.",
  shortTagline: "I build fast, reliable software and scalable web systems.",
  portrait: {
    src: "/farrukh.webp",
    alt: "Farrukh Jumayev portrait",
  },
  ctas: {
    primary: { label: "View My Work", href: "/projects" },
    resume: { label: "Resume", href: "/Farrukh_Resume.pdf?v=6" },
  },
} as const;

/* -------------------------------------------------------------------------- */
/* Projects                                                                   */
/* -------------------------------------------------------------------------- */

export type Project = {
  id: string;
  icon: LucideIcon;
  iconLabel: string;
  title: string;
  description: string;
  meta: string;
  year?: string;
  stack?: readonly string[];
  imageRatio: number;
  image: string;
  imageAlt: string;
  githubUrl?: string;
  demoUrl?: string;
};

export const projects: Project[] = [
  {
    id: "career-hub",
    icon: Briefcase,
    iconLabel: "School 21 CareerHub",
    title:
      "Institutional career & placement platform connecting 500+ School 21 engineers with tech employers.",
    description:
      "Engineered the institutional career placement portal connecting 500+ active software engineers from School 21 (42 Network) with tech employers. Implemented authenticated student portfolios, multi-attribute vacancy search filters, and an administrative candidate tracking pipeline. Built accessible, WCAG-compliant UI primitives with ShadCN and Radix UI, achieving 98+ Google Lighthouse scores.",
    meta: "Next.js 16 · TypeScript · Tailwind CSS · ShadCN UI · REST APIs, 2026",
    year: "2026",
    stack: [
      "Next.js 16",
      "TypeScript",
      "Tailwind CSS",
      "ShadCN UI",
      "REST APIs",
    ],
    imageRatio: 16 / 10,
    image: "/projects/careerhub.webp",
    imageAlt: "School 21 CareerHub screenshot",
    demoUrl: "https://careerhub.21-school.uz/",
  },
  {
    id: "safaar",
    icon: Building2,
    iconLabel: "Safaar Booking",
    title:
      "Modern accommodation and travel booking platform with multi-step reservation flows and host dashboards.",
    description:
      "Architected the responsive client booking interface and administrative property dashboard. Engineered multi-step reservation workflows with dynamic date-range pickers, room availability filters, and guest forms. Integrated NestJS REST APIs with client-side state management for real-time booking confirmation and authenticated user sessions.",
    meta: "Next.js 16 · TypeScript · Tailwind CSS · REST APIs, 2026",
    year: "2026",
    stack: ["Next.js 16", "TypeScript", "Tailwind CSS", "REST APIs"],
    imageRatio: 16 / 10,
    image: "/projects/safaar.webp",
    imageAlt: "Safaar Travel & Accommodation Platform screenshot",
    demoUrl: "https://safaar.uz/",
  },
  {
    id: "bunkerstroy",
    icon: Boxes,
    iconLabel: "BunkerStroy",
    title:
      "Enterprise B2B marketplace featuring heavy logistics tracking and AI material estimation workflows.",
    description:
      "Architected an end-to-end B2B construction marketplace and logistics catalog. Integrated Google Gemini AI with structured JSON schema validation for automated technical material estimation, and engineered responsive data tables with client caching (TanStack Query) to render 1,000+ SKU inventory items smoothly.",
    meta: "Turborepo · Next.js · Node.js · TypeScript · Gemini AI · Tailwind CSS, 2026",
    year: "2026",
    stack: [
      "Turborepo",
      "Next.js",
      "Node.js",
      "TypeScript",
      "Gemini AI",
      "Tailwind CSS",
    ],
    imageRatio: 16 / 10,
    image: "/projects/bunkerstroy.webp",
    imageAlt: "BunkerStroy B2B Marketplace screenshot",
    demoUrl: "https://bunkerstroy.uz/",
  },
  {
    id: "kokand-university",
    icon: BookOpen,
    iconLabel: "Kokand University",
    title:
      "Alumni employment tracking & administrative analytics platform for Kokand University.",
    description:
      "Developed an administrative analytics portal and vacancy hub for university graduates and corporate recruiters. Constructed interactive data visualization dashboards for administrative staff to monitor graduate placement statistics and employment trends, streamlining student application workflows and reducing API roundtrip latency by 35%.",
    meta: "Next.js · React · TypeScript · Tailwind CSS · REST APIs, 2025",
    year: "2025",
    stack: ["Next.js", "React", "TypeScript", "Tailwind CSS", "REST APIs"],
    imageRatio: 16 / 10,
    image: "/projects/kokand_university_lightMode.webp",
    imageAlt: "Kokand University platform screenshot",
    demoUrl: "https://kualumni.uz/",
  },
  {
    id: "paymex",
    icon: Wallet,
    iconLabel: "PAYMEX",
    title:
      "Telegram Mini App for financial services, currency exchange, and international payments.",
    description:
      "Engineered a mobile-first Telegram Mini App frontend for PAYMEX, a financial services platform enabling currency exchange and international payments. Features responsive glassmorphism UI, ITCSS architecture, Telegram WebApp API integration, and dark-green theme.",
    meta: "React · Telegram WebApp API · JavaScript · ITCSS Architecture, 2026",
    year: "2026",
    stack: ["React", "Telegram WebApp API", "JavaScript", "ITCSS Architecture"],
    imageRatio: 16 / 10,
    image: "/projects/paymex-projects.webp",
    imageAlt: "PAYMEX Telegram Mini App screenshot",
    githubUrl: "https://github.com/thefarrukhdev/paymex",
    demoUrl: "https://paymex.vercel.app/",
  },
];

/* -------------------------------------------------------------------------- */
/* About — Experience                                                         */
/* -------------------------------------------------------------------------- */

export type ExperienceEntry = {
  company: string;
  role: string;
  period: string;
  slug?: string;
  brand?: string;
};

export const experience: ExperienceEntry[] = [
  {
    company: "Independent Solutions",
    role: "Full Stack Engineer",
    period: "2024 – Present",
    brand: "#0AE448",
  },
  {
    company: "School 21 / 42 Network",
    role: "Software Engineering Program",
    period: "2024 – Present",
    brand: "#1f1f1f",
  },
  {
    company: "Najot Ta'lim",
    role: "Full Stack Development Bootcamp",
    period: "Completed",
    brand: "#2F74C0",
  },
];

/* -------------------------------------------------------------------------- */
/* About — Education                                                          */
/* -------------------------------------------------------------------------- */

export type EducationEntry = {
  school: string;
  degree: string;
  period: string;
  slug?: string;
};

export const education: EducationEntry[] = [
  {
    school: "School 21 / 42 Network",
    degree: "Software Engineering (Peer-to-Peer, C & Algorithms)",
    period: "2024 – Present",
  },
  {
    school: "Najot Ta'lim",
    degree: "Full Stack & Modern Web Engineering (TypeScript, React, Next.js)",
    period: "Completed",
  },
];

/* -------------------------------------------------------------------------- */
/* About — Skills                                                             */
/* -------------------------------------------------------------------------- */

export const skills: string[] = [
  "TypeScript & JavaScript (ES6+)",
  "Next.js 16 (App Router, Server Actions)",
  "React 19 & React Server Components",
  "Node.js & NestJS Microservices",
  "Python (FastAPI & CLI Tooling)",
  "PostgreSQL & Prisma ORM",
  "Redis (In-Memory Caching & Performance)",
  "AWS (EC2, S3, RDS) & Docker CI/CD",
  "Tailwind CSS & ShadCN UI",
  "Zustand & TanStack Query",
  "RESTful APIs & WebSockets",
  "Vitest, Jest & Playwright",
  "C & Low-Level POSIX Systems",
  "Web Performance & Core Web Vitals",
];

/* -------------------------------------------------------------------------- */
/* About — Stack (physics chips)                                              */
/* -------------------------------------------------------------------------- */

export type StackChip = {
  label: string;
  slug: string;
  bg: string;
  fg: string;
  iconUrl?: string;
};

export const stackChips: StackChip[] = [
  { label: "Next.js", slug: "nextdotjs", bg: "#1f1f1f", fg: "#ffffff" },
  { label: "TypeScript", slug: "typescript", bg: "#2F74C0", fg: "#ffffff" },
  { label: "Python", slug: "python", bg: "#3776AB", fg: "#ffffff" },
  { label: "PostgreSQL", slug: "postgresql", bg: "#4169E1", fg: "#ffffff" },
  { label: "React", slug: "react", bg: "#1FB6CB", fg: "#ffffff" },
  { label: "NestJS", slug: "nestjs", bg: "#E0234E", fg: "#ffffff" },
  { label: "AWS", slug: "amazonwebservices", bg: "#FF9900", fg: "#ffffff" },
  { label: "Docker", slug: "docker", bg: "#2496ED", fg: "#ffffff" },
  { label: "Tailwind CSS", slug: "tailwindcss", bg: "#2BBCF5", fg: "#ffffff" },
  { label: "Git", slug: "git", bg: "#F05032", fg: "#ffffff" },
  { label: "Vercel", slug: "vercel", bg: "#000000", fg: "#ffffff" },
];

/* -------------------------------------------------------------------------- */
/* Contact                                                                    */
/* -------------------------------------------------------------------------- */

export const contactEmail = "the.farrukh.dev@gmail.com";

export const contact = {
  heading: "Let\u2019s connect",
  subtitle:
    "I\u2019m always open to discussing new engineering opportunities, full-stack projects, and technical collaborations. Feel free to reach out!",
  cta: { label: "See projects", href: "/projects" },
  email: contactEmail,
  socials: {
    email: `mailto:${contactEmail}`,
    linkedin: "https://www.linkedin.com/in/farrukhdjumayev",
    github: "https://github.com/thefarrukhdev",
    telegram: "https://t.me/Farrukh_Djumayev",
  },
  copyright: "2026 © Farrukh Jumayev",
  role: "Full Stack Software Engineer",
} as const;

/* -------------------------------------------------------------------------- */
/* About — Bio & Links                                                        */
/* -------------------------------------------------------------------------- */

export type BioSegment = {
  readonly text: string;
  readonly strong?: boolean;
};

export type AboutLink = {
  readonly label: string;
  readonly href: string;
  readonly external: boolean;
};

export const about = {
  bannerTitle: "About Me",
  headingPrefix: "Hello! I\u2019m ",
  headingName: brandName,
  introLight: [
    { text: "Hello! I\u2019m " },
    { text: brandName, strong: true },
    { text: " \u2014 a " },
    { text: "Full Stack Software Engineer", strong: true },
    { text: " specializing in " },
    {
      text: "Next.js 16, TypeScript, Node.js/NestJS, and PostgreSQL",
      strong: true,
    },
    {
      text: ", focused on architecting resilient backend systems and high-performance user interfaces.",
    },
  ] as readonly BioSegment[],
  introDark: [
    { text: "A " },
    { text: "Full Stack Software Engineer", strong: true },
    { text: " specializing in " },
    {
      text: "Next.js 16, TypeScript, Node.js/NestJS, and PostgreSQL",
      strong: true,
    },
    {
      text: ", focused on architecting resilient backend systems and high-performance user interfaces.",
    },
  ] as readonly BioSegment[],
  paragraphs: [
    [
      {
        text: "My engineering approach combines fast product shipping velocity with deterministic backend integrity. I embrace ",
      },
      { text: "strict type safety", strong: true },
      { text: ", " },
      { text: "atomic transactions", strong: true },
      { text: ", and " },
      { text: "Core Web Vitals optimization", strong: true },
      { text: " as core foundations of my work." },
    ],
    [
      {
        text: "Grounded in rigorous computer science and systems foundations through ",
      },
      { text: "School 21 / 42 Network", strong: true },
      {
        text: " (C, memory management, algorithms, POSIX systems). Always focused on ",
      },
      {
        text: "building reliable products and collaborating",
        strong: true,
      },
      { text: " with ambitious teams." },
    ],
  ] as readonly (readonly BioSegment[])[],
  figure: {
    src: hero.portrait.src,
    alt: brandName,
    caption: `${brandName} \u2014 Full Stack Software Engineer`,
  },
  closingPrompt: "Interested in collaborating or seeing what I\u2019ve built?",
  links: [
    { label: "View Projects", href: contact.cta.href, external: false },
    { label: "Resume", href: hero.ctas.resume.href, external: true },
    { label: "GitHub", href: contact.socials.github, external: true },
    { label: "LinkedIn", href: contact.socials.linkedin, external: true },
  ] as readonly AboutLink[],
} as const;
