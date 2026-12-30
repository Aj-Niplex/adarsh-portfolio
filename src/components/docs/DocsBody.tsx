import type { ReactNode } from "react";
import Link from "next/link";
import type { Block, KmImageRef } from "@/lib/km/types";
import { MermaidBlock } from "@/components/MermaidBlock";
import { DocsCallout, renderDocsInline } from "./DocsCallout";
import { DocsCodeBlock } from "./DocsCodeBlock";

export type TocHeading = { id: string; text: string; level: 2 | 3 };

/** Converts heading text into a clean URL fragment slug. */
export function slugifyHeading(text: string): string {
  const cleaned = text
    .toLowerCase()
    .replace(/[`*_~]/g, "")
    .replace(/[^a-z0-9\s-]/g, "")
    .trim()
    .replace(/\s+/g, "-")
    .replace(/-+/g, "-");
  return cleaned || "section";
}

function makeSlugger() {
  const counts = new Map<string, number>();
  return (text: string): string => {
    const base = slugifyHeading(text);
    const seen = counts.get(base) ?? 0;
    counts.set(base, seen + 1);
    return seen === 0 ? base : `${base}-${seen + 1}`;
  };
}

/** Extracts ordered H2/H3 headings matching the exact IDs rendered by `DocsBody`. */
export function extractHeadings(blocks: Block[]): TocHeading[] {
  const slug = makeSlugger();
  const headings: TocHeading[] = [];

  for (const b of blocks) {
    if (b.t === "h") {
      headings.push({ id: slug(b.text), text: b.text.replace(/`/g, ""), level: 2 });
    } else if (b.t === "md") {
      const lines = b.text.split("\n");
      let inFence = false;
      for (const line of lines) {
        if (line.startsWith("```")) {
          inFence = !inFence;
          continue;
        }
        if (inFence) continue;
        const m = line.match(/^(#{2,3})\s+(.+)$/);
        if (m) {
          const level: 2 | 3 = m[1].length === 2 ? 2 : 3;
          const raw = m[2].trim();
          headings.push({ id: slug(raw), text: raw.replace(/`/g, ""), level });
        }
      }
    }
  }
  return headings;
}

function joinDocHref(baseUrl: string, path: string): string {
  if (/^(https?:|mailto:|#)/.test(path)) return path;
  if (path.startsWith("/")) return path;
  const cleanBase = baseUrl.replace(/\/$/, "");
  return `${cleanBase}/${path.replace(/^\//, "")}`;
}

function TableCell({ value, baseUrl }: { value: string; baseUrl: string }) {
  const bar = value.lastIndexOf("|");
  if (bar > 0 && value.slice(bar + 1).startsWith("/")) {
    return <Link href={joinDocHref(baseUrl, value.slice(bar + 1))}>{value.slice(0, bar)}</Link>;
  }
  return <>{renderDocsInline(value)}</>;
}

function TableBlock({ head, rows, baseUrl }: { head: string[]; rows: string[][]; baseUrl: string }) {
  return (
    <div className="km-table-wrap">
      <table className="km-table">
        <thead>
          <tr>
            {head.map((c, i) => (
              <th key={i}>{c}</th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map((r, i) => (
            <tr key={i}>
              {r.map((c, j) => (
                <td key={j} data-label={head[j]}>
                  <TableCell value={c} baseUrl={baseUrl} />
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

function HeadingWithAnchor({
  id,
  level,
  children
}: {
  id: string;
  level: 2 | 3;
  children: ReactNode;
}) {
  const Tag = level === 2 ? "h2" : "h3";
  return (
    <Tag id={id} className={level === 2 ? "km-h docs-heading" : "docs-heading"}>
      {children}
      <a
        href={`#${id}`}
        aria-label="Link to this section"
        style={{
          marginLeft: "8px",
          fontSize: "0.78em",
          opacity: 0.45,
          textDecoration: "none",
          fontWeight: 500
        }}
      >
        #
      </a>
    </Tag>
  );
}

function MarkdownBlock({
  text,
  baseUrl,
  slug
}: {
  text: string;
  baseUrl: string;
  slug: (t: string) => string;
}) {
  const lines = text.split("\n");
  const out: ReactNode[] = [];
  let i = 0;
  let k = 0;

  while (i < lines.length) {
    const line = lines[i];
    if (!line.trim()) {
      i++;
      continue;
    }
    if (line.startsWith("```")) {
      const lang = line.slice(3).trim() || undefined;
      const buf: string[] = [];
      i++;
      while (i < lines.length && !lines[i].startsWith("```")) buf.push(lines[i++]);
      i++;
      out.push(<DocsCodeBlock key={k++} code={buf.join("\n")} label={lang} />);
      continue;
    }
    const h = line.match(/^(#{2,4})\s+(.*)$/);
    if (h) {
      const level: 2 | 3 = h[1] === "##" ? 2 : 3;
      const id = slug(h[2].trim());
      out.push(
        <HeadingWithAnchor key={k++} id={id} level={level}>
          {renderDocsInline(h[2])}
        </HeadingWithAnchor>
      );
      i++;
      continue;
    }
    if (/^\s*[-*]\s+/.test(line)) {
      const items: string[] = [];
      while (i < lines.length && /^\s*[-*]\s+/.test(lines[i])) {
        items.push(lines[i++].replace(/^\s*[-*]\s+/, ""));
      }
      out.push(
        <ul className="list" key={k++}>
          {items.map((t, n) => (
            <li key={n}>{renderDocsInline(t)}</li>
          ))}
        </ul>
      );
      continue;
    }
    if (/^\s*\d+\.\s+/.test(line)) {
      const items: string[] = [];
      while (i < lines.length && /^\s*\d+\.\s+/.test(lines[i])) {
        items.push(lines[i++].replace(/^\s*\d+\.\s+/, ""));
      }
      out.push(
        <ol className="km-ol" key={k++}>
          {items.map((t, n) => (
            <li key={n}>{renderDocsInline(t)}</li>
          ))}
        </ol>
      );
      continue;
    }
    if (line.trim().startsWith("|")) {
      const tbl: string[][] = [];
      while (i < lines.length && lines[i].trim().startsWith("|")) {
        if (!/^\s*\|[\s:|-]+\|\s*$/.test(lines[i])) {
          tbl.push(
            lines[i]
              .trim()
              .replace(/^\||\|$/g, "")
              .split("|")
              .map((c) => c.trim())
          );
        }
        i++;
      }
      if (tbl.length > 0) {
        out.push(<TableBlock key={k++} head={tbl[0]} rows={tbl.slice(1)} baseUrl={baseUrl} />);
      }
      continue;
    }
    const buf: string[] = [];
    while (
      i < lines.length &&
      lines[i].trim() &&
      !/^(#{2,4}\s|\s*[-*]\s|\s*\d+\.\s|```|\|)/.test(lines[i])
    ) {
      buf.push(lines[i++]);
    }
    out.push(<p key={k++}>{renderDocsInline(buf.join(" "))}</p>);
  }

  return <div className="km-md">{out}</div>;
}

export interface DocsBodyProps {
  blocks: Block[];
  baseUrl?: string;
  image?: KmImageRef;
  renderImage?: (img: KmImageRef) => ReactNode;
  renderCardImage?: (img: KmImageRef) => ReactNode;
  hideLeadImage?: boolean;
  refResolver?: (ids: string[]) => { label: string; href: string }[];
}

export function DocsBody({
  blocks,
  baseUrl = "",
  image,
  renderImage,
  renderCardImage,
  hideLeadImage = false,
  refResolver
}: DocsBodyProps) {
  const slug = makeSlugger();

  return (
    <div className="docs-body">
      {!hideLeadImage && image && renderImage ? (
        <div className="docs-lead-image">{renderImage(image)}</div>
      ) : null}
      {blocks.map((b, i) => {
        switch (b.t) {
          case "md":
            return <MarkdownBlock key={i} text={b.text} baseUrl={baseUrl} slug={slug} />;
          case "h": {
            const id = slug(b.text);
            return (
              <HeadingWithAnchor key={i} id={id} level={2}>
                {renderDocsInline(b.text)}
              </HeadingWithAnchor>
            );
          }
          case "p":
            return (
              <p key={i} className="km-p">
                {renderDocsInline(b.text)}
              </p>
            );
          case "note":
            return <DocsCallout key={i} tone="info" text={b.text} />;
          case "callout":
            return <DocsCallout key={i} tone={b.tone} title={b.title} text={b.text} />;
          case "list":
            return (
              <ul key={i} className="list">
                {b.items.map((t, n) => (
                  <li key={n}>{renderDocsInline(t)}</li>
                ))}
              </ul>
            );
          case "kv":
            return (
              <dl key={i} className="km-kv">
                {b.rows.map(([k, v]) => (
                  <div key={k}>
                    <dt>{k}</dt>
                    <dd>{renderDocsInline(v)}</dd>
                  </div>
                ))}
              </dl>
            );
          case "table":
            return <TableBlock key={i} head={b.head} rows={b.rows} baseUrl={baseUrl} />;
          case "code":
            return <DocsCodeBlock key={i} code={b.text} label={b.label} />;
          case "steps":
            return (
              <div className="steps" key={i}>
                {b.items.map((s, n) => {
                  const parts = s.body.split(/(```[^\n]*\n[\s\S]*?```)/g);
                  return (
                    <div className="step" key={n} id={s.anchor}>
                      <div>
                        {s.title ? <b>{renderDocsInline(s.title)}</b> : null}
                        {parts.map((part, pIdx) => {
                          if (!part.trim()) return null;
                          const fence = part.match(/^```([^\n]*)\n([\s\S]*?)```$/);
                          if (fence) {
                            return (
                              <DocsCodeBlock
                                key={pIdx}
                                label={fence[1].trim() || undefined}
                                code={fence[2].replace(/\n$/, "")}
                              />
                            );
                          }
                          return <span key={pIdx}>{renderDocsInline(part.trim())}</span>;
                        })}
                        {s.refs && s.refs.length > 0 ? (
                        <span className="km-refs">
                          {s.refs.map((r) => {
                            const [label, path] = r.split("|");
                            return (
                              <Link key={path} href={joinDocHref(baseUrl, path)}>
                                {label}
                              </Link>
                            );
                          })}
                        </span>
                      ) : null}
                      </div>
                    </div>
                  );
                })}
              </div>
            );
          case "convo":
            return (
              <div className="km-convo" key={i}>
                {b.turns.map((t, n) => (
                  <div
                    className={"km-turn " + (t.who === "You" ? "you" : t.who === "Tool" ? "tool" : "bot")}
                    key={n}
                  >
                    <b>{t.who}</b>
                    <p>{renderDocsInline(t.text)}</p>
                    {(t.extra || []).map((e, x) => (
                      <small key={x}>{e}</small>
                    ))}
                  </div>
                ))}
                {b.notice ? <DocsCallout tone="info" text={b.notice.join(" ")} /> : null}
              </div>
            );
          case "mermaid":
            return (
              <div className="km-diagram" key={i}>
                <MermaidBlock code={b.code} />
              </div>
            );
          case "cards":
            return (
              <div className="km-cards" key={i}>
                {b.items.map((c) => {
                  const thumb = c.image && renderCardImage ? renderCardImage(c.image) : null;
                  return (
                    <Link
                      key={c.path}
                      href={joinDocHref(baseUrl, c.path)}
                      className={"km-card" + (thumb ? " has-thumb" : "")}
                    >
                      {thumb ? <div className="km-card-thumb">{thumb}</div> : null}
                      <div className="km-card-body">
                        <div className="km-card-head">
                          <b>{c.title}</b>
                          {c.tag ? <small className="km-card-tag">{c.tag}</small> : null}
                        </div>
                        <span>{c.summary}</span>
                      </div>
                    </Link>
                  );
                })}
              </div>
            );
          case "entries": {
            const underHeading = blocks
              .slice(0, i)
              .some((x) => x.t === "h" || (x.t === "md" && /^##\s/m.test(x.text)));
            const Title = underHeading ? "h3" : "h2";
            return (
              <div className="km-entries" key={i}>
                {b.items.map((e) => (
                  <article id={e.anchor} key={e.anchor} className="km-entry">
                    <Title>
                      <a href={`#${e.anchor}`} aria-label="Link to this entry">
                        {e.title}
                      </a>
                    </Title>
                    <p>{renderDocsInline(e.body)}</p>
                    {e.meta ? (
                      <ul className="km-meta">
                        {e.meta.split("\n").map((m, n) => (
                          <li key={n}>{renderDocsInline(m)}</li>
                        ))}
                      </ul>
                    ) : null}
                  </article>
                ))}
              </div>
            );
          }
          case "refs": {
            const resolved = refResolver ? refResolver(b.ids) : [];
            if (resolved.length === 0) return null;
            return (
              <p key={i} className="km-reflinks">
                <span>{b.label}:</span>
                {resolved.map((r) => (
                  <Link key={r.href} href={r.href}>
                    {r.label}
                  </Link>
                ))}
              </p>
            );
          }
          case "links":
            return (
              <p key={i} className="km-reflinks">
                <span>{b.label}:</span>
                {b.items.map((l) => (
                  <Link key={l.path} href={joinDocHref(baseUrl, l.path)}>
                    {l.title}
                  </Link>
                ))}
              </p>
            );
          default:
            return null;
        }
      })}
    </div>
  );
}
