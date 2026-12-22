export const features = {
  smoothScroll: true,
  drumScroll: true,
} as const;

const rawSiteUrl = process.env.NEXT_PUBLIC_SITE_URL?.trim();

export const SITE_URL =
  rawSiteUrl && rawSiteUrl.length > 0
    ? rawSiteUrl.replace(/\/+$/, "")
    : "https://thefarrukhdev.vercel.app";

export const LOCALE = "uz-UZ";
export const TIMEZONE = "Asia/Tashkent";
export const TELEGRAM_MAX_LENGTH = 4096;
