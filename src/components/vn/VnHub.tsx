import Link from "next/link";
import { getVn, VN_BASE, VN_CHAPTERS } from "@/lib/vn/pages";

/** The front door of the Vanshi documentation hub, shown on /projects/vanshi. */
export function VnHub() {
  const { byPath, pages } = getVn();
  return (
    <section className="km-hub vn-hub" aria-label="Vanshi Documentation">
      <div className="km-hub-head">
        <div>
          <h2>Documentation</h2>
          <p>{pages.length} detailed guides covering architecture, Hinglish &amp; tone profiles, Android setup, compatibility, Wispbyte self-hosting, custom gateways, REST API, and privacy.</p>
        </div>
        <span className="vn-alpha-badge">Alpha v0.1</span>
      </div>
      <div className="km-cards km-hub-cards">
        {VN_CHAPTERS.flatMap((c) => c.paths).map((path) => {
          const p = byPath.get(path);
          if (!p) return null;
          return (
            <Link key={path} href={VN_BASE + "/" + path} className="km-card vn-doc-card">
              <b>{p.title}</b>
              <span>{p.summary}</span>
            </Link>
          );
        })}
      </div>
    </section>
  );
}
