import type { KmPage } from "@/lib/km/types";
import { getNp, NP_BASE, NP_CHAPTERS, npSeeAlso } from "@/lib/np/pages";
import { DocsShell, type DocsBadge, type DocsPagerLink } from "@/components/docs/DocsShell";
import type { DocsSidebarGroup } from "@/components/docs/DocsSidebar";

const REPO_URL = "https://github.com/Aj-Niplex/niplex-play";

function buildGroups(): DocsSidebarGroup[] {
  const { byPath } = getNp();
  return NP_CHAPTERS.map((c) => ({
    title: c.title,
    items: c.paths
      .map((p) => byPath.get(p))
      .filter((p): p is KmPage => Boolean(p))
      .map((p) => ({ title: p.title, href: NP_BASE + "/" + p.path }))
  }));
}

function flatPages(): DocsPagerLink[] {
  const { byPath } = getNp();
  return NP_CHAPTERS.flatMap((c) =>
    c.paths
      .map((p) => byPath.get(p))
      .filter((p): p is KmPage => Boolean(p))
      .map((p) => ({ title: p.title, href: NP_BASE + "/" + p.path }))
  );
}

function fmtDate(d?: string) {
  if (!d) return "";
  const dt = new Date(d + "T00:00:00Z");
  return isNaN(dt.getTime())
    ? d
    : dt.toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric", timeZone: "UTC" });
}

export function NpShell({ page, stars }: { page: KmPage; stars?: number }) {
  const groups = buildGroups();
  const ordered = flatPages();
  const currentHref = NP_BASE + "/" + page.path;
  const idx = ordered.findIndex((p) => p.href === currentHref);
  const prev = idx > 0 ? ordered[idx - 1] : null;
  const next = idx >= 0 && idx < ordered.length - 1 ? ordered[idx + 1] : null;
  const also = npSeeAlso(page).map((l) => ({ title: l.title, href: NP_BASE + "/" + l.path }));

  const badges: DocsBadge[] = [
    { label: "Live · v1.3.1", tone: "default" },
    { label: "Source-Available v1.0", tone: "license" },
    { label: "Standalone", tone: "standalone" },
    { label: "Docs-only repo", tone: "warning" }
  ];

  return (
    <DocsShell
      productName="NiPlex Play"
      hubHref={NP_BASE}
      baseUrl={NP_BASE}
      groups={groups}
      title={page.title}
      lead={page.lead || page.summary}
      blocks={page.blocks}
      updated={page.updated ? fmtDate(page.updated) : undefined}
      badges={badges}
      standalone
      standaloneLabel="Zero-key Guest Mode"
      repoUrl={REPO_URL}
      stars={stars}
      prev={prev}
      next={next}
      seeAlso={also}
    />
  );
}
