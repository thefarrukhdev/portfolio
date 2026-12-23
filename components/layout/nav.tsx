"use client";

import { Moon, Sun } from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import { useTheme } from "next-themes";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  useCallback,
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
  type CSSProperties,
  type ReactNode,
} from "react";

import { useIsDarkTheme, useIsMounted } from "@/components/ui/use-is-mounted";
import { brandName, navItems, type NavItem } from "@/lib/content";
import { EASE, useReducedMotion } from "@/lib/motion";

function isNavItemActive(item: NavItem, pathname: string): boolean {
  return item.href === "/"
    ? pathname === "/"
    : pathname === item.href || pathname.startsWith(`${item.href}/`);
}

/**
 * Toggles between light and dark themes using a radial View Transition
 * originating from the clicked button when supported and motion is enabled.
 */
function toggleThemeWithTransition(
  isDark: boolean,
  setTheme: (theme: string) => void,
  buttonEl: HTMLButtonElement,
  prefersReducedMotion: boolean
): void {
  const next = isDark ? "light" : "dark";

  // The other theme's elements become displayed now; they must not animate in.
  document.querySelectorAll<HTMLElement>("[data-enter]").forEach((element) => {
    element.dataset.entered = "";
  });

  const supportsViewTransitions =
    typeof document !== "undefined" &&
    typeof document.startViewTransition === "function";

  if (!supportsViewTransitions || prefersReducedMotion) {
    setTheme(next);
    return;
  }

  const rect = buttonEl.getBoundingClientRect();
  const cx = rect.left + rect.width / 2;
  const cy = rect.top + rect.height / 2;
  const radius = Math.hypot(
    Math.max(cx, window.innerWidth - cx),
    Math.max(cy, window.innerHeight - cy)
  );

  const root = document.documentElement;
  root.style.setProperty("--theme-cx", `${cx}px`);
  root.style.setProperty("--theme-cy", `${cy}px`);
  root.style.setProperty("--theme-r", `${radius}px`);
  root.dataset.themeAnim = "1";

  const transition = document.startViewTransition(() => {
    setTheme(next);
  });

  transition.finished
    .catch(() => {})
    .finally(() => {
      delete root.dataset.themeAnim;
    });
}

function lightNavLinkClass(isActive: boolean): string {
  return `focus-ring rounded-sm text-[18px] tracking-[0.4px] text-black transition-opacity duration-300 ${
    isActive ? "font-normal opacity-100" : "opacity-50 hover:opacity-100"
  }`;
}

function SiteNavLink({
  item,
  isActive,
  className,
  onClick,
  children,
}: {
  item: NavItem;
  isActive: boolean;
  className: string;
  onClick?: (() => void) | undefined;
  children?: ReactNode;
}): ReactNode {
  return (
    <Link
      href={item.href}
      aria-current={isActive ? "page" : undefined}
      {...(onClick ? { onClick } : {})}
      className={className}
    >
      {children ?? item.label}
    </Link>
  );
}

function LightThemeToggle({
  onToggle,
}: {
  onToggle: (buttonEl: HTMLButtonElement) => void;
}): ReactNode {
  return (
    <button
      type="button"
      onClick={(event) => onToggle(event.currentTarget)}
      aria-label="Switch to dark theme"
      className="focus-ring inline-flex cursor-pointer items-center justify-center rounded-sm p-1 text-black opacity-50 transition-opacity duration-300 hover:opacity-100"
    >
      <Moon className="h-[18px] w-[18px]" aria-hidden="true" />
    </button>
  );
}

function NavThemeToggle({
  mounted,
  isDark,
  onToggle,
}: {
  mounted: boolean;
  isDark: boolean;
  onToggle: (buttonEl: HTMLButtonElement) => void;
}): ReactNode {
  return (
    <button
      type="button"
      onClick={(event) => onToggle(event.currentTarget)}
      aria-label={
        mounted
          ? isDark
            ? "Switch to light theme"
            : "Switch to dark theme"
          : "Toggle theme"
      }
      aria-pressed={mounted ? isDark : undefined}
      className="focus-ring bg-background ring-foreground/8 relative inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded-full ring-1 transition-colors"
    >
      <span aria-hidden="true" className="relative h-4 w-4">
        <Sun
          className={`text-foreground absolute inset-0 h-4 w-4 transition-all duration-300 ${
            mounted && isDark
              ? "scale-100 rotate-0 opacity-100"
              : "scale-0 -rotate-90 opacity-0"
          }`}
        />
        <Moon
          className={`text-foreground absolute inset-0 h-4 w-4 transition-all duration-300 ${
            mounted && !isDark
              ? "scale-100 rotate-0 opacity-100"
              : "scale-0 rotate-90 opacity-0"
          }`}
        />
      </span>
    </button>
  );
}

function LightHeader({
  pathname,
  activeIndex,
  prefersReducedMotion,
  onThemeToggle,
}: {
  pathname: string;
  activeIndex: number;
  prefersReducedMotion: boolean;
  onThemeToggle: (buttonEl: HTMLButtonElement) => void;
}): ReactNode {
  const [isScrolled, setIsScrolled] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  useEffect(() => {
    const handleScroll = (): void => {
      setIsScrolled(window.scrollY > 0);
    };
    handleScroll();
    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  useEffect(() => {
    const id = requestAnimationFrame(() => setMobileMenuOpen(false));
    return () => cancelAnimationFrame(id);
  }, [pathname]);

  useEffect(() => {
    if (!mobileMenuOpen) return;

    const mediaQuery = window.matchMedia("(min-width: 640px)");
    const closeIfDesktop = (): void => {
      if (mediaQuery.matches) {
        setMobileMenuOpen(false);
      }
    };

    const rafId = requestAnimationFrame(closeIfDesktop);
    mediaQuery.addEventListener("change", closeIfDesktop);

    const handleKeyDown = (event: KeyboardEvent): void => {
      if (event.key === "Escape") {
        setMobileMenuOpen(false);
      }
    };
    window.addEventListener("keydown", handleKeyDown);

    return () => {
      cancelAnimationFrame(rafId);
      mediaQuery.removeEventListener("change", closeIfDesktop);
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [mobileMenuOpen]);

  const handleLightThemeToggle = (buttonEl: HTMLButtonElement): void => {
    setMobileMenuOpen(false);
    onThemeToggle(buttonEl);
  };

  return (
    <header
      data-enter="fade"
      style={
        { "--enter-duration": "0.4s", "--enter-y": "-8px" } as CSSProperties
      }
      className={`fixed top-0 left-0 z-50 block w-full transition-[background-color,box-shadow] duration-300 dark:hidden ${
        isScrolled || mobileMenuOpen
          ? "bg-white shadow-[0_3px_8px_0_rgba(0,0,0,0.05)]"
          : "bg-transparent"
      }`}
    >
      <div className="mx-auto flex h-20 max-w-[1040px] items-center justify-between px-5 sm:px-10">
        <Link
          href="/"
          onClick={() => setMobileMenuOpen(false)}
          className="focus-ring rounded-sm text-[25px] font-bold tracking-normal text-[#162232] transition-opacity hover:opacity-90"
        >
          {brandName}
        </Link>

        <nav
          aria-label="Main navigation"
          className="hidden items-center gap-[18px] sm:flex"
        >
          {navItems.map((item, index) => (
            <SiteNavLink
              key={item.href}
              item={item}
              isActive={index === activeIndex}
              className={lightNavLinkClass(index === activeIndex)}
            />
          ))}
          <LightThemeToggle onToggle={handleLightThemeToggle} />
        </nav>

        <div className="flex items-center gap-2 sm:hidden">
          <LightThemeToggle onToggle={handleLightThemeToggle} />
          <button
            type="button"
            onClick={() => setMobileMenuOpen((prev) => !prev)}
            aria-label={
              mobileMenuOpen ? "Close navigation menu" : "Open navigation menu"
            }
            aria-expanded={mobileMenuOpen}
            aria-controls="light-mobile-nav"
            className="burger-menu focus-ring relative inline-flex h-10 w-10 cursor-pointer flex-col items-center justify-center gap-[5px] rounded-md"
          >
            <span
              aria-hidden="true"
              className={`block h-[2px] w-[22px] rounded-full bg-[#162232] transition-transform duration-300 ${
                mobileMenuOpen ? "translate-y-[7px] rotate-45" : ""
              }`}
            />
            <span
              aria-hidden="true"
              className={`block h-[2px] w-[22px] rounded-full bg-[#162232] transition-opacity duration-200 ${
                mobileMenuOpen ? "opacity-0" : "opacity-100"
              }`}
            />
            <span
              aria-hidden="true"
              className={`block h-[2px] w-[22px] rounded-full bg-[#162232] transition-transform duration-300 ${
                mobileMenuOpen ? "-translate-y-[7px] -rotate-45" : ""
              }`}
            />
          </button>
        </div>
      </div>

      <AnimatePresence>
        {mobileMenuOpen ? (
          <motion.nav
            id="light-mobile-nav"
            aria-label="Mobile"
            initial={
              prefersReducedMotion ? { opacity: 0 } : { opacity: 0, y: -6 }
            }
            animate={{ opacity: 1, y: 0 }}
            exit={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, y: -6 }}
            transition={
              prefersReducedMotion
                ? { duration: 0.01 }
                : { duration: 0.2, ease: EASE }
            }
            className="border-t border-[#eee] bg-white px-5 py-4 sm:hidden"
          >
            <ul className="flex flex-col gap-3">
              {navItems.map((item, index) => (
                <li key={item.href}>
                  <SiteNavLink
                    item={item}
                    isActive={index === activeIndex}
                    onClick={() => setMobileMenuOpen(false)}
                    className={`block py-1 ${lightNavLinkClass(index === activeIndex)}`}
                  />
                </li>
              ))}
            </ul>
          </motion.nav>
        ) : null}
      </AnimatePresence>
    </header>
  );
}

function DarkPillNav({
  pathname,
  activeIndex,
  mounted,
  isDark,
  prefersReducedMotion,
  onThemeToggle,
}: {
  pathname: string;
  activeIndex: number;
  mounted: boolean;
  isDark: boolean;
  prefersReducedMotion: boolean;
  onThemeToggle: (buttonEl: HTMLButtonElement) => void;
}): ReactNode {
  const listRef = useRef<HTMLUListElement>(null);
  const itemRefs = useRef<Array<HTMLLIElement | null>>([]);
  const [pillRect, setPillRect] = useState<{
    x: number;
    width: number;
  } | null>(null);
  const [hasMeasured, setHasMeasured] = useState(false);

  const measurePill = useCallback((): void => {
    const list = listRef.current;
    const activeEl = activeIndex >= 0 ? itemRefs.current[activeIndex] : null;
    if (!list || !activeEl) {
      setPillRect(null);
      return;
    }
    const listRect = list.getBoundingClientRect();
    const itemRect = activeEl.getBoundingClientRect();
    if (listRect.width === 0 || itemRect.width === 0) {
      setPillRect(null);
      return;
    }
    setPillRect({
      x: itemRect.left - listRect.left,
      width: itemRect.width,
    });
  }, [activeIndex]);

  useLayoutEffect(() => {
    measurePill();

    const list = listRef.current;
    if (!list || typeof ResizeObserver === "undefined") return;

    // Re-measure when dark pill transitions from display:none -> display:block or fonts settle.
    const observer = new ResizeObserver(() => {
      measurePill();
    });
    observer.observe(list);
    return () => observer.disconnect();
  }, [measurePill, pathname, isDark]);

  useEffect(() => {
    if (!pillRect) return;
    const id = requestAnimationFrame(() => setHasMeasured(true));
    return () => cancelAnimationFrame(id);
  }, [pillRect]);

  return (
    <nav
      aria-label="Primary"
      className="fixed top-6 left-1/2 z-50 hidden -translate-x-1/2 dark:block"
    >
      <div className="border-foreground/8 bg-background flex items-center gap-1 rounded-full border p-1.5 shadow-sm">
        <ul ref={listRef} className="relative flex items-center gap-1">
          {pillRect ? (
            <motion.span
              aria-hidden="true"
              initial={false}
              animate={{ x: pillRect.x, width: pillRect.width }}
              transition={
                hasMeasured && !prefersReducedMotion
                  ? { type: "spring", stiffness: 380, damping: 32 }
                  : { duration: 0 }
              }
              style={{ left: 0, top: 0, bottom: 0 }}
              className="bg-foreground/5 ring-foreground/8 absolute rounded-full ring-1"
            />
          ) : null}
          {navItems.map((item, index) => {
            const isActive = index === activeIndex;
            return (
              <li
                key={item.href}
                ref={(el) => {
                  itemRefs.current[index] = el;
                }}
                className="relative"
              >
                <SiteNavLink
                  item={item}
                  isActive={isActive}
                  className="focus-ring relative inline-flex cursor-pointer items-center justify-center rounded-full px-4 py-1.5 text-sm font-medium transition-colors duration-300"
                >
                  <span
                    className={
                      isActive
                        ? "text-foreground relative z-10"
                        : "text-foreground/60 hover:text-foreground relative z-10"
                    }
                  >
                    {item.label}
                  </span>
                </SiteNavLink>
              </li>
            );
          })}
        </ul>
        <NavThemeToggle
          mounted={mounted}
          isDark={isDark}
          onToggle={onThemeToggle}
        />
      </div>
    </nav>
  );
}

/**
 * Dual-theme site navigation:
 * - Light mode renders an editorial fixed header with desktop links and mobile burger drawer.
 * - Dark mode preserves the centered floating pill navigation with animated active indicator.
 */
export function Nav(): ReactNode {
  const pathname = usePathname();
  const mounted = useIsMounted();
  const isDark = useIsDarkTheme();
  const prefersReducedMotion = useReducedMotion();
  const { setTheme } = useTheme();

  const activeIndex = navItems.findIndex((item) =>
    isNavItemActive(item, pathname)
  );

  const handleThemeToggle = (buttonEl: HTMLButtonElement): void => {
    toggleThemeWithTransition(isDark, setTheme, buttonEl, prefersReducedMotion);
  };

  return (
    <>
      <LightHeader
        pathname={pathname}
        activeIndex={activeIndex}
        prefersReducedMotion={prefersReducedMotion}
        onThemeToggle={handleThemeToggle}
      />
      <DarkPillNav
        pathname={pathname}
        activeIndex={activeIndex}
        mounted={mounted}
        isDark={isDark}
        prefersReducedMotion={prefersReducedMotion}
        onThemeToggle={handleThemeToggle}
      />
    </>
  );
}
