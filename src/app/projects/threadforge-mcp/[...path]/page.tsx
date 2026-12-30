import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { JsonLd } from "@/components/JsonLd";
import { DocsShell } from "@/components/docs/DocsShell";
import type { DocsSidebarGroup } from "@/components/docs/DocsSidebar";
import { getGitHubStars, repoNameFromUrl } from "@/lib/githubStars";
import { fitTitle, pageMeta } from "@/lib/meta";
import { SITE } from "@/lib/site";
import {
  TF_BASE,
  TF_CHAPTERS,
  getTf,
  getTfPage,
  tfSeeAlso,
  tfUrl
} from "@/lib/docs/threadforge";

const REPO_URL = "https://github.com/Aj-Niplex/ThreadForge-MCP";

export const dynamicParams = true;

export function generateStaticParams() {
  return getTf().pages.map((p) => ({ path: p.path.split("/") }));
}

export async function generateMetadata({
  params
}: {
  params: Promise<{ path: string[] }>;
}): Promise<Metadata> {
  const { path } = await params;
  const page = getTfPage(path.join("/"));
  if (!page) return { title: "Not found" };
  const description = page.lead || page.summary;
  const title = fitTitle(page.title, "(ThreadForge-MCP)");
  return pageMeta({
    title,
    titleAlone: title.length + SITE.name.length + 3 > 60,
    description,
    descriptionSuffixes: [
      "ThreadForge-MCP documentation: persistent multi-turn Gemini chat threads and shared artifacts over MCP, backed by GitHub storage.",
      "ThreadForge-MCP documentation."
    ],
    path: tfUrl(page.path)
  });
}

export default async function ThreadForgeDocRoute({
  params
}: {
  params: Promise<{ path: string[] }>;
}) {
  const { path } = await params;
  const page = getTfPage(path.join("/"));
  if (!page) notFound();

  const { byPath } = getTf();
  const flatPaths = TF_CHAPTERS.flatMap((c) => c.paths);
  const idx = flatPaths.indexOf(page.path);
  const prevPage = idx > 0 ? byPath.get(flatPaths[idx - 1]) : undefined;
  const nextPage = idx >= 0 && idx + 1 < flatPaths.length ? byPath.get(flatPaths[idx + 1]) : undefined;

  const groups: DocsSidebarGroup[] = TF_CHAPTERS.map((ch) => ({
    title: ch.title,
    items: ch.paths
      .map((p) => byPath.get(p))
      .filter((item): item is NonNullable<typeof item> => Boolean(item))
      .map((item) => ({ title: item.title, href: tfUrl(item.path) }))
  }));

  const starMap = await getGitHubStars();
  const repoName = repoNameFromUrl(REPO_URL);
  const stars = repoName ? starMap[repoName] : undefined;

  const url = SITE.url + tfUrl(page.path);
  const crumbs = [
    { name: "Home", item: SITE.url },
    { name: "Projects", item: SITE.url + "/projects" },
    { name: "ThreadForge-MCP", item: SITE.url + TF_BASE },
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
        name: "ThreadForge-MCP",
        url: SITE.url + TF_BASE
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
        productName="ThreadForge-MCP"
        hubHref={TF_BASE}
        baseUrl={TF_BASE}
        groups={groups}
        title={page.title}
        lead={page.lead || page.summary}
        blocks={page.blocks}
        updated={page.updated}
        badges={[
          { label: "Public" },
          { label: "Prototype v0.1.8" },
          { label: "Standalone", tone: "standalone" },
          { label: "Optional NiPlex-MCP bridge", tone: "bridge" },
          { label: "No LICENSE yet", tone: "warning" }
        ]}
        standalone
        standaloneLabel="Standalone · 12 tools"
        repoUrl={REPO_URL}
        stars={stars}
        prev={prevPage ? { title: prevPage.title, href: tfUrl(prevPage.path) } : null}
        next={nextPage ? { title: nextPage.title, href: tfUrl(nextPage.path) } : null}
        seeAlso={tfSeeAlso(page).map((s) => ({ title: s.title, href: tfUrl(s.path) }))}
      />
    </>
  );
}
