import {
  Briefcase,
  Building2,
  GraduationCap,
  Hexagon,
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
    "Full stack engineer from Uzbekistan. I build booking, career and company platforms with Next.js, TypeScript and NestJS.",
  shortTagline:
    "I build web products from interface to API. Right now that is Safaar, a booking platform for hotels in Uzbekistan.",
  portrait: {
    src: "/farrukh.webp",
    alt: "Farrukh Jumayev portrait",
  },
  ctas: {
    primary: { label: "View My Work", href: "/projects" },
    resume: { label: "Resume", href: "/Farrukh_Resume.pdf?v=7" },
  },
} as const;

/* -------------------------------------------------------------------------- */
/* Projects                                                                   */
/* -------------------------------------------------------------------------- */

export type ProjectImage = {
  readonly src: string;
  readonly alt: string;
};

export type ProjectHighlight = {
  readonly title: string;
  readonly text: string;
};

export type CaseStudy = {
  readonly role: string;
  readonly period: string;
  readonly problem: string;
  readonly contribution: string;
  readonly highlights: readonly ProjectHighlight[];
  readonly outcome: string;
  readonly detailImage: ProjectImage & { readonly caption: string };
};

export type Project = {
  /** Also the URL slug: /projects/<id>. */
  readonly id: string;
  readonly icon: LucideIcon;
  readonly name: string;
  readonly title: string;
  readonly description: string;
  /** Year the project started; groups the light-mode archive. */
  readonly year: string;
  readonly stack: readonly string[];
  readonly cover: ProjectImage;
  /** 1200×630 JPEG for link previews. */
  readonly socialImage: string;
  readonly liveUrl: string;
  readonly githubUrl?: string;
  readonly caseStudy: CaseStudy;
};

export const projects: readonly Project[] = [
  {
    id: "safaar",
    icon: Building2,
    name: "Safaar",
    title: "Booking platform for hotels, cottages and travel in Uzbekistan.",
    description:
      "I lead the customer site: search, map, property pages and checkout, in Uzbek, Russian and English. I also built large parts of the partner panel that hotels use to run rooms and reservations.",
    year: "2026",
    stack: ["Next.js 16", "TypeScript", "NestJS", "Prisma", "Turborepo"],
    cover: {
      src: "/projects/safaar-home.webp",
      alt: "Safaar home page with the hotel search bar over Registan Square",
    },
    socialImage: "/projects/safaar-og.jpg",
    liveUrl: "https://safaar.uz/",
    caseStudy: {
      role: "Frontend lead, small product team",
      period: "June 2026 – present",
      problem:
        "Many hotels and cottages in Uzbekistan still take bookings by phone and messenger. Guests cannot see which rooms are free or what they cost, and owners keep track of it all by hand.",
      contribution:
        "I own the customer site and have written most of its code. I also rebuilt much of the partner panel. Teammates lead the NestJS backend and share the partner and admin work.",
      highlights: [
        {
          title: "Checkout without an account",
          text: "Guests pay by card through Uzum Checkout or choose cash on arrival. Cash bookings are confirmed with an SMS code.",
        },
        {
          title: "Front desk for hotels",
          text: "The partner panel covers the booking calendar, rooms, guest records and reports with CSV export.",
        },
        {
          title: "Three languages, checked by script",
          text: "Translations are split by domain, and a script compares the locale files so a missing key is caught before release.",
        },
        {
          title: "One codebase, four apps",
          text: "The customer site, partner panel, admin panel and API live in one Turborepo and share types and an API client.",
        },
      ],
      outcome:
        "The customer site is live at safaar.uz, with separate panels for partners and staff. I keep working on it.",
      detailImage: {
        src: "/projects/safaar-hotel.webp",
        alt: "Safaar property page with photos, address and section tabs",
        caption: "Property page: photos, amenities, house rules and rooms",
      },
    },
  },
  {
    id: "ku-alumni",
    icon: GraduationCap,
    name: "KU Alumni",
    title: "Alumni and career centre platform for Kokand University.",
    description:
      "Vacancies, events and a 3D campus map for students and graduates, plus the admin panel the career centre uses to manage listings and applications.",
    year: "2025",
    stack: ["React 18", "TypeScript", "Vite", "Three.js", "Cloudflare"],
    cover: {
      src: "/projects/ku-alumni-home.webp",
      alt: "KU Alumni home page with university statistics and vacancies",
    },
    socialImage: "/projects/ku-alumni-og.jpg",
    liveUrl: "https://www.kualumni.uz/",
    caseStudy: {
      role: "Frontend and platform engineer",
      period: "October 2025 – present",
      problem:
        "The career centre needed one public place for vacancies and events, and a way for staff to manage listings and applications themselves.",
      contribution:
        "I built the public site, the admin panel, and the Cloudflare layer in front of the API. The core NestJS API was written by another developer; I later added migrations, tests and security hardening to its codebase.",
      highlights: [
        {
          title: "3D campus map",
          text: "A Three.js model of the campus. Visitors pick a building and the camera moves to it. The scene loads only when the map is opened.",
        },
        {
          title: "Edge proxy that survives cold starts",
          text: "The API sleeps when idle. A Cloudflare function retries failed reads, caches vacancies for two minutes and exposes only the public routes.",
        },
        {
          title: "Monitoring",
          text: "A scheduled worker checks the service every five minutes and sends alerts to Telegram.",
        },
        {
          title: "Admin panel",
          text: "Staff manage vacancies, applications and administrator accounts, with separate admin and super admin roles.",
        },
      ],
      outcome:
        "The site is live at kualumni.uz in the university's brand, and the career centre publishes its vacancies and events there.",
      detailImage: {
        src: "/projects/ku-alumni-campus-map.webp",
        alt: "3D model of the Kokand University campus with a building selector",
        caption: "3D campus map with the building selector",
      },
    },
  },
  {
    id: "intellex",
    icon: Hexagon,
    name: "INTELLEX Group",
    title: "Company site for an engineering studio in Samarkand.",
    description:
      "Designed and built end to end: a WebGL hero drawn from Samarkand girih patterns, three languages, product case studies and a contact form that delivers leads to Telegram.",
    year: "2026",
    stack: ["Next.js 16", "TypeScript", "next-intl", "WebGL2", "Vitest"],
    cover: {
      src: "/projects/intellex-home.webp",
      alt: "INTELLEX Group home page with an illuminated girih star pattern",
    },
    socialImage: "/projects/intellex-og.jpg",
    liveUrl: "https://www.intellexgroup.uz/en",
    githubUrl: "https://github.com/thefarrukhdev/intellexgroup-uz",
    caseStudy: {
      role: "Sole designer and developer",
      period: "December 2026",
      problem:
        "The studio needed a site that shows what it builds and where it comes from, without looking like another agency template.",
      contribution:
        "I did all of it: art direction, copy structure, frontend, contact API, tests and deployment.",
      highlights: [
        {
          title: "Girih pattern in WebGL",
          text: "The hero draws an eightfold star lattice with a hand-written shader and a light that moves across it. An SVG version covers browsers without WebGL.",
        },
        {
          title: "Typed translations",
          text: "Uzbek, Russian and English share one set of typed keys. A misspelled key fails the type check instead of reaching the page.",
        },
        {
          title: "Contact form built for abuse",
          text: "Requests pass a rate limit, a honeypot and schema validation before anything is sent to Telegram.",
        },
        {
          title: "Structure enforced by lint",
          text: "Code is organised by feature, and ESLint rejects imports that cross layers the wrong way.",
        },
      ],
      outcome:
        "The site is live at intellexgroup.uz in three languages, and the source is public on GitHub.",
      detailImage: {
        src: "/projects/intellex-case-study.webp",
        alt: "Safaar case study page on the INTELLEX Group site",
        caption: "Product case study page",
      },
    },
  },
  {
    id: "careerhub",
    icon: Briefcase,
    name: "CareerHub 21",
    title: "Job platform connecting School 21 graduates with IT companies.",
    description:
      "I worked on the frontend as part of a student team: the landing page, candidate and employer dashboards, vacancies and the admin area.",
    year: "2026",
    stack: [
      "Next.js 16",
      "TypeScript",
      "Redux Toolkit",
      "Tailwind CSS",
      "Django",
    ],
    cover: {
      src: "/projects/careerhub-home.webp",
      alt: "CareerHub 21 landing page with register and login buttons",
    },
    socialImage: "/projects/careerhub-og.jpg",
    liveUrl: "https://careerhub.21-school.uz/",
    caseStudy: {
      role: "Frontend developer, student team",
      period: "February – April 2026",
      problem:
        "School 21 graduates and the companies that want to hire them had no shared place to meet. Both sides also need checking before they contact each other.",
      contribution:
        "I wrote most of the frontend. Teammates built the Django REST API and ran the server.",
      highlights: [
        {
          title: "Three roles, one app",
          text: "Candidates, employers and administrators each get their own dashboard and navigation.",
        },
        {
          title: "Employer verification",
          text: "Employers confirm access with a PIN, and administrators manage companies and PINs from their panel.",
        },
        {
          title: "Shared data layer",
          text: "All requests go through RTK Query, split by domain: vacancies, applications, invitations, notifications.",
        },
        {
          title: "Languages and themes",
          text: "The interface is translated into Uzbek, Russian and English and has light and dark themes.",
        },
      ],
      outcome: "The platform is live on the School 21 domain.",
      detailImage: {
        src: "/projects/careerhub-how-it-works.webp",
        alt: "CareerHub 21 steps for candidates and for employers",
        caption: "How the platform works for candidates and employers",
      },
    },
  },
];

export function getProject(id: string): Project | undefined {
  return projects.find((project) => project.id === id);
}

/** The project after the given one, wrapping around at the end. */
export function getNextProject(id: string): Project | undefined {
  const index = projects.findIndex((project) => project.id === id);
  return index === -1 ? undefined : projects[(index + 1) % projects.length];
}

/* -------------------------------------------------------------------------- */
/* About — Experience, education, skills                                      */
/* -------------------------------------------------------------------------- */

export type AboutEntry = {
  readonly title: string;
  readonly detail: string;
  readonly period: string;
  /** Internal link, used when the entry has a case study. */
  readonly href?: string;
};

export const experience: readonly AboutEntry[] = [
  ...projects.map((project) => ({
    title: project.name,
    detail: project.caseStudy.role,
    period: project.caseStudy.period,
    href: `/projects/${project.id}`,
  })),
  {
    title: "Independent work",
    detail: "Full stack engineer",
    period: "2024 – present",
  },
];

export const education: readonly AboutEntry[] = [
  {
    title: "School 21 / 42 Network",
    detail: "Software engineering: C, algorithms, POSIX systems",
    period: "2025 – 2026",
  },
  {
    title: "Najot Ta\u2019lim",
    detail: "Web development bootcamp: TypeScript, React, Next.js",
    period: "2024 – 2025",
  },
];

export type SkillGroup = {
  readonly label: string;
  readonly items: readonly string[];
};

export const skillGroups: readonly SkillGroup[] = [
  {
    label: "Frontend",
    items: [
      "TypeScript",
      "React 19",
      "Next.js 16",
      "Tailwind CSS",
      "shadcn/ui",
      "TanStack Query",
      "Zustand",
      "Redux Toolkit",
      "Three.js",
    ],
  },
  {
    label: "Backend",
    items: [
      "Node.js",
      "NestJS",
      "PostgreSQL",
      "Prisma",
      "Redis",
      "WebSockets",
      "Python",
      "FastAPI",
    ],
  },
  {
    label: "Infrastructure",
    items: ["Docker", "Cloudflare", "Vercel", "AWS", "GitHub Actions"],
  },
  { label: "Testing", items: ["Vitest", "Jest", "Playwright"] },
  {
    label: "Languages",
    items: [
      "Uzbek (native)",
      "English (professional)",
      "Russian (conversational)",
    ],
  },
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
  { label: "Cloudflare", slug: "cloudflare", bg: "#B85A0B", fg: "#ffffff" },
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
    "Have a role or a project in mind? Leave your email and I\u2019ll write back.",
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
  paragraphs: [
    [
      { text: "I\u2019m a " },
      { text: "full stack software engineer", strong: true },
      {
        text: " from Uzbekistan. Most of my work is in Next.js, React and TypeScript, with NestJS and PostgreSQL behind it.",
      },
    ],
    [
      { text: "Right now I lead the customer site of " },
      { text: "Safaar", strong: true },
      {
        text: ", a booking platform for hotels in Uzbekistan. I also built the alumni and career platform for ",
      },
      { text: "Kokand University", strong: true },
      {
        text: ", including its 3D campus map, and worked on the School 21 job platform.",
      },
    ],
    [
      { text: "I learned the fundamentals at " },
      { text: "School 21", strong: true },
      {
        text: ", part of the 42 Network: C, memory management, algorithms and a lot of peer review. It is why I care about types, tests and code that the next person can read.",
      },
    ],
  ] as readonly (readonly BioSegment[])[],
  figure: {
    src: hero.portrait.src,
    alt: brandName,
  },
  closingPrompt: "Want the details?",
  links: [
    { label: "Projects", href: contact.cta.href, external: false },
    { label: "Resume (PDF)", href: hero.ctas.resume.href, external: true },
    { label: "GitHub", href: contact.socials.github, external: true },
    { label: "LinkedIn", href: contact.socials.linkedin, external: true },
  ] as readonly AboutLink[],
} as const;
