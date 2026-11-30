import { LightFooter } from "@/components/layout/footer";
import { Nav } from "@/components/layout/nav";
import { PageBackdrop } from "@/components/layout/page-backdrop";
import { Providers } from "@/components/layout/providers";
import { SkipToContent } from "@/components/layout/skip-to-content";
import { brandName, contact, hero } from "@/lib/content";
import { baseMetadata, siteConfig } from "@/lib/metadata";
import type { Metadata, Viewport } from "next";
import { Fraunces, Geist, Geist_Mono } from "next/font/google";
import localFont from "next/font/local";
import type { ReactNode } from "react";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
  display: "swap",
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
  display: "swap",
});

const fraunces = Fraunces({
  variable: "--font-fraunces",
  subsets: ["latin"],
  axes: ["opsz", "SOFT"],
  display: "swap",
});

const sourceSans = localFont({
  src: [
    {
      path: "./fonts/source-sans-pro-300.woff2",
      weight: "300",
      style: "normal",
    },
    {
      path: "./fonts/source-sans-pro-400.woff2",
      weight: "400",
      style: "normal",
    },
    {
      path: "./fonts/source-sans-pro-600.woff2",
      weight: "600",
      style: "normal",
    },
    {
      path: "./fonts/source-sans-pro-700.woff2",
      weight: "700",
      style: "normal",
    },
  ],
  variable: "--font-source-sans",
  display: "swap",
});

export const metadata: Metadata = baseMetadata;

export const viewport: Viewport = {
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#ffffff" },
    { media: "(prefers-color-scheme: dark)", color: "#0a0a0a" },
  ],
  width: "device-width",
  initialScale: 1,
  maximumScale: 5,
};

const SITE_CORNERS = ["top-left", "top-right"] as const;

const personSchema = {
  "@context": "https://schema.org",
  "@type": "Person",
  name: brandName,
  url: siteConfig.url,
  image: `${siteConfig.url}${hero.portrait.src}`,
  jobTitle: contact.role,
  sameAs: [contact.socials.github, contact.socials.linkedin],
  knowsAbout: [
    "Full Stack Architecture",
    "Next.js",
    "React",
    "TypeScript",
    "Node.js",
    "NestJS",
    "PostgreSQL",
    "Python",
    "Tailwind CSS",
    "AWS",
    "Docker",
    "Web Performance",
  ],
};

export default function RootLayout({
  children,
}: Readonly<{
  children: ReactNode;
}>): ReactNode {
  return (
    <html
      lang="en"
      className={`${geistSans.variable} ${geistMono.variable} ${fraunces.variable} ${sourceSans.variable}`}
      suppressHydrationWarning
    >
      <body className="bg-background text-foreground flex min-h-screen flex-col font-sans antialiased">
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(personSchema) }}
        />
        <Providers>
          <div className="site-frame site-frame--top" aria-hidden="true" />
          <div className="site-frame site-frame--left" aria-hidden="true" />
          <div className="site-frame site-frame--right" aria-hidden="true" />
          {SITE_CORNERS.map((corner) => (
            <svg
              key={corner}
              className={`site-corner site-corner--${corner}`}
              width="50"
              height="50"
              viewBox="0 0 50 50"
              fill="none"
              xmlns="http://www.w3.org/2000/svg"
              aria-hidden="true"
            >
              <path
                d="M5.50871e-06 0C-0.00788227 37.3001 8.99616 50.0116 50 50H5.50871e-06V0Z"
                fill="currentColor"
              />
            </svg>
          ))}
          <SkipToContent />
          <PageBackdrop />
          <Nav />
          {children}
          <LightFooter />
        </Providers>
      </body>
    </html>
  );
}
