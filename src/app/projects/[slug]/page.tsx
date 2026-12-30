import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { DooIcon } from "@/components/doodles/DooIcon";
import { GitHubStarButton } from "@/components/GitHubStarButton";
import { JsonLd } from "@/components/JsonLd";
import { KmHub } from "@/components/km/KmHub";
import { KmImage } from "@/components/km/KmImage";
import { NpHub } from "@/components/np/NpHub";
import { VanshiShowcase } from "@/components/vn/VanshiShowcase";
import { VnHub } from "@/components/vn/VnHub";
import { getRa, RA_BASE, RA_CHAPTERS, raUrl } from "@/lib/docs/research-ai";
import { getRk, RK_BASE, RK_CHAPTERS, rkUrl } from "@/lib/docs/reikun";
import { getTf, TF_BASE, TF_CHAPTERS, tfUrl } from "@/lib/docs/threadforge";
import { getGitHubStars, repoNameFromUrl } from "@/lib/githubStars";
import { pageMeta } from "@/lib/meta";
import { getProject, projects } from "@/lib/projects";
import { SITE } from "@/lib/site";

export function generateStaticParams() {
  return projects.map((p) => ({ slug: p.slug }));
}

const SEARCH_TITLE: Record<string, string> = {
  "niplex-harness": "NiPlex-Harness: AI agent for Discord and Telegram",
  "niplex-mcp": "NiPlex-MCP: one MCP server with 73 tools",
  "niplex-play": "NiPlex Play: AMOLED-first study YouTube client & AI tutor",
  vanshi: "Vanshi: self-hosted Android Hinglish voice dictation",
  "threadforge-mcp": "ThreadForge-MCP: 12-tool GitHub-backed Gemini MCP server",
  "rei-kun-bot": "Rei-kun-Bot: 37-command Discord AI bot on OpenRouter",
  "niplex-research-ai": "Niplex Research AI: Obsidian research assistant (v0.1.23)",
  "niplex-harness-site": "NiPlex Harness site: archived V1 docs"
};

const DOC_HUB_DATA: Record<string, { label: string; base: string; chapters: { title: string; items: { title: string; summary: string; href: string }[] }[] }> = {
  "threadforge-mcp": {
    label: "ThreadForge-MCP documentation",
    base: TF_BASE,
    chapters: (() => {
      const idx = getTf();
      return TF_CHAPTERS.map((c) => ({
        title: c.title,
        items: c.paths
          .map((path) => idx.byPath.get(path))
          .filter((pg): pg is NonNullable<typeof pg> => Boolean(pg))
          .map((pg) => ({ title: pg.title, summary: pg.summary, href: tfUrl(pg.path) }))
      }));
    })()
  },
  "rei-kun-bot": {
    label: "Rei-kun-Bot documentation",
    base: RK_BASE,
    chapters: (() => {
      const idx = getRk();
      return RK_CHAPTERS.map((c) => ({
        title: c.title,
        items: c.paths
          .map((path) => idx.byPath.get(path))
          .filter((pg): pg is NonNullable<typeof pg> => Boolean(pg))
          .map((pg) => ({ title: pg.title, summary: pg.summary, href: rkUrl(pg.path) }))
      }));
    })()
  },
  "niplex-research-ai": {
    label: "Niplex Research AI documentation",
    base: RA_BASE,
    chapters: (() => {
      const idx = getRa();
      return RA_CHAPTERS.map((c) => ({
        title: c.title,
        items: c.paths
          .map((path) => idx.byPath.get(path))
          .filter((pg): pg is NonNullable<typeof pg> => Boolean(pg))
          .map((pg) => ({ title: pg.title, summary: pg.summary, href: raUrl(pg.path) }))
      }));
    })()
  }
};

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const p = getProject(slug);
  if (!p) return { title: "Not found" };
  const title = SEARCH_TITLE[p.slug] || p.name + ": " + p.tagline.replace(/\.$/, "");
  return pageMeta({
    title,
    titleAlone: title.length + SITE.name.length + 3 > 60,
    description: p.summary,
    path: "/projects/" + p.slug,
    image: p.share
  });
}

export default async function ProjectPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const p = getProject(slug);
  if (!p) notFound();

  const starsMap = await getGitHubStars();
  const repoName = repoNameFromUrl(p.repo);
  const starCount = repoName ? starsMap[repoName] : undefined;
  const extraHub = DOC_HUB_DATA[p.slug];

  const url = SITE.url + "/projects/" + p.slug;
  const graph = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "SoftwareApplication",
        "@id": url + "#software",
        name: p.name,
        url,
        description: p.summary,
        ...(p.share ? { image: SITE.url + p.share.src } : {}),
        applicationCategory: p.appCategory,
        operatingSystem: "Cross-platform",
        author: { "@id": SITE.url + "/#person" },
        creator: { "@id": SITE.url + "/#person" },
        isAccessibleForFree: p.visibility === "public",
        ...(p.repo ? { sameAs: [p.repo] } : {}),
        ...(p.license ? { license: p.license } : {})
      },
      {
        "@type": "BreadcrumbList",
        itemListElement: [
          { "@type": "ListItem", position: 1, name: "Home", item: SITE.url },
          { "@type": "ListItem", position: 2, name: "Projects", item: SITE.url + "/projects" },
          { "@type": "ListItem", position: 3, name: p.name, item: url }
        ]
      }
    ]
  };

  const firstDocHref = extraHub?.chapters[0]?.items[0]?.href
    || (p.slug === "niplex-harness" ? "/projects/niplex-harness/about"
      : p.slug === "niplex-play" ? "/projects/niplex-play/overview"
      : p.slug === "vanshi" ? "/projects/vanshi/overview"
      : undefined);

  return (
    <main className="container page">
      <JsonLd data={graph} />
      <p className="crumbs"><Link href="/">Home</Link> / <Link href="/projects">Projects</Link> / {p.name}</p>

      <div className="page-head">
        <span className={"pill " + (p.visibility === "public" ? "pill-accent" : "")}>{p.status}</span>
        <span className="pill">
          <DooIcon name="check-tick-circle" size={13} aria-hidden /> Works standalone
        </span>
        {p.tags.map((t) => <span className="pill" key={t}>{t}</span>)}
      </div>

      <h1>{p.name}</h1>
      <p className="lead">{p.tagline} {p.summary}</p>

      <div className="hero-actions">
        {firstDocHref && (
          <Link href={firstDocHref} className="btn btn-primary">
            <DooIcon name="notebook" size={16} aria-hidden />
            Read full docs
          </Link>
        )}
        {p.repo && p.visibility === "public" && (
          <GitHubStarButton href={p.repo} label="Star on GitHub" stars={starCount} />
        )}
      </div>

      <div className="stat-strip stat-strip-framed">
        {p.stats.map((s) => (
          <div className="stat" key={s.label}>
            <span>{s.label}</span>
            <b>{s.value}</b>
          </div>
        ))}
      </div>

      {p.slug === "niplex-harness" && <KmHub />}
      {p.slug === "niplex-play" && <NpHub />}
      {p.slug === "vanshi" && (
        <>
          <VanshiShowcase />
          <VnHub />
        </>
      )}

      {extraHub && (
        <section className="km-hub" aria-label={extraHub.label}>
          <div className="section-head">
            <h2>{extraHub.label}</h2>
            <p>Full multi-chapter reference written straight from the repository source code.</p>
          </div>
          {extraHub.chapters.map((ch) => (
            <div key={ch.title} className="group">
              <h3>{ch.title}</h3>
              <div className="km-cards">
                {ch.items.map((item) => (
                  <Link className="km-card" key={item.href} href={item.href}>
                    <strong>{item.title}</strong>
                    <span>{item.summary}</span>
                  </Link>
                ))}
              </div>
            </div>
          ))}
        </section>
      )}

      <div className="layout-2">
        <div>
          <section className="block block-first">
            <h2>What it does</h2>
            {p.groups.map((g) => {
              const fig = g.figure;
              const beside = fig && fig.item === undefined ? fig : null;
              const figure = (f: NonNullable<typeof fig>) => (
                <figure className="group-fig">
                  <KmImage id={f.id} alt={f.alt} />
                  <figcaption>{f.caption}</figcaption>
                </figure>
              );
              return (
                <div className="group" key={g.title}>
                  <h3>{g.title}</h3>
                  {beside && figure(beside)}
                  <ul className="list">
                    {g.items.map((item, i) => (
                      <li key={item} className={fig && fig.item === i ? "has-fig" : undefined}>
                        {item}
                        {fig && fig.item === i && figure(fig)}
                      </li>
                    ))}
                  </ul>
                </div>
              );
            })}
          </section>

          <section className="block">
            <h2>{p.stepsTitle}</h2>
            <div className="steps">
              {p.steps.map((s) => (
                <div className="step" key={s.title}>
                  <div>
                    <b>{s.title}</b>
                    <span>{s.body}</span>
                  </div>
                </div>
              ))}
            </div>
          </section>

          {p.reference && (
            <section className="block">
              <h2>{p.reference.title}</h2>
              <div className="table">
                {p.reference.rows.map((r) => (
                  <div className="trow" key={r.name}>
                    <code>{r.name}</code>
                    <span>{r.purpose}</span>
                  </div>
                ))}
              </div>
            </section>
          )}

          {p.setup.length > 0 && (
            <section className="block">
              <h2>Setup</h2>
              <ul className="list">
                {p.setup.map((s) => <li key={s}>{s}</li>)}
              </ul>
            </section>
          )}

          <section className="block">
            <h2>Boundaries</h2>
            <ul className="list">
              {p.boundaries.map((b) => <li key={b}>{b}</li>)}
            </ul>
          </section>
        </div>

        <aside className="aside">
          {p.logo && (
            <div className="aside-card">
              <Image
                src={p.logo.src}
                alt={p.logo.alt}
                width={240}
                height={p.logo.plain ? 240 : 160}
                className={"aside-logo" + (p.logo.plain ? "" : " is-boxed")}
              />
            </div>
          )}
          <div className="aside-card">
            <h3>Links</h3>
            {p.links.map((l) =>
              l.href.startsWith("/") ? (
                <Link key={l.href} href={l.href}>{l.label} →</Link>
              ) : (
                <a key={l.href} href={l.href} target="_blank" rel="noreferrer">{l.label} ↗</a>
              )
            )}
          </div>
          <div className="aside-card">
            <h3>By</h3>
            <p><Link href="/about"><strong>{SITE.name}</strong></Link> ({SITE.alias})</p>
          </div>
        </aside>
      </div>
    </main>
  );
}
