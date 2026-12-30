import type { MetadataRoute } from "next";
import { projects } from "@/lib/projects";
import { SITE } from "@/lib/site";
import { getKm, kmUrl } from "@/lib/km/pages";
import { getNp, npUrl } from "@/lib/np/pages";
import { getVn, vnUrl } from "@/lib/vn/pages";
import { getTf, tfUrl } from "@/lib/docs/threadforge";
import { getRk, rkUrl } from "@/lib/docs/reikun";
import { getRa, raUrl } from "@/lib/docs/research-ai";

// No lastModified on purpose: a date that changes on every deploy, whether or not a page changed,
// teaches search engines to ignore it. Bing is told about real changes through IndexNow instead.
export default function sitemap(): MetadataRoute.Sitemap {
  const priority = (tier: string) => (tier === "core" ? 0.9 : tier === "tools" ? 0.7 : 0.4);
  return [
    { url: SITE.url, changeFrequency: "monthly", priority: 1 },
    { url: SITE.url + "/projects", changeFrequency: "monthly", priority: 0.8 },
    { url: SITE.url + "/about", changeFrequency: "yearly", priority: 0.6 },
    { url: SITE.url + "/privacy", changeFrequency: "yearly", priority: 0.3 },
    ...getKm().pages.map((p) => ({
      url: SITE.url + kmUrl(p.path),
      changeFrequency: "monthly" as const,
      priority: p.path.includes("/") ? 0.4 : 0.6
    })),
    ...getNp().pages.map((p) => ({
      url: SITE.url + npUrl(p.path),
      changeFrequency: "monthly" as const,
      priority: 0.6
    })),
    ...getVn().pages.map((p) => ({
      url: SITE.url + vnUrl(p.path),
      changeFrequency: "monthly" as const,
      priority: 0.6
    })),
    ...getTf().pages.map((p) => ({
      url: SITE.url + tfUrl(p.path),
      changeFrequency: "monthly" as const,
      priority: 0.55
    })),
    ...getRk().pages.map((p) => ({
      url: SITE.url + rkUrl(p.path),
      changeFrequency: "monthly" as const,
      priority: 0.55
    })),
    ...getRa().pages.map((p) => ({
      url: SITE.url + raUrl(p.path),
      changeFrequency: "monthly" as const,
      priority: 0.5
    })),
    ...projects.map((p) => ({
      url: SITE.url + "/projects/" + p.slug,
      changeFrequency: "monthly" as const,
      priority: priority(p.tier)
    }))
  ];
}
