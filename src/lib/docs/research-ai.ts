import type { Block, KmPage } from "@/lib/km/types";

export const RA_BASE = "/projects/niplex-research-ai";

export function raUrl(path: string) {
  return path ? RA_BASE + "/" + path : RA_BASE;
}

export const RA_CHAPTERS: { title: string; paths: string[] }[] = [
  {
    title: "Getting Started",
    paths: ["overview", "installation"]
  },
  {
    title: "Using the Assistant",
    paths: ["modes-and-controls", "providers-and-fallback", "mocs-and-skills"]
  },
  {
    title: "Technical Reference",
    paths: ["tools-and-budgets", "mcp-roadmap-and-dev"]
  }
];

export const RA_PAGES: KmPage[] = [
  {
    path: "overview",
    title: "Overview & Design Boundary",
    summary: "Standalone, mobile-first Obsidian research AI (v0.1.23, MIT) with bounded vault context, stoppable runs, and approval-safe edits.",
    lead: "Niplex Research AI is built around one practical rule: the agent should read only what it needs, never receive your whole vault by default. It searches titles and metadata first, reads bounded line windows, and saves durable edits behind explicit approval.",
    group: "Getting Started",
    updated: "2026-10-17",
    seeAlsoIds: ["installation", "modes-and-controls", "tools-and-budgets", "mcp-roadmap-and-dev"],
    keywords: ["obsidian", "research ai", "niplex-agentic-research", "v0.1.23", "mit", "mobile-first", "bounded context", "standalone"],
    blocks: [
      {
        t: "callout",
        tone: "standalone",
        title: "100% standalone plugin (v0.1.23)",
        text: "Version `0.1.23` explicitly removed companion-plugin installation, update checks, and ecosystem extension hooks. Niplex Research AI requires **no helper plugin** and has **zero dependency** on any other NiPlex repository."
      },
      { t: "h", text: "Verified plugin metadata" },
      {
        t: "kv",
        rows: [
          ["Repository", "`github.com/Aj-Niplex/Niplex-obsidian-Research-AI` (Public · TypeScript · ★2)"],
          ["Plugin ID", "`niplex-agentic-research` (`manifest.json`)"],
          ["Version", "`0.1.23`"],
          ["Min Obsidian", "`1.11.4` (`isDesktopOnly: false` — Android, iOS, and Desktop)"],
          ["License", "**MIT License** (`LICENSE` present, Copyright 2026)"],
          ["Runtime deps", "**Zero** npm runtime dependencies (uses Obsidian API + `requestUrl`)"],
          ["Unit tests", "**47** tests (`npm test` via `tsx --test test/**/*.test.ts`)"],
          ["Local vault tools", "**7** total (4 read-only, 3 write)"],
          ["Obsidian commands", "**6** registered palette commands"]
        ]
      },
      { t: "h", text: "How a research run stays bounded" },
      {
        t: "mermaid",
        code: `flowchart LR
  U["Mobile View: question, @mentions, /skill, +"] --> M["Mode: Plan / Chat / Create & edit"]
  M --> R["Bounded Agent Runtime (max 8 iterations)"]
  R --> P["Protected policy + capped user prompt (6k)"]
  R --> T["7 Vault Tools (4 RO / 3 W)"]
  T --> V[("User Vault")]
  R --> F["Cooldown & Model Fallback"]
  F --> G["Gemini (default gemini-3.6-flash)"]
  F --> A["Agnes (default agnes-2.0-flash)"]
  R --> AP["Explicit Approval Gate"]
  AP --> V`
      },
      { t: "h", text: "What leaves your device" },
      {
        t: "p",
        text: "Only the focused question, protected policy, capped additive custom prompt, explicitly attached or tool-read bounded snippets, compact history, and tool envelopes are sent to the provider you configured (Gemini or Agnes). API keys stay in Obsidian SecretStorage and are excluded from diagnostics exports."
      },
      {
        t: "callout",
        tone: "info",
        title: "Side project note",
        text: "Built primarily for personal mobile note research and shared under MIT for anyone who wants it. Real-device testing on Android and iOS remains valuable for SecretStorage, modal sizing, and long MOC runs."
      }
    ]
  },
  {
    path: "installation",
    title: "Installation & Workspace Layout",
    summary: "Install via Obsidian Community plugins or manual release files, complete the standalone walkthrough, and understand NIPLEX-OBSIDIAN/.",
    lead: "Niplex Research AI runs on both desktop and mobile Obsidian (minimum `1.11.4`). It keeps all user-visible state inside one tidy folder in your vault.",
    group: "Getting Started",
    updated: "2026-10-17",
    seeAlsoIds: ["overview", "modes-and-controls", "mocs-and-skills"],
    keywords: ["install", "community plugins", "manual install", "main.js", "manifest.json", "styles.css", "NIPLEX-OBSIDIAN", "walkthrough"],
    blocks: [
      { t: "h", text: "Community plugin install (recommended)" },
      {
        t: "steps",
        items: [
          { title: "Browse plugins", body: "Open **Settings → Community plugins → Browse** inside Obsidian." },
          { title: "Search & enable", body: "Search for **Niplex Research AI**, install it, and toggle it on." },
          { title: "Complete the walkthrough", body: "The standalone onboarding checks provider readiness, explains bounded context and approvals, and asks whether MOCs should live in `MOCs/` or `NIPLEX-OBSIDIAN/MOCs/`." },
          { title: "Add your API key", body: "Open plugin settings and store a Gemini or Agnes API key inside Obsidian's **SecretStorage**-backed field." }
        ]
      },
      { t: "h", text: "Manual release install" },
      {
        t: "p",
        text: "Download `main.js`, `manifest.json`, and `styles.css` from the GitHub Releases page (or build them locally with `npm install && npm run build`) and place them in:"
      },
      {
        t: "code",
        label: "Vault plugin path",
        text: "MyVault/.obsidian/plugins/niplex-agentic-research/\n├── main.js\n├── manifest.json\n└── styles.css"
      },
      { t: "h", text: "User-owned `NIPLEX-OBSIDIAN/` layout" },
      {
        t: "table",
        head: ["Folder", "Contents", "Agent tool access"],
        rows: [
          ["`NIPLEX-OBSIDIAN/Chats/`", "Readable Markdown chat transcripts (search, reopen, delete)", "Protected (not readable by default)"],
          ["`NIPLEX-OBSIDIAN/Memory/`", "User-visible personalization memory (capped 6,000 chars)", "Via `read_user_memory` / `update_user_memory` only"],
          ["`NIPLEX-OBSIDIAN/MOCs/`", "AI-generated category notes & super-MOC (when chosen)", "Navigable index"],
          ["`NIPLEX-OBSIDIAN/Prompts/`", "Local mirror of your additive custom prompt", "Protected"],
          ["`NIPLEX-OBSIDIAN/Runtime/`", "Checkpoints & redacted diagnostics", "Protected"],
          ["`NIPLEX-OBSIDIAN/Skills/`", "Validated instruction-only skill packages (`skill.json` + `SKILL.md`)", "Protected (injected only when selected)"]
        ]
      },
      {
        t: "callout",
        tone: "tip",
        title: "Keep Graph View clean",
        text: "The plugin never silently edits Obsidian's global Graph View config. If you want generated runtime/chat notes hidden from your graph, manually add `NIPLEX-OBSIDIAN/` under **Graph View → Filters → Excluded folders**."
      }
    ]
  },
  {
    path: "modes-and-controls",
    title: "Modes, Inline Controls & Commands",
    summary: "Plan vs Chat vs Create & edit modes, @path mentions, /skill picker, + attachments, stoppable composer, and all 6 Obsidian commands.",
    lead: "The mobile-first view keeps the transcript and composer front-and-center while tucking secondary utilities inside **Actions**.",
    group: "Using the Assistant",
    updated: "2026-10-17",
    seeAlsoIds: ["installation", "tools-and-budgets", "mocs-and-skills"],
    keywords: ["modes", "plan", "chat", "create and edit", "@path", "/skill", "composer", "stop", "commands", "window size", "output size"],
    blocks: [
      { t: "h", text: "Research modes" },
      {
        t: "table",
        head: ["Mode", "Write tools", "Use when"],
        rows: [
          ["**Plan**", "Blocked (`readOnly` only)", "Outlining a research approach or mapping questions without changing notes"],
          ["**Chat** *(default)*", "Blocked (`readOnly` only)", "Asking evidence-grounded questions and inspecting note windows safely"],
          ["**Create & edit**", "Allowed (approval-gated)", "Explicitly asking the agent to create, append, or update personalization memory"]
        ]
      },
      { t: "h", text: "Mobile-first composer controls" },
      {
        t: "list",
        items: [
          "**Stateful Send / Stop button**: sends while idle, turns into a red **Stop** button during an active run (preserving a safe stopped summary in the timeline), and returns to Send afterward.",
          "**`+` Attachments**: choose **Files** or **Folder**. A folder contributes at most **8** Markdown descendants — it never uploads the entire folder.",
          "**Inline `@path` mentions**: type `@path/to/note.md` or `@Folder/` to attach bounded context for the next run (max 8 Markdown files; unresolved mentions stay plain text).",
          "**Inline `/skill` selector**: opens installed skills from `NIPLEX-OBSIDIAN/Skills/` and sets answer size (`lowest`, `low`, `standard`, `high`, `maximum`).",
          "**Quick bar & window profiles**: pick up to 3 quick-action icons (from `history`, `attach`, `moc`, `continue`, `prompts`, `logs`) alongside model & mode selectors; choose `compact`, `comfortable` (default), or `spacious` chat-window sizing."
        ]
      },
      { t: "h", text: "All 6 Obsidian commands (`src/main.ts`)" },
      {
        t: "table",
        head: ["Command ID", "Palette Name", "Action"],
        rows: [
          ["`open-agentic-research`", "Open agentic research", "Open or focus the main chat view"],
          ["`research-current-note`", "Research current note with agentic research", "Open the chat view for researching the active note"],
          ["`show-first-time-walkthrough`", "Show agentic research walkthrough", "Reopen the standalone onboarding walkthrough"],
          ["`open-agentic-research-memory`", "Open agentic research user memory", "Open `NIPLEX-OBSIDIAN/Memory/` personalization file"],
          ["`open-agentic-research-diagnostics`", "Open agentic research diagnostics", "Open redacted diagnostics modal (no keys/prompts/note excerpts)"],
          ["`open-agentic-research-prompts`", "Open agentic research system prompts", "Inspect the read-only protected policy & edit your additive prompt"]
        ]
      }
    ]
  },
  {
    path: "providers-and-fallback",
    title: "Providers, Fallback & YouTube",
    summary: "Direct HTTP adapters for Gemini and Agnes AI, SecretStorage keys, Gemini fallback ranking, cooldown timers, and YouTube handling.",
    lead: "Niplex Research AI talks directly to provider APIs through Obsidian's `requestUrl`, avoiding browser CORS quirks on Android and iOS.",
    group: "Using the Assistant",
    updated: "2026-10-17",
    seeAlsoIds: ["overview", "tools-and-budgets", "mcp-roadmap-and-dev"],
    keywords: ["gemini", "agnes", "fallback", "cooldown", "secretstorage", "youtube", "fileData", "fileUri", "timeout"],
    blocks: [
      { t: "h", text: "Supported providers" },
      {
        t: "table",
        head: ["Provider", "Default Model", "Endpoint / Transport", "Public YouTube URL"],
        rows: [
          ["**Gemini** *(default)*", "`gemini-3.6-flash`", "Direct HTTP via Obsidian `requestUrl`", "Canonicalized single public URL sent as `fileData.fileUri` video part"],
          ["**Agnes AI**", "`agnes-2.0-flash`", "`https://apihub.agnes-ai.com/v1` via `requestUrl`", "Treated as plain text (adapter does not advertise native video parts)"]
        ]
      },
      {
        t: "p",
        text: "API keys are stored using Obsidian **SecretStorage** — never inside `NIPLEX-OBSIDIAN/`. Refresh the provider catalog after entering a key so an inaccessible model can be swapped for an account-visible candidate."
      },
      { t: "h", text: "Automatic fallback & cooldowns (`src/core/model-fallback.ts`)" },
      {
        t: "p",
        text: "When `autoFallbackOnRateLimit` is enabled (default `true`), rate limits, timeouts, transient errors, and unavailable models trigger a visible cooldown card and switch automatically. Authentication and malformed-request errors stop visibly instead of retrying silently."
      },
      {
        t: "table",
        head: ["Parameter", "Value", "Trigger"],
        rows: [
          ["Request timeout", "`45s` (`45_000 ms`)", "Per model attempt (minimum `5s`)"],
          ["Transient / rate-limit cooldown", "`60s` (`60_000 ms`)", "`rate-limit`, `timeout`, or `transient` provider errors"],
          ["Unavailable cooldown", "`10m` (`600_000 ms`)", "Model unavailable / not found (capped at 10 minutes on reload)"]
        ]
      },
      { t: "h", text: "Gemini priority ranking (`requestedGeminiRank`)" },
      {
        t: "steps",
        items: [
          { title: "Rank 0", body: "`gemini-3.7*`" },
          { title: "Rank 1", body: "`gemini-3.6` (non-flash)" },
          { title: "Rank 2", body: "`gemini-3.6-flash*`" },
          { title: "Rank 3", body: "`gemini-3.5` (non-flash)" },
          { title: "Rank 4", body: "`gemini-3.5-flash*`" },
          { title: "Rank 5", body: "`gemma-4-31b-it*`" },
          { title: "Rank 6+", body: "Remaining account-visible models scored by type/version (preferring fast `flash` / `mini` / `instant` chat models)" }
        ]
      },
      {
        t: "callout",
        tone: "info",
        title: "Public YouTube limits",
        text: "Only **one public** YouTube URL per focused question is parsed and passed to Gemini as `fileData.fileUri`. Videos are never downloaded into your vault; private or unlisted URLs are rejected by the parser."
      }
    ]
  },
  {
    path: "mocs-and-skills",
    title: "MOCs, Prompt Policy & Skills",
    summary: "AI-discovered Maps of Content with checkpointing, transparent protected system prompt, and local instruction-only skill packages.",
    lead: "MOCs act as lightweight navigation indexes — not whole-vault exports — and skills stay strictly instruction-only without running scripts.",
    group: "Using the Assistant",
    updated: "2026-10-17",
    seeAlsoIds: ["installation", "modes-and-controls", "tools-and-budgets"],
    keywords: ["moc", "super-moc", "checkpoint", "skills", "skill.json", "SKILL.md", "system prompt", "protected policy"],
    blocks: [
      { t: "h", text: "AI-discovered MOCs & checkpointing" },
      {
        t: "list",
        items: [
          "Discovers categories from bounded note metadata and excerpts (up to 30 categories per checkpoint).",
          "Supports multi-category membership with short category summaries and a generated super-MOC.",
          "Checkpoints after each note (`mocTimeBudgetSeconds` default `120s`, range `30–900s`), allowing you to pause after the current note and resume safely without reprocessing completed notes.",
          "Writes under your chosen folder (`NIPLEX-OBSIDIAN/MOCs/` default or root `MOCs/`)."
        ]
      },
      { t: "h", text: "Transparent prompt policy" },
      {
        t: "p",
        text: "The **System prompts** modal shows the built-in read-only Aj-Niplex/Niplex policy governing bounded context, untrusted vault text, privacy boundaries, and approvals. Before every run, the runtime strips historical system messages and injects exactly one protected policy message. Your additive custom prompt is capped at **6,000 characters** and mirrored in `NIPLEX-OBSIDIAN/Prompts/`."
      },
      { t: "h", text: "Local instruction-only skills" },
      {
        t: "p",
        text: "Place validated skill folders inside `NIPLEX-OBSIDIAN/Skills/` — no companion plugin is needed. Each skill contains only `skill.json` and `SKILL.md`:"
      },
      {
        t: "list",
        items: [
          "Reopening `/skill` refreshes the list immediately from disk (codes match `/^[A-Z0-9]{5}$/`, up to 8 active skills per chat).",
          "Skill text is capped at **6,000 characters** (`maxSkillGuidanceChars`) and framed explicitly as **untrusted additive guidance**.",
          "Only allowlisted numeric settings patches are accepted; bundled scripts are never executed and provider keys are never exposed."
        ]
      }
    ]
  },
  {
    path: "tools-and-budgets",
    title: "Vault Tools, Budgets & Settings",
    summary: "All 7 local vault tools (4 read-only, 3 write), the complete 8-entry CONTEXT_BUDGETS table, DEFAULT_SETTINGS, and the approval-policy quirk.",
    lead: "Every vault operation passes through `src/core/vault-context.ts` with explicit `readOnly` flags and hard character limits enforced by `src/core/context-budget.ts`.",
    group: "Technical Reference",
    updated: "2026-10-17",
    seeAlsoIds: ["modes-and-controls", "providers-and-fallback", "mcp-roadmap-and-dev"],
    keywords: ["vault tools", "list_files", "search_vault", "read_file_chunk", "read_user_memory", "update_user_memory", "create_note", "append_note", "CONTEXT_BUDGETS", "DEFAULT_SETTINGS", "approval-policy"],
    blocks: [
      { t: "h", text: "Local vault tools (7 total)" },
      {
        t: "table",
        head: ["Tool", "Access", "Key Parameters", "Behavior"],
        rows: [
          ["`list_files`", "Read-only", "`query` (narrow path substring)", "Lists matching Markdown paths/metadata only; empty broad vault listing is disabled"],
          ["`search_vault`", "Read-only", "`query`*, `maxHits?`", "Returns bounded matching snippets with line numbers"],
          ["`read_file_chunk`", "Read-only", "`path`*, `startLine?`, `maxLines?`", "Reads a bounded 1-based line window and returns `nextStartLine`"],
          ["`read_user_memory`", "Read-only", "`{}`", "Reads bounded personalization memory only when relevant"],
          ["`update_user_memory`", "Write (approval)", "`content`*, `mode?` (`append` \\| `replace`)", "Updates bounded memory file; requires **Create & edit** mode + approval"],
          ["`create_note`", "Write (approval)", "`path`*, `content`*", "Creates a Markdown note & missing parent folders (blocks `Assets/` for notes)"],
          ["`append_note`", "Write (approval)", "`path`*, `content`*", "Appends text to an existing `.md` note (blocks `Assets/` for notes)"]
        ]
      },
      {
        t: "callout",
        tone: "warning",
        title: "Known bug: timed auto-approval doesn't match tool names",
        text: "In `src/core/approval-policy.ts:4`, `APPROVAL_TOOL_NAMES` lists `[\"create_file\", \"append_file\"]`, while `vault-context.ts` registers `create_note`, `append_note`, and `update_user_memory`. Because the names don't match, `canAutoApproveWrite()` always returns `false` — every write safely falls back to **manual explicit approval**."
      },
      { t: "h", text: "Exact `CONTEXT_BUDGETS` (`src/core/context-budget.ts`)" },
      {
        t: "table",
        head: ["Constant", "Limit (chars)", "Scope"],
        rows: [
          ["`maxUserPromptChars`", "`6,000`", "Additive custom prompt AND composer question `maxlength`"],
          ["`maxSkillGuidanceChars`", "`6,000`", "Combined selected skill instructions"],
          ["`maxMemoryChars`", "`6,000`", "User personalization memory file"],
          ["`maxSuperMocChars`", "`6,000`", "Super-MOC navigation snapshot"],
          ["`maxAttachmentChars`", "`8,000`", "Combined attached files (`3,000` max per file, up to `8` files)"],
          ["`maxInjectedContextChars`", "`20,000`", "Total enriched prompt (`question + hints`)"],
          ["`maxHistoryChars`", "`10,000`", "Default helper cap for bounded message history"],
          ["`maxRequestMessageChars`", "`32,000`", "Total provider message payload minus system prompt"]
        ]
      },
      { t: "h", text: "Key `DEFAULT_SETTINGS` (`src/core/types.ts`)" },
      {
        t: "table",
        head: ["Setting", "Default", "Clamped Range"],
        rows: [
          ["`provider`", "`\"gemini\"`", "`\"gemini\"` \\| `\"agnes\"`"],
          ["`geminiModel` / `agnesModel`", "`\"gemini-3.6-flash\"` / `\"agnes-2.0-flash\"`", "Account-visible catalog"],
          ["`maxIterations`", "`8`", "`1 – 30`"],
          ["`maxToolResultChars`", "`12,000`", "`1,000 – 50,000`"],
          ["`maxReadLines`", "`160`", "`20 – 500` (`80` max for inline attachment previews)"],
          ["`mocTimeBudgetSeconds`", "`120`", "`30 – 900`"],
          ["`mocFolder`", "`\"NIPLEX-OBSIDIAN/MOCs\"`", "Configurable at walkthrough"],
          ["`researchMode` / `outputSize` / `windowSize`", "`\"chat\"` / `\"standard\"` / `\"comfortable\"`", "Switchable in UI"],
          ["`writeApprovalPolicy.mode`", "`\"always\"`", "`\"always\"` \\| `\"timed\"` (see bug note above)"]
        ]
      }
    ]
  },
  {
    path: "mcp-roadmap-and-dev",
    title: "MCP Compatibility & Development",
    summary: "Accurate status of mcp-client.ts / mcp-compat.ts in v0.1.23, local test/build/validate commands, and repo notes.",
    lead: "Niplex Research AI ships provider-neutral MCP helper modules ready for future streamable-HTTP server wiring, plus a zero-CI local verification suite with 47 unit tests.",
    group: "Technical Reference",
    updated: "2026-10-17",
    seeAlsoIds: ["overview", "tools-and-budgets", "providers-and-fallback"],
    keywords: ["mcp", "mcp-client", "mcp-compat", "json-rpc", "streamable http", "development", "tests", "47 tests", "build", "validate", "eslint"],
    blocks: [
      {
        t: "callout",
        tone: "info",
        title: "MCP status in v0.1.23: library primitives, not yet in UI",
        text: "`src/core/mcp-compat.ts` and `src/core/mcp-client.ts` implement tool/result normalization and a streamable-HTTP JSON-RPC client using Obsidian `requestUrl`. However, neither module is imported into settings, UI, or the live `agent-runtime.ts` loop yet (`docs/mcp.md` frames full user-configured MCP wiring as the next extension point). The plugin does **not** include an MCP server."
      },
      { t: "h", text: "What the MCP modules provide" },
      {
        t: "list",
        items: [
          "**`src/core/mcp-compat.ts`**: `mcpToolToDefinition()` maps MCP `tools/list` items to `ToolDefinition` (safely defaulting `readOnly: false`); `mcpResultToToolResult()` normalizes text parts and `structuredContent` envelopes.",
          "**`src/core/mcp-client.ts`**: streamable-HTTP JSON-RPC client over `requestUrl` supporting session headers, `initialize`, `tools/list`, and `tools/call` — intentionally excluding `stdio` MCP so mobile Obsidian never depends on local subprocesses."
        ]
      },
      { t: "h", text: "Local development & validation" },
      {
        t: "code",
        label: "package.json scripts",
        text: `npm install
npm test            # runs 47 unit tests via tsx --test test/**/*.test.ts
npm run lint        # ESLint + eslint-plugin-obsidianmd rules
npm run build       # tsc -noEmit + esbuild production bundle → main.js
npm run validate    # scripts/validate-release.mjs (authoritative local check)
npm run package:release`
      },
      { t: "h", text: "Dev toolchain (`devDependencies`)" },
      {
        t: "kv",
        rows: [
          ["TypeScript / Bundler", "`typescript ^5.8.3`, `esbuild 0.25.5`"],
          ["Obsidian types", "`obsidian 1.12.3`"],
          ["Linting", "`eslint ^9.39.4`, `typescript-eslint ^8.59.1`, `eslint-plugin-obsidianmd ^0.4.0`"],
          ["Test runner", "`tsx ^4.23.12` (Node native `test` module, 13 test files, 47 tests)"]
        ]
      },
      { t: "h", text: "Known repository note" },
      {
        t: "p",
        text: "`README.md` embeds four image links under `docs/screenshots/*.png`, which are not present in the public repository tree (commit `dd725b4`). Everything needed to build, test, and package the plugin (`src/`, `test/`, `docs/`, `scripts/`) is complete and self-contained."
      }
    ]
  }
];

export type RaIndex = {
  pages: KmPage[];
  byPath: Map<string, KmPage>;
};

let cache: RaIndex | null = null;

export function getRa(): RaIndex {
  if (cache) return cache;
  const byPath = new Map<string, KmPage>();
  for (const p of RA_PAGES) byPath.set(p.path, p);
  cache = { pages: RA_PAGES, byPath };
  return cache;
}

export function getRaPage(path: string): KmPage | undefined {
  return getRa().byPath.get(path);
}

export function getRaAll(): KmPage[] {
  return RA_PAGES;
}

export function raSeeAlso(page: KmPage): { title: string; path: string }[] {
  const { byPath } = getRa();
  return page.seeAlsoIds
    .map((id) => byPath.get(id))
    .filter((p): p is KmPage => Boolean(p))
    .map((p) => ({ title: p.title, path: p.path }));
}

function blockPlain(b: Block): string {
  switch (b.t) {
    case "md":
    case "h":
    case "p":
    case "note":
    case "callout":
      return b.text;
    case "list":
      return b.items.map((i) => "- " + i).join("\n");
    case "kv":
      return b.rows.map(([k, v]) => k + ": " + v).join("\n");
    case "table":
      return [b.head.join(" | "), ...b.rows.map((r) => r.join(" | "))].join("\n");
    case "code":
      return b.text;
    case "mermaid":
      return b.code;
    case "steps":
      return b.items.map((s, i) => i + 1 + ". " + (s.title ? s.title + ": " : "") + s.body).join("\n");
    case "entries":
      return b.items.map((e) => e.title + "\n" + e.body).join("\n\n");
    default:
      return "";
  }
}

export function raPageText(page: KmPage): string {
  const parts = [page.lead || page.summary, ...page.blocks.map(blockPlain)];
  return parts.filter(Boolean).join("\n\n");
}
