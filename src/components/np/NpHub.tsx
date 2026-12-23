import Link from "next/link";
import { getNp, NP_BASE, NP_CHAPTERS } from "@/lib/np/pages";

/** The front door of the NiPlex Play documentation, shown on the NiPlex Play project page. */
export function NpHub() {
  const { byPath, pages } = getNp();
  return (
    <section className="km-hub" aria-label="Documentation">
      <div className="km-hub-head">
        <div>
          <h2>Documentation</h2>
          <p>{pages.length} pages covering the AMOLED player, RVX controls, Ishani AI, WatchGuard, the Lux economy, cloud profiles and personal self-hosting.</p>
        </div>
      </div>
      <div className="km-cards km-hub-cards">
        {NP_CHAPTERS.flatMap((c) => c.paths).map((path) => {
          const p = byPath.get(path);
          if (!p) return null;
          return (
            <Link key={path} href={NP_BASE + "/" + path} className="km-card">
              <b>{p.title}</b>
              <span>{p.summary}</span>
            </Link>
          );
        })}
      </div>
    </section>
  );
}
