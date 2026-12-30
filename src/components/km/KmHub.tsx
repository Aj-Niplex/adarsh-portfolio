import { getKm, KM_BASE, KM_CHAPTERS, kmRef } from "@/lib/km/pages";
import { KmImage, KmLink, KmModeToggle } from "./KmImage";
import { KmSearch } from "./KmSearch";

/** The front door of the NiPlex-Harness (Kaizen Manas) documentation, shown on /projects/niplex-harness. */
export function KmHub() {
  const { byPath, children, pages } = getKm();
  const ref = kmRef();
  const illustratedCount = new Set(pages.map((p) => p.image?.id).filter(Boolean)).size;

  return (
    <section className="km-hub" aria-label="Documentation">
      <figure className="km-hero">
        <KmImage id="hero-manas" alt="Manas the felt axolotl sitting at a desk beside a lantern" priority />
        <figcaption className="km-hero-caption">
          <span>Manas — the NiPlex-Harness (Kaizen Manas) guide mascot</span>
          <KmModeToggle />
        </figcaption>
      </figure>

      <div className="km-hub-head">
        <div>
          <h2>Documentation</h2>
          <p>
            {pages.length} pages across {KM_CHAPTERS.length} chapters with {illustratedCount} illustrated guides (Funny &amp; Simple modes). Every tool, command, setting, and safety check compiled from commit <code>{ref.short}</code>.
          </p>
        </div>
      </div>

      <KmSearch />

      <div className="km-hub-groups">
        {KM_CHAPTERS.map((chapter) => {
          const items = chapter.paths
            .map((path) => byPath.get(path))
            .filter((p): p is NonNullable<typeof p> => Boolean(p));
          if (!items.length) return null;

          return (
            <div className="km-hub-chapter" key={chapter.title}>
              <div className="km-hub-chapter-head">
                <h3>{chapter.title}</h3>
                <span className="km-hub-count">
                  {items.length} {items.length === 1 ? "section" : "sections"}
                </span>
              </div>
              <div className="km-cards km-hub-cards">
                {items.map((p) => {
                  const kids = children.get(p.path) || [];
                  const previewImg = p.image || kids.find((k) => k.image)?.image;
                  return (
                    <KmLink
                      key={p.path}
                      href={KM_BASE + "/" + p.path}
                      className={"km-card" + (previewImg ? " has-thumb" : "")}
                    >
                      {previewImg ? (
                        <div className="km-card-thumb">
                          <KmImage id={previewImg.id} alt={previewImg.alt} />
                        </div>
                      ) : null}
                      <div className="km-card-body">
                        <div className="km-card-head">
                          <b>{p.title}</b>
                          {kids.length > 0 ? (
                            <small className="km-card-tag">{kids.length + 1} pages</small>
                          ) : null}
                        </div>
                        <span>{p.summary}</span>
                      </div>
                    </KmLink>
                  );
                })}
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
}
