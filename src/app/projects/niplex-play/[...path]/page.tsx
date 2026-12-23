import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { JsonLd } from "@/components/JsonLd";
import { NpShell } from "@/components/np/NpShell";
import { fitTitle, pageMeta } from "@/lib/meta";
import { getNp, NP_BASE } from "@/lib/np/pages";
import { SITE } from "@/lib/site";

export const dynamicParams = true;

export function generateStaticParams() {
  return getNp().pages.map((p) => ({ path: p.path.split("/") }));
}

export async function generateMetadata({ params }: { params: Promise<{ path: string[] }> }): Promise<Metadata> {
  const { path } = await params;
  const page = getNp().byPath.get(path.join("/"));
  if (!page) return { title: "Not found" };
  const description = page.lead || page.summary;
  const title = fitTitle(page.title, "(NiPlex Play)");
  return pageMeta({
    title,
    titleAlone: title.length + SITE.name.length + 3 > 60,
    description,
    descriptionSuffixes: [
      "Part of the NiPlex Play documentation: an AMOLED-first, ad-free YouTube web client with Ishani AI and the Lux learning economy.",
      "NiPlex Play documentation."
    ],
    path: NP_BASE + "/" + page.path
  });
}

export default async function NpPageRoute({ params }: { params: Promise<{ path: string[] }> }) {
  const { path } = await params;
  const page = getNp().byPath.get(path.join("/"));
  if (!page) notFound();

  const url = SITE.url + NP_BASE + "/" + page.path;
  const crumbs = [
    { name: "Home", item: SITE.url },
    { name: "Projects", item: SITE.url + "/projects" },
    { name: "NiPlex Play", item: SITE.url + NP_BASE },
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
        name: "NiPlex Play",
        url: SITE.url + NP_BASE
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
      <NpShell page={page} />
    </>
  );
}
