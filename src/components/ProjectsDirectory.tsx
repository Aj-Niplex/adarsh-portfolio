"use client";

import Image from "next/image";
import Link from "next/link";
import { useMemo, useState } from "react";
import { DooIcon, type DooIconName } from "@/components/doodles/DooIcon";
import { GitHubStarButton } from "@/components/GitHubStarButton";
import type { Project, Tier } from "@/lib/projects";

export interface ForkEntry {
  name: string;
  from: string;
  href: string;
  note: string;
}

export interface ProjectsDirectoryProps {
  projects: Project[];
  forks: ForkEntry[];
  starCounts: Record<string, number>;
}

type FilterKey = "all" | "core" | "tools" | "side" | "public" | "standalone";

const FILTERS: { id: FilterKey; label: string; icon: DooIconName }[] = [
  { id: "all", label: "All", icon: "grid-dashboard-01" },
  { id: "core", label: "Core", icon: "bot" },
  { id: "tools", label: "Tools", icon: "plugin-addon-puzzle" },
  { id: "side", label: "Side & Archive", icon: "notebook" },
  { id: "public", label: "Public", icon: "github" },
  { id: "standalone", label: "Standalone", icon: "check-tick-circle" }
];

const TIER_META: Record<Tier, { title: string; blurb: string }> = {
  core: { title: "Core systems", blurb: "Flagship agents, MCP infrastructure, and apps." },
  tools: { title: "Public tools", blurb: "Standalone open-source MCP servers and bots." },
  side: { title: "Side projects & archive", blurb: "Personal tools and archived documentation sites." }
};

function iconForProject(slug: string): DooIconName {
  switch (slug) {
    case "niplex-harness":
      return "bot";
    case "niplex-mcp":
      return "plugin-addon-puzzle";
    case "niplex-play":
      return "play-circle";
    case "vanshi":
      return "mic-microphone";
    case "threadforge-mcp":
      return "chat-chatting";
    case "rei-kun-bot":
      return "discord";
    case "niplex-research-ai":
      return "notebook";
    case "niplex-harness-site":
      return "terminal-console-square";
    default:
      return "cube";
  }
}

function repoNameFromUrl(url?: string): string | null {
  if (!url) return null;
  const match = url.match(/github\.com\/[^/]+\/([^/?#]+)/i);
  return match ? match[1] : null;
}

function isStandalone(project: Project): boolean {
  return project.slug !== "niplex-harness-site";
}

export function ProjectsDirectory({ projects, forks, starCounts }: ProjectsDirectoryProps) {
  const [filter, setFilter] = useState<FilterKey>("all");

  const filtered = useMemo(() => {
    switch (filter) {
      case "core":
      case "tools":
      case "side":
        return projects.filter((p) => p.tier === filter);
      case "public":
        return projects.filter((p) => p.visibility === "public");
      case "standalone":
        return projects.filter(isStandalone);
      default:
        return projects;
    }
  }, [filter, projects]);

  const tiersToShow: Tier[] = useMemo(() => {
    const order: Tier[] = ["core", "tools", "side"];
    return order.filter((t) => filtered.some((p) => p.tier === t));
  }, [filtered]);

  return (
    <div>
      <div className="filter-bar" role="group" aria-label="Filter projects">
        {FILTERS.map((f) => {
          const active = filter === f.id;
          return (
            <button
              key={f.id}
              type="button"
              className={active ? "filter-chip is-active" : "filter-chip"}
              aria-pressed={active}
              onClick={() => setFilter(f.id)}
            >
              <DooIcon name={f.icon} size={14} aria-hidden />
              <span>{f.label}</span>
            </button>
          );
        })}
      </div>

      {tiersToShow.map((tier) => {
        const list = filtered.filter((p) => p.tier === tier);
        return (
          <section className="section" key={tier}>
            <div className="section-head">
              <div>
                <h2>{TIER_META[tier].title}</h2>
                <p>{TIER_META[tier].blurb}</p>
              </div>
              <span className="pill">{list.length} {list.length === 1 ? "project" : "projects"}</span>
            </div>

            <div className="rows">
              {list.map((p) => {
                const repoKey = repoNameFromUrl(p.repo);
                const stars =
                  repoKey && typeof starCounts[repoKey] === "number" ? starCounts[repoKey] : undefined;
                const isArchived = p.status.toLowerCase().includes("archived");
                const isPublic = p.visibility === "public";

                return (
                  <article className="row" key={p.slug}>
                    <div className="row-main">
                      <h3>
                        <Link href={`/projects/${p.slug}`}>{p.name}</Link>
                      </h3>
                      <p>
                        {p.tagline} {p.summary}
                      </p>
                      <div className="tags">
                        {p.tags.slice(0, 4).map((t) => (
                          <span className="pill" key={t}>
                            {t}
                          </span>
                        ))}
                      </div>
                      <div className="slab-foot-actions">
                        <Link href={`/projects/${p.slug}`} className="slab-link">
                          <span>{p.docsBase ? "Overview & docs" : "Read details"}</span>
                          <DooIcon name="arrow-right" size={14} aria-hidden />
                        </Link>
                      </div>
                    </div>

                    <div className="row-meta">
                      {p.logo ? (
                        <Image
                          className={p.logo.plain ? "row-logo is-plain" : "row-logo"}
                          src={p.logo.src}
                          alt={p.logo.alt}
                          width={56}
                          height={56}
                        />
                      ) : (
                        <span
                          className={`eco-badge-code ${
                            tier === "core" ? "is-indigo" : tier === "tools" ? "is-coral" : "is-teal"
                          }`}
                          aria-hidden="true"
                        >
                          <DooIcon name={iconForProject(p.slug)} size={19} aria-hidden />
                        </span>
                      )}

                      <span className={isArchived ? "pill pill-amber" : isPublic ? "pill pill-teal" : "pill pill-amber"}>
                        <DooIcon
                          name={isArchived ? "alert-triangle" : isPublic ? "check-tick-circle" : "lock-close"}
                          size={12}
                          aria-hidden
                        />
                        <span>{isArchived ? "Archived" : isPublic ? "Public" : "Private"}</span>
                      </span>

                      {isStandalone(p) ? (
                        <span className="pill pill-standalone">Standalone</span>
                      ) : null}

                      {isPublic && p.repo ? (
                        <GitHubStarButton href={p.repo} stars={stars} label="Star" compact />
                      ) : null}
                    </div>
                  </article>
                );
              })}

              {tier === "side" && (filter === "all" || filter === "side" || filter === "public")
                ? forks.map((f) => (
                    <article className="row" key={f.name}>
                      <div className="row-main">
                        <h3>
                          <a href={f.href} target="_blank" rel="noreferrer">
                            {f.name}
                          </a>
                        </h3>
                        <p>{f.note}</p>
                      </div>
                      <div className="row-meta">
                        <span className="pill">
                          <DooIcon name="git-fork-01" size={13} aria-hidden />
                          <span>Fork of {f.from}</span>
                        </span>
                      </div>
                    </article>
                  ))
                : null}
            </div>
          </section>
        );
      })}
    </div>
  );
}
