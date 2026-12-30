import Image from "next/image";
import Link from "next/link";
import { DooIcon, type DooIconName } from "@/components/doodles/DooIcon";
import { SketchDivider, SketchSparkle, SketchUnderline } from "@/components/doodles/SketchAccent";
import { EcosystemCanvas } from "@/components/ecosystem/EcosystemCanvas";
import { GitHubFollowPill, GitHubStarButton } from "@/components/GitHubStarButton";
import { JsonLd } from "@/components/JsonLd";
import { getGitHubStars, repoNameFromUrl } from "@/lib/githubStars";
import { forks, projectsByTier, TIERS } from "@/lib/projects";
import { FACTS, LEDE, META_DESCRIPTION, SERVICES, SITE } from "@/lib/site";

function projectIcon(slug: string): DooIconName {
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

export default async function Home() {
  const starCounts = await getGitHubStars();
  const core = projectsByTier("core");
  const tools = projectsByTier("tools");
  const side = projectsByTier("side");

  const profile = {
    "@context": "https://schema.org",
    "@type": "ProfilePage",
    "@id": `${SITE.url}/#profilepage`,
    url: SITE.url,
    name: `${SITE.name} (${SITE.alias})`,
    description: META_DESCRIPTION,
    mainEntity: { "@id": `${SITE.url}/#person` },
    isPartOf: { "@id": `${SITE.url}/#website` }
  };

  return (
    <main>
      <JsonLd data={profile} />

      <section className="hero">
        <EcosystemCanvas variant="backdrop" />
        <div className="container hero-grid">
          <div>
            <p className="eyebrow">
              <SketchSparkle width={14} height={14} />
              <span>
                {SITE.alias} · {SITE.region}
              </span>
            </p>
            <h1>
              I build{" "}
              <span className="hero-highlight">
                AI agents
                <SketchUnderline className="hero-underline" />
              </span>{" "}
              and MCP servers.
            </h1>
            <p className="lede">{LEDE}</p>
            <div className="hero-actions">
              <Link href="/projects" className="btn btn-primary">
                <span>Explore projects</span>
                <DooIcon name="arrow-right" size={16} aria-hidden />
              </Link>
              <Link href="#ecosystem" className="btn">
                <DooIcon name="cube" size={16} aria-hidden />
                <span>3D Ecosystem</span>
              </Link>
              <GitHubFollowPill />
            </div>
            <p className="hero-hand-note">
              <DooIcon name="check-tick-circle" size={15} aria-hidden />
              <span>Every public tool runs standalone — press ⌘K anytime to search all docs.</span>
            </p>
          </div>

          <aside className="facts" aria-label="Quick facts">
            <div className="facts-title">
              <span>At a glance</span>
              <DooIcon name="sparkle-ai-01" size={14} aria-hidden />
            </div>
            <dl>
              {FACTS.map((f) => (
                <div className="fact" key={f.label}>
                  <dt>{f.label}</dt>
                  <dd>{f.value}</dd>
                </div>
              ))}
            </dl>
          </aside>
        </div>
      </section>

      <section className="section" id="ecosystem">
        <div className="container">
          <div className="section-head">
            <div>
              <h2>Interactive ecosystem map</h2>
              <p>
                Every project runs 100% standalone — dashed bridges show optional integrations.
              </p>
            </div>
            <Link href="/projects" className="pill pill-indigo">
              <DooIcon name="grid-dashboard-01" size={13} aria-hidden />
              <span>Browse directory</span>
            </Link>
          </div>
          <EcosystemCanvas variant="explorer" starCounts={starCounts} />
        </div>
      </section>

      <section className="section" id="core">
        <div className="container">
          <div className="section-head">
            <div>
              <h2>{TIERS.core.title}</h2>
              <p>{TIERS.core.blurb}</p>
            </div>
          </div>
          <div className="slabs">
            {core.map((p) => {
              const repoKey = repoNameFromUrl(p.repo);
              const stars = repoKey && typeof starCounts[repoKey] === "number" ? starCounts[repoKey] : undefined;
              const isPublic = p.visibility === "public";
              return (
                <article className="slab" key={p.slug}>
                  <div className="slab-body">
                    <div className="slab-top">
                      <div className="slab-name">
                        {p.logo ? (
                          <Image className="slab-logo" src={p.logo.src} alt="" width={48} height={48} />
                        ) : (
                          <span className="eco-badge-code is-indigo" aria-hidden="true">
                            <DooIcon name={projectIcon(p.slug)} size={20} aria-hidden />
                          </span>
                        )}
                        <h3>
                          <Link href={`/projects/${p.slug}`}>{p.name}</Link>
                        </h3>
                      </div>
                      <span className={isPublic ? "pill pill-teal" : "pill pill-amber"}>
                        <DooIcon name={isPublic ? "check-tick-circle" : "lock-close"} size={12} aria-hidden />
                        <span>{isPublic ? "Public" : "Private"}</span>
                      </span>
                    </div>

                    <p className="tagline">{p.tagline}</p>
                    <p className="summary">{p.summary}</p>

                    <div className="tags">
                      <span className="pill pill-standalone">Standalone</span>
                      <span className="pill">{p.status}</span>
                    </div>

                    <div className="slab-foot-actions">
                      <Link href={`/projects/${p.slug}`} className="slab-link">
                        <span>{p.docsBase ? "Overview & docs" : "Read how it works"}</span>
                        <DooIcon name="arrow-right" size={15} aria-hidden />
                      </Link>
                      {isPublic && p.repo ? (
                        <GitHubStarButton href={p.repo} stars={stars} label="Star" compact />
                      ) : null}
                    </div>
                  </div>
                  <div className="stat-strip">
                    {p.stats.map((s) => (
                      <div className="stat" key={s.label}>
                        <span>{s.label}</span>
                        <b>{s.value}</b>
                      </div>
                    ))}
                  </div>
                </article>
              );
            })}
          </div>
        </div>
      </section>

      <section className="section" id="tools">
        <div className="container">
          <div className="section-head">
            <div>
              <h2>{TIERS.tools.title}</h2>
              <p>{TIERS.tools.blurb}</p>
            </div>
          </div>
          <div className="rows">
            {tools.map((p) => {
              const repoKey = repoNameFromUrl(p.repo);
              const stars = repoKey && typeof starCounts[repoKey] === "number" ? starCounts[repoKey] : undefined;
              return (
                <article className="row" key={p.slug}>
                  <div className="row-main">
                    <h3>
                      <Link href={`/projects/${p.slug}`}>{p.name}</Link>
                    </h3>
                    <p>
                      {p.tagline} {p.summary}
                    </p>
                    <div className="slab-foot-actions">
                      <Link href={`/projects/${p.slug}`} className="slab-link">
                        <span>Read docs</span>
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
                      <span className="eco-badge-code is-coral" aria-hidden="true">
                        <DooIcon name={projectIcon(p.slug)} size={19} aria-hidden />
                      </span>
                    )}
                    <span className="pill pill-standalone">Standalone</span>
                    <span className="pill pill-accent">{p.status}</span>
                    {p.visibility === "public" && p.repo ? (
                      <GitHubStarButton href={p.repo} stars={stars} label="Star" compact />
                    ) : null}
                  </div>
                </article>
              );
            })}
          </div>
        </div>
      </section>

      <div className="container section">
        <SketchDivider />
      </div>

      <section className="section" id="services">
        <div className="container">
          <div className="section-head">
            <div>
              <h2>What I build</h2>
              <p>The kinds of work these systems demonstrate end-to-end.</p>
            </div>
          </div>
          <div className="services">
            {SERVICES.map((s, i) => (
              <div className="service" key={s.title}>
                <span className="n">{String(i + 1).padStart(2, "0")}</span>
                <h3>{s.title}</h3>
                <p>{s.body}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="section" id="side">
        <div className="container">
          <div className="section-head">
            <div>
              <h2>{TIERS.side.title} &amp; fork</h2>
              <p>{TIERS.side.blurb}</p>
            </div>
          </div>
          <div className="rows">
            {side.map((p) => {
              const repoKey = repoNameFromUrl(p.repo);
              const stars = repoKey && typeof starCounts[repoKey] === "number" ? starCounts[repoKey] : undefined;
              const isArchived = p.status.toLowerCase().includes("archived");
              return (
                <article className="row" key={p.slug}>
                  <div className="row-main">
                    <h3>
                      <Link href={`/projects/${p.slug}`}>{p.name}</Link>
                    </h3>
                    <p>{p.tagline}</p>
                    <div className="slab-foot-actions">
                      <Link href={`/projects/${p.slug}`} className="slab-link">
                        <span>{p.docsBase ? "Read docs" : "View archive notes"}</span>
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
                      <span className="eco-badge-code is-teal" aria-hidden="true">
                        <DooIcon name={projectIcon(p.slug)} size={19} aria-hidden />
                      </span>
                    )}
                    <span className={isArchived ? "pill pill-amber" : "pill pill-teal"}>
                      {isArchived ? "Archived" : p.status}
                    </span>
                    {p.visibility === "public" && p.repo ? (
                      <GitHubStarButton href={p.repo} stars={stars} label="Star" compact />
                    ) : null}
                  </div>
                </article>
              );
            })}
            {forks.map((f) => (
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
            ))}
          </div>
        </div>
      </section>

      <div className="container">
        <div className="cta-band">
          <div>
            <h2>Follow the builds &amp; share links</h2>
            <p>
              Star public repos on GitHub, subscribe for release notes, or submit a tool or feedback link.
            </p>
          </div>
          <div className="hero-actions">
            <GitHubFollowPill />
            <Link href="/submit" className="btn">
              <DooIcon name="send-plane-slant" size={15} aria-hidden />
              <span>Submit a link</span>
            </Link>
            <Link href="/newsletter" className="btn btn-primary">
              <DooIcon name="envelope-default" size={15} aria-hidden />
              <span>Newsletter</span>
            </Link>
          </div>
        </div>
      </div>
    </main>
  );
}
