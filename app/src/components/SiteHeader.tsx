import { useEffect, useRef, useState } from "react";
import { Link, NavLink, useLocation } from "react-router-dom";
import { SITE } from "../data/site";
import "./site-header.css";

const NAV_LINKS = [
  { to: "/", label: "Home", end: true },
  { to: "/projects", label: "Projects", end: false },
  { to: "/skills", label: "Skills", end: false },
  { to: "/contact", label: "Contact", end: false },
] as const;

const FOCUSABLE_SELECTOR =
  'a[href], button:not([disabled]), [tabindex]:not([tabindex="-1"])';

function isVisibleElement(element: HTMLElement): boolean {
  if (element.hidden || element.closest("[hidden]")) return false;
  const style = window.getComputedStyle(element);
  return style.display !== "none" && style.visibility !== "hidden";
}

export default function SiteHeader() {
  const location = useLocation();
  const headerRef = useRef<HTMLElement>(null);
  const menuRef = useRef<HTMLDivElement>(null);
  const toggleRef = useRef<HTMLButtonElement>(null);
  const firstLinkRef = useRef<HTMLAnchorElement>(null);

  // Store the pathname at which the menu was opened. The open state is derived,
  // so any route change (including browser back/forward) closes the menu
  // without needing an effect.
  const [menuPath, setMenuPath] = useState<string | null>(null);
  const open = menuPath === location.pathname;
  const closeMenu = () => setMenuPath(null);
  const toggleMenu = () => setMenuPath(open ? null : location.pathname);

  useEffect(() => {
    if (!open) return;

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setMenuPath(null);
        toggleRef.current?.focus({ preventScroll: true });
        return;
      }

      if (event.key !== "Tab") return;

      const candidates = [
        ...(headerRef.current?.querySelectorAll<HTMLElement>(FOCUSABLE_SELECTOR) ?? []),
        ...(menuRef.current?.querySelectorAll<HTMLElement>(FOCUSABLE_SELECTOR) ?? []),
      ].filter(isVisibleElement);

      if (candidates.length === 0) return;

      event.preventDefault();
      const active = document.activeElement as HTMLElement | null;
      const currentIndex = active ? candidates.indexOf(active) : -1;
      const nextIndex = event.shiftKey
        ? currentIndex <= 0
          ? candidates.length - 1
          : currentIndex - 1
        : currentIndex === -1 || currentIndex >= candidates.length - 1
          ? 0
          : currentIndex + 1;
      candidates[nextIndex].focus({ preventScroll: true });
    };

    const mediaQuery =
      typeof window.matchMedia === "function"
        ? window.matchMedia("(min-width: 861px)")
        : null;
    const handleViewportChange = (event: MediaQueryListEvent) => {
      if (event.matches) {
        setMenuPath(null);
      }
    };

    document.addEventListener("keydown", handleKeyDown);
    mediaQuery?.addEventListener("change", handleViewportChange);
    document.body.classList.add("menu-open");
    firstLinkRef.current?.focus({ preventScroll: true });

    return () => {
      document.removeEventListener("keydown", handleKeyDown);
      mediaQuery?.removeEventListener("change", handleViewportChange);
      document.body.classList.remove("menu-open");
    };
  }, [open]);

  return (
    <>
      <header
        ref={headerRef}
        className={open ? "site-header is-menu-open" : "site-header"}
      >
        <div className="container site-header__inner">
          <Link
            to="/"
            className="site-header__brand"
            aria-label={`${SITE.name}, home`}
            onClick={closeMenu}
          >
            <span className="site-header__mark" aria-hidden="true" />
            <span>{SITE.name}</span>
          </Link>

          <nav className="site-header__nav" aria-label="Primary">
            {NAV_LINKS.map(({ to, label, end }) => (
              <NavLink
                key={to}
                to={to}
                end={end}
                className={({ isActive }) =>
                  isActive ? "site-header__link is-active" : "site-header__link"
                }
              >
                {label}
              </NavLink>
            ))}
          </nav>

          <a
            className="btn btn--ghost btn--sm site-header__resume"
            href={SITE.resumeUrl}
            target="_blank"
            rel="noopener noreferrer"
          >
            Résumé <span aria-hidden="true">↗</span>
            <span className="visually-hidden"> (opens in a new tab)</span>
          </a>

          <button
            ref={toggleRef}
            type="button"
            className="site-header__toggle"
            aria-expanded={open}
            aria-controls="mobile-menu"
            aria-label={open ? "Close menu" : "Open menu"}
            onClick={toggleMenu}
          >
            <span className="site-header__toggle-box" aria-hidden="true">
              <span />
              <span />
              <span />
            </span>
          </button>
        </div>
      </header>

      <div
        ref={menuRef}
        id="mobile-menu"
        className="mobile-menu"
        role="dialog"
        aria-modal="true"
        aria-label="Navigation menu"
        hidden={!open}
      >
        <nav className="mobile-menu__nav" aria-label="Mobile">
          {NAV_LINKS.map(({ to, label, end }, index) => (
            <NavLink
              key={to}
              ref={index === 0 ? firstLinkRef : undefined}
              to={to}
              end={end}
              className={({ isActive }) =>
                isActive ? "mobile-menu__link is-active" : "mobile-menu__link"
              }
              onClick={closeMenu}
            >
              <span className="mobile-menu__index" aria-hidden="true">
                0{index + 1}
              </span>
              {label}
            </NavLink>
          ))}
        </nav>
        <div className="mobile-menu__footer">
          <a
            className="btn btn--primary"
            href={SITE.resumeUrl}
            target="_blank"
            rel="noopener noreferrer"
          >
            Download résumé <span aria-hidden="true">↗</span>
            <span className="visually-hidden"> (opens in a new tab)</span>
          </a>
          <a className="mobile-menu__email" href={`mailto:${SITE.email}`}>
            {SITE.email}
          </a>
        </div>
      </div>
    </>
  );
}
