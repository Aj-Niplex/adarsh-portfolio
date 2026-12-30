export type Tier = "core" | "tools" | "side";

// A picture that belongs to one group (see public/km). With `item`, it sits under that bullet; without, beside the group's heading.
export type Figure = { id: string; alt: string; caption: string; item?: number };

export type Project = {
  slug: string;
  name: string;
  tier: Tier;
  visibility: "public" | "private";
  status: string;
  tagline: string;
  summary: string;
  tags: string[];
  stats: { label: string; value: string }[];
  groups: { title: string; items: string[]; figure?: Figure }[];
  steps: { title: string; body: string }[];
  stepsTitle: string;
  setup: string[];
  reference?: { title: string; rows: { name: string; purpose: string }[] };
  boundaries: string[];
  links: { label: string; href: string }[];
  logo?: { src: string; alt: string; plain?: boolean };
  share?: { src: string; width: number; height: number; alt: string };
  appCategory: string;
  repo?: string;
  license?: string;
  docsBase?: string;
};

export const TIERS: Record<Tier, { title: string; blurb: string }> = {
  core: { title: "Core", blurb: "The main systems and apps everything else connects to." },
  tools: { title: "Public tools", blurb: "Working open-source projects built on the same ideas." },
  side: { title: "Side projects", blurb: "Smaller, personal or documentation projects." }
};

export const projects: Project[] = [
  {
    slug: "niplex-harness",
    name: "NiPlex-Harness",
    tier: "core",
    visibility: "private",
    status: "Private · In development",
    tagline: "A personal AI agent you run from Discord or Telegram.",
    summary:
      "Also known as Kaizen Manas, with the agent itself named Manas. The name joins kaizen (continuous improvement) and manas (Sanskrit for mind), and replaced NiPlex Harness on 17 September 2026. One standalone Python process built for a single owner and for free hosts with no PC, so your phone is the control panel. It keeps notes, searches the web and runs Python in a resource-limited sandbox, and it stops at approval buttons before anything risky. The source repository is private; this page and its documentation hub are built from the recorded commit snapshot.",
    tags: ["Python", "Discord", "Telegram", "Sandbox", "Agents"],
    stats: [
      { label: "Tools", value: "61: 56 in 13 groups, 5 always on" },
      { label: "Chat apps", value: "Discord, Telegram" },
      { label: "Code execution", value: "Limited sandbox + approval buttons" },
      { label: "Tests", value: "484, run on Python 3.12 and 3.13" }
    ],
    groups: [
      {
        title: "Set up from chat",
        items: [
          "/setup walks through provider, API key and model. The model list comes from the provider's own API, and you can answer with a number, an ID or random.",
          "Providers: Agnes, Google Gemini, OpenAI, OpenRouter, any OpenAI-compatible endpoint, and Anthropic through an OpenAI-compatible proxy.",
          "The bot tries to delete the chat message that holds your API key. The key is saved in a local file that is never committed."
        ]
      },
      {
        title: "What the agent can do",
        items: [
          "Memory: notes kept globally or per chat, keyword search, semantic search through Gemini embeddings, a small knowledge graph, search across past sessions and a timestamped event log.",
          "Terminal: run Python in the sandbox, keep several terminal sessions open and reset the sandbox's installed packages.",
          "Files and vault: create, edit and delete files inside folders, with an Obsidian-ready vault. Files are never written to the project root.",
          "Skills: write, load and search reusable skills in personal, market and custom folders.",
          "Web: DuckDuckGo search with no API key, and page reading that refuses private and cloud-metadata addresses.",
          "Also: scheduled jobs, sub-goal tracking, GitHub tools (off by default), push notifications, offline voice replies (off by default) and a to-do list and clarify question for long tasks.",
          "Every group can be switched on or off by asking the agent, so it only sees the tools you want it to have."
        ]
      },
      {
        title: "Safe by default",
        figure: { id: "safety-approval-gate", alt: "Manas pausing at a small gate with a button, waiting for a person to approve", caption: "Risky things wait for a button" },
        items: [
          "Only numeric user IDs on the allow-list can talk to it. An empty list lets nobody in.",
          "Risky code stops at Allow Once, Allow Session, Always Allow (that exact command only) or Deny buttons. Waiting approvals survive a restart.",
          "/allow opens a 5, 10 or 30 minute window with no prompts, then closes it by itself.",
          "The sandbox runs with a scrubbed environment, so tokens and keys are not passed in, plus limits on memory, CPU time, file size, open files and processes. A timeout stops the whole process group.",
          "Secret Vault: store a secret once and write {=NAME=} in code. The value is filled in at run time and removed from the output before the model sees it.",
          "Scheduled jobs that run on their own can only use read-only tools.",
          "Web results and saved skills are screened for prompt-injection phrases and hidden characters. The harness's own code is hard-blocked from the agent's file tools.",
          "Crash reports to GitHub are off unless you turn them on, and secrets are stripped first."
        ]
      },
      {
        title: "Keeps itself running",
        figure: { id: "runtime-self-repair", alt: "Manas with a wrench helping a sleepy lamp wake up", caption: "Restarts and rolls back by itself" },
        items: [
          "Auto-deploy (needs a GitHub token): a supervisor checks the deploy branch about every two minutes, rejects code that does not compile, restarts on the new commit and rolls back if the bot crashes within two minutes of a deploy.",
          "A crash restarts the bot with growing delays, from 5 seconds up to 5 minutes.",
          "Long chats are compressed in the middle so the history stays inside the model's limit.",
          "Settings live in .env: GATEWAY, the bot token, the allow-list IDs, SANDBOX_MODE (builtin or external), SANDBOX_TIMEOUT (60 s by default) and SANDBOX_MAX_MEMORY_MB (512 by default)."
        ]
      },
      {
        title: "Merged in October, rolling out",
        items: [
          "Live progress in the chat: one line per tool call, the agent's text before a tool call sent as it happens, long replies split instead of cut off, and 25 tool rounds per message by default.",
          "A persistent shell terminal, a group of 5 tools. It keeps its state between commands and runs any installed language. Off by default; only the owner can switch it on in .env, never from chat. Risky commands use the same approval buttons.",
          "Model routing: small, medium and power tiers, each one model plus up to three fallbacks, set with /routing. With a power model set, hard jobs can be handed over automatically, or you use /model and /escalate.",
          "/ui shows each kind of button, menu, poll and card the bot can send. Normal replies do not use them yet."
        ]
      }
    ],
    stepsTitle: "How a message is handled",
    steps: [
      { title: "Receive", body: "A message arrives from Discord or Telegram. Anyone who is not on the allow-list is ignored. Messages in the same chat are handled one at a time, in the order they arrive." },
      { title: "Think", body: "The agent sends the chat and the tools that are switched on to your chosen model. One message can use up to 25 rounds of tool calls." },
      { title: "Check", body: "Risky code or commands pause with approval buttons. Safe ones run straight away." },
      { title: "Act", body: "Tools use the sandbox, the vault, memory or the web, and the results go back to the agent." },
      { title: "Reply", body: "The answer returns to the chat, with files attached when needed." }
    ],
    setup: [],
    reference: {
      title: "Commands",
      rows: [
        { name: "/start", purpose: "Telegram only: show the start text." },
        { name: "/setup", purpose: "Choose provider, API key and model." },
        { name: "/help", purpose: "Show usage help." },
        { name: "/reset", purpose: "Clear the current chat session." },
        { name: "/allow", purpose: "Skip approval buttons for 5, 10 or 30 minutes." },
        { name: "/routing", purpose: "Model tiers and automatic escalation." },
        { name: "/model", purpose: "See or pin the model tier." },
        { name: "/escalate", purpose: "Send a task to the power model." },
        { name: "/ui", purpose: "Show the UI styles." }
      ]
    },
    boundaries: [
      "It is a personal standalone harness for one owner, not a hosted multi-user service.",
      "The approval gate, file protection, content screening and secret removal are checks that catch real mistakes. They are not a security boundary. The real boundary is the host or container it runs in.",
      "The built-in sandbox is a limited subprocess on the same host, not a container or a virtual machine. An external sandbox service can be used instead.",
      "Sub-agents are named trackers for a sub-goal, not separate running agents.",
      "Connecting outside MCP servers is scaffolding only and is not yet part of the agent loop.",
      "Semantic memory search needs a Google key and falls back to keyword search without one.",
      "Merged features are in the private main branch; a bot has them only after it updates and restarts.",
      "The source repository is private and no public GitHub snapshot is currently live."
    ],
    links: [
      { label: "Read full documentation", href: "/projects/niplex-harness/about" },
      { label: "Architecture & message flow", href: "/projects/niplex-harness/architecture" },
      { label: "Safety model", href: "/projects/niplex-harness/safety" }
    ],
    logo: { src: "/logos/kaizen-manas.webp", alt: "Manas, the Kaizen Manas mascot: a purple axolotl plush wearing a teal harness", plain: true },
    share: { src: "/logos/kaizen-manas-share-wide.jpg", width: 1200, height: 630, alt: "Manas, the Kaizen Manas mascot, waving" },
    appCategory: "DeveloperApplication",
    docsBase: "/projects/niplex-harness"
  },
  {
    slug: "niplex-mcp",
    name: "NiPlex-MCP",
    tier: "core",
    visibility: "private",
    status: "Private · Production",
    tagline: "One MCP connection that gives an AI agent 73 tools.",
    summary:
      "A production Model Context Protocol server. Any MCP-capable AI client connects once and gets repository work, cloud sandboxes, remote file operations, web and YouTube search, Gemini analysis and persistent chat threads. The source is private; this page describes what it does.",
    tags: ["Python", "FastMCP", "MCP", "Sandboxes", "GitHub"],
    stats: [
      { label: "Tools", value: "73" },
      { label: "Auth", value: "Fail-secure API key" },
      { label: "Dispatch", value: "Allow-listed" },
      { label: "Source", value: "Private" }
    ],
    groups: [
      {
        title: "73 tools in seven groups",
        items: [
          "GitHub, 38 tools: repositories, files, branches, commits, issues, pull requests, CI status and code search.",
          "ThreadForge chat, 12 tools: persistent multi-model threads and shared artifacts, optionally proxied from ThreadForge-MCP.",
          "Remote files, 8 tools: list, read, write, rename, search and delete files on a remote host over SFTP.",
          "Web and video, 5 tools: web search with fallbacks, page reading, and YouTube search, details and stats.",
          "Sandboxes, 4 tools: run code in two cloud sandboxes through one interface.",
          "Gemini, 2 tools: ask Gemini, or analyse a YouTube video straight from its URL.",
          "Utilities, 4 tools: keyword help across all tools, installed versions, recent errors and a helper."
        ]
      },
      {
        title: "Security posture",
        items: [
          "Fails closed: if no API key is configured, the whole server answers 503 instead of running open.",
          "Every call goes through an explicit allow-list. Unknown tool names never reach implementation code.",
          "There is no email-sending tool and no auto-merge. Nothing is destructive by default.",
          "Each domain is its own manager class, so one tool group cannot leak into another."
        ]
      }
    ],
    stepsTitle: "How a request flows",
    steps: [
      { title: "Connect", body: "An MCP client such as Claude connects to the server endpoint with an API key." },
      { title: "Check", body: "Requests without a valid key are rejected before any tool runs." },
      { title: "Dispatch", body: "The tool name is matched against the allow-list and handed to its manager." },
      { title: "Act", body: "The manager calls GitHub, a sandbox, a remote host, a search backend or Gemini." },
      { title: "Return", body: "The result goes back to the agent as a normal MCP tool response." }
    ],
    setup: [],
    boundaries: [
      "The repository is private. It is not open source and is not available to install.",
      "Security details are reported by the owner. They are not an independent audit.",
      "Staged tools for other providers exist in the codebase but are not exposed."
    ],
    links: [{ label: "ThreadForge-MCP (optional bridge)", href: "https://github.com/Aj-Niplex/ThreadForge-MCP" }],
    appCategory: "DeveloperApplication"
  },
  {
    slug: "niplex-play",
    name: "NiPlex Play",
    tier: "core",
    visibility: "public",
    status: "Live v1.3.1 · Source-Available",
    tagline: "An AMOLED-first, ad-free YouTube web client built for focused study.",
    summary:
      "A mobile-first Next.js 14.2.28 PWA running live at niplex-play.vercel.app (v1.3.1). Strips out ads and Shorts clutter, adds RVX Extended playback controls, bundles an optional BYOK AI tutor (Ishani) with a stateless /api/ai/proxy (SSRF blocklist + direct-browser fallback), and rewards active learning through a non-monetary Lux economy. Works standalone in zero-key Guest Mode with optional Supabase cloud profiles. The public GitHub repo currently publishes docs, config and icons only (10 files; app source not yet uploaded).",
    tags: ["Next.js 14", "TypeScript", "AMOLED PWA", "BYOK AI", "Source-Available"],
    stats: [
      { label: "Live build", value: "v1.3.1 (15 routes)" },
      { label: "Zero-key mode", value: "Guest local, zero 401s" },
      { label: "Marketplace", value: "28 owned-pool perks (30 cards)" },
      { label: "License", value: "Source-Available v1.0" }
    ],
    groups: [
      {
        title: "AMOLED interface & RVX controls",
        items: [
          "Pure #000000 AMOLED canvas with #0B0B0E and #0D0D11 surfaces, mobile-first 5-slot bottom navigation and App Font / Text Size controls.",
          "Ad-Free Shield locked ON, SponsorBlock auto-skip, Return YouTube Dislike counts, Ambient Mode, Floating MiniPlayer, sticky mobile /watch?v=<id> player and Shorts/keyword/view filters.",
          "Study tools built into playback: A/B Loop, Study Speed Bar, Pomodoro focus blocks, audio-only mode, touch/keyboard shortcuts and Android Open in YouTube handoff (defaults to app.rvx.android.youtube)."
        ]
      },
      {
        title: "Ishani AI & /api/ai/proxy",
        items: [
          "Bring your own Google Gemini API key or OpenAI-compatible /v1 gateway. Keys stay in browser localStorage and route via stateless /api/ai/proxy with an SSRF blocklist and direct-browser fallback.",
          "Optional Chat History server vs browser toggle, Controlled/Auto modes, multimodal photo/link input, WatchGuard secret scanning and explicit user-confirmed action cards.",
          "Rich Markdown with source citations, copyable tables, Mermaid (via CDN) and sanitized SVG diagrams with zoom/fullscreen, and plain-text TTS with offline Device Voice fallback."
        ]
      },
      {
        title: "Lux learning economy & Weekly Inspection",
        items: [
          "Zero real money and zero pay-to-win. Passive anti-cheat tracks visible, unmuted, deduplicated 10s segments with single-tab locking (Shorts <2m run in practice mode).",
          "Standard Daily Check-In pays +5 to +15 Lux (Day 1–5+ multiplier). 14-day rolling FIFO lot expiry drains soonest-expiring lots first; all weekly cycles reset Sunday 00:00 IST.",
          "Weekly Clean-History Inspection checks dual 80% thresholds (excluding music) for Scholar Pass (+80), Honors (+150) and Valedictorian (+250) bonuses.",
          "Live /rewards shows 28 owned-pool perks (30 rendered cards: 6 Utility, 11 Themes, 4 Identity, 9 Ishani AI Packs), 8 Trophy Case badges, Daily Trio and Quiz-Gated Scholar Capsule."
        ]
      }
    ],
    stepsTitle: "How a session works",
    steps: [
      { title: "Open", body: "Start straight in zero-key Guest Mode with no login, or sign in to an optional BYO Supabase profile." },
      { title: "Watch", body: "Stream public YouTube media via youtubei.js ^10.5.0 (with Piped/Invidious/oEmbed race and youtube-nocookie.com fallback), SponsorBlock skips and study playback controls." },
      { title: "Ask Ishani", body: "Optional BYOK assistant answers questions on the active video, draws diagrams or runs guarded client tools." },
      { title: "Prove recall", body: "Complete quizzes, flashcards, notes or Pomodoro blocks to earn Lux and pass the Sunday 00:00 IST Weekly Inspection." },
      { title: "Customise", body: "Spend expiring Lux lots in the Marketplace on AMOLED themes, utility passes and badges." }
    ],
    setup: [
      "Note: Aj-Niplex/niplex-play currently hosts 10 docs, config and icon files only (no src/ or supabase/ migrations yet), so cloning and running npm run dev will not start the app today.",
      "Use the live deployment at https://niplex-play.vercel.app immediately in zero-key Guest Mode (no login or API key needed).",
      "When self-hosting the full source, .env.example lists 11 optional environment variables covering Supabase, Piped, AI gateway/model, Gemini and Google OAuth — see the Self-Hosting docs chapter."
    ],
    reference: {
      title: "Key live routes (15 total)",
      rows: [
        { name: "/", purpose: "Filtered home feed with Load More pagination and optional AI Feed / Decision Model pills." },
        { name: "/watch?v=<id>", purpose: "Sticky AMOLED player, SponsorBlock, RYD, A/B Loop, Pomodoro and video-aware Ishani." },
        { name: "/ishani", purpose: "Full-screen Ishani AI hub with Tool Trace pills, diagrams and TTS." },
        { name: "/rewards", purpose: "Lux balance, 14-day FIFO expiry, Rank ladder, Trophy Case, Weekly Inspection and 28-perk (30-card) Marketplace." },
        { name: "/library · /subscriptions · /search", purpose: "Watch history, playlists, subscriptions, search and study notes." },
        { name: "/channel/[id] · /playlist/[id] · /share", purpose: "Channel pages, playlist view and share target handler." },
        { name: "/profiles · /auth · /settings", purpose: "Multi-profile switcher, optional Supabase auth, appearance, RVX and BYOK keys." },
        { name: "/docs · /selfhost/terms", purpose: "In-app documentation hub and Source-Available v1.0 License." }
      ]
    },
    boundaries: [
      "Source-available under the Non-Commercial & Personal Self-Hosting License (v1.0), not open-source or MIT. Public, shared or commercial hosting requires written permission.",
      "The public GitHub repository currently holds 10 docs/config/icon files only — full app source and Supabase migrations are not yet pushed.",
      "Plays public YouTube media through youtubei.js and public fallbacks; it does not host or re-encode videos.",
      "AI features are strictly bring-your-own-key; no shared server API key is included.",
      "Lux is a non-monetary study currency with zero cash value and no real-money purchases.",
      "100% standalone with zero dependency on other NiPlex projects."
    ],
    links: [
      { label: "Read full NiPlex Play docs", href: "/projects/niplex-play/overview" },
      { label: "Live app", href: "https://niplex-play.vercel.app" },
      { label: "GitHub repo (docs & config)", href: "https://github.com/Aj-Niplex/niplex-play" },
      { label: "Self-hosting license & terms", href: "https://niplex-play.vercel.app/selfhost/terms" }
    ],
    logo: { src: "/logos/niplex-play.svg", alt: "NiPlex Play brushed-metal N monogram with play triangle on pure black", plain: true },
    appCategory: "MultimediaApplication",
    repo: "https://github.com/Aj-Niplex/niplex-play",
    license: "https://niplex-play.vercel.app/selfhost/terms",
    docsBase: "/projects/niplex-play"
  },
  {
    slug: "vanshi",
    name: "Vanshi",
    tier: "core",
    visibility: "private",
    status: "Alpha v0.1 · Planned Apache 2.0",
    tagline: "Talk messy. Type clean.",
    summary:
      "A self-hosted, privacy-first Android voice-dictation assistant (com.niplex.vanshi) with a cute hand-drawn floating doodle bubble over your keyboard. Turns rambling English and Hinglish speech into clean, app-aware text via your own Wispbyte Python backend (Groq Whisper + Gemini Transcribe 1 fallback + Gemini formatter), with per-app tone profiles, hybrid exact/fuzzy voice snippets, 20s Auto-Learn dictionary suggestions, and quick-reformat controls. Private during Alpha; planned open-source under Apache License 2.0 after Beta v1.",
    tags: ["Kotlin", "Jetpack Compose", "FastAPI", "Hinglish"],
    stats: [
      { label: "Platform", value: "Android 9–15 + Wispbyte" },
      { label: "STT pipeline", value: "Groq Whisper + Gemini fallback" },
      { label: "Mascot", value: "7-state doodle pebble" },
      { label: "License", value: "Private Alpha · Planned Apache 2.0" }
    ],
    groups: [
      {
        title: "Floating doodle bubble & safe insertion",
        items: [
          "Native Kotlin + Jetpack Compose app (zero JS bridge) floating a 7-state hand-drawn speech-cloud pebble over Gboard or Samsung Keyboard.",
          "Tap-to-toggle, hold-to-talk, circular drag-to-cancel, error-tap retry, 70 ms SilenceGateLogic, and on-device Offline Retry Queue for failed M4A clips.",
          "Non-destructive insertion order: cursor splice → 450 ms ACTION_PASTE with clipboard save/restore → clipboard-only fallback.",
          "6s post-insert Quick Pill (Undo · Shorter · Formal · Raw) lets you revert or reformat with zero audio re-upload."
        ]
      },
      {
        title: "Hinglish, tone profiles & hybrid snippets",
        items: [
          "Defaults to natural Roman Hinglish, switchable per app to Devanagari (with danda spacing + Roman-script invariance for URLs/emails/IDs) or English-only.",
          "Per-package tone profiles (WhatsApp, Gmail, Obsidian, Telegram, Slack, custom packages) with formality, punctuation, emoji policy, model, thinking_level, and rolling context TTL.",
          "Exact snippets stay verbatim behind [[SNIP_i_nonce]] placeholders (honouring case_sensitive); fuzzy Hinglish hints adapt smoothly.",
          "Send-safe 20s Auto-Learn edit watcher caches snapshots before Send clears the field and skips >40% length shifts."
        ]
      },
      {
        title: "Self-hosted privacy & multi-user isolation",
        items: [
          "Each phone stores only its server URL and personal vsh_ gateway key inside DataStore 1.3.0 encrypted with Android Keystore + Tink — never upstream Groq/Gemini keys.",
          "SQLite WAL multi-tenant schema isolates every user by api_key_id; cross-tenant lookups return 404.",
          "Owner Admin Console exposes key lifecycle, quotas, masked upstream key flags, and aggregate counts only — never user transcripts, dictionaries, snippets, or prompts.",
          "Wispbyte web UI is intentionally lean (password-gated Download APK + Admin Console); all detailed docs, media, and landing content live here on the portfolio."
        ]
      }
    ],
    stepsTitle: "How a dictation flows",
    steps: [
      { title: "Capture", body: "Tap or hold the floating doodle pebble to record a mono M4A clip (Android 14+ mic FGS + Android 15+ overlay gate + SilenceGateLogic)." },
      { title: "Transcribe", body: "Pooled httpx sends validated audio (<=25 MB) to Groq whisper-large-v3-turbo, falling back to verbatim Gemini Transcribe 1 (store=False) with hallucination suppression." },
      { title: "Protect & contextualize", body: "Exact snippets are shielded behind nonce placeholders, then paired with package-first dictionary terms, schema v2 profile rules, rolling TTL turns, and optional cursor context." },
      { title: "Format", body: "Gemini Interactions API cleans fillers, applies Hinglish/tone rules or command mode, and returns degraded 200 OK raw text on LLM failure so takes are never lost." },
      { title: "Insert & refine", body: "Exact snippets restore verbatim, text splices cleanly at your cursor, and the 6s Quick Pill offers Undo, Shorter, Formal, or Raw with zero STT cost." }
    ],
    setup: [
      "Detailed Wispbyte deployment, custom gateway setup, Android Restricted Settings tips, and API docs live in the 9-page Vanshi Documentation Hub.",
      "Live Wispbyte hosts serve only the REST API, password-gated Download APK screen (#/download), and Owner Admin Console (#/admin)."
    ],
    reference: {
      title: "Key API endpoints",
      rows: [
        { name: "GET /health", purpose: "Public gateway, STT/LLM flags, DB health, and disk free MB." },
        { name: "POST /download/unlock", purpose: "Password check with 5 min → 30 min progressive IP lockout returning a 5-min token." },
        { name: "POST /v1/dictate", purpose: "Full audio → STT → snippets → Gemini format → History pipeline." },
        { name: "POST /v1/history/{id}/reformat", purpose: "Zero-STT re-tone (shorter / formal / bullets / raw)." },
        { name: "GET /v1/stats", purpose: "Tenant-isolated word count, estimated time saved, streak, and top apps." },
        { name: "CRUD /v1/dictionary · /profiles · /snippets", purpose: "Personal vocabulary, per-app tone profiles, and hybrid voice triggers." },
        { name: "GET /admin/v1/overview · CRUD /admin/v1/keys", purpose: "Aggregate telemetry and key lifecycle only — zero user text." }
      ]
    },
    boundaries: [
      "Early Alpha (v0.1): expect occasional bugs, WebView clipboard fallbacks, and frequent UI redesigns.",
      "The source repository (Aj-Niplex/vanshi) is private during Alpha. Apache License 2.0 is planned after Beta v1 — no public license applies yet.",
      "100% standalone with zero dependency on other NiPlex projects.",
      "Password-gated APK downloads are shared privately with trusted testers; this public portfolio intentionally omits server URLs, passwords, keys, and signing credentials.",
      "Sensitive password/PIN/numeric fields and blocklisted banking/UPI apps are skipped automatically by Accessibility."
    ],
    links: [
      { label: "Read full Vanshi docs", href: "/projects/vanshi/overview" },
      { label: "Architecture & pipeline", href: "/projects/vanshi/architecture" },
      { label: "Android setup & permissions", href: "/projects/vanshi/android-app" },
      { label: "Self-hosting on Wispbyte", href: "/projects/vanshi/self-hosting" }
    ],
    logo: { src: "/logos/vanshi-doodle.svg", alt: "Vanshi hand-drawn speech-cloud doodle pebble mascot with blush cheeks and sparkle", plain: true },
    share: { src: "/logos/vanshi-doodle-sheet.jpg", width: 1200, height: 800, alt: "Vanshi hand-drawn 6-pose doodle pebble sticker sheet (7th error state rendered live in SVG)" },
    appCategory: "ProductivityApplication",
    docsBase: "/projects/vanshi"
  },
  {
    slug: "threadforge-mcp",
    name: "ThreadForge-MCP",
    tier: "tools",
    visibility: "public",
    status: "Public · v0.1.8 · Prototype",
    tagline: "Chat threads that remember, served over MCP.",
    summary:
      "A standalone Gemini-powered MCP chat server (v0.1.8, single server.py entrypoint). Pass a thread ID and the conversation continues with its full GitHub-backed history and synchronous inline context compression, so any MCP client gets a persistent chat partner over stdio or streamable-http. Optionally proxied by NiPlex-MCP. No LICENSE file is currently present in the repository.",
    tags: ["Python", "FastMCP", "Gemini", "MCP"],
    stats: [
      { label: "Tools", value: "12 @mcp.tool() functions" },
      { label: "Routing", value: "Gemini-only (google-genai)" },
      { label: "Storage", value: "GitHub REST API" },
      { label: "License", value: "No LICENSE file yet" }
    ],
    groups: [
      {
        title: "Conversation & diagnostics",
        items: [
          "Send a message with a thread_id to continue a conversation, or omit it to start a new one.",
          "List threads, read thread history, and manage per-thread Gemini model preferences with automatic fallback.",
          "Includes diagnostic tools test_models, list_models and health alongside chat and artifact management (12 tools total)."
        ]
      },
      {
        title: "Memory & storage",
        items: [
          "maybe_compress(thread) runs synchronously inline inside chat() (max_messages=30, keeping last 12) so long threads stay within context limits.",
          "Persists metadata.json, messages.json and best-effort conversation.md to GitHub via REST API (no runtime dependency on NiPlex-MCP).",
          "Shared artifacts (notes, decisions, snippets) can be saved, listed, read, updated and deleted."
        ]
      },
      {
        title: "Transports & optional bridge",
        items: [
          "100% standalone over stdio (default) or streamable-http via MCP_TRANSPORT.",
          "Optional bridge: NiPlex-MCP can proxy all 12 ThreadForge-MCP tools behind one connection.",
          "Local testing with the MCP Inspector: uv run mcp dev server.py."
        ]
      }
    ],
    stepsTitle: "How a thread works",
    steps: [
      { title: "Call chat", body: "A client sends a message with an optional thread ID, model or system prompt." },
      { title: "Load", body: "The thread's history and metadata are read from GitHub storage." },
      { title: "Answer", body: "Gemini replies using the preferred or shuffled fallback model pool." },
      { title: "Compress", body: "If history exceeds max_messages, maybe_compress() summarises inline before saving." },
      { title: "Save", body: "metadata.json, messages.json, conversation.md and artifacts are written back." }
    ],
    setup: [
      "Python 3.10 or newer, managed with uv (uv sync, then uv run python server.py).",
      "Required: GEMINI_API_KEY and GITHUB_TOKEN (or GH_TOKEN) with read/write access to the storage repo.",
      "Optional: THREADFORGE_STORAGE_REPO (default save-data), THREADFORGE_STORAGE_ROOT (default Chatbot MCP data), THREADFORGE_MODELS, GEMINI_API_VERSION (default v1beta) and MCP_TRANSPORT (stdio or streamable-http)."
    ],
    reference: {
      title: "All 12 MCP tools",
      rows: [
        { name: "chat", purpose: "Send a message, continuing a thread or starting a new one." },
        { name: "test_models", purpose: "Probe candidate Gemini models for availability." },
        { name: "list_models", purpose: "List configured top-tier and candidate Gemini models." },
        { name: "health", purpose: "Report server version, config and storage health." },
        { name: "list_threads", purpose: "List stored thread folders (up to limit=20)." },
        { name: "get_thread", purpose: "Read a thread's history and summary." },
        { name: "set_model_preference", purpose: "Set a preferred Gemini model for a thread." },
        { name: "save_artifact", purpose: "Create or replace a note, decision or snippet." },
        { name: "list_artifacts / get_artifact", purpose: "Browse and read a thread's artifacts." },
        { name: "update_artifact / delete_artifact", purpose: "Update or delete an artifact." }
      ]
    },
    boundaries: [
      "No LICENSE file is present in the repository yet (all rights reserved until a license is added).",
      "Currently Gemini-only via google-genai — not multi-provider yet.",
      "Prototype quirks: list_threads() reverse-sorts UUIDv4 names lexicographically, get_thread() never returns a 404 on missing IDs, summary.md is not written (only metadata.json/messages.json/conversation.md), and OWNER is hardcoded in server.py.",
      "pyproject.toml still lists version 0.1.0 and stale packages = [\"src/threadforge\"] while server.py runs v0.1.8 from the root.",
      "Do not expose streamable-http publicly without authentication and quotas."
    ],
    links: [
      { label: "Read full ThreadForge docs", href: "/projects/threadforge-mcp/overview" },
      { label: "Source on GitHub", href: "https://github.com/Aj-Niplex/ThreadForge-MCP" }
    ],
    appCategory: "DeveloperApplication",
    repo: "https://github.com/Aj-Niplex/ThreadForge-MCP",
    docsBase: "/projects/threadforge-mcp"
  },
  {
    slug: "rei-kun-bot",
    name: "Rei-kun-Bot",
    tier: "tools",
    visibility: "public",
    status: "Public · MIT",
    tagline: "A Discord AI bot with a persistent persona.",
    summary:
      "A standalone modular Python Discord bot (discord.py 2.6.4) combining OpenRouter multi-model chat with a protected persona (IDENTITY_SEED), a study-resource hub, a 41-entry custom emoji catalog, an AI error doctor with Fernet secret encryption and SMTP/SendGrid reporting, and granular admin controls. Open-source under MIT.",
    tags: ["Python", "discord.py", "OpenRouter", "Discord"],
    stats: [
      { label: "Commands", value: "37 (36 prefix + /help hybrid)" },
      { label: "Emoji catalog", value: "41 named entries" },
      { label: "Memory", value: "20 msgs / channel (10 turns)" },
      { label: "License", value: "MIT" }
    ],
    groups: [
      {
        title: "Conversation & persona",
        items: [
          "Routes chat strictly through OpenRouter with automatic model fallback (OPENROUTER_MODELS, Semaphore(5) concurrency and 3s per-user cooldown).",
          "IDENTITY_SEED priming keeps the fictional Rei-kun persona recognisable across model changes.",
          "Tracks 20 recent messages (10 exchanges) per channel and supports saved notes via remember/save."
        ]
      },
      {
        title: "Community & media tools",
        items: [
          "Study-resource hub: fetch, add and edit notes, mind maps, audio, quizzes and revision links with a Terms-of-Service reaction gate.",
          "41-entry custom emoji catalog with named placeholders plus sync, list, debug, rename and add commands."
        ]
      },
      {
        title: "AI Error Doctor, admin & security",
        items: [
          "AI-powered error handler queries OpenRouter for diagnosis, temp fix and coder prompt, attaches an HTML report and optionally sends via SMTP/SendGrid.",
          "Supports Fernet ENC: secret encryption via encrypt_secrets.py and rate limits (5/min, 20/hr, 50/day).",
          "Hot-reload command modules without restarting, manage roles/blocking, and run DM-only prompt commands."
        ]
      }
    ],
    stepsTitle: "Getting it running",
    steps: [
      { title: "Create the app", body: "Make a Discord application and bot, then copy .env.example." },
      { title: "Configure", body: "Set DISCORD_TOKEN, OPENROUTER_API_KEY, admin/owner IDs and replace hardcoded ownership/path defaults." },
      { title: "Start", body: "Run python app.py and check ?help or /help (sole hybrid command)." },
      { title: "Sync & chat", body: "Run ?emojisync to load the 41-entry catalog, then ?ai for chat and ?resource for study material." }
    ],
    setup: [
      "Python with discord.py==2.6.4 and dependencies from requirements.txt.",
      "OPENROUTER_MODELS sets a comma-separated fallback list (defaults to openrouter/auto, deepseek-r1:free, llama-3.3-70b:free).",
      "Check BOT_PREFIX (? in code vs ! in .env.example) and verify EMOJI_CATALOG_FILE / SYSTEM_PROMPT_FILE paths before first run.",
      "Self-hosters should update default ownership/error-report settings in core/ownership.py and utils/config_loader.py."
    ],
    reference: {
      title: "37 registered commands by group",
      rows: [
        { name: "AI & Memory (9)", purpose: "ai, clearhistory, aihelp, tell, fix, topic, quote, remember, save" },
        { name: "Resource Hub (4)", purpose: "resource, resourceadd, resourceedit, ai-code-detection" },
        { name: "Emoji Catalog (5)", purpose: "emojisync, emojilist, emojidebug, emojiname, emojiadd" },
        { name: "Admin & Prompts (10)", purpose: "promote, demote, admins, botblock, botunblock, prompt (DM), setprompt (DM), reload, backup, doctor" },
        { name: "System & Diagnostics (9)", purpose: "help (/help hybrid), ping, botinfo, userid, activity, healthcheck, logs, vpslogs, clearlogs" }
      ]
    },
    boundaries: [
      "Rei-kun is a fictional persona, not a real person.",
      "100% standalone Discord bot with zero runtime dependency on other NiPlex projects.",
      "Model availability depends on OpenRouter quotas and configured fallbacks.",
      "Self-host note: core/ownership.py and config_loader.py contain hardcoded defaults that override .env — replace them in your own deployment.",
      "Version strings vary across README (v1.0.0), code (v6.0.0) and .env.example (v7.0.0); prefix defaults differ between code (?) and .env.example (!)."
    ],
    links: [
      { label: "Read full Rei-kun docs", href: "/projects/rei-kun-bot/overview" },
      { label: "Source on GitHub", href: "https://github.com/Aj-Niplex/Rei-kun-Bot" },
      { label: "MIT License", href: "https://github.com/Aj-Niplex/Rei-kun-Bot/blob/main/LICENSE" }
    ],
    logo: { src: "/logos/rei-kun-bot.png", alt: "Rei-kun AI Bot logo" },
    appCategory: "DeveloperApplication",
    repo: "https://github.com/Aj-Niplex/Rei-kun-Bot",
    license: "https://github.com/Aj-Niplex/Rei-kun-Bot/blob/main/LICENSE",
    docsBase: "/projects/rei-kun-bot"
  },
  {
    slug: "niplex-research-ai",
    name: "Niplex Research AI",
    tier: "side",
    visibility: "public",
    status: "Public · v0.1.23 · MIT",
    tagline: "A mobile-first research assistant inside Obsidian.",
    summary:
      "A standalone Obsidian plugin (v0.1.23, minAppVersion 1.11.4, MIT, 47 unit tests) built for personal notes and published for anyone who wants it. Plans steps, calls 7 bounded vault tools (4 read-only, 3 write behind Create & edit + approval), answers with evidence and keeps history in NIPLEX-OBSIDIAN/. Side project, not my main work.",
    tags: ["TypeScript", "Obsidian", "Gemini", "Agnes AI"],
    stats: [
      { label: "Vault tools", value: "7 (4 RO / 3 write)" },
      { label: "Commands", value: "6 Obsidian commands" },
      { label: "Tests", value: "47 unit tests (tsx --test)" },
      { label: "License", value: "MIT" }
    ],
    groups: [
      {
        title: "Research & bounded reading",
        items: [
          "Plans steps across 7 local vault tools (list_files, search_vault, read_file_chunk, read_user_memory; plus update_user_memory, create_note, append_note).",
          "Enforces 8 strict CONTEXT_BUDGETS (e.g. 6,000 prompt, 6,000 skill, 6,000 memory, 6,000 SuperMOC, 8,000 attachments, 20,000 injected, 10,000 history, 32,000 request message).",
          "Gemini fallback ranking (default gemini-3.6-flash) and Agnes AI (default agnes-2.0-flash) with 60s/10m cooldowns; single public YouTube URLs pass via Gemini fileData.fileUri."
        ]
      },
      {
        title: "Control & privacy",
        items: [
          "Plan and Chat modes are strictly read-only. Create & edit mode is required for any write tool, and writes stay behind explicit approval.",
          "Provider keys are stored in Obsidian SecretStorage; zero runtime npm dependencies (pure Obsidian API + requestUrl).",
          "Note: approval-policy.ts checks create_file/append_file while tools register create_note/append_note, so writes always prompt manually."
        ]
      },
      {
        title: "Notes, skills & MCP status",
        items: [
          "Saves chats, memory, MOCs, prompts, runtime state and instruction-only skills inside NIPLEX-OBSIDIAN/.",
          "Organiser builds Maps of Content with configurable time budgets (120s default) and checkpoints.",
          "src/core/mcp-client.ts and mcp-compat.ts exist as tested internal library primitives in v0.1.23 — not yet wired into plugin settings or UI."
        ]
      }
    ],
    stepsTitle: "How a question is answered",
    steps: [
      { title: "Ask", body: "Type a question in the mobile-first chat view or trigger one of 6 Obsidian commands." },
      { title: "Find", body: "The plugin searches note names and metadata via list_files and search_vault." },
      { title: "Read", body: "Only bounded line windows (maxReadLines: 160) or attached files are read within CONTEXT_BUDGETS." },
      { title: "Answer", body: "Gemini or Agnes replies using that supplied context." },
      { title: "Approve", body: "Any proposed note creation, append or memory update waits for explicit approval." }
    ],
    setup: [
      "Install in Obsidian (minimum version 1.11.4, mobile and desktop supported).",
      "Add a Gemini or Agnes API key in plugin settings (stored in SecretStorage).",
      "Use + for files or a folder (up to 8 files), @path for inline notes and /skill for instruction-only skills."
    ],
    boundaries: [
      "100% standalone plugin in v0.1.23 — companion-plugin checks were removed.",
      "Selected note context and prompts leave your device when sent to a provider. Avoid sensitive notes.",
      "MCP client code exists only as internal library primitives (mcp-client.ts / mcp-compat.ts), not yet exposed in UI or settings.",
      "Side project built for personal notes, not my primary focus."
    ],
    links: [
      { label: "Read full Research AI docs", href: "/projects/niplex-research-ai/overview" },
      { label: "Source on GitHub", href: "https://github.com/Aj-Niplex/Niplex-obsidian-Research-AI" },
      { label: "MIT License", href: "https://github.com/Aj-Niplex/Niplex-obsidian-Research-AI/blob/main/LICENSE" },
      { label: "Obsidian Community profile", href: "https://community.obsidian.md/users/aj-niplex" }
    ],
    logo: { src: "/logos/niplex-research-ai.jpeg", alt: "Niplex Research AI mascot" },
    appCategory: "ProductivityApplication",
    repo: "https://github.com/Aj-Niplex/Niplex-obsidian-Research-AI",
    license: "https://github.com/Aj-Niplex/Niplex-obsidian-Research-AI/blob/main/LICENSE",
    docsBase: "/projects/niplex-research-ai"
  },
  {
    slug: "niplex-harness-site",
    name: "NiPlex Harness site",
    tier: "side",
    visibility: "public",
    status: "Public · Archived V1 static site",
    tagline: "The docs site for the first public release of NiPlex-Harness.",
    summary:
      "A static landing and documentation site written for the first public release of NiPlex-Harness, with an agent-ready page that offers a copy-paste prompt so any AI assistant can walk a new user through setup. Kept as an archive; no LICENSE file is present.",
    tags: ["HTML", "CSS", "Cloudflare Pages"],
    stats: [
      { label: "Type", value: "Static site" },
      { label: "Host", value: "Cloudflare Pages" },
      { label: "Includes", value: "Docs, 404, sitemap" },
      { label: "License", value: "No LICENSE file" }
    ],
    groups: [
      {
        title: "What is on it",
        items: [
          "A landing page that explains the first public release of the harness.",
          "A docs index covering installation, the product and the stack.",
          "An agent-ready page with a prompt to paste into any AI assistant.",
          "robots.txt, sitemap.xml and a 404 page for static hosting."
        ]
      }
    ],
    stepsTitle: "How a visitor uses it",
    steps: [
      { title: "Land", body: "Read the V1 harness overview." },
      { title: "Read the docs", body: "Follow the V1 installation and product guides." },
      { title: "Use an AI guide", body: "Copy the prepared prompt into any AI assistant." }
    ],
    setup: ["Deployable from the repository root on any static host."],
    boundaries: [
      "Version 1 is static only: no accounts, forum or voting.",
      "Outbound GitHub links inside the archived site still point to the removed NiPlex-Harness snapshot URL (HTTP 404).",
      "No LICENSE file is present in the repository.",
      "Current Kaizen Manas documentation lives on the NiPlex-Harness documentation hub here."
    ],
    links: [{ label: "Source on GitHub", href: "https://github.com/Aj-Niplex/niplex-harness-site" }],
    appCategory: "WebApplication",
    repo: "https://github.com/Aj-Niplex/niplex-harness-site"
  }
];

export const forks = [
  {
    name: "OpenDots",
    from: "CopilotKit/OpenDots",
    href: "https://github.com/Aj-Niplex/OpenDots",
    note: "A fork kept for experiments. The original work belongs to CopilotKit."
  }
];

export function getProject(slug: string) {
  return projects.find((p) => p.slug === slug);
}

export function projectsByTier(tier: Tier) {
  return projects.filter((p) => p.tier === tier);
}

export function buildAssistantContext() {
  const lines = [
    "Adarsh Jaiswal (also AJ NiPlex, handle Aj-Niplex, brand NiPlex) is an independent developer in India who builds AI agent systems and Model Context Protocol (MCP) servers. Tagline: Never Stop Imagining.",
    "MCP stands for Model Context Protocol."
  ];
  for (const p of projects) {
    lines.push(p.name + " (" + p.status + "): " + p.tagline + " " + p.summary);
  }
  lines.push(
    "Never claim unfinished features are production-ready. NiPlex-MCP and the current NiPlex-Harness are private: describe what they do, but not their source code, hosting or infrastructure. Do not reveal private repositories, credentials, personal data or internal notes. If asked about private work, say the portfolio only documents public-facing information. Do not share or guess personal details such as age, school or contact information."
  );
  return lines.join(" ");
}
