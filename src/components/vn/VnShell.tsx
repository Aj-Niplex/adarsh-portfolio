import Link from "next/link";
import { KmBody } from "@/components/km/KmBody";
import { KmNav } from "@/components/km/KmNav";
import type { KmPage } from "@/lib/km/types";
import { getVn, VN_BASE, VN_CHAPTERS, vnSeeAlso } from "@/lib/vn/pages";

function chapters() {
  const { byPath } = getVn();
  return VN_CHAPTERS.map((c) => ({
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

export function VnShell({ page }: { page: KmPage }) {
  const also = vnSeeAlso(page);
  return (
    <main className="container page km">
      <p className="crumbs">
        <Link href="/">Home</Link> / <Link href="/projects">Projects</Link> / <Link href={VN_BASE}>Vanshi</Link> / {page.title}
      </p>
      <div className="km-layout">
        <KmNav base={VN_BASE} chapters={chapters()} />
        <article className="km-main">
          <h1>{page.title}</h1>
          <div className="km-lead-row">
            <div>
              <p className="lead km-answer">{page.lead || page.summary}</p>
              <p className="km-meta-line">
                Vanshi (<code>com.niplex.vanshi</code>) · {page.group} · Alpha v0.1
                {page.updated ? " · Updated " + fmtDate(page.updated) : ""}
              </p>
            </div>
          </div>
          <KmBody blocks={page.blocks} base={VN_BASE} />
          {also.length > 0 && (
            <p className="km-reflinks km-also">
              <span>See also:</span>
              {also.map((l) => (
                <Link key={l.path} href={VN_BASE + "/" + l.path}>
                  {l.title}
                </Link>
              ))}
            </p>
          )}
          <p className="km-foot">
            Vanshi is in early Alpha (<code>v0.1</code>) — expect occasional bugs and frequent redesigns. Repository (<code>Aj-Niplex/vanshi</code>) is private during Alpha and planned open-source under{" "}
            <a href="https://www.apache.org/licenses/LICENSE-2.0" target="_blank" rel="noreferrer">
              Apache License 2.0
            </a>{" "}
            after Beta v1. Live Wispbyte hosts serve only the password-gated APK download and Owner Admin Console.
          </p>
        </article>
      </div>
    </main>
  );
}
