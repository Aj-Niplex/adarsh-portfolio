import { KM_BASE, getKm } from "@/lib/km/pages";
import type { Block, KmPage } from "@/lib/km/types";
import { NP_BASE, getNp } from "@/lib/np/pages";
import { VN_BASE, getVn } from "@/lib/vn/pages";
import { TF_BASE, getTf } from "@/lib/docs/threadforge";
import { RK_BASE, getRk } from "@/lib/docs/reikun";
import { RA_BASE, getRa } from "@/lib/docs/research-ai";
import { getProject, projects } from "@/lib/projects";
import { FACTS, HEADLINE, LEDE, SERVICES, SITE } from "@/lib/site";
import { PRIVACY, PRIVACY_LEAD, PRIVACY_UPDATED } from "@/lib/privacy";

export type DocChunk = {
  id: string;
  product: string;
  productName: string;
  group: string;
  title: string;
  section?: string;
  url: string;
  text: string;
  keywords: string[];
  updated?: string;
};

export type SearchCatalogItem = {
  product: string;
  productName: string;
  group: string;
  title: string;
  url: string;
  summary: string;
  keywords: string[];
  updated?: string;
};

export const PRODUCT_ORDER: { id: string; name: string }[] = [
  { id: "niplex-harness", name: "NiPlex-Harness" },
  { id: "niplex-play", name: "NiPlex Play" },
  { id: "vanshi", name: "Vanshi" },
  { id: "threadforge-mcp", name: "ThreadForge-MCP" },
  { id: "rei-kun-bot", name: "Rei-kun-Bot" },
  { id: "niplex-research-ai", name: "Niplex Research AI" },
  { id: "portfolio", name: "Portfolio" }
];

function slugifyHeading(text: string): string {
  return text
    .toLowerCase()
    .replace(/[`*_~()[\]{}]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

function cleanMarkdown(text: string): string {
  return text
    .replace(/```[\s\S]*?```/g, (m) => m.replace(/```[a-z]*\n?/gi, " ").replace(/```/g, " "))
    .replace(/\[([^\]]+)\]\([^)]+\)/g, "$1")
    .replace(/[`*~]/g, "")
    .replace(/(^|\s)_([^_]+)_(\s|$)/g, "$1$2$3")
    .replace(/\s+/g, " ")
    .trim();
}

function blockToText(b: Block): string {
  switch (b.t) {
    case "md":
      return cleanMarkdown(b.text);
    case "h":
      return cleanMarkdown(b.text);
    case "p":
    case "note":
      return cleanMarkdown(b.text);
    case "callout":
      return cleanMarkdown((b.title ? b.title + ": " : "") + b.text);
    case "list":
      return b.items.map(cleanMarkdown).join(" · ");
    case "kv":
      return b.rows.map(([k, v]) => `${cleanMarkdown(k)}: ${cleanMarkdown(v)}`).join(" | ");
    case "table":
      return [
        b.head.map(cleanMarkdown).join(" | "),
        ...b.rows.map((r) => r.map((c) => cleanMarkdown(c.split("|")[0] ?? c)).join(" | "))
      ].join("\n");
    case "code":
      return cleanMarkdown((b.label ? b.label + ": " : "") + b.text).slice(0, 600);
    case "steps":
      return b.items
        .map((s, i) => `${i + 1}. ${s.title ? cleanMarkdown(s.title) + ": " : ""}${cleanMarkdown(s.body)}`)
        .join(" ");
    case "convo":
      return b.turns.map((t) => `${t.who}: ${cleanMarkdown(t.text)}`).join(" ");
    case "entries":
      return b.items
        .map((e) => `${cleanMarkdown(e.title)}: ${cleanMarkdown(e.body)}`)
        .join(" | ");
    case "mermaid":
    case "cards":
    case "refs":
    case "links":
    default:
      return "";
  }
}

/** Split markdown body on `## ` / `### ` headings so long km pages yield precise passages. */
function splitMarkdownSections(md: string): { heading?: string; text: string }[] {
  const lines = md.split("\n");
  const out: { heading?: string; text: string }[] = [];
  let heading: string | undefined;
  let buf: string[] = [];

  const flush = () => {
    const joined = cleanMarkdown(buf.join("\n"));
    if (joined) out.push({ heading, text: joined });
    buf = [];
  };

  for (const line of lines) {
    const m = /^#{2,3}\s+(.+)$/.exec(line.trim());
    if (m) {
      flush();
      heading = cleanMarkdown(m[1]);
    } else {
      buf.push(line);
    }
  }
  flush();
  return out;
}

/** Pack a long string into ~maxLen slices on sentence/space boundaries. */
function sliceLong(text: string, maxLen = 1100): string[] {
  if (text.length <= maxLen) return [text];
  const parts: string[] = [];
  let cursor = 0;
  while (cursor < text.length) {
    if (cursor + maxLen >= text.length) {
      parts.push(text.slice(cursor).trim());
      break;
    }
    let end = cursor + maxLen;
    const dot = text.lastIndexOf(". ", end);
    const pipe = text.lastIndexOf(" | ", end);
    const nl = text.lastIndexOf("\n", end);
    const cut = Math.max(dot, pipe, nl);
    if (cut > cursor + maxLen * 0.45) {
      end = cut + 1;
    } else {
      const sp = text.lastIndexOf(" ", end);
      if (sp > cursor + maxLen * 0.5) end = sp;
    }
    parts.push(text.slice(cursor, end).trim());
    cursor = end;
  }
  return parts.filter(Boolean);
}

function pageUrl(base: string, path: string, section?: string): string {
  const cleanBase = base.replace(/\/$/, "");
  const pageHref = path ? `${cleanBase}/${path}` : cleanBase;
  if (!section) return pageHref;
  const anchor = slugifyHeading(section);
  return anchor ? `${pageHref}#${anchor}` : pageHref;
}

function chunkKmPage(product: string, productName: string, base: string, page: KmPage): DocChunk[] {
  const chunks: DocChunk[] = [];
  let currentSection: string | undefined;
  let buffer: string[] = [];
  const intro = cleanMarkdown(page.lead || page.summary || "");
  if (intro) buffer.push(intro);

  let idx = 0;
  const pushSection = (section: string | undefined, rawText: string) => {
    const trimmed = rawText.trim();
    if (!trimmed) return;
    for (const part of sliceLong(trimmed, 1150)) {
      idx += 1;
      chunks.push({
        id: `${product}:${page.path}:${idx}`,
        product,
        productName,
        group: page.group,
        title: page.title,
        section,
        url: pageUrl(base, page.path, section),
        text: part,
        keywords: page.keywords || [],
        updated: page.updated
      });
    }
  };

  const flush = () => {
    if (buffer.length) {
      pushSection(currentSection, buffer.join(" "));
      buffer = [];
    }
  };

  for (const b of page.blocks) {
    if (b.t === "h") {
      flush();
      currentSection = cleanMarkdown(b.text);
      continue;
    }
    if (b.t === "md") {
      const secs = splitMarkdownSections(b.text);
      for (const s of secs) {
        if (s.heading) {
          flush();
          currentSection = s.heading;
        }
        buffer.push(s.text);
        if (buffer.join(" ").length > 900) flush();
      }
      continue;
    }
    if (b.t === "entries" && b.items.length > 4) {
      flush();
      for (const e of b.items) {
        pushSection(
          cleanMarkdown(e.title),
          `${cleanMarkdown(e.title)}${e.meta ? " (" + cleanMarkdown(e.meta) + ")" : ""}: ${cleanMarkdown(e.body)}`
        );
      }
      continue;
    }
    const t = blockToText(b);
    if (!t) continue;
    buffer.push(t);
    if (buffer.join(" ").length > 1050) flush();
  }
  flush();

  if (!chunks.length) {
    chunks.push({
      id: `${product}:${page.path}:1`,
      product,
      productName,
      group: page.group,
      title: page.title,
      url: pageUrl(base, page.path),
      text: intro || page.title,
      keywords: page.keywords || [],
      updated: page.updated
    });
  }
  return chunks;
}

function buildPortfolioChunks(): { chunks: DocChunk[]; catalog: SearchCatalogItem[] } {
  const chunks: DocChunk[] = [];
  const catalog: SearchCatalogItem[] = [];

  // Home
  const homeText = [
    HEADLINE,
    LEDE,
    ...SERVICES.map((s) => `${s.title}: ${s.body}`),
    `Portfolio by ${SITE.name} (${SITE.alias}, @${SITE.handle}). Tagline: ${SITE.tagline}.`
  ].join(" ");
  chunks.push({
    id: "portfolio:home:1",
    product: "portfolio",
    productName: "Portfolio",
    group: "Site",
    title: "Home — " + SITE.name,
    url: "/",
    text: cleanMarkdown(homeText),
    keywords: ["home", "portfolio", "adarsh jaiswal", "aj niplex", "niplex", "ai agents", "mcp"]
  });
  catalog.push({
    product: "portfolio",
    productName: "Portfolio",
    group: "Site",
    title: "Home — " + SITE.name,
    url: "/",
    summary: LEDE,
    keywords: ["home", "portfolio", "adarsh jaiswal", "niplex"]
  });

  // About
  const aboutText = FACTS.map((f) => `${f.label}: ${f.value}`).join(" | ");
  chunks.push({
    id: "portfolio:about:1",
    product: "portfolio",
    productName: "Portfolio",
    group: "Site",
    title: "About — " + SITE.name,
    url: "/about",
    text: cleanMarkdown(`${LEDE} ${aboutText}`),
    keywords: ["about", "bio", "india", "facts", "independent developer", "github", "linkedin"]
  });
  catalog.push({
    product: "portfolio",
    productName: "Portfolio",
    group: "Site",
    title: "About — " + SITE.name,
    url: "/about",
    summary: `About ${SITE.name} (${SITE.alias}), an independent AI agent and MCP developer in ${SITE.region}.`,
    keywords: ["about", "bio", "facts", "developer"]
  });

  // Projects directory
  const projectSummary = projects.map((p) => `${p.name} (${p.status}): ${p.tagline}`).join(" | ");
  chunks.push({
    id: "portfolio:projects:1",
    product: "portfolio",
    productName: "Portfolio",
    group: "Site",
    title: "All Projects",
    url: "/projects",
    text: cleanMarkdown(projectSummary),
    keywords: ["projects", "directory", "all projects", "standalone", "open source", "private"]
  });
  catalog.push({
    product: "portfolio",
    productName: "Portfolio",
    group: "Site",
    title: "All Projects",
    url: "/projects",
    summary: "Complete index of core systems, public open-source tools, and side projects.",
    keywords: ["projects", "directory", "catalog"]
  });

  // Single-page portfolio projects without multi-chapter hubs (NiPlex-MCP, NiPlex Harness site)
  for (const slug of ["niplex-mcp", "niplex-harness-site"]) {
    const p = getProject(slug);
    if (!p) continue;
    const url = `/projects/${p.slug}`;
    catalog.push({
      product: "portfolio",
      productName: "Portfolio",
      group: "Projects",
      title: p.name,
      url,
      summary: p.tagline + " " + p.summary,
      keywords: [...p.tags, p.slug, p.visibility, "project"]
    });
    chunks.push({
      id: `portfolio:${p.slug}:intro`,
      product: "portfolio",
      productName: "Portfolio",
      group: "Projects",
      title: p.name,
      section: "Overview",
      url,
      text: cleanMarkdown(`${p.tagline} ${p.summary} Status: ${p.status}. ${p.stats.map((s) => `${s.label}: ${s.value}`).join(" | ")}`),
      keywords: [...p.tags, p.slug, p.name]
    });
    p.groups.forEach((g, gi) => {
      chunks.push({
        id: `portfolio:${p.slug}:g${gi}`,
        product: "portfolio",
        productName: "Portfolio",
        group: "Projects",
        title: p.name,
        section: g.title,
        url: `${url}#${slugifyHeading(g.title)}`,
        text: cleanMarkdown(g.items.join(" · ")),
        keywords: [...p.tags, p.slug, g.title]
      });
    });
    if (p.boundaries.length) {
      chunks.push({
        id: `portfolio:${p.slug}:boundaries`,
        product: "portfolio",
        productName: "Portfolio",
        group: "Projects",
        title: p.name,
        section: "Boundaries",
        url,
        text: cleanMarkdown(p.boundaries.join(" · ")),
        keywords: [...p.tags, p.slug, "boundaries", "limits"]
      });
    }
  }

  // Privacy Policy
  catalog.push({
    product: "portfolio",
    productName: "Portfolio",
    group: "Legal",
    title: "Privacy Policy",
    url: "/privacy",
    summary: PRIVACY_LEAD,
    keywords: ["privacy", "cookies", "data", "retention", "gdpr", "assistant", "log"],
    updated: PRIVACY_UPDATED
  });
  PRIVACY.forEach((sec) => {
    const text = sec.blocks
      .map((b) => (b.t === "p" ? cleanMarkdown(b.text) : b.items.map(cleanMarkdown).join(" · ")))
      .join(" ");
    chunks.push({
      id: `portfolio:privacy:${sec.id}`,
      product: "portfolio",
      productName: "Portfolio",
      group: "Legal",
      title: "Privacy Policy",
      section: sec.title,
      url: `/privacy#${sec.id}`,
      text,
      keywords: ["privacy", "policy", "cookies", "storage", sec.title.toLowerCase()],
      updated: PRIVACY_UPDATED
    });
  });

  return { chunks, catalog };
}

let corpusCache: DocChunk[] | null = null;
let catalogCache: SearchCatalogItem[] | null = null;

function buildAll(): { corpus: DocChunk[]; catalog: SearchCatalogItem[] } {
  const hubs: { id: string; name: string; base: string; pages: KmPage[] }[] = [
    { id: "niplex-harness", name: "NiPlex-Harness", base: KM_BASE, pages: getKm().pages },
    { id: "niplex-play", name: "NiPlex Play", base: NP_BASE, pages: getNp().pages },
    { id: "vanshi", name: "Vanshi", base: VN_BASE, pages: getVn().pages },
    { id: "threadforge-mcp", name: "ThreadForge-MCP", base: TF_BASE, pages: getTf().pages },
    { id: "rei-kun-bot", name: "Rei-kun-Bot", base: RK_BASE, pages: getRk().pages },
    { id: "niplex-research-ai", name: "Niplex Research AI", base: RA_BASE, pages: getRa().pages }
  ];

  const corpus: DocChunk[] = [];
  const catalog: SearchCatalogItem[] = [];

  for (const hub of hubs) {
    for (const page of hub.pages) {
      catalog.push({
        product: hub.id,
        productName: hub.name,
        group: page.group,
        title: page.title,
        url: pageUrl(hub.base, page.path),
        summary: page.summary || page.lead || "",
        keywords: page.keywords || [],
        updated: page.updated
      });
      corpus.push(...chunkKmPage(hub.id, hub.name, hub.base, page));
    }
  }

  const pf = buildPortfolioChunks();
  corpus.push(...pf.chunks);
  catalog.push(...pf.catalog);

  return { corpus, catalog };
}

export function getDocsCorpus(): DocChunk[] {
  if (!corpusCache || !catalogCache) {
    const built = buildAll();
    corpusCache = built.corpus;
    catalogCache = built.catalog;
  }
  return corpusCache;
}

export function getSearchCatalog(): SearchCatalogItem[] {
  if (!corpusCache || !catalogCache) {
    const built = buildAll();
    corpusCache = built.corpus;
    catalogCache = built.catalog;
  }
  return catalogCache;
}
