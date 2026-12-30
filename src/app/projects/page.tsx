import type { Metadata } from "next";
import Link from "next/link";
import { JsonLd } from "@/components/JsonLd";
import { ProjectsDirectory } from "@/components/ProjectsDirectory";
import { getGitHubStars } from "@/lib/githubStars";
import { pageMeta } from "@/lib/meta";
import { forks, projects } from "@/lib/projects";
import { SITE } from "@/lib/site";

export const metadata: Metadata = pageMeta({
  title: "Projects",
  description:
    "NiPlex-Harness, NiPlex-MCP, NiPlex Play, Vanshi, ThreadForge-MCP, Rei-kun-Bot and Niplex Research AI by Adarsh Jaiswal (AJ NiPlex).",
  path: "/projects"
});

export default async function ProjectsPage() {
  const starCounts = await getGitHubStars();

  const list = {
    "@context": "https://schema.org",
    "@type": "ItemList",
    name: `Projects by ${SITE.name} (${SITE.alias})`,
    itemListElement: projects.map((p, i) => ({
      "@type": "ListItem",
      position: i + 1,
      name: p.name,
      url: `${SITE.url}/projects/${p.slug}`
    }))
  };

  return (
    <main className="container page">
      <JsonLd data={list} />
      <p className="crumbs">
        <Link href="/">Home</Link>
        <span>/</span>
        <span>Projects</span>
      </p>
      <h1>Projects</h1>
      <p className="lead">
        Core systems, standalone public tools, and archived work. Every active project runs on its own — optional bridges never force lock-in.
      </p>

      <ProjectsDirectory projects={projects} forks={forks} starCounts={starCounts} />
    </main>
  );
}
