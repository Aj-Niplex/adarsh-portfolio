export const SITE = {
  url: (process.env.NEXT_PUBLIC_SITE_URL || "https://aj-niplex.vercel.app").replace(/\/$/, ""),
  name: "Adarsh Jaiswal",
  alias: "AJ NiPlex",
  handle: "Aj-Niplex",
  brand: "NiPlex",
  tagline: "Never Stop Imagining",
  role: "AI agent and MCP developer",
  region: "India",
  github: "https://github.com/Aj-Niplex",
  linkedin: "https://www.linkedin.com/in/aj-niplex",
  obsidian: "https://community.obsidian.md/users/aj-niplex",
  profileRepo: "https://github.com/Aj-Niplex/Aj-Niplex",
  portfolioRepo: "https://github.com/Aj-Niplex/adarsh-portfolio",
  pagesSite: "https://aj-niplex.github.io"
} as const;

export const PORTFOLIOS = [
  { label: "GitHub profile", href: SITE.profileRepo, note: "Profile README and agent.md (some older links predate Dec 2026)" },
  { label: "Portfolio source", href: SITE.portfolioRepo, note: "The code for this site" },
  { label: "GitHub Pages site (archived)", href: SITE.pagesSite, note: "Earlier static site archive kept for reference" }
] as const;

export const NAV = [
  { href: "/projects", label: "Projects" },
  { href: "/about", label: "About" },
  { href: "/submit", label: "Submit" },
  { href: "/signup", label: "Sign up" }
] as const;

export const HEADLINE = "I build AI agents and MCP servers.";

export const LEDE =
  "I'm Adarsh Jaiswal, also known as AJ NiPlex. NiPlex-Harness (Kaizen Manas) runs a standalone Python agent from Discord or Telegram with 61 tools and approval buttons. NiPlex-MCP exposes 73 tools behind one Model Context Protocol connection. NiPlex Play is a live v1.3.1 AMOLED YouTube study client, and Vanshi (Alpha v0.1) turns messy Hinglish speech into clean text.";

export const META_DESCRIPTION =
  "Adarsh Jaiswal (AJ NiPlex) builds standalone AI agent systems, Model Context Protocol (MCP) servers, voice tools and study-first web apps: NiPlex-Harness, NiPlex-MCP, NiPlex Play, Vanshi, ThreadForge-MCP, Rei-kun-Bot and Niplex Research AI.";

export const SERVICES = [
  {
    title: "Discord and Telegram AI bots",
    body: "Standalone chat-first assistants with memory, permissions and admin controls. NiPlex-Harness (61 tools) and Rei-kun-Bot (37 commands, OpenRouter fallback) are working examples."
  },
  {
    title: "MCP servers and tool integrations",
    body: "Model Context Protocol servers that give any MCP-capable client focused tools with allow-listed dispatch and optional cross-server bridges like NiPlex-MCP + ThreadForge-MCP (12 tools)."
  },
  {
    title: "Agent sandboxes with human approval",
    body: "Code execution, vault writes and file edits that pause for an explicit approve or deny, so an agent can do real work without running unchecked."
  }
] as const;

export const FACTS: { label: string; value: string }[] = [
  { label: "Name", value: "Adarsh Jaiswal" },
  { label: "Also known as", value: "AJ NiPlex, Aj-Niplex" },
  { label: "Brand", value: "NiPlex" },
  { label: "Based in", value: "India" },
  { label: "Focus", value: "AI agent systems, MCP servers, voice dictation, Discord and Telegram agents" },
  { label: "Main products", value: "NiPlex-Harness (Kaizen Manas), NiPlex-MCP, NiPlex Play (v1.3.1), Vanshi (Alpha v0.1)" },
  { label: "Public tools", value: "ThreadForge-MCP (12 tools), Rei-kun-Bot (37 commands, MIT), Niplex Research AI (v0.1.23, MIT)" },
  { label: "Working style", value: "Standalone first, optional bridges, mobile-first, explicit approvals" }
];
