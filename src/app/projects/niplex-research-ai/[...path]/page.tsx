import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { JsonLd } from "@/components/JsonLd";
import { DocsShell } from "@/components/docs/DocsShell";
import type { DocsSidebarGroup } from "@/components/docs/DocsSidebar";
import { getGitHubStars, repoNameFromUrl } from "@/lib/githubStars";
import { fitTitle, pageMeta } from "@/lib/meta";
import { SITE } from "@/lib/site";
import {
  RA_BASE,
  RA_CHAPTERS,
  getRa,
  getRaPage,
  raSeeAlso,
  raUrl
} from "@/lib/docs/research-ai";

const REPO_URL = "https://github.com/Aj-Niplex/Niplex-obsidian-Research-AI";

export const dynamicParams = true;

export function generateStaticParams() {
  return getRa().pages.map((p) => ({ path: p.path.split("/") }));
}

export async function generateMetadata({
  params
}: {
  params: Promise<{ path: string[] }>;
}): Promise<Metadata> {
  const { path } = await params;
  const page = getRaPage(path.join("/"));
  if (!page) return { title: "Not found" };
  const description = page.lead || page.summary;
  const title = fitTitle(page.title, "(Niplex Research AI)");
  return pageMeta({
    title,
    titleAlone: title.length + SITE.name.length + 3 > 60,
    description,
    descriptionSuffixes: [
      "Niplex Research AI documentation: standalone mobile-first Obsidian plugin (v0.1.23, MIT) with bounded vault context and approval-safe edits.",
      "Niplex Research AI documentation."
    ],
    path: raUrl(page.path)
  });
}

export default async function ResearchAiDocRoute({
  params
}: {
  params: Promise<{ path: string[] }>;
}) {
  const { path } = await params;
  const page = getRaPage(path.join("/"));
  if (!page) notFound();

  const { byPath } = getRa();
  const flatPaths = RA_CHAPTERS.flatMap((c) => c.paths);
  const idx = flatPaths.indexOf(page.path);
  const prevPage = idx > 0 ? byPath.get(flatPaths[idx - 1]) : undefined;
  const nextPage = idx >= 0 && idx + 1 < flatPaths.length ? byPath.get(flatPaths[idx + 1]) : undefined;

  const groups: DocsSidebarGroup[] = RA_CHAPTERS.map((ch) => ({
    title: ch.title,
    items: ch.paths
      .map((p) => byPath.get(p))
      .filter((item): item is NonNullable<typeof item> => Boolean(item))
      .map((item) => ({ title: item.title, href: raUrl(item.path) }))
  }));

  const starMap = await getGitHubStars();
  const repoName = repoNameFromUrl(REPO_URL);
  const stars = repoName ? starMap[repoName] : undefined;

  const url = SITE.url + raUrl(page.path);
  const crumbs = [
    { name: "Home", item: SITE.url },
    { name: "Projects", item: SITE.url + "/projects" },
    { name: "Niplex Research AI", item: SITE.url + RA_BASE },
    { name: page.title, item: url }
  ];

  const graph: Record<string, unknown>[] = [
    {
      "@type": "TechArticle",
      "@id": url + "#article",
      headline: page.title,
      description: (page.lead || page.summary).slice(0, 300),
      url,
      inLanguage: "en",
      author: { "@id": SITE.url + "/#person" },
      about: {
        "@type": "SoftwareApplication",
        name: "Niplex Research AI",
        url: SITE.url + RA_BASE
      }
    },
    {
      "@type": "BreadcrumbList",
      itemListElement: crumbs.map((c, i) => ({
        "@type": "ListItem",
        position: i + 1,
        name: c.name,
        item: c.item
      }))
    }
  ];

  return (
    <>
      <JsonLd data={{ "@context": "https://schema.org", "@graph": graph }} />
      <DocsShell
        productName="Niplex Research AI"
        hubHref={RA_BASE}
        baseUrl={RA_BASE}
        groups={groups}
        title={page.title}
        lead={page.lead || page.summary}
        blocks={page.blocks}
        updated={page.updated}
        badges={[
          { label: "Public" },
          { label: "MIT", tone: "license" },
          { label: "v0.1.23" },
          { label: "Standalone", tone: "standalone" }
        ]}
        standalone
        standaloneLabel="Standalone plugin"
        repoUrl={REPO_URL}
        stars={stars}
        prev={prevPage ? { title: prevPage.title, href: raUrl(prevPage.path) } : null}
        next={nextPage ? { title: nextPage.title, href: raUrl(nextPage.path) } : null}
        seeAlso={raSeeAlso(page).map((s) => ({ title: s.title, href: raUrl(s.path) }))}
      />
    </>
  );
}
