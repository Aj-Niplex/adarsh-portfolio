"use client";

import { useEffect, useState } from "react";
import { usePathname } from "next/navigation";
import { DooIcon } from "@/components/doodles/DooIcon";
import { GitHubStarButton } from "@/components/GitHubStarButton";
import type { TocHeading } from "./DocsBody";

export interface DocsTocProps {
  headings: TocHeading[];
  repoUrl?: string;
  stars?: number;
}

export function DocsToc({ headings, repoUrl, stars }: DocsTocProps) {
  const pathname = usePathname() || "/";
  const [activeId, setActiveId] = useState<string>(headings[0]?.id ?? "");
  const [copiedMd, setCopiedMd] = useState(false);

  useEffect(() => {
    setActiveId(headings[0]?.id ?? "");
    if (headings.length === 0 || typeof IntersectionObserver === "undefined") return;

    const elements = headings
      .map((h) => document.getElementById(h.id))
      .filter((el): el is HTMLElement => Boolean(el));
    if (elements.length === 0) return;

    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter((entry) => entry.isIntersecting)
          .sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top);
        if (visible[0]?.target.id) {
          setActiveId(visible[0].target.id);
        }
      },
      { rootMargin: "-80px 0px -65% 0px", threshold: [0, 1] }
    );

    for (const el of elements) observer.observe(el);
    return () => observer.disconnect();
  }, [headings]);

  const handleCopyMarkdown = async () => {
    const cleanPath = pathname.length > 1 ? pathname.replace(/\/+$/, "") : "";
    let content = "";

    for (const candidate of [`/md${cleanPath || "/"}`, `${cleanPath || "/index"}.md`]) {
      try {
        const res = await fetch(candidate);
        if (res.ok) {
          content = await res.text();
          break;
        }
      } catch {
        // Try next candidate
      }
    }

    if (!content) {
      content = typeof window !== "undefined" ? window.location.href : pathname;
    }

    try {
      await navigator.clipboard.writeText(content);
    } catch {
      const ta = document.createElement("textarea");
      ta.value = content;
      ta.setAttribute("readonly", "");
      ta.style.position = "fixed";
      ta.style.opacity = "0";
      document.body.appendChild(ta);
      ta.select();
      try {
        document.execCommand("copy");
      } finally {
        ta.remove();
      }
    }

    setCopiedMd(true);
    window.setTimeout(() => setCopiedMd(false), 1800);
  };

  return (
    <aside className="docs-toc" aria-label="On this page">
      {headings.length > 0 ? (
        <>
          <h2>On this page</h2>
          <ul>
            {headings.map((h) => (
              <li key={h.id} className={h.level === 3 ? "is-sub" : undefined}>
                <a
                  href={`#${h.id}`}
                  className={activeId === h.id ? "is-active" : undefined}
                  onClick={() => setActiveId(h.id)}
                >
                  {h.text}
                </a>
              </li>
            ))}
          </ul>
        </>
      ) : null}

      <div
        style={{
          display: "grid",
          gap: 8,
          marginTop: headings.length > 0 ? 18 : 0,
          paddingTop: headings.length > 0 ? 14 : 0,
          borderTop: headings.length > 0 ? "1px dashed var(--border)" : undefined
        }}
      >
        <button
          type="button"
          onClick={handleCopyMarkdown}
          className="docs-copy-btn"
          style={{ justifyContent: "center", width: "100%", padding: "6px 10px" }}
        >
          <DooIcon name={copiedMd ? "copy-copied" : "copy-default"} size={13} aria-hidden />
          <span>{copiedMd ? "Copied Markdown" : "Copy as Markdown"}</span>
        </button>

        <a
          href="/llms.txt"
          style={{
            display: "inline-flex",
            alignItems: "center",
            gap: 6,
            padding: "4px 6px",
            fontSize: "0.78rem",
            color: "var(--muted)",
            textDecoration: "none"
          }}
        >
          <DooIcon name="external-link-square" size={13} aria-hidden />
          <span>Open llms.txt</span>
        </a>

        {repoUrl ? <GitHubStarButton href={repoUrl} stars={stars} compact /> : null}
      </div>
    </aside>
  );
}
