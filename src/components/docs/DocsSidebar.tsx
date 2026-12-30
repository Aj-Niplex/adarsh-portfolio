"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { DooIcon } from "@/components/doodles/DooIcon";

export type DocsSidebarItem = {
  title: string;
  href: string;
  hasImage?: boolean;
  children?: { title: string; href: string; hasImage?: boolean }[];
};

export type DocsSidebarGroup = {
  title: string;
  items: DocsSidebarItem[];
};

export interface DocsSidebarProps {
  productName: string;
  hubHref: string;
  groups: DocsSidebarGroup[];
  standalone?: boolean;
  standaloneLabel?: string;
}

function normalizePath(p: string): string {
  if (!p) return "/";
  return p.length > 1 ? p.replace(/\/+$/, "") : p;
}

export function DocsSidebar({
  productName,
  hubHref,
  groups,
  standalone = true,
  standaloneLabel = "Standalone"
}: DocsSidebarProps) {
  const pathname = usePathname() || "";
  const activePath = normalizePath(pathname);

  const [mobileOpen, setMobileOpen] = useState(false);
  const [collapsed, setCollapsed] = useState<Record<string, boolean>>({});

  // Auto-close mobile drawer whenever navigation changes the route.
  useEffect(() => {
    setMobileOpen(false);
  }, [activePath]);

  const toggleGroup = (title: string) => {
    setCollapsed((prev) => ({ ...prev, [title]: !prev[title] }));
  };

  const navContent = (
    <aside className="docs-sidebar" aria-label={`${productName} documentation navigation`}>
      <Link href="/projects" className="docs-sidebar-link" style={{ marginBottom: 6 }}>
        <span style={{ display: "inline-flex", alignItems: "center", gap: 6 }}>
          <DooIcon name="chevron-left" size={14} aria-hidden />
          <span>All projects</span>
        </span>
      </Link>

      <Link
        href={hubHref}
        className="docs-sidebar-home"
        aria-current={activePath === normalizePath(hubHref) ? "page" : undefined}
      >
        <DooIcon name="notebook" size={16} aria-hidden />
        <span>{productName}</span>
      </Link>

      {standalone ? (
        <div
          style={{
            display: "inline-flex",
            alignItems: "center",
            gap: 5,
            margin: "6px 10px 4px",
            padding: "3px 9px",
            borderRadius: 999,
            background: "var(--teal-soft)",
            color: "var(--teal)",
            fontSize: "0.72rem",
            fontWeight: 700
          }}
        >
          <DooIcon name="check-tick-circle" size={13} aria-hidden />
          <span>{standaloneLabel}</span>
        </div>
      ) : null}

      {groups.map((group) => {
        const hasActive = group.items.some(
          (item) =>
            normalizePath(item.href) === activePath ||
            Boolean(item.children?.some((ch) => normalizePath(ch.href) === activePath))
        );
        const isClosed = Boolean(collapsed[group.title]) && !hasActive;
        return (
          <div className="docs-sidebar-group" key={group.title}>
            <button
              type="button"
              onClick={() => toggleGroup(group.title)}
              aria-expanded={!isClosed}
              style={{
                width: "100%",
                display: "flex",
                alignItems: "center",
                justifyContent: "space-between",
                padding: "0 10px",
                marginBottom: isClosed ? 0 : 6,
                border: 0,
                background: "transparent",
                cursor: "pointer",
                textAlign: "left"
              }}
            >
              <h2 style={{ padding: 0, margin: 0 }}>{group.title}</h2>
              <DooIcon
                name={isClosed ? "chevron-right" : "chevron-down"}
                size={13}
                aria-hidden
              />
            </button>
            {!isClosed ? (
              <ul>
                {group.items.map((item) => {
                  const isActive = normalizePath(item.href) === activePath;
                  const childActive = Boolean(
                    item.children?.some((ch) => normalizePath(ch.href) === activePath)
                  );
                  const showKids = Boolean(item.children && item.children.length > 0 && (isActive || childActive || activePath.startsWith(normalizePath(item.href) + "/")));
                  return (
                    <li key={item.href}>
                      <Link
                        href={item.href}
                        className={"docs-sidebar-link" + (isActive ? " is-active" : childActive ? " is-parent-active" : "")}
                        aria-current={isActive ? "page" : undefined}
                      >
                        <span>{item.title}</span>
                        {item.hasImage ? <span className="docs-img-dot" title="Illustrated page" aria-hidden="true" /> : null}
                      </Link>
                      {showKids && item.children ? (
                        <ul className="docs-sidebar-sub">
                          {item.children.map((ch) => {
                            const chActive = normalizePath(ch.href) === activePath;
                            return (
                              <li key={ch.href}>
                                <Link
                                  href={ch.href}
                                  className={"docs-sidebar-link is-sub" + (chActive ? " is-active" : "")}
                                  aria-current={chActive ? "page" : undefined}
                                >
                                  <span>{ch.title}</span>
                                  {ch.hasImage ? <span className="docs-img-dot" title="Illustrated page" aria-hidden="true" /> : null}
                                </Link>
                              </li>
                            );
                          })}
                        </ul>
                      ) : null}
                    </li>
                  );
                })}
              </ul>
            ) : null}
          </div>
        );
      })}
    </aside>
  );

  return (
    <>
      <div className="docs-mobile-bar">
        <button
          type="button"
          onClick={() => setMobileOpen((v) => !v)}
          aria-expanded={mobileOpen}
          aria-label={mobileOpen ? "Close docs menu" : "Open docs menu"}
        >
          <DooIcon
            name={mobileOpen ? "multiple-cross-cancel-default" : "sidebar-left-open"}
            size={16}
            aria-hidden
          />
          <span>{mobileOpen ? "Close menu" : `${productName} docs`}</span>
        </button>
        <button
          type="button"
          onClick={() => window.dispatchEvent(new CustomEvent("open-docs-search"))}
          aria-label="Search documentation"
        >
          <DooIcon name="search-default" size={15} aria-hidden />
          <span>Search</span>
        </button>
      </div>

      <div className={mobileOpen ? "docs-sidebar-slot is-open" : "docs-sidebar-slot"}>
        {navContent}
      </div>

      <style>{`
        .docs-sidebar-slot { display: none; }
        .docs-sidebar-slot.is-open { display: block; margin-bottom: 16px; }
        @media (min-width: 960px) { .docs-sidebar-slot { display: block; } }
      `}</style>
    </>
  );
}
