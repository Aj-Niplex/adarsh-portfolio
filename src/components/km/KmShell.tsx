import type { KmPage } from "@/lib/km/types";
import { getKm, KM_BASE, KM_CHAPTERS, kmRef, seeAlso } from "@/lib/km/pages";
import { DocsShell, type DocsBadge, type DocsPagerLink } from "@/components/docs/DocsShell";
import type { DocsSidebarGroup } from "@/components/docs/DocsSidebar";
import { KmControls, KmImage } from "./KmImage";

function buildGroups(): DocsSidebarGroup[] {
  const { byPath, children } = getKm();
  return KM_CHAPTERS.map((c) => ({
    title: c.title,
    items: c.paths
      .map((p) => byPath.get(p))
      .filter((p): p is KmPage => Boolean(p))
      .map((p) => {
        const kids = (children.get(p.path) || []).filter(
          (k) => p.path !== "architecture/settings"
        );
        return {
          title: p.title,
          href: KM_BASE + "/" + p.path,
          hasImage: Boolean(p.image),
          children: kids.length
            ? kids.map((k) => ({
                title: k.title,
                href: KM_BASE + "/" + k.path,
                hasImage: Boolean(k.image)
              }))
            : undefined
        };
      })
  }));
}

function flatPages(): DocsPagerLink[] {
  const { byPath } = getKm();
  return KM_CHAPTERS.flatMap((c) =>
    c.paths
      .map((p) => byPath.get(p))
      .filter((p): p is KmPage => Boolean(p))
      .map((p) => ({ title: p.title, href: KM_BASE + "/" + p.path }))
  );
}

function fmtDate(d?: string) {
  if (!d) return "";
  const dt = new Date(d + "T00:00:00Z");
  return isNaN(dt.getTime())
    ? d
    : dt.toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric", timeZone: "UTC" });
}

export function KmShell({ page }: { page: KmPage }) {
  const km = getKm();
  const groups = buildGroups();
  const ordered = flatPages();
  const rootPath = page.path.split("/")[0];
  const currentHref = KM_BASE + "/" + page.path;
  const rootHref = KM_BASE + "/" + rootPath;
  const idx = ordered.findIndex((p) => p.href === currentHref || p.href === rootHref);
  const prev = idx > 0 ? ordered[idx - 1] : null;
  const next = idx >= 0 && idx < ordered.length - 1 ? ordered[idx + 1] : null;
  const also = seeAlso(page).map((l) => ({ title: l.title, href: KM_BASE + "/" + l.path }));
  const ref = kmRef();
  const isBanner = page.image?.id === "hero-manas";

  const badges: DocsBadge[] = [
    { label: "Private · In development", tone: "private" },
    { label: "Standalone", tone: "standalone" },
    { label: "Optional MCP bridge", tone: "bridge" },
    { label: `Ref ${ref.short}` }
  ];

  const refResolver = (ids: string[]) =>
    ids
      .map((id) => km.byPath.get(id))
      .filter((p): p is KmPage => Boolean(p))
      .map((p) => ({ label: p.title, href: KM_BASE + "/" + p.path }));

  return (
    <DocsShell
      productName="NiPlex-Harness"
      hubHref={KM_BASE}
      baseUrl={KM_BASE}
      groups={groups}
      title={page.title}
      lead={page.lead || page.summary}
      blocks={page.blocks}
      updated={
        page.updated
          ? `${fmtDate(page.updated)} · checked at ${ref.short} (${fmtDate(ref.readOn)})`
          : `Checked at ${ref.short} (${fmtDate(ref.readOn)})`
      }
      badges={badges}
      standalone
      standaloneLabel="Standalone agent"
      prev={prev}
      next={next}
      seeAlso={also}
      image={page.image}
      imageLayout={isBanner ? "banner" : "split"}
      renderImage={(img) => (
        <figure className={"km-fig" + (isBanner ? " is-banner" : " is-split")}>
          <KmImage id={img.id} alt={img.alt} priority />
          <figcaption>{img.caption}</figcaption>
        </figure>
      )}
      renderCardImage={(img) => <KmImage id={img.id} alt={img.alt} />}
      refResolver={refResolver}
      topSlot={<KmControls />}
    />
  );
}
