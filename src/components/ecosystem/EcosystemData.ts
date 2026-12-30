export type EcosystemAccent = "coral" | "teal" | "amber" | "indigo";

export interface EcosystemNode {
  id: string;
  slug: string;
  name: string;
  short: string;
  code: string;
  category: "Agent" | "MCP" | "App" | "Voice" | "Bot" | "Plugin";
  visibility: "public" | "private";
  status: string;
  license: string;
  stars?: number;
  repoUrl?: string;
  accent: EcosystemAccent;
  /** Initial 3D coordinates in unit constellation space. */
  pos: [number, number, number];
  /** Short 1-line summary for the floating inspector card. */
  summary: string;
  /** Explicit standalone guarantee — zero forced lock-in. */
  soloGuarantee: string;
  /** Optional external integrations (APIs/apps outside this repo set). */
  externalOptions: string[];
}

export interface EcosystemBridge {
  id: string;
  from: string;
  to: string;
  label: string;
  kind: "optional";
  detail: string;
}

export const ECOSYSTEM_NODES: EcosystemNode[] = [
  {
    id: "niplex-harness",
    slug: "niplex-harness",
    name: "NiPlex-Harness",
    short: "Harness",
    code: "NH",
    category: "Agent",
    visibility: "private",
    status: "Private · In development",
    license: "Private source",
    accent: "coral",
    pos: [-1.1, 0.36, 0.25],
    summary: "Single-owner Python agent run from Discord or Telegram with 61 tools and approval buttons.",
    soloGuarantee: "Runs standalone as one Python process with its own sandbox, memory, and local vault.",
    externalOptions: ["Gemini / OpenRouter / OpenAI-compatible", "Discord or Telegram bot", "Optional GitHub tools"]
  },
  {
    id: "niplex-mcp",
    slug: "niplex-mcp",
    name: "NiPlex-MCP",
    short: "MCP",
    code: "MC",
    category: "MCP",
    visibility: "private",
    status: "Private · Active",
    license: "Private source",
    accent: "indigo",
    pos: [0.05, 0.62, -0.18],
    summary: "Model Context Protocol server exposing 73 tools behind allow-listed dispatch and key access.",
    soloGuarantee: "Serves any MCP-capable client independently — no Harness required.",
    externalOptions: ["Any MCP client", "Key-based access", "Allow-listed dispatch"]
  },
  {
    id: "threadforge-mcp",
    slug: "threadforge-mcp",
    name: "ThreadForge-MCP",
    short: "ThreadForge",
    code: "TF",
    category: "MCP",
    visibility: "public",
    status: "Public · v0.1.8",
    license: "No LICENSE file yet",
    stars: 0,
    repoUrl: "https://github.com/Aj-Niplex/ThreadForge-MCP",
    accent: "indigo",
    pos: [1.15, 0.32, 0.28],
    summary: "Standalone Gemini MCP server with 12 tools for threaded chats and GitHub-backed artifacts.",
    soloGuarantee: "Runs directly over stdio or streamable-http using the GitHub REST API — zero NiPlex-MCP dependency.",
    externalOptions: ["GEMINI_API_KEY (google-genai)", "GitHub REST storage repo", "MCP Inspector / Horizon Prefect"]
  },
  {
    id: "niplex-play",
    slug: "niplex-play",
    name: "NiPlex Play",
    short: "Play",
    code: "NP",
    category: "App",
    visibility: "public",
    status: "Live v1.3.1 · Docs-only repo",
    license: "Source-Available Non-Commercial v1.0",
    stars: 0,
    repoUrl: "https://github.com/Aj-Niplex/niplex-play",
    accent: "teal",
    pos: [-1.18, -0.48, -0.35],
    summary: "AMOLED-first, study-focused YouTube web client with Guest Mode, Ishani AI, and Lux rewards.",
    soloGuarantee: "100% standalone zero-key Guest Mode with localStorage fallback and zero ecosystem lock-in.",
    externalOptions: ["BYOK Gemini or OpenAI-compatible", "BYO Supabase (RLS)", "Google OAuth & self-hosted Piped"]
  },
  {
    id: "vanshi",
    slug: "vanshi",
    name: "Vanshi",
    short: "Vanshi",
    code: "VN",
    category: "Voice",
    visibility: "private",
    status: "Private Alpha v0.1",
    license: "Planned Apache 2.0 (after Beta v1)",
    accent: "amber",
    pos: [0.02, -0.68, 0.52],
    summary: "Android Hinglish voice-dictation app with per-app tone profiles and a clean Doodle Pebble UI.",
    soloGuarantee: "100% standalone voice dictation — other apps are tone profiles only, never dependencies.",
    externalOptions: ["Groq / Gemini BYOK", "Wispbyte / Cloudflare Tunnel", "Custom base URL gateways"]
  },
  {
    id: "rei-kun-bot",
    slug: "rei-kun-bot",
    name: "Rei-kun-Bot",
    short: "Rei-kun",
    code: "RK",
    category: "Bot",
    visibility: "public",
    status: "Public · Active",
    license: "MIT License",
    stars: 1,
    repoUrl: "https://github.com/Aj-Niplex/Rei-kun-Bot",
    accent: "coral",
    pos: [1.12, -0.5, -0.32],
    summary: "Standalone Discord bot with 37 commands, OpenRouter fallback, emoji catalog, and AI error doctor.",
    soloGuarantee: "Runs independently on Discord + OpenRouter with zero NiPlex repo bridges.",
    externalOptions: ["OpenRouter API", "Optional SMTP / SendGrid alerts", "Fernet ENC: secret storage"]
  },
  {
    id: "niplex-research-ai",
    slug: "niplex-research-ai",
    name: "Niplex Research AI",
    short: "Research AI",
    code: "NR",
    category: "Plugin",
    visibility: "public",
    status: "Public · v0.1.23",
    license: "MIT License",
    stars: 2,
    repoUrl: "https://github.com/Aj-Niplex/Niplex-obsidian-Research-AI",
    accent: "teal",
    pos: [-0.08, -0.02, -1.05],
    summary: "Mobile-first Obsidian plugin with 7 local vault tools, 6 commands, and explicit write approvals.",
    soloGuarantee: "100% standalone plugin (v0.1.23 removed companion checks); MCP files are library-only today.",
    externalOptions: ["Obsidian 1.11.4+", "Gemini or Agnes AI keys", "Public YouTube URL context"]
  }
];

/**
 * ONLY genuine optional bridges verified in repo audits.
 * Every node still runs completely standalone when these bridges are OFF.
 */
export const ECOSYSTEM_BRIDGES: EcosystemBridge[] = [
  {
    id: "harness-to-mcp",
    from: "niplex-harness",
    to: "niplex-mcp",
    label: "Optional MCP tool bridge",
    kind: "optional",
    detail: "Private NiPlex-Harness can optionally attach to private NiPlex-MCP over MCP; both also run solo."
  },
  {
    id: "threadforge-to-mcp",
    from: "threadforge-mcp",
    to: "niplex-mcp",
    label: "Optional 12-tool proxy",
    kind: "optional",
    detail: "NiPlex-MCP optionally proxies all 12 ThreadForge-MCP tools; ThreadForge runs standalone on stdio/HTTP."
  }
];

export function bridgesForNode(nodeId: string): EcosystemBridge[] {
  return ECOSYSTEM_BRIDGES.filter((b) => b.from === nodeId || b.to === nodeId);
}
