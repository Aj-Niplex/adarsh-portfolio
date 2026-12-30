"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { DooIcon } from "@/components/doodles/DooIcon";
import { NAV, PORTFOLIOS, SITE } from "@/lib/site";
import { FooterNews } from "./FooterNews";
import { GitHubFollowPill } from "./GitHubStarButton";
import { ThemeSwitcher } from "./ThemeSwitcher";
import { ViewCounter } from "./ViewCounter";

function dispatchOpenDocsSearch() {
  if (typeof window === "undefined") return;
  window.dispatchEvent(new CustomEvent("open-docs-search", { cancelable: true }));
}

export function Header() {
  const pathname = usePathname();
  const [menuOpen, setMenuOpen] = useState(false);

  // Auto-close mobile drawer whenever the route changes.
  useEffect(() => {
    setMenuOpen(false);
  }, [pathname]);

  // Global Cmd+K / Ctrl+K opens docs search modal.
  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === "k") {
        event.preventDefault();
        dispatchOpenDocsSearch();
      } else if (event.key === "Escape") {
        setMenuOpen(false);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, []);

  return (
    <header className="site-header">
      <div className="container header-inner">
        <Link href="/" className="brand" aria-label={`${SITE.name} home`}>
          <Image
            src="/logos/niplex-logo.png"
            alt=""
            width={36}
            height={30}
            className="brand-logo"
            priority
          />
          <span className="brand-text">
            <strong>{SITE.alias}</strong>
            <small>{SITE.name}</small>
          </span>
        </Link>

        <nav className="nav" aria-label="Main">
          {NAV.map((item) => {
            const active = pathname === item.href || pathname.startsWith(`${item.href}/`);
            return (
              <Link
                key={item.href}
                href={item.href}
                className={active ? "nav-link is-active" : "nav-link"}
                aria-current={active ? "page" : undefined}
              >
                {item.label}
              </Link>
            );
          })}
        </nav>

        <div className="header-actions">
          <button
            type="button"
            className="header-search"
            onClick={dispatchOpenDocsSearch}
            aria-label="Search docs"
          >
            <DooIcon name="search-default" size={15} aria-hidden />
            <span className="header-search-label">Search docs</span>
            <kbd className="header-kbd" aria-hidden="true">
              ⌘K
            </kbd>
          </button>

          <a
            href={SITE.github}
            target="_blank"
            rel="noreferrer"
            className="header-icon-btn"
            aria-label={`GitHub profile @${SITE.handle}`}
            title={`GitHub @${SITE.handle}`}
          >
            <DooIcon name="github" size={18} aria-hidden />
          </a>

          <ThemeSwitcher />

          <button
            type="button"
            className="header-menu-btn"
            aria-label={menuOpen ? "Close menu" : "Open menu"}
            aria-expanded={menuOpen}
            aria-controls="mobile-nav-drawer"
            onClick={() => setMenuOpen((prev) => !prev)}
          >
            <DooIcon
              name={menuOpen ? "multiple-cross-cancel-default" : "burger-menu-three"}
              size={19}
              aria-hidden
            />
          </button>
        </div>
      </div>

      {menuOpen ? (
        <div
          className="mobile-drawer-backdrop"
          aria-hidden="true"
          onClick={() => setMenuOpen(false)}
        />
      ) : null}

      <div
        id="mobile-nav-drawer"
        className={menuOpen ? "mobile-drawer is-open" : "mobile-drawer"}
        hidden={!menuOpen}
      >
        <div className="container mobile-drawer-inner">
          <button
            type="button"
            className="mobile-search-btn"
            onClick={() => {
              setMenuOpen(false);
              dispatchOpenDocsSearch();
            }}
          >
            <DooIcon name="search-default" size={16} aria-hidden />
            <span>Search docs</span>
            <kbd className="header-kbd">⌘K</kbd>
          </button>

          <nav className="mobile-nav" aria-label="Mobile">
            <Link href="/" onClick={() => setMenuOpen(false)}>
              <DooIcon name="home-simple" size={17} aria-hidden />
              <span>Home</span>
            </Link>
            {NAV.map((item) => {
              const icon =
                item.href === "/projects"
                  ? "grid-dashboard-01"
                  : item.href === "/about"
                    ? "user-circle"
                    : item.href === "/submit"
                      ? "send-plane-slant"
                      : "envelope-default";
              const active =
                pathname === item.href || pathname.startsWith(`${item.href}/`);
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={active ? "is-active" : undefined}
                  onClick={() => setMenuOpen(false)}
                >
                  <DooIcon name={icon} size={17} aria-hidden />
                  <span>{item.label}</span>
                </Link>
              );
            })}
          </nav>

          <div className="mobile-drawer-foot">
            <GitHubFollowPill />
            <a
              href={SITE.linkedin}
              target="_blank"
              rel="noreferrer"
              className="mobile-social-link"
            >
              <DooIcon name="linkedin" size={16} aria-hidden />
              <span>LinkedIn</span>
            </a>
          </div>
        </div>
      </div>
    </header>
  );
}

export function Footer() {
  return (
    <footer className="site-footer">
      <FooterNews />
      <div className="container footer-inner">
        <div className="footer-brand">
          <div className="footer-brand-row">
            <Image src="/logos/niplex-logo.png" alt="" width={28} height={23} className="brand-logo" />
            <strong>{SITE.name}</strong>
            <span className="footer-dot">·</span>
            <span>{SITE.alias}</span>
          </div>
          <p className="footer-tagline">{SITE.tagline}.</p>
          <div className="footer-cta-row">
            <GitHubFollowPill compact />
            <a
              href={SITE.linkedin}
              target="_blank"
              rel="noreferrer"
              className="footer-social-pill"
            >
              <DooIcon name="linkedin" size={14} aria-hidden />
              <span>LinkedIn</span>
            </a>
          </div>
          <ViewCounter />
        </div>

        <div className="footer-cols">
          <div className="footer-col">
            <h3>Explore</h3>
            <ul className="footer-links">
              <li>
                <Link href="/projects">Projects</Link>
              </li>
              <li>
                <Link href="/about">About</Link>
              </li>
              <li>
                <Link href="/submit">Submit</Link>
              </li>
              <li>
                <Link href="/signup">Sign up</Link>
              </li>
            </ul>
          </div>

          <div className="footer-col">
            <h3>Updates &amp; Legal</h3>
            <ul className="footer-links">
              <li>
                <Link href="/newsletter">Newsletter</Link>
              </li>
              <li>
                <Link href="/unsubscribe">Unsubscribe</Link>
              </li>
              <li>
                <Link href="/privacy">Privacy Policy</Link>
              </li>
              <li>
                <a href="/llms.txt">llms.txt</a>
              </li>
            </ul>
          </div>

          <div className="footer-col">
            <h3>Profiles</h3>
            <ul className="footer-links">
              <li>
                <a href={SITE.github} target="_blank" rel="noreferrer">
                  GitHub (@{SITE.handle})
                </a>
              </li>
              <li>
                <a href={SITE.linkedin} target="_blank" rel="noreferrer">
                  LinkedIn
                </a>
              </li>
              {PORTFOLIOS.map((p) => (
                <li key={p.href}>
                  <a href={p.href} target="_blank" rel="noreferrer">
                    {p.label}
                  </a>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>

      <div className="container footer-bottom">
        <span>Built by {SITE.name} ({SITE.alias}) · {SITE.region}</span>
        <span>
          Icons:{" "}
          <a href="https://dooicons.vercel.app" target="_blank" rel="noreferrer">
            dooicons
          </a>{" "}
          (MIT License)
        </span>
      </div>
    </footer>
  );
}
