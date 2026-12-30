import type { ReactNode } from "react";
import Link from "next/link";
import { DooIcon, type DooIconName } from "@/components/doodles/DooIcon";

export type CalloutTone = "info" | "warning" | "tip" | "standalone" | "bridge";

const TONE_META: Record<CalloutTone, { icon: DooIconName; label: string }> = {
  info: { icon: "information-circle", label: "Note" },
  warning: { icon: "alert-triangle", label: "Heads up" },
  tip: { icon: "bulb-on", label: "Tip" },
  standalone: { icon: "check-tick-circle", label: "Standalone" },
  bridge: { icon: "link-chain-horizontal", label: "Optional bridge" }
};

/** Renders inline `code`, **bold**, *italic*, and [label](url) links safely as React nodes (supports nesting). */
export function renderDocsInline(text: string): ReactNode[] {
  const out: ReactNode[] = [];
  // Match code spans first, then bold (**...**), links, or non-nested italic (*...*).
  // Use lazy matching for bold/italic so nested `code` or **bold** inside *italic* parses recursively.
  const re = /(`[^`]+`|\*\*[\s\S]+?\*\*|\[[^\]]+\]\([^)\s]+\)|\*(?!\s)(?:[^*]|\*\*[\s\S]+?\*\*)+?(?<!\s)\*)/g;
  let last = 0;
  let match: RegExpExecArray | null;
  let key = 0;

  while ((match = re.exec(text))) {
    if (match.index > last) out.push(text.slice(last, match.index));
    const tok = match[0];

    if (tok.startsWith("`")) {
      out.push(<code key={key++}>{tok.slice(1, -1)}</code>);
    } else if (tok.startsWith("**") && tok.endsWith("**")) {
      out.push(<strong key={key++}>{renderDocsInline(tok.slice(2, -2))}</strong>);
    } else if (tok.startsWith("[")) {
      const m = tok.match(/^\[([^\]]+)\]\(([^)\s]+)\)$/);
      if (m) {
        const [, label, href] = m;
        if (href.startsWith("/") && !href.startsWith("//")) {
          out.push(
            <Link key={key++} href={href}>
              {renderDocsInline(label)}
            </Link>
          );
        } else {
          out.push(
            <a key={key++} href={href} target="_blank" rel="noreferrer">
              {renderDocsInline(label)}
            </a>
          );
        }
      } else {
        out.push(tok);
      }
    } else if (tok.startsWith("*") && tok.endsWith("*")) {
      out.push(<em key={key++}>{renderDocsInline(tok.slice(1, -1))}</em>);
    }

    last = match.index + tok.length;
  }

  if (last < text.length) out.push(text.slice(last));
  return out;
}

export interface DocsCalloutProps {
  tone: CalloutTone;
  title?: string;
  text: string;
}

export function DocsCallout({ tone, title, text }: DocsCalloutProps) {
  const meta = TONE_META[tone] ?? TONE_META.info;
  return (
    <aside className={`docs-callout is-${tone}`} role={tone === "warning" ? "alert" : "note"}>
      <DooIcon name={meta.icon} size={18} className="docs-callout-icon" aria-hidden />
      <div>
        <strong className="docs-callout-title">{renderDocsInline(title || meta.label)}</strong>
        <p>{renderDocsInline(text)}</p>
      </div>
    </aside>
  );
}
