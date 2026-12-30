import { forks, projects, TIERS, type Tier } from "./projects";
import { FACTS, META_DESCRIPTION, PORTFOLIOS, SITE } from "./site";
import { getKm, KM_CHAPTERS, kmUrl, pageText } from "./km/pages";
import { getNp, NP_CHAPTERS, npPageText, npUrl } from "./np/pages";
import { getVn, VN_CHAPTERS, vnPageText, vnUrl } from "./vn/pages";
import { getTf, TF_CHAPTERS, tfPageText, tfUrl } from "./docs/threadforge";
import { getRk, RK_CHAPTERS, rkPageText, rkUrl } from "./docs/reikun";
import { getRa, RA_CHAPTERS, raPageText, raUrl } from "./docs/research-ai";

const TIER_ORDER: Tier[] = ["core", "tools", "side"];

export function buildLlmsTxt() {
  const out: string[] = [];
  out.push("# " + SITE.name + " (" + SITE.alias + ")");
  out.push("");
  out.push("> " + META_DESCRIPTION);
  out.push("");
  out.push(
    "Adarsh Jaiswal, also written AJ NiPlex or Aj-Niplex, is an independent developer in India. Every project works standalone with zero forced ecosystem lock-in; optional bridges (such as NiPlex-MCP proxying ThreadForge-MCP) are opt-in. His main work is NiPlex-Harness (also called Kaizen Manas, private Python source), a personal AI agent controlled from Discord or Telegram with 61 tools and approval buttons, NiPlex-MCP (private), a Model Context Protocol server with 73 tools, NiPlex Play (live v1.3.1, source-available v1.0; GitHub repo currently holds docs/config only), an AMOLED-first study YouTube web client with a BYOK AI tutor (Ishani) and Lux learning economy, and Vanshi (private Alpha v0.1, planned Apache 2.0 after Beta v1), a self-hosted Android Hinglish voice-dictation assistant. Public open-source/prototype tools include ThreadForge-MCP (v0.1.8, 12 MCP tools, no LICENSE file yet), Rei-kun-Bot (37 commands, MIT), and Niplex Research AI (v0.1.23 Obsidian plugin, MIT, side project). MCP means Model Context Protocol."
  );
  out.push("");
  out.push("## Facts");
  for (const f of FACTS) out.push("- " + f.label + ": " + f.value);
  out.push("");
  for (const tier of TIER_ORDER) {
    out.push("## " + TIERS[tier].title);
    for (const p of projects.filter((x) => x.tier === tier)) {
      out.push("- [" + p.name + "](" + SITE.url + "/projects/" + p.slug + "): " + p.tagline + " " + p.status + ".");
    }
    if (tier === "side") {
      for (const f of forks) out.push("- [" + f.name + "](" + f.href + "): Fork of " + f.from + ". " + f.note);
    }
    out.push("");
  }
  const hubs: { title: string; intro: string; paths: string[]; get: () => { byPath: Map<string, { title: string; path: string; summary: string }> }; url: (p: string) => string }[] = [
    {
      title: "Kaizen Manas (NiPlex-Harness) documentation",
      intro: "Kaizen Manas has " + getKm().pages.length + " documentation pages, compiled from the recorded commit snapshot of the private Python repository.",
      paths: KM_CHAPTERS.flatMap((c) => c.paths),
      get: getKm,
      url: kmUrl
    },
    {
      title: "NiPlex Play documentation",
      intro: "NiPlex Play has " + getNp().pages.length + " documentation pages matching live v1.3.1 and repository docs.",
      paths: NP_CHAPTERS.flatMap((c) => c.paths),
      get: getNp,
      url: npUrl
    },
    {
      title: "Vanshi documentation",
      intro: "Vanshi has " + getVn().pages.length + " documentation pages for Alpha v0.1.",
      paths: VN_CHAPTERS.flatMap((c) => c.paths),
      get: getVn,
      url: vnUrl
    },
    {
      title: "ThreadForge-MCP documentation",
      intro: "ThreadForge-MCP has " + getTf().pages.length + " documentation pages covering all 12 MCP tools (v0.1.8).",
      paths: TF_CHAPTERS.flatMap((c) => c.paths),
      get: getTf,
      url: tfUrl
    },
    {
      title: "Rei-kun-Bot documentation",
      intro: "Rei-kun-Bot has " + getRk().pages.length + " documentation pages covering all 37 commands (MIT).",
      paths: RK_CHAPTERS.flatMap((c) => c.paths),
      get: getRk,
      url: rkUrl
    },
    {
      title: "Niplex Research AI documentation",
      intro: "Niplex Research AI has " + getRa().pages.length + " documentation pages for the v0.1.23 Obsidian plugin (MIT).",
      paths: RA_CHAPTERS.flatMap((c) => c.paths),
      get: getRa,
      url: raUrl
    }
  ];
  for (const h of hubs) {
    out.push("## " + h.title);
    out.push(h.intro + " Full text: " + SITE.url + "/llms-full.txt");
    for (const path of h.paths) {
      const p = h.get().byPath.get(path);
      if (p) out.push("- [" + p.title + "](" + SITE.url + h.url(p.path) + "): " + p.summary);
    }
    out.push("");
  }
  out.push("## Semantic & keyword docs search API");
  out.push("External AI agents and tools can search across all 6 documentation hubs directly:");
  out.push("- Endpoint: `" + SITE.url + "/docs/search?q=<query>&product=<optional>&k=8`");
  out.push("- Full prebuilt index: `" + SITE.url + "/docs/search-index.json`");
  out.push("- Supported `product` filters: `niplex-harness`, `niplex-play`, `vanshi`, `threadforge-mcp`, `rei-kun-bot`, `niplex-research-ai`.");
  out.push("");
  out.push("## Markdown versions");
  out.push("Every page is also available as Markdown. Add .md to a page address (for example " + SITE.url + "/about.md), or send the header Accept: text/markdown to the normal address, or read the index at " + SITE.url + "/md.");
  out.push("");
  out.push("## Links");
  out.push("- [GitHub (" + SITE.handle + " — follow & star public repos)](" + SITE.github + ")");
  out.push("- [LinkedIn](" + SITE.linkedin + ")");
  for (const p of PORTFOLIOS) out.push("- [" + p.label + "](" + p.href + "): " + p.note + ".");
  out.push("- [Obsidian Community profile](" + SITE.obsidian + ")");
  out.push("- [Full details for AI assistants](" + SITE.url + "/llms-full.txt)");
  out.push("- [Markdown index of every page](" + SITE.url + "/md)");
  out.push("- [Privacy Policy](" + SITE.url + "/privacy)");
  out.push("");
  return out.join("\n");
}

export function buildLlmsFull() {
  const out: string[] = [buildLlmsTxt(), "---", ""];
  for (const p of projects) {
    out.push("# " + p.name);
    out.push("Status: " + p.status + ". URL: " + SITE.url + "/projects/" + p.slug);
    out.push("");
    out.push(p.tagline + " " + p.summary);
    out.push("");
    for (const s of p.stats) out.push("- " + s.label + ": " + s.value);
    out.push("");
    for (const g of p.groups) {
      out.push("## " + g.title);
      for (const i of g.items) out.push("- " + i);
      out.push("");
    }
    out.push("## " + p.stepsTitle);
    p.steps.forEach((s, i) => out.push(i + 1 + ". " + s.title + ": " + s.body));
    out.push("");
    if (p.reference) {
      out.push("## " + p.reference.title);
      for (const r of p.reference.rows) out.push("- " + r.name + ": " + r.purpose);
      out.push("");
    }
    if (p.setup.length) {
      out.push("## Setup");
      for (const s of p.setup) out.push("- " + s);
      out.push("");
    }
    out.push("## Boundaries");
    for (const b of p.boundaries) out.push("- " + b);
    out.push("");
    for (const l of p.links) out.push("- " + l.label + ": " + l.href);
    out.push("");
  }
  out.push("---", "", "# Kaizen Manas documentation (full text)", "");
  for (const p of getKm().pages) {
    out.push("## " + p.title, "URL: " + SITE.url + kmUrl(p.path), "", pageText(p), "");
  }
  out.push("---", "", "# NiPlex Play documentation (full text)", "");
  for (const p of getNp().pages) {
    out.push("## " + p.title, "URL: " + SITE.url + npUrl(p.path), "", npPageText(p), "");
  }
  out.push("---", "", "# Vanshi documentation (full text)", "");
  for (const p of getVn().pages) {
    out.push("## " + p.title, "URL: " + SITE.url + vnUrl(p.path), "", vnPageText(p), "");
  }
  out.push("---", "", "# ThreadForge-MCP documentation (full text)", "");
  for (const p of getTf().pages) {
    out.push("## " + p.title, "URL: " + SITE.url + tfUrl(p.path), "", tfPageText(p), "");
  }
  out.push("---", "", "# Rei-kun-Bot documentation (full text)", "");
  for (const p of getRk().pages) {
    out.push("## " + p.title, "URL: " + SITE.url + rkUrl(p.path), "", rkPageText(p), "");
  }
  out.push("---", "", "# Niplex Research AI documentation (full text)", "");
  for (const p of getRa().pages) {
    out.push("## " + p.title, "URL: " + SITE.url + raUrl(p.path), "", raPageText(p), "");
  }
  return out.join("\n");
}
