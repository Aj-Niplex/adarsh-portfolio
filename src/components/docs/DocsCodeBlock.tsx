"use client";

import { useState } from "react";
import { DooIcon } from "@/components/doodles/DooIcon";

export interface DocsCodeBlockProps {
  code: string;
  label?: string;
}

export function DocsCodeBlock({ code, label }: DocsCodeBlockProps) {
  const [copied, setCopied] = useState(false);

  const handleCopy = async () => {
    let ok = false;
    if (navigator.clipboard?.writeText) {
      try {
        await Promise.race([
          navigator.clipboard.writeText(code).then(() => { ok = true; }),
          new Promise<void>((_, reject) => window.setTimeout(() => reject(new Error("timeout")), 150))
        ]);
      } catch {
        ok = false;
      }
    }
    if (!ok) {
      const ta = document.createElement("textarea");
      ta.value = code;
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
    setCopied(true);
    window.setTimeout(() => setCopied(false), 1800);
  };

  return (
    <figure className="docs-codeblock">
      <div className="docs-codeblock-head">
        <span>{label || "code"}</span>
        <button
          type="button"
          className="docs-copy-btn"
          onClick={handleCopy}
          aria-label={copied ? "Copied to clipboard" : "Copy code to clipboard"}
        >
          <DooIcon name={copied ? "copy-copied" : "copy-default"} size={13} aria-hidden />
          <span>{copied ? "Copied" : "Copy"}</span>
        </button>
      </div>
      <pre tabIndex={0}>
        <code>{code}</code>
      </pre>
    </figure>
  );
}
