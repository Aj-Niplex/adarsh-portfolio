"use client";

import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { DooIcon } from "@/components/doodles/DooIcon";

type SearchProduct = { id: string; name: string; count: number };

type SearchResult = {
  id: string;
  product: string;
  productName: string;
  group: string;
  title: string;
  section?: string;
  url: string;
  snippet: string;
  score: number;
  matchedTerms?: string[];
  updated?: string;
};

type SearchResponse = {
  query: string;
  product?: string;
  total: number;
  products: SearchProduct[];
  results: SearchResult[];
};

export function DocsSearchModal() {
  const router = useRouter();
  const dialogRef = useRef<HTMLDialogElement | null>(null);
  const inputRef = useRef<HTMLInputElement | null>(null);

  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [product, setProduct] = useState("");
  const [products, setProducts] = useState<SearchProduct[]>([]);
  const [results, setResults] = useState<SearchResult[]>([]);
  const [loading, setLoading] = useState(false);
  const [selected, setSelected] = useState(0);
  const [error, setError] = useState("");

  const openModal = () => {
    setOpen(true);
    const dlg = dialogRef.current;
    if (dlg && !dlg.open) {
      dlg.showModal();
    }
    window.requestAnimationFrame(() => inputRef.current?.focus());
  };

  const closeModal = () => {
    const dlg = dialogRef.current;
    if (dlg?.open) dlg.close();
    setOpen(false);
  };

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        if (dialogRef.current?.open) {
          closeModal();
        } else {
          openModal();
        }
      }
    };
    const onCustomOpen = () => openModal();

    document.addEventListener("keydown", onKeyDown, true);
    window.addEventListener("open-docs-search", onCustomOpen);
    return () => {
      document.removeEventListener("keydown", onKeyDown, true);
      window.removeEventListener("open-docs-search", onCustomOpen);
    };
  }, []);

  useEffect(() => {
    if (!open) return;
    const controller = new AbortController();
    const timer = window.setTimeout(async () => {
      setLoading(true);
      setError("");
      try {
        const params = new URLSearchParams({ q: query.trim(), k: "10" });
        if (product) params.set("product", product);
        const res = await fetch(`/docs/search?${params.toString()}`, {
          signal: controller.signal
        });
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        const data = (await res.json()) as SearchResponse;
        setProducts(Array.isArray(data.products) ? data.products : []);
        setResults(Array.isArray(data.results) ? data.results : []);
        setSelected(0);
      } catch (err) {
        if (controller.signal.aborted) return;
        setError(err instanceof Error ? err.message : "Search unavailable");
        setResults([]);
      } finally {
        if (!controller.signal.aborted) setLoading(false);
      }
    }, 140);

    return () => {
      window.clearTimeout(timer);
      controller.abort();
    };
  }, [open, query, product]);

  const navigate = (url: string) => {
    closeModal();
    router.push(url);
  };

  const handleInputKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "ArrowDown") {
      e.preventDefault();
      setSelected((idx) => (results.length === 0 ? 0 : (idx + 1) % results.length));
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      setSelected((idx) =>
        results.length === 0 ? 0 : (idx - 1 + results.length) % results.length
      );
    } else if (e.key === "Enter" && results[selected]) {
      e.preventDefault();
      navigate(results[selected].url);
    }
  };

  return (
    <dialog
      ref={dialogRef}
      className={open ? "docs-search-modal" : "docs-search-dialog-closed"}
      aria-label="Search documentation"
      onCancel={(e) => {
        e.preventDefault();
        closeModal();
      }}
      onClose={() => setOpen(false)}
      onClick={(e) => {
        if (e.target === dialogRef.current) closeModal();
      }}
      style={
        open
          ? {
              width: "100vw",
              height: "100vh",
              maxWidth: "none",
              maxHeight: "none",
              margin: 0,
              border: 0
            }
          : { display: "none" }
      }
    >
      <div className="docs-search-dialog" role="document">
        <div className="docs-search-input-row">
          <DooIcon name="search-default" size={18} aria-hidden />
          <input
            ref={inputRef}
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            onKeyDown={handleInputKeyDown}
            placeholder="Search all docs, tools, APIs, env vars…"
            autoComplete="off"
            aria-label="Search query"
          />
          <button
            type="button"
            className="docs-copy-btn"
            onClick={closeModal}
            aria-label="Close search"
          >
            <DooIcon name="multiple-cross-cancel-default" size={14} aria-hidden />
            <span>Esc</span>
          </button>
        </div>

        {products.length > 0 ? (
          <div
            style={{
              display: "flex",
              flexWrap: "wrap",
              gap: 6,
              padding: "8px 14px",
              borderBottom: "1px dashed var(--border)"
            }}
            role="group"
            aria-label="Filter by product"
          >
            <button
              type="button"
              className="docs-copy-btn"
              onClick={() => setProduct("")}
              style={
                product === ""
                  ? { borderColor: "var(--coral)", color: "var(--coral)", fontWeight: 700 }
                  : undefined
              }
            >
              All
            </button>
            {products.map((p) => (
              <button
                key={p.id}
                type="button"
                className="docs-copy-btn"
                onClick={() => setProduct((cur) => (cur === p.id ? "" : p.id))}
                style={
                  product === p.id
                    ? { borderColor: "var(--coral)", color: "var(--coral)", fontWeight: 700 }
                    : undefined
                }
              >
                {p.name}
              </button>
            ))}
          </div>
        ) : null}

        <div className="docs-search-results" role="listbox" aria-label="Search results">
          {loading ? (
            <div className="docs-search-empty">Searching vector index…</div>
          ) : error ? (
            <div className="docs-search-empty">Could not reach search endpoint ({error}).</div>
          ) : results.length === 0 ? (
            <div className="docs-search-empty">
              {query.trim()
                ? `No matches for "${query.trim()}". Try fewer keywords.`
                : "Start typing to search across all docs hubs."}
            </div>
          ) : (
            results.map((item, idx) => (
              <button
                key={item.id}
                type="button"
                role="option"
                aria-selected={idx === selected}
                className={"docs-search-item" + (idx === selected ? " is-selected" : "")}
                onMouseEnter={() => setSelected(idx)}
                onClick={() => navigate(item.url)}
              >
                <div
                  style={{
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "space-between",
                    gap: 8
                  }}
                >
                  <small>
                    {item.productName} · {item.group}
                  </small>
                  {typeof item.score === "number" && query.trim() ? (
                    <small style={{ color: "var(--muted)" }}>
                      score {item.score.toFixed(2)}
                    </small>
                  ) : null}
                </div>
                <b>
                  {item.title}
                  {item.section ? ` — ${item.section}` : ""}
                </b>
                <span>{item.snippet}</span>
              </button>
            ))
          )}
        </div>
      </div>
    </dialog>
  );
}
