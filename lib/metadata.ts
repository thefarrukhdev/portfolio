import type { Metadata } from "next";
import { SITE_URL } from "@/lib/config";

export const siteConfig = {
  name: "Farrukh Jumayev",
  description:
    "Full Stack Software Engineer specializing in Next.js 15, TypeScript, Node.js, Python, and PostgreSQL. Focused on architecting scalable backend APIs, deterministic data systems, and high-performance web platforms.",
  url: SITE_URL,
  ogImage: "/farrukh.webp",
  creator: "@thefarrukhdev",
  authors: [
    {
      name: "Farrukh Jumayev",
      url: SITE_URL,
    },
  ],
  keywords: [
    "Farrukh Jumayev",
    "Full Stack Software Engineer",
    "Software Engineer",
    "Next.js Developer",
    "TypeScript",
    "PostgreSQL",
    "Python",
    "Node.js",
    "React",
    "AWS",
    "School 21",
    "Web Performance",
  ],
} as const;

const DEFAULT_TITLE = `${siteConfig.name} — Full Stack Software Engineer`;

const baseOpenGraph = {
  type: "website" as const,
  locale: "en_US",
  url: siteConfig.url,
  title: siteConfig.name,
  description: siteConfig.description,
  siteName: siteConfig.name,
  images: [
    {
      url: siteConfig.ogImage,
      width: 1200,
      height: 630,
      alt: siteConfig.name,
    },
  ],
};

const baseTwitter = {
  card: "summary_large_image" as const,
  title: siteConfig.name,
  description: siteConfig.description,
  images: [siteConfig.ogImage],
  creator: siteConfig.creator,
};

export const baseMetadata: Metadata = {
  metadataBase: new URL(siteConfig.url),
  title: {
    default: DEFAULT_TITLE,
    template: `%s | ${siteConfig.name}`,
  },
  description: siteConfig.description,
  keywords: [...siteConfig.keywords],
  authors: [...siteConfig.authors],
  creator: siteConfig.creator,
  publisher: siteConfig.name,
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      "max-video-preview": -1,
      "max-image-preview": "large",
      "max-snippet": -1,
    },
  },
  alternates: {
    canonical: "/",
  },
  openGraph: baseOpenGraph,
  twitter: baseTwitter,
  icons: {
    icon: "/favicon.ico",
    shortcut: "/favicon-16x16.png",
    apple: "/apple-icon.png",
  },
  manifest: "/site.webmanifest",
};

export function createMetadata({
  title,
  description,
  path = "/",
  image,
  noIndex = false,
}: {
  title?: string;
  description?: string;
  path?: string;
  image?: string;
  noIndex?: boolean;
}): Metadata {
  const normalizedPath = path.startsWith("/") ? path : `/${path}`;
  const url =
    normalizedPath === "/"
      ? siteConfig.url
      : `${siteConfig.url}${normalizedPath}`;
  const ogImage = image ?? siteConfig.ogImage;
  const resolvedDescription = description ?? siteConfig.description;
  const isHome =
    normalizedPath === "/" ||
    !title ||
    title === "Home" ||
    title === DEFAULT_TITLE;
  const displayTitle = isHome ? DEFAULT_TITLE : `${title} | ${siteConfig.name}`;

  return {
    title: isHome ? { absolute: DEFAULT_TITLE } : title,
    description: resolvedDescription,
    alternates: {
      canonical: normalizedPath,
    },
    openGraph: {
      ...baseOpenGraph,
      title: displayTitle,
      description: resolvedDescription,
      url,
      images: [
        {
          url: ogImage,
          width: 1200,
          height: 630,
          alt: displayTitle,
        },
      ],
    },
    twitter: {
      ...baseTwitter,
      title: displayTitle,
      description: resolvedDescription,
      images: [ogImage],
    },
    ...(noIndex && {
      robots: {
        index: false,
        follow: false,
      },
    }),
  };
}
