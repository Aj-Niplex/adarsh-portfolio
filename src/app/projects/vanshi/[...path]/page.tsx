import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { JsonLd } from "@/components/JsonLd";
import { VnShell } from "@/components/vn/VnShell";
import { fitTitle, pageMeta } from "@/lib/meta";
import { getVn, VN_BASE } from "@/lib/vn/pages";
import { SITE } from "@/lib/site";

export const dynamicParams = true;

export function generateStaticParams() {
  return getVn().pages.map((p) => ({ path: p.path.split("/") }));
}

export async function generateMetadata({ params }: { params: Promise<{ path: string[] }> }): Promise<Metadata> {
  const { path } = await params;
  const page = getVn().byPath.get(path.join("/"));
  if (!page) return { title: "Not found" };
  const description = page.lead || page.summary;
  const title = fitTitle(page.title, "(Vanshi)");
  return pageMeta({
    title,
    titleAlone: title.length + SITE.name.length + 3 > 60,
    description,
    descriptionSuffixes: [
      "Part of the Vanshi documentation: a self-hosted Android voice-dictation assistant with English + Hinglish formatting and a cute floating doodle bubble.",
      "Vanshi documentation."
    ],
    path: VN_BASE + "/" + page.path
  });
}

export default async function VnPageRoute({ params }: { params: Promise<{ path: string[] }> }) {
  const { path } = await params;
  const page = getVn().byPath.get(path.join("/"));
  if (!page) notFound();

  const url = SITE.url + VN_BASE + "/" + page.path;
  const crumbs = [
    { name: "Home", item: SITE.url },
    { name: "Projects", item: SITE.url + "/projects" },
    { name: "Vanshi", item: SITE.url + VN_BASE },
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
        name: "Vanshi",
        url: SITE.url + VN_BASE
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
      <VnShell page={page} />
    </>
  );
}
