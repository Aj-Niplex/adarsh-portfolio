import type { ReactNode } from "react";
import Link from "next/link";
import type { Block, KmImageRef } from "@/lib/km/types";
import { DooIcon } from "@/components/doodles/DooIcon";
import { GitHubStarButton } from "@/components/GitHubStarButton";
import { DocsBody, extractHeadings } from "./DocsBody";
import { renderDocsInline } from "./DocsCallout";
import { DocsSidebar, type DocsSidebarGroup } from "./DocsSidebar";
import { DocsToc } from "./DocsToc";

export type DocsBadge = {
  label: string;
  tone?: "default" | "standalone" | "bridge" | "warning" | "private" | "license";
};

export type DocsPagerLink = {
  title: string;
  href: string;
};

export interface DocsShellProps {
  productName: string;
  hubHref: string;
  groups: DocsSidebarGroup[];
  title: string;
  lead?: string;
  blocks: Block[];
  baseUrl?: string;
  updated?: string;
  badges?: DocsBadge[];
  standalone?: boolean;
  standaloneLabel?: string;
  repoUrl?: string;
  stars?: number;
  prev?: DocsPagerLink | null;
  next?: DocsPagerLink | null;
  topSlot?: ReactNode;
  image?: KmImageRef;
  imageLayout?: "banner" | "split";
  renderImage?: (img: KmImageRef) => ReactNode;
  renderCardImage?: (img: KmImageRef) => ReactNode;
  refResolver?: (ids: string[]) => { label: string; href: string }[];
  seeAlso?: DocsPagerLink[];
}

function badgeStyle(tone: DocsBadge["tone"]) {
  switch (tone) {
    case "standalone":
      return { background: "var(--teal-soft)", color: "var(--teal)", borderColor: "var(--teal)" };
    case "bridge":
      return {
        background: "var(--indigo-soft)",
        color: "var(--indigo)",
        borderColor: "var(--indigo)"
      };
    case "warning":
      return {
        background: "var(--amber-soft)",
        color: "var(--amber)",
        borderColor: "var(--amber)"
      };
    case "private":
      return { background: "var(--surface-2)", color: "var(--muted)", borderColor: "var(--border)" };
    case "license":
      return {
        background: "var(--surface-2)",
        color: "var(--ink)",
        borderColor: "var(--border-strong)"
      };
    default:
      return undefined;
  }
}

function badgeIcon(tone: DocsBadge["tone"]) {
  switch (tone) {
    case "standalone":
      return "check-tick-circle" as const;
    case "bridge":
      return "link-chain-horizontal" as const;
    case "warning":
      return "alert-triangle" as const;
    case "private":
      return "lock-close" as const;
    case "license":
      return "balance-scale-law" as const;
    default:
      return null;
  }
}

export function DocsShell({
  productName,
  hubHref,
  groups,
  title,
  lead,
  blocks,
  baseUrl,
  updated,
  badges = [],
  standalone = true,
  standaloneLabel = "Standalone",
  repoUrl,
  stars,
  prev,
  next,
  topSlot,
  image,
  imageLayout = "banner",
  renderImage,
  renderCardImage,
  refResolver,
  seeAlso = []
}: DocsShellProps) {
  const headings = extractHeadings(blocks);
  const showSplitHero = Boolean(image && renderImage && imageLayout === "split");
  const showBannerHero = Boolean(image && renderImage && imageLayout === "banner");

  return (
    <div className="docs-shell">
      <div className="docs-topbar">
        <nav aria-label="Breadcrumb" style={{ fontSize: "0.86rem", color: "var(--muted)" }}>
          <Link href="/" style={{ color: "inherit", textDecoration: "none" }}>
            Home
          </Link>
          {" / "}
          <Link href="/projects" style={{ color: "inherit", textDecoration: "none" }}>
            Projects
          </Link>
          {" / "}
          <Link href={hubHref} style={{ color: "inherit", textDecoration: "none" }}>
            {productName}
          </Link>
          {" / "}
          <span style={{ color: "var(--ink)", fontWeight: 600 }}>{title}</span>
        </nav>

        <div className="docs-badges">
          {badges.map((b) => {
            const icon = badgeIcon(b.tone);
            return (
              <span
                key={b.label}
                className="pill"
                style={{
                  display: "inline-flex",
                  alignItems: "center",
                  gap: 5,
                  fontSize: "0.74rem",
                  ...badgeStyle(b.tone)
                }}
              >
                {icon ? <DooIcon name={icon} size={13} aria-hidden /> : null}
                <span>{b.label}</span>
              </span>
            );
          })}
          {repoUrl ? <GitHubStarButton href={repoUrl} stars={stars} compact /> : null}
        </div>
      </div>

      <div className="docs-grid">
        <DocsSidebar
          productName={productName}
          hubHref={hubHref}
          groups={groups}
          standalone={standalone}
          standaloneLabel={standaloneLabel}
        />

        <article className="docs-main">
          {showSplitHero ? (
            <header className="docs-hero-split">
              <div className="docs-hero-copy">
                <h1>{title}</h1>
                {lead ? <p className="lead">{renderDocsInline(lead)}</p> : null}
                {updated ? <p className="docs-updated">Updated {updated}</p> : null}
                {topSlot ? <div className="docs-topslot">{topSlot}</div> : null}
              </div>
              <div className="docs-hero-media">{renderImage?.(image!)}</div>
            </header>
          ) : (
            <header>
              <h1>{title}</h1>
              {lead ? <p className="lead">{renderDocsInline(lead)}</p> : null}
              {updated ? <p className="docs-updated">Updated {updated}</p> : null}
              {topSlot ? <div className="docs-topslot">{topSlot}</div> : null}
              {showBannerHero ? (
                <div className="docs-hero-banner">{renderImage?.(image!)}</div>
              ) : null}
            </header>
          )}

          <DocsBody
            blocks={blocks}
            baseUrl={baseUrl ?? hubHref}
            image={image}
            renderImage={renderImage}
            renderCardImage={renderCardImage}
            hideLeadImage={showSplitHero || showBannerHero}
            refResolver={refResolver}
          />

          {seeAlso.length > 0 ? (
            <div style={{ marginTop: 28 }}>
              <p
                style={{
                  fontFamily: "var(--f-mono-stack)",
                  fontSize: "0.72rem",
                  textTransform: "uppercase",
                  letterSpacing: "0.06em",
                  color: "var(--muted)",
                  marginBottom: 8
                }}
              >
                See also
              </p>
              <div style={{ display: "flex", flexWrap: "wrap", gap: 8 }}>
                {seeAlso.map((item) => (
                  <Link
                    key={item.href}
                    href={item.href}
                    className="pill"
                    style={{ textDecoration: "none", fontSize: "0.82rem" }}
                  >
                    {item.title}
                  </Link>
                ))}
              </div>
            </div>
          ) : null}

          {prev || next ? (
            <nav className="docs-pager" aria-label="Previous and next chapter">
              {prev ? (
                <Link href={prev.href} className="docs-pager-link">
                  <span className="docs-pager-label">← Previous</span>
                  <span className="docs-pager-title">{prev.title}</span>
                </Link>
              ) : (
                <div />
              )}
              {next ? (
                <Link href={next.href} className="docs-pager-link is-next">
                  <span className="docs-pager-label">Next →</span>
                  <span className="docs-pager-title">{next.title}</span>
                </Link>
              ) : (
                <div />
              )}
            </nav>
          ) : null}
        </article>

        <DocsToc headings={headings} repoUrl={repoUrl} stars={stars} />
      </div>
    </div>
  );
}
