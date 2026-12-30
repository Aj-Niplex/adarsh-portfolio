import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { DooIcon } from "@/components/doodles/DooIcon";
import { GitHubFollowPill } from "@/components/GitHubStarButton";
import { JsonLd } from "@/components/JsonLd";
import { pageMeta } from "@/lib/meta";
import { FACTS, PORTFOLIOS, SITE } from "@/lib/site";

export const metadata: Metadata = pageMeta({
  title: "About",
  description:
    "Adarsh Jaiswal, also known as AJ NiPlex: an independent developer in India building AI agent systems, MCP servers, voice tools, and study-first web apps.",
  path: "/about"
});

export default function AboutPage() {
  const about = {
    "@context": "https://schema.org",
    "@type": "AboutPage",
    "@id": `${SITE.url}/about#page`,
    url: `${SITE.url}/about`,
    name: `About ${SITE.name} (${SITE.alias})`,
    mainEntity: { "@id": `${SITE.url}/#person` }
  };

  return (
    <main className="container page">
      <JsonLd data={about} />
      <p className="crumbs">
        <Link href="/">Home</Link>
        <span>/</span>
        <span>About</span>
      </p>

      <div className="page-head">
        <Image
          className="about-mark"
          src="/logos/adarsh-mark.jpeg"
          alt="AJ NiPlex monogram"
          width={112}
          height={112}
        />
      </div>

      <h1>About</h1>
      <p className="lead">
        {SITE.name}, also known as {SITE.alias}, is an independent developer in {SITE.region} building AI agent systems, MCP servers, voice tools, and study-first web apps.
      </p>

      <div className="layout-2">
        <div className="prose">
          <p>
            <strong>What I build.</strong> I focus on backend systems and practical tools you can run from the apps you already use. <strong>NiPlex-Harness</strong> (also called Kaizen Manas) is a private single-owner Python agent run from Discord or Telegram with 61 tools, sandboxed execution, and explicit approval buttons. <strong>NiPlex-MCP</strong> puts 73 tools behind allow-listed Model Context Protocol dispatch.
          </p>
          <p>
            <strong>Apps and standalone public tools.</strong> Alongside the core systems, I build <strong>NiPlex Play</strong> (an AMOLED-first study YouTube web client with Guest Mode and Ishani AI), <strong>Vanshi</strong> (a private Alpha Android Hinglish voice-dictation app), <strong>ThreadForge-MCP</strong> (a standalone Gemini MCP server with 12 tools), <strong>Rei-kun-Bot</strong> (a Discord bot with 37 commands and OpenRouter fallback), and <strong>Niplex Research AI</strong> (a mobile-first Obsidian plugin).
          </p>
          <p>
            <strong>Zero forced lock-in.</strong> Every active project runs completely standalone. Bridges — such as optional MCP proxying between NiPlex-MCP and ThreadForge-MCP — are strictly opt-in.
          </p>
          <p>
            <strong>Public and private.</strong> This site documents public repositories and high-level descriptions of private systems. Credentials, private source code, and personal data are never published. OpenDots is a public fork of CopilotKit&apos;s project and is labeled as such.
          </p>

          <div className="hero-actions">
            <GitHubFollowPill />
            <a
              href={SITE.linkedin}
              target="_blank"
              rel="noreferrer"
              className="btn btn-sm"
            >
              <DooIcon name="linkedin" size={15} aria-hidden />
              <span>LinkedIn</span>
            </a>
            <a href="/llms.txt" className="btn btn-sm">
              <DooIcon name="terminal-console-square" size={15} aria-hidden />
              <span>llms.txt</span>
            </a>
          </div>

          <h2 id="portfolios">Portfolios &amp; profiles</h2>
          <ul className="link-list">
            <li>
              <a href={SITE.github} target="_blank" rel="noreferrer">
                GitHub (@{SITE.handle})
              </a>
              <span>Public repositories, stars, and activity.</span>
            </li>
            <li>
              <a href={SITE.linkedin} target="_blank" rel="noreferrer">
                LinkedIn (aj-niplex)
              </a>
              <span>Professional profile and updates.</span>
            </li>
            {PORTFOLIOS.map((p) => (
              <li key={p.href}>
                <a href={p.href} target="_blank" rel="noreferrer">
                  {p.label}
                </a>
                <span>{p.note}.</span>
              </li>
            ))}
            <li>
              <a href={SITE.obsidian} target="_blank" rel="noreferrer">
                Obsidian community profile
              </a>
              <span>Where Niplex Research AI is listed.</span>
            </li>
          </ul>

          <h2 id="credits">Credits</h2>
          <p>
            UI stroke icons are vendored from{" "}
            <a className="link-btn" href="https://dooicons.vercel.app" target="_blank" rel="noreferrer">
              dooicons
            </a>{" "}
            under the MIT License. Lottie animations are from{" "}
            <a className="link-btn" href="https://lottiefiles.com" target="_blank" rel="noreferrer">
              LottieFiles
            </a>
            : the robot by Oshie Labs, the archive search by Rita Veríssimo, the error animation by Boltbite, the account setup walk by Irfan M, and the 404 cat by Alice Costa.
          </p>
        </div>

        <aside className="aside">
          <div className="facts">
            <div className="facts-title">
              <span>Facts</span>
              <DooIcon name="information-circle" size={14} aria-hidden />
            </div>
            <dl>
              {FACTS.map((f) => (
                <div className="fact" key={f.label}>
                  <dt>{f.label}</dt>
                  <dd>{f.value}</dd>
                </div>
              ))}
            </dl>
          </div>
        </aside>
      </div>
    </main>
  );
}
