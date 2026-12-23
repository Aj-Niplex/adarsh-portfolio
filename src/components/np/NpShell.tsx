import Link from "next/link";
import { KmBody } from "@/components/km/KmBody";
import { KmNav } from "@/components/km/KmNav";
import type { KmPage } from "@/lib/km/types";
import { getNp, NP_BASE, NP_CHAPTERS, npSeeAlso } from "@/lib/np/pages";

function chapters() {
  const { byPath } = getNp();
  return NP_CHAPTERS.map((c) => ({
    title: c.title,
    items: c.paths
      .map((p) => byPath.get(p))
      .filter((p): p is KmPage => Boolean(p))
      .map((p) => ({ title: p.title, path: p.path }))
  }));
}

function fmtDate(d?: string) {
  if (!d) return "";
  const dt = new Date(d + "T00:00:00Z");
  return isNaN(dt.getTime()) ? d : dt.toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric", timeZone: "UTC" });
}

export function NpShell({ page }: { page: KmPage }) {
  const also = npSeeAlso(page);
  return (
    <main className="container page km">
      <p className="crumbs">
        <Link href="/">Home</Link> / <Link href="/projects">Projects</Link> / <Link href={NP_BASE}>NiPlex Play</Link> / {page.title}
      </p>
      <div className="km-layout">
        <KmNav base={NP_BASE} chapters={chapters()} />
        <article className="km-main">
          <h1>{page.title}</h1>
          <div className="km-lead-row">
            <div>
              <p className="lead km-answer">{page.lead || page.summary}</p>
              <p className="km-meta-line">
                NiPlex Play · {page.group}
                {page.updated ? " · Updated " + fmtDate(page.updated) : ""}
              </p>
            </div>
          </div>
          <KmBody blocks={page.blocks} base={NP_BASE} />
          {also.length > 0 && (
            <p className="km-reflinks km-also">
              <span>See also:</span>
              {also.map((l) => (
                <Link key={l.path} href={NP_BASE + "/" + l.path}>
                  {l.title}
                </Link>
              ))}
            </p>
          )}
          <p className="km-foot">
            Live app at{" "}
            <a href="https://niplex-play.vercel.app" target="_blank" rel="noreferrer">
              niplex-play.vercel.app
            </a>{" "}
            · Public source-available repository at{" "}
            <a href="https://github.com/Aj-Niplex/niplex-play" target="_blank" rel="noreferrer">
              github.com/Aj-Niplex/niplex-play
            </a>{" "}
            · Personal self-hosting terms at{" "}
            <a href="https://niplex-play.vercel.app/selfhost/terms" target="_blank" rel="noreferrer">
              /selfhost/terms
            </a>
            .
          </p>
        </article>
      </div>
    </main>
  );
}
