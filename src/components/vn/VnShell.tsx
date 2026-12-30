import type { KmPage } from "@/lib/km/types";
import { getVn, VN_BASE, VN_CHAPTERS, vnSeeAlso } from "@/lib/vn/pages";
import { DocsShell, type DocsBadge, type DocsPagerLink } from "@/components/docs/DocsShell";
import type { DocsSidebarGroup } from "@/components/docs/DocsSidebar";

function buildGroups(): DocsSidebarGroup[] {
  const { byPath } = getVn();
  return VN_CHAPTERS.map((c) => ({
    title: c.title,
    items: c.paths
      .map((p) => byPath.get(p))
      .filter((p): p is KmPage => Boolean(p))
      .map((p) => ({ title: p.title, href: VN_BASE + "/" + p.path }))
  }));
}

function flatPages(): DocsPagerLink[] {
  const { byPath } = getVn();
  return VN_CHAPTERS.flatMap((c) =>
    c.paths
      .map((p) => byPath.get(p))
      .filter((p): p is KmPage => Boolean(p))
      .map((p) => ({ title: p.title, href: VN_BASE + "/" + p.path }))
  );
}

function fmtDate(d?: string) {
  if (!d) return "";
  const dt = new Date(d + "T00:00:00Z");
  return isNaN(dt.getTime())
    ? d
    : dt.toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric", timeZone: "UTC" });
}

export function VnShell({ page }: { page: KmPage }) {
  const groups = buildGroups();
  const ordered = flatPages();
  const currentHref = VN_BASE + "/" + page.path;
  const idx = ordered.findIndex((p) => p.href === currentHref);
  const prev = idx > 0 ? ordered[idx - 1] : null;
  const next = idx >= 0 && idx < ordered.length - 1 ? ordered[idx + 1] : null;
  const also = vnSeeAlso(page).map((l) => ({ title: l.title, href: VN_BASE + "/" + l.path }));

  const badges: DocsBadge[] = [
    { label: "Alpha v0.1", tone: "warning" },
    { label: "Private · Planned Apache 2.0", tone: "private" },
    { label: "Standalone", tone: "standalone" }
  ];

  return (
    <DocsShell
      productName="Vanshi"
      hubHref={VN_BASE}
      baseUrl={VN_BASE}
      groups={groups}
      title={page.title}
      lead={page.lead || page.summary}
      blocks={page.blocks}
      updated={page.updated ? fmtDate(page.updated) : undefined}
      badges={badges}
      standalone
      standaloneLabel="100% standalone"
      prev={prev}
      next={next}
      seeAlso={also}
    />
  );
}
