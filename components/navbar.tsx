"use client";

import { ChevronDown, Menu, X } from "lucide-react";
import { usePathname } from "next/navigation";
import { useCallback, useEffect, useRef, useState } from "react";
import { BNFNWordmark } from "@/components/icons";
import { ThemeSwitch } from "@/components/theme-switch";
import { siteConfig } from "@/config/site";
import styles from "./Navbar.module.css";

const DESKTOP_NAV = "(min-width: 768px)";
const PORTFOLIO_LINKS = [
  { label: "Work", href: "/#showcase" },
  { label: "Experience", href: "/#experience" },
  { label: "Contact", href: "/#contact" },
];
const PLAYGROUND_LINKS = siteConfig.navItems.filter(({ href }) => href !== "/");

type Disclosure = "playground" | "mobile";
type NavItem = { label: string; href: string };

function PlaygroundLinks({
  pathname,
  onNavigate,
}: {
  pathname: string;
  onNavigate: () => void;
}) {
  return PLAYGROUND_LINKS.map(({ label, href }) => (
    <li key={href}>
      <a
        className={styles.panelLink}
        href={href}
        aria-current={pathname === href ? "page" : pathname.startsWith(`${href}/`) ? "location" : undefined}
        onClick={onNavigate}
      >
        {label}
      </a>
    </li>
  ));
}

function PortfolioLink({
  item,
  className,
  onNavigate,
}: {
  item: NavItem;
  className: string;
  onNavigate: () => void;
}) {
  // Native fragments land at their target even when entering from a different route.
  return <a className={className} href={item.href} onClick={onNavigate}>{item.label}</a>;
}

export function Navbar() {
  const pathname = usePathname();
  const headerRef = useRef<HTMLElement>(null);
  const playgroundTrigger = useRef<HTMLButtonElement>(null);
  const mobileTrigger = useRef<HTMLButtonElement>(null);
  const [isHidden, setIsHidden] = useState(false);
  const [openMenu, setOpenMenu] = useState<Disclosure | null>(null);
  const isPlaygroundOpen = openMenu === "playground";
  const isMobileOpen = openMenu === "mobile";

  useEffect(() => {
    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
    let lastY = window.scrollY;
    let hidden = false;
    let frame = 0;

    const updateVisibility = () => {
      frame = 0;
      const currentY = Math.max(0, window.scrollY);
      const delta = currentY - lastY;
      if (currentY >= 32 && Math.abs(delta) <= 8) return;

      lastY = currentY;
      const nextHidden = currentY >= 32 && delta > 0;
      if (nextHidden === hidden) return;

      hidden = nextHidden;
      setIsHidden(hidden);
    };

    const handleScroll = () => {
      if (!reducedMotion.matches && !frame) frame = window.requestAnimationFrame(updateVisibility);
    };

    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => {
      window.removeEventListener("scroll", handleScroll);
      if (frame) window.cancelAnimationFrame(frame);
    };
  }, []);

  const closeMenu = useCallback((restoreFocus = false) => {
    if (restoreFocus) {
      const trigger = openMenu === "playground" ? playgroundTrigger : mobileTrigger;
      trigger.current?.focus({ preventScroll: true });
    }
    setOpenMenu(null);
  }, [openMenu]);

  useEffect(() => {
    if (!openMenu) return;

    const desktop = window.matchMedia(DESKTOP_NAV);
    const handleEscape = (event: KeyboardEvent) => {
      if (event.key !== "Escape" || event.defaultPrevented) return;
      event.preventDefault();
      closeMenu(true);
    };
    const handleOutside = (event: Event) => {
      if (event.target instanceof Node && !headerRef.current?.contains(event.target)) {
        closeMenu();
      }
    };
    const handleBreakpoint = () => {
      const nextTrigger = desktop.matches ? playgroundTrigger.current : mobileTrigger.current;
      if (headerRef.current?.contains(document.activeElement) || document.activeElement === document.body) {
        nextTrigger?.focus({ preventScroll: true });
      }
      closeMenu();
    };

    document.addEventListener("keydown", handleEscape);
    document.addEventListener("pointerdown", handleOutside);
    document.addEventListener("focusin", handleOutside);
    desktop.addEventListener("change", handleBreakpoint);
    return () => {
      document.removeEventListener("keydown", handleEscape);
      document.removeEventListener("pointerdown", handleOutside);
      document.removeEventListener("focusin", handleOutside);
      desktop.removeEventListener("change", handleBreakpoint);
    };
  }, [closeMenu, openMenu]);

  function toggleMenu(menu: Disclosure) {
    setOpenMenu((current) => current === menu ? null : menu);
  }

  function handleNavigate() {
    if (openMenu) closeMenu(true);
  }

  return (
    <header
      ref={headerRef}
      className={styles.header}
      data-scroll-hidden={isHidden && !openMenu}
    >
      <nav className={styles.bar} aria-label="Main navigation">
        {/* eslint-disable-next-line @next/next/no-html-link-for-pages -- A document navigation prevents the frozen transition from retaining the previous route. */}
        <a aria-label="BNFN home" className={styles.brand} href="/" onClick={handleNavigate}>
          <BNFNWordmark className={styles.wordmark} />
        </a>

        <ul className={styles.desktopLinks}>
          {PORTFOLIO_LINKS.map((item) => (
            <li key={item.href}>
              <PortfolioLink item={item} className={styles.topLink} onNavigate={handleNavigate} />
            </li>
          ))}
          <li className={styles.playground}>
            <button
              ref={playgroundTrigger}
              type="button"
              className={styles.trigger}
              aria-controls="portfolio-playground"
              aria-expanded={isPlaygroundOpen}
              onClick={() => toggleMenu("playground")}
            >
              Playground
              <ChevronDown className={styles.chevron} size={15} aria-hidden="true" />
            </button>
            <ul id="portfolio-playground" className={styles.playgroundPanel} hidden={!isPlaygroundOpen}>
              <PlaygroundLinks pathname={pathname} onNavigate={handleNavigate} />
            </ul>
          </li>
        </ul>

        <div className={styles.controls}>
          <ThemeSwitch className={styles.theme} classNames={{ wrapper: styles.themeIcon }} />
          <button
            ref={mobileTrigger}
            type="button"
            className={`${styles.trigger} ${styles.mobileTrigger}`}
            aria-controls="portfolio-mobile-menu"
            aria-expanded={isMobileOpen}
            onClick={() => toggleMenu("mobile")}
          >
            Menu
            {isMobileOpen ? <X size={17} aria-hidden="true" /> : <Menu size={17} aria-hidden="true" />}
          </button>
          <div id="portfolio-mobile-menu" className={styles.mobilePanel} hidden={!isMobileOpen}>
            <ul className={styles.mobileLinks}>
              {PORTFOLIO_LINKS.map((item) => (
                <li key={item.href}>
                  <PortfolioLink item={item} className={styles.panelLink} onNavigate={handleNavigate} />
                </li>
              ))}
            </ul>
            <p id="portfolio-mobile-playground-label" className={styles.groupTitle}>Playground</p>
            <ul aria-labelledby="portfolio-mobile-playground-label" className={styles.mobileLinks}>
              <PlaygroundLinks pathname={pathname} onNavigate={handleNavigate} />
            </ul>
          </div>
        </div>
      </nav>
    </header>
  );
}
