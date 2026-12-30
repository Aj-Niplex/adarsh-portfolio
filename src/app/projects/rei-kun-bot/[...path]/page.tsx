import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { JsonLd } from "@/components/JsonLd";
import { DocsShell } from "@/components/docs/DocsShell";
import type { DocsSidebarGroup } from "@/components/docs/DocsSidebar";
import { getGitHubStars, repoNameFromUrl } from "@/lib/githubStars";
import { fitTitle, pageMeta } from "@/lib/meta";
import { SITE } from "@/lib/site";
import {
  RK_BASE,
  RK_CHAPTERS,
  getRk,
  getRkPage,
  rkSeeAlso,
  rkUrl
} from "@/lib/docs/reikun";

const REPO_URL = "https://github.com/Aj-Niplex/Rei-kun-Bot";

export const dynamicParams = true;

export function generateStaticParams() {
  return getRk().pages.map((p) => ({ path: p.path.split("/") }));
}

export async function generateMetadata({
  params
}: {
  params: Promise<{ path: string[] }>;
}): Promise<Metadata> {
  const { path } = await params;
  const page = getRkPage(path.join("/"));
  if (!page) return { title: "Not found" };
  const description = page.lead || page.summary;
  const title = fitTitle(page.title, "(Rei-kun-Bot)");
  return pageMeta({
    title,
    titleAlone: title.length + SITE.name.length + 3 > 60,
    description,
    descriptionSuffixes: [
      "Rei-kun-Bot documentation: modular MIT-licensed Python Discord AI bot with 37 commands, OpenRouter fallback, resource hub, and Code Doctor.",
      "Rei-kun-Bot documentation."
    ],
    path: rkUrl(page.path)
  });
}

export default async function ReiKunDocRoute({
  params
}: {
  params: Promise<{ path: string[] }>;
}) {
  const { path } = await params;
  const page = getRkPage(path.join("/"));
  if (!page) notFound();

  const { byPath } = getRk();
  const flatPaths = RK_CHAPTERS.flatMap((c) => c.paths);
  const idx = flatPaths.indexOf(page.path);
  const prevPage = idx > 0 ? byPath.get(flatPaths[idx - 1]) : undefined;
  const nextPage = idx >= 0 && idx + 1 < flatPaths.length ? byPath.get(flatPaths[idx + 1]) : undefined;

  const groups: DocsSidebarGroup[] = RK_CHAPTERS.map((ch) => ({
    title: ch.title,
    items: ch.paths
      .map((p) => byPath.get(p))
      .filter((item): item is NonNullable<typeof item> => Boolean(item))
      .map((item) => ({ title: item.title, href: rkUrl(item.path) }))
  }));

  const starMap = await getGitHubStars();
  const repoName = repoNameFromUrl(REPO_URL);
  const stars = repoName ? starMap[repoName] : undefined;

  const url = SITE.url + rkUrl(page.path);
  const crumbs = [
    { name: "Home", item: SITE.url },
    { name: "Projects", item: SITE.url + "/projects" },
    { name: "Rei-kun-Bot", item: SITE.url + RK_BASE },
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
        name: "Rei-kun-Bot",
        url: SITE.url + RK_BASE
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
        productName="Rei-kun-Bot"
        hubHref={RK_BASE}
        baseUrl={RK_BASE}
        groups={groups}
        title={page.title}
        lead={page.lead || page.summary}
        blocks={page.blocks}
        updated={page.updated}
        badges={[
          { label: "Public" },
          { label: "MIT", tone: "license" },
          { label: "Standalone", tone: "standalone" },
          { label: "37 commands" }
        ]}
        standalone
        standaloneLabel="Standalone · OpenRouter"
        repoUrl={REPO_URL}
        stars={stars}
        prev={prevPage ? { title: prevPage.title, href: rkUrl(prevPage.path) } : null}
        next={nextPage ? { title: nextPage.title, href: rkUrl(nextPage.path) } : null}
        seeAlso={rkSeeAlso(page).map((s) => ({ title: s.title, href: rkUrl(s.path) }))}
      />
    </>
  );
}
