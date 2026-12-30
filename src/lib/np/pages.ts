import type { Block, KmPage } from "@/lib/km/types";

export const NP_BASE = "/projects/niplex-play";

export function npUrl(path: string) {
  return path ? NP_BASE + "/" + path : NP_BASE;
}

export const NP_CHAPTERS: { title: string; paths: string[] }[] = [
  {
    title: "Product",
    paths: ["overview", "player-and-rvx", "feed-and-filters"]
  },
  {
    title: "AI & Economy",
    paths: ["ishani-ai", "lux-economy"]
  },
  {
    title: "Accounts & Hosting",
    paths: ["accounts-and-profiles", "self-hosting", "changelog", "reference"]
  }
];

export const NP_PAGES: KmPage[] = [
  {
    path: "overview",
    title: "Overview & Design",
    summary: "AMOLED-first interface, native typography controls, mobile PWA layout and zero-key Guest Mode.",
    lead: "NiPlex Play is a study-first, ad-free YouTube web client and PWA built with Next.js 14.2.28, pure AMOLED blacks, an optional BYOK AI assistant (Ishani) and a non-monetary Lux learning economy.",
    group: "Product",
    updated: "2026-12-30",
    seeAlsoIds: ["player-and-rvx", "ishani-ai", "lux-economy", "self-hosting"],
    keywords: ["overview", "amoled", "pwa", "fonts", "font scale", "festive", "guest mode", "design", "ui", "standalone"],
    blocks: [
      {
        t: "callout",
        tone: "warning",
        title: "Public repo status — docs & config snapshot only",
        text: "The public repository `Aj-Niplex/niplex-play` (HEAD `1279a7a`, `2026-12-22`) currently contains only **10 files** (`.env.example`, `CONTRIBUTING.md`, `LICENSE`, `README.md`, `agents.md`, `docs/LOCAL_SETUP.md`, `docs/OVERVIEW.md`, `package.json`, `public/icons/icon.svg`, `public/icons/logo.svg`). Application source (`src/`), `supabase/migrations/`, `next.config.mjs`, `tailwind.config.*`, and `tsconfig.json` are not yet pushed, so cloning and running `npm run dev` will not start the app today. Use the live deployment at `https://niplex-play.vercel.app` to try `v1.3.1`."
      },
      {
        t: "callout",
        tone: "standalone",
        title: "100% standalone — zero NiPlex ecosystem lock-in",
        text: "Open Guest Mode (`guest-local`) and watch immediately with zero login, zero `.env` variables, zero database and zero AI keys. All unauthenticated sync endpoints return `200 OK` with `storage: \"browser-fallback\"` (no 401 noise). NiPlex Play has **no dependency** on `NiPlex-Harness`, `NiPlex-MCP`, `Vanshi`, `ThreadForge-MCP`, `Rei-kun-Bot` or `Niplex Research AI`. External integrations (BYOK AI, BYO Supabase, Google OAuth, self-hosted Piped, Android RVX intent) are strictly optional."
      },
      { t: "h", text: "What it is built for" },
      {
        t: "p",
        text: "Standard YouTube clients optimise for infinite scrolling and passive binge-watching. NiPlex Play strips out ads, Shorts clutter and dark-pattern engagement hooks, then adds study tools — active quizzes, flashcards, Pomodoro timers, A/B loops and an optional AI tutor — in a mobile-first layout that runs straight in the browser."
      },
      { t: "h", text: "AMOLED-first visual system" },
      {
        t: "kv",
        rows: [
          ["Canvas & surfaces", "Pure `#000000` AMOLED base with `#0B0B0E` and `#0D0D11` elevated cards and `border-white/[0.08]` hairlines."],
          ["Mobile navigation", "5-slot bottom bar (`Home`, `Subs`, centered `Ishani`, `Library`, `Settings`) with `viewportFit: 'cover'` safe-area support."],
          ["Typography controls", "Native App Font selector (`Roboto`, `Inter`, `System`, `Serif`, `Mono`) and Text Size scale (`85%` to `125%`) in Settings → Appearance *(owner-documented in deployed UI)*."],
          ["Festive Mode", "Optional seasonal Christmas toggle with `Holiday Hearth Theme` and `Holiday Hat Gold Shimmer` logo accent without modifying the underlying SVG mark."],
          ["Reduced motion", "Respects `prefers-reduced-motion` across celebrations, transitions and animations."]
        ]
      },
      { t: "h", text: "Three zero-lock-in operating tiers" },
      {
        t: "table",
        head: ["Tier", "What works", "What you supply"],
        rows: [
          ["1. Zero-Key Core (Default)", "Ad-free playback, AMOLED PWA, RVX gestures & shortcuts, SponsorBlock, Return YouTube Dislike, Shorts & keyword filters, Load More pagination, Guest Mode (`localStorage`), watch history, playlists, offline self-check quizzes, flashcards, Pomodoro, local Lux Vault and Open in YouTube handoff.", "Nothing — works out of the box"],
          ["2. Optional BYOK Ishani AI", "Ishani multimodal video/photo Q&A, Gemini TTS (`speechSynthesis` fallback), Mermaid/rich Markdown, AI Recommended Feed (4-hour cooldown) and Decision Model `BS %` / `Spam` / `Fraud` badges.", "Your own Google AI Studio Gemini key or OpenAI-compatible `/v1` endpoint (stored only in `localStorage`)"],
          ["3. Optional BYO Supabase & OAuth", "Cross-device sync for multi-profile accounts, watch history, playlists, subscriptions, server Ishani chat history and Weekly Inspection claims; read-only YouTube subscription sync.", "Your own Supabase project (`NEXT_PUBLIC_SUPABASE_URL` + `NEXT_PUBLIC_SUPABASE_ANON_KEY`) and optional `GOOGLE_CLIENT_ID` / `GOOGLE_CLIENT_SECRET`"]
        ]
      },
      { t: "h", text: "Core stack (verified from `package.json` & live headers)" },
      {
        t: "table",
        head: ["Layer", "Technology / Version"],
        rows: [
          ["Framework", "`next` `14.2.28` (App Router; open Dependabot PR #1 proposes `15.5.29`), `react` `^18.3.1`, `react-dom` `^18.3.1`"],
          ["Language & UI", "`typescript` `^5.7.3`, `tailwindcss` `^3.4.17`, `postcss` `^8.4.49`, `autoprefixer` `^10.4.20`, `lucide-react` `^0.469.0`"],
          ["Video & metadata", "`youtubei.js` `^10.5.0` racing Piped, Invidious and `oEmbed` in parallel (~1–2s), with `youtube-nocookie.com` iframe fallback"],
          ["Playback enhancements", "SponsorBlock segment skip and Return YouTube Dislike counts"],
          ["Diagrams & CSP", "Mermaid loaded from CDN (not bundled in `package.json`); live CSP permits `cdn.jsdelivr.net`, `unpkg.com` and `challenges.cloudflare.com`"],
          ["AI proxy", "Stateless `POST /api/ai/proxy` forwarding BYOK Gemini or OpenAI-compatible `/v1` requests with SSRF protections and direct-browser fallback"],
          ["Optional cloud sync", "`@supabase/ssr` `^0.5.2` + `@supabase/supabase-js` `^2.49.1` with Postgres RLS (`account_id = auth.uid()` and `is_profile_owner`)"]
        ]
      }
    ]
  },
  {
    path: "player-and-rvx",
    title: "Player & RVX Controls",
    summary: "Parallel media race, youtube-nocookie fallback, SponsorBlock, RYD, A/B Loop, touch gestures and desktop shortcuts.",
    lead: "Playback controls bring RVX Extended parity to the web player while adding study-focused tools for lectures and long-form videos.",
    group: "Product",
    updated: "2026-12-30",
    seeAlsoIds: ["overview", "feed-and-filters", "reference"],
    keywords: ["player", "rvx", "sponsorblock", "ryd", "dislikes", "ad-free", "miniplayer", "ab loop", "pomodoro", "android", "gestures", "shortcuts", "oembed", "youtube-nocookie"],
    blocks: [
      { t: "h", text: "Parallel playback failover" },
      {
        t: "p",
        text: "Unofficial YouTube clients can hit 403s, regional blocks or throttles when YouTube rotates signatures. Instead of stalling on sequential 8–12s timeouts, NiPlex Play races **`youtubei.js` (Innertube)**, **Piped**, **Invidious** and **`oEmbed`** concurrently to resolve valid metadata and streams in ~1–2s. If direct streams stall, playback falls back cleanly to privacy-enhanced **`youtube-nocookie.com`** with the unified RVX overlay."
      },
      { t: "h", text: "RVX parity on the web" },
      {
        t: "list",
        items: [
          "**Ad-Free Shield**: locked ON by default across the feed and watch page.",
          "**SponsorBlock**: skips sponsor reads, intros, outros, self-promo and interaction reminders automatically based on category toggles, with seekbar segment markers.",
          "**Return YouTube Dislike**: restores community dislike counts beside the like button.",
          "**Ambient Mode**: subtle colour glow behind the video player (toggleable off on AMOLED screens; `Ultra Cinema Ambient Glow` available in the Lux Marketplace).",
          "**Floating MiniPlayer**: keeps playback pinned while browsing the feed, subscriptions or library."
        ]
      },
      { t: "h", text: "Study playback tools" },
      {
        t: "kv",
        rows: [
          ["A/B Loop", "Mark a start and end timestamp to repeat a single derivation, formula or language clip."],
          ["Study Speed Bar", "Quick playback speed presets tailored for lectures and revision (Marketplace adds `Turbo Speeds 2.5× & 3×`)."],
          ["Pomodoro Focus", "Built-in focus timer (`25m` / `50m`) wired into the Lux economy."],
          ["Sticky Mobile Player", "CSS Grid layout keeps the mobile `/watch?v=<id>` player pinned cleanly while scrolling notes, comments or Ishani."],
          ["Audio-Only Mode", "Listen to lectures or podcasts without rendering video frames."],
          ["Zen Focus Mode", "One-tap Watch toggle (Marketplace perk) that hides Up Next and Comments."]
        ]
      },
      { t: "h", text: "Touch gestures & keyboard shortcuts" },
      {
        t: "table",
        head: ["Platform", "Input", "Action"],
        rows: [
          ["Mobile", "Single Tap", "Instant show / hide player controls"],
          ["Mobile", "Double-Tap Left / Right", "Seek `±10s` (stacks on repeated taps)"],
          ["Mobile", "Press & Hold", "Temporary `2×` playback speed"],
          ["Mobile", "Swipe Left / Right Edge", "Adjust brightness / volume"],
          ["Mobile", "Two-Finger Pinch", "Toggle Fit / Fill zoom"],
          ["Desktop", "`Space` / `K`", "Play / Pause"],
          ["Desktop", "`J` / `L`", "Seek back / forward"],
          ["Desktop", "`F`", "Fullscreen"],
          ["Desktop", "`C`", "Cycle zoom / crop"],
          ["Desktop", "`M`", "Mute / Unmute"]
        ]
      },
      { t: "h", text: "Android Open in YouTube handoff" },
      {
        t: "p",
        text: "On Android devices, every watch page includes a one-tap **Open in YouTube** handoff that launches the current video and timestamp in an external app via Android intent."
      },
      {
        t: "list",
        items: [
          "Defaults to `app.rvx.android.youtube` for RVX Extended users.",
          "Supports a gated `rvxPackageName` override behind Developer / Full customization depth in Settings for stock YouTube or alternative ReVanced package IDs."
        ]
      }
    ]
  },
  {
    path: "feed-and-filters",
    title: "Feed, Filters & Decision Model",
    summary: "Shorts removal, keyword and view-count filters, Load More pagination, 4-hour AI Feed cooldown and BS/Spam pills.",
    lead: "The home feed is filtered locally so you decide what appears, with optional AI-assisted quality signals that never silently hide videos you already watched.",
    group: "Product",
    updated: "2026-12-30",
    seeAlsoIds: ["player-and-rvx", "ishani-ai"],
    keywords: ["feed", "filters", "shorts", "decision model", "spam", "clickbait", "cooldown", "pagination", "gemini-decision-2"],
    blocks: [
      { t: "h", text: "Local feed controls" },
      {
        t: "list",
        items: [
          "**Hide Shorts**: strips vertical Shorts shelves and short-form clutter from Home and Subscriptions.",
          "**Keyword filters**: hide videos whose titles match blocked topics or spoiler words.",
          "**Minimum view & duration rules**: filter out low-signal spam uploads or tiny clips.",
          "**Load More pagination**: explicit pagination button instead of an endless auto-scrolling slot machine."
        ]
      },
      { t: "h", text: "AI Feed & Decision Model" },
      {
        t: "kv",
        rows: [
          ["4-hour AI Feed cooldown", "Caches AI recommendations locally and auto-regenerates only after 4 hours (or on manual Refresh) to protect free-tier API quotas."],
          ["BS % / Spam / Fraud pills", "Optional lightweight Decision Model pass highlights clickbait, spam or scam patterns directly on cards. Thresholds are configurable and can be turned off entirely."],
          ["Decision model IDs", "Supports `gemini-decision-2` and `gemini-decision-1` on compatible gateways; standard Google AI Studio keys fall back automatically to `gemini-3.5-flash-lite`."],
          ["Watched-video guarantee", "Videos already in your watch history are **never hidden** by automated Decision filters — they stay visible with their tags intact."]
        ]
      },
      {
        t: "callout",
        tone: "info",
        title: "Strictly optional",
        text: "AI Feed curation and Decision Model badges only run when you supply your own API key in Settings. Without a key, Home feed filtering, Continue Watching, Shorts removal and Load More pagination all work offline from local rules."
      }
    ]
  },
  {
    path: "ishani-ai",
    title: "Ishani AI & WatchGuard",
    summary: "BYOK AI assistant with stateless /api/ai/proxy relay, SSRF guards, WatchGuard secret scanning, chat history modes and plain-text TTS.",
    lead: "Ishani lives in the center of the mobile bottom bar and inside `/watch?v=<id>`. You bring your own Gemini or OpenAI-compatible key; prompts route through a stateless proxy with SSRF protection and direct-browser fallback.",
    group: "AI & Economy",
    updated: "2026-12-30",
    seeAlsoIds: ["overview", "lux-economy", "accounts-and-profiles"],
    keywords: ["ishani", "ai", "byok", "watchguard", "tools", "gemini", "tts", "mermaid", "svg", "zoom", "markdown", "ssrf", "proxy"],
    blocks: [
      { t: "h", text: "BYOK privacy & stateless `/api/ai/proxy` relay" },
      {
        t: "list",
        items: [
          "Supports a **Google AI Studio Gemini API key** or any **OpenAI-compatible `/v1` endpoint** (custom base URL, key and model).",
          "Keys are stored only in browser `localStorage` and are never stored, logged or persisted on any server.",
          "Requests route through stateless `POST /api/ai/proxy` to avoid mobile browser CORS blocks, preflight stalls and ISP TLS drops, with **SSRF protections** blocking cloud metadata (`169.254.169.254`, `metadata.google.internal`) and private LAN ranges (`10.x`, `192.168.x`, `172.16–31.x`).",
          "Direct browser `fetch` is used automatically as a fallback only if `/api/ai/proxy` returns `404`, `502`, `503` or a network error.",
          "Multimodal `+` menu supports attaching photos or YouTube links, toggling **Controlled** (confirm edits) vs **Auto** mode, voice/TTS selection and **Chat History storage** (`server` via `/api/ishani/history` with automatic `browser` `localStorage` fallback for Guest Mode)."
        ]
      },
      {
        t: "callout",
        tone: "warning",
        title: "Docs drift inside the public repo",
        text: "Earlier files in `Aj-Niplex/niplex-play` (`CONTRIBUTING.md`, `docs/LOCAL_SETUP.md`, `docs/OVERVIEW.md` and the GitHub repo description) still describe AI calls as \"100% browser-direct with zero server proxy\". The repo's `README.md`, `agents.md` and the live `/docs` page confirm the current architecture uses the stateless `/api/ai/proxy` relay with direct-browser fallback."
      },
      { t: "h", text: "WatchGuard secret scanner" },
      {
        t: "p",
        text: "Before prompts or tool calls leave the client, WatchGuard runs `scanForSecrets()` (verified in `agents.md`; `scanToolArgumentsForSecrets()` is owner-documented for structured tool arguments) to catch accidental API keys, bearer tokens or private credentials."
      },
      { t: "h", text: "On-demand categorized tools" },
      {
        t: "p",
        text: "Instead of dumping full documentation and settings JSON into every prompt, Ishani loads scoped client-side tools on demand across six categories, running up to 3 tool rounds per message with compact **Tool Trace** pills *(owner-documented in deployed v1.3.x; `src/` not yet in public repo)*."
      },
      {
        t: "table",
        head: ["Category", "What it handles"],
        rows: [
          ["`docs`", "Reads specific in-app documentation topics on demand without bloating context."],
          ["`settings`", "Inspects current preferences and proposes guarded changes (`fontFamily`, `fontScale`, `festiveMode`, profession switches)."],
          ["`lux`", "Checks balance, expiring lots, badges and Marketplace items; returns user-confirmed action cards."],
          ["`video`", "Reads the active video's title, description, timestamps and transcript context."],
          ["`library`", "Searches local watch history, saved playlists and study notes."],
          ["`nav`", "Suggests or navigates to app routes and search queries."]
        ]
      },
      {
        t: "callout",
        tone: "info",
        title: "No silent spending or mode switches",
        text: "Ishani never auto-spends Lux and never auto-applies a profession switch. Purchases and guarded settings always appear as explicit user-confirmed action cards."
      },
      { t: "h", text: "Model policy, rich Markdown, diagrams & TTS" },
      {
        t: "kv",
        rows: [
          ["Chat fallback chain", "`gemini-3.5-flash-lite` (default) → `gemini-3.1-flash-lite` → `gemini-3.6-flash` → `gemini-3.8-flash` → `gemini-2.5-flash-lite`. Rate-limited flagship models (`gemini-helium`, `gemini-4-hydrogen`) are excluded by design."],
          ["Blocked in chat `generate`", "Regex `/(embed|embedding|decision|imagen|veo|tts|transcribe|live|aqa|robotics|computer-use)/i` prevents routing non-chat models into chat calls."],
          ["Formatting", "Allowlisted inline tokens, `:::sources` and `[^1]` footnotes, Obsidian/GitHub callouts, checklists, math and tables with copy support."],
          ["Zoomable diagrams", "Mermaid (`mermaid@11` lazy-loaded via CDN per CSP) and sanitized inline SVG charts render with pinch/pan/zoom/fullscreen *(exact viewport component name owner-documented)*."],
          ["Plain-text TTS", "Relayed via `/api/ai/proxy` (`action: 'tts'`) with allowlist `gemini-3.8-flash-lite-tts` (default) → `gemini-3.8-flash-tts` → `gemini-3.1-flash-tts-preview` → offline browser `speechSynthesis` fallback."]
        ]
      }
    ]
  },
  {
    path: "lux-economy",
    title: "Lux Economy & Weekly Inspection",
    summary: "Non-monetary learning currency with fair-play anti-cheat, 14-day FIFO expiry, Weekly Inspection, 8 Trophy badges and 28-perk Marketplace.",
    lead: "Lux is an in-app learning currency with zero real money and zero pay-to-win. It rewards active recall over passive watching, expires unused lots after 14 days (FIFO) and resets weekly cycles every Sunday at 00:00 IST (`UTC+05:30`).",
    group: "AI & Economy",
    updated: "2026-12-30",
    seeAlsoIds: ["ishani-ai", "overview", "reference"],
    keywords: ["lux", "economy", "student", "hard mode", "fifo", "expiry", "weekly inspection", "marketplace", "badges", "rank", "ist", "anti-cheat", "daily trio"],
    blocks: [
      {
        t: "callout",
        tone: "info",
        title: "Live `/rewards` verification note",
        text: "Numbers for Standard mode (`54`/`250` caps, `1 Lux / 2m`, `+5 to +15` Check-In, Daily Trio, Scholar Capsule, 8 Trophy Case badges, `28` owned-pool / `30` rendered Marketplace cards, 14-day FIFO, Sunday `00:00 IST` reset and Dual 80% Inspection) are **verified directly from live `https://niplex-play.vercel.app/rewards`**. Student hard-mode overrides (`student_hard`) and `Weekend Study Sprint (+90)` are owner-documented from the deployed app because `src/` is not yet pushed to GitHub."
      },
      { t: "h", text: "Standard vs Student hard mode" },
      {
        t: "table",
        head: ["Rule", "Standard (`standard`, live-verified)", "Student (`student_hard`, owner-documented)"],
        rows: [
          ["Passive watch rate & cap", "`1 Lux / 2m`, `54 Lux/day` cap", "`1/5m` (0–60m), `1/10m` (61–120m), `18 Lux/day` cap"],
          ["Active study & quiz cap", "`250 Lux/day`", "`150 Lux/day`"],
          ["Lesson completion", "`+40 Lux`", "`+50 Lux`"],
          ["Watch history delete", "Free", "`15 Lux` per item; `60 Lux` clear all"],
          ["Profession switch", "Max `2/week` across all professions", "`200 Lux` fee to leave Student; max `2/week`"]
        ]
      },
      { t: "h", text: "Active learning payouts & Daily Trio" },
      {
        t: "kv",
        rows: [
          ["Video Quizzes", "`+15` to `+55 Lux` across zero-key self-check and AI comprehension quizzes (exact live `/rewards` range)."],
          ["Flashcards", "`+15` to `+20 Lux` per completed recall set."],
          ["Study Notes & Concept Maps", "`+12 Lux` for saved study notes (and concept maps)."],
          ["Daily Check-In (Standard)", "`+5` to `+15 Lux` climbing a Day 1–5+ streak multiplier (Streak Freezes held: `0 / 3`)."],
          ["Scholar Capsule", "Daily study-science MCQ: pass for a Boost Capsule (`+15` to `+60 Lux`), or retry cleanly on miss for a Standard Capsule (`+8` to `+20 Lux`)."],
          ["Daily Trio Micro-Quests", "`Focus Watch` (`+15 Lux`, 1 lesson ≥80% or 15m focused watch), `Active Capture` (`+15 Lux`, save notes/concept map/scratchpad), `Prove Recall` (`+25 Lux`, pass 1 quiz or Scholar Capsule) + **`Trio Chest Bonus` (`+20 Lux`)**."],
          ["Pomodoro Focus Block", "`+20` / `+45 Lux` for completed focus sessions *(owner-documented)*."]
        ]
      },
      { t: "h", text: "Fair-play anti-cheat, 14-day FIFO & Sunday IST reset" },
      {
        t: "list",
        items: [
          "**Passive watch anti-cheat** *(verified live on `/rewards`)*: counts only during **visible, unmuted playback** across **deduplicated `10s` segments** with a **single-tab lock**; Shorts under 2 minutes run in practice mode.",
          "**14-day rolling FIFO expiry**: every earned Lux lot expires 14 days after it is earned. Spending drains soonest-expiring lots first so active learners keep value.",
          "**Rank never drops**: Rank is tracked on lifetime earned progress (`Curious` → `Apprentice` at **`200 Lux`** → `Scholar` → `Luminary` → `Archon`).",
          "**Sunday `00:00 IST` (`UTC+05:30`) reset**: all weekly mechanics, caps and inspection windows reset together. Guest Vaults stay 100% local; signed-in accounts recompute Weekly Inspection claims server-side."
        ]
      },
      { t: "h", text: "Weekly Clean-History Inspection & 8 Trophy Case badges" },
      {
        t: "p",
        text: "Each Sunday cycle evaluates dual **>=80% History Quality** and **>=80% Lesson Completion** thresholds (minimum 3 lessons; music excluded) with an 8-week trend chart and Share Rank Card. Tiers: **Scholar Pass** (`+80 Lux`), **Honors** (`+150 Lux`) and **Valedictorian** (`+250 Lux` + multiplier) *(tier payouts owner-documented)*."
      },
      {
        t: "table",
        head: ["Trophy Case badge (live-verified 0 / 8)", "Requirement"],
        rows: [
          ["`First Spark`", "Pass your first video quiz or unseal a Scholar Capsule."],
          ["`Quiz Ace`", "Score `100%` on a video comprehension quiz."],
          ["`7-Day Clean Streak`", "Maintain 7 consecutive active days."],
          ["`Lesson Finisher`", "Complete 5 lessons (`≥80%` active watch + quiz pass)."],
          ["`Note Architect`", "Save or generate Study Notes or Concept Map on 3 videos."],
          ["`Deep Focus`", "Finish 4 full Pomodoro focus blocks."],
          ["`Clean Week Honor`", "Pass Weekly Inspection (`≥80%` Clean + `≥80%` Lessons)."],
          ["`Valedictorian 95%+`", "Score `≥95%` on Weekly Inspection (grants prism crest)."]
        ]
      },
      { t: "h", text: "Lux Marketplace (`28` owned-pool · `30` rendered cards)" },
      {
        t: "p",
        text: "Live `/rewards` displays **`0 / 28 perks owned`** with **30 rendered cards** across 4 categories (the 2 seasonal Holiday items sit outside the 28 base count) and 6 tracks (`Student`, `Dev`, `Creator`, `Research`, `Business`, `General`)."
      },
      {
        t: "table",
        head: ["Category", "Count", "Live-verified highlights"],
        rows: [
          ["Utility & Study Boosts", "6", "`Turbo Speeds (2.5× & 3×)` (15), `Zen Focus Mode` (30), `Streak Freeze Shield` (45, `0 / 3` held), `Instant Quiz Retry Pass` (30, `0 / 2` held), `Pomodoro Session Halo` (35), `Dev Hotkey Badge Pack` (35). *(No `History Delete Pass` appears in live Standard SSR.)*"],
          ["AMOLED Themes & Palettes", "11", "`Holiday Hearth Theme` (Free Gift), `Ultra Cinema Ambient Glow` (25), `Coral Obsidian` (55), `Pure Platinum Mono` (70), `Lo-Fi Study Aura Pack` (65), `Exam Cram Ink` (40), `Midnight Violet` (60), `Terminal Phosphor` (55), `Cinema Tungsten` (55), `Archive Slate` (55), `Obsidian Gold` (60)."],
          ["Identity & Flair", "4", "`Holiday Hat Gold Shimmer` (20), `Gold Supporter Avatar Ring` (60), `Obsidian Crest Frame` (95), `Prism Celebration FX` (50, 8-shard burst with `Test FX` preview)."],
          ["Ishani AI Packs", "9", "`AI Deep-Dive` (40), `Ishani Quiz Master` (80), `Spaced-Repetition Deck Boost` (55), `Cornell Notes Obsidian Pack` (45 — Markdown export only, no plugin lock-in), `Quick Formula Pin` (50), `Pro CLI & Regex Templates` (45), `Hook & Pacing Audit` (45), `Academic Citation Export` (50), `Executive TL;DR` (45)."]
        ]
      }
    ]
  },
  {
    path: "accounts-and-profiles",
    title: "Guest Mode & Cloud Profiles",
    summary: "Local-first Guest Mode with browser-fallback API responses, plus optional Netflix-style multi-profile sync via your own Supabase project.",
    lead: "Every core feature runs locally in your browser without an account. Cloud sync is strictly opt-in and designed around user-owned Supabase databases with Row-Level Security.",
    group: "Accounts & Hosting",
    updated: "2026-12-30",
    seeAlsoIds: ["self-hosting", "overview", "reference"],
    keywords: ["guest", "profiles", "supabase", "rls", "sync", "localstorage", "accounts", "privacy", "oauth"],
    blocks: [
      {
        t: "callout",
        tone: "standalone",
        title: "Zero 401s in Guest Mode",
        text: "Unauthenticated GET requests to `/api/tokens/sync`, `/api/rewards/inspection` and `/api/ishani/history` all return `200 OK` with `storage: \"browser-fallback\"` so Guest Mode works cleanly with zero backend database and zero console errors."
      },
      { t: "h", text: "Two operating modes" },
      {
        t: "table",
        head: ["Aspect", "Guest Mode (`guest-local`)", "Cloud Profiles (BYO Supabase)"],
        rows: [
          ["Setup required", "None — works immediately", "Connect your own Supabase URL + anon key in `.env.local`"],
          ["Where data lives", "Browser `localStorage`", "Postgres tables (`profiles`, `watch_history`, `preferences`, `custom_rows`, `subscriptions`, `saved_videos`, `playlists`)"],
          ["Multi-profile support", "Single local profile", "Netflix-style profile switcher at `/profiles`"],
          ["API sync behaviour", "`200 OK` `browser-fallback` (zero 401s)", "JWT-scoped `/api/tokens/sync`, `/api/rewards/inspection` and `/api/ishani/history`"],
          ["AI API keys", "Browser `localStorage` only", "Still browser `localStorage` only — never synced to Supabase"]
        ]
      },
      { t: "h", text: "Security model (from `agents.md`)" },
      {
        t: "list",
        items: [
          "No `SUPABASE_SERVICE_ROLE_KEY`, admin bypass routes or hardcoded credentials anywhere in the repository; all DB calls use `NEXT_PUBLIC_SUPABASE_ANON_KEY` with the user's JWT session.",
          "Every user table enforces Postgres RLS via `account_id = auth.uid()` and `public.is_profile_owner(profile_id)` (`SECURITY INVOKER`, locked `search_path`, revoked from `public` and `anon`).",
          "Any server route accepting `profileId` verifies `supabase.auth.getUser()` and confirms `profiles.account_id === user.id` before reading or writing.",
          "Optional Google OAuth (`/api/youtube/sync`) requests read-only access to import your YouTube subscriptions and playlists."
        ]
      }
    ]
  },
  {
    path: "self-hosting",
    title: "Self-Hosting & License",
    summary: "Run configuration (port 2112), all 11 optional .env.example vars, current repo snapshot notice and full v1.0 license terms.",
    lead: "NiPlex Play is source-available, not open-source or MIT. Personal local self-hosting across your own devices is free; public, shared or commercial deployments require prior written permission.",
    group: "Accounts & Hosting",
    updated: "2026-12-30",
    seeAlsoIds: ["accounts-and-profiles", "reference", "changelog"],
    keywords: ["self-hosting", "license", "source-available", "terms", "install", "port 2112", "env", "clone", "supabase", "oauth", "piped"],
    blocks: [
      {
        t: "callout",
        tone: "warning",
        title: "Heads-up before cloning",
        text: "Right now, `https://github.com/Aj-Niplex/niplex-play` (`main` at `1279a7a`, Dec 22 2026) contains only **10 docs, manifest and SVG icon files** — `src/`, `supabase/migrations/`, `next.config.mjs`, `tailwind.config.*` and `tsconfig.json` are **not yet published** in that repo. Once full source is pushed, the port `2112` steps below apply directly. Until then, explore the deployed app at `https://niplex-play.vercel.app`."
      },
      { t: "h", text: "Intended local setup (port `2112`)" },
      {
        t: "steps",
        items: [
          { title: "Clone the repository", body: "Pull `https://github.com/Aj-Niplex/niplex-play.git` (Node.js 18+ required; Node 20 LTS recommended)." },
          { title: "Install dependencies", body: "Run `npm install` (installs `next@14.2.28`, `react`, `youtubei.js`, `@supabase/*`, Tailwind)." },
          { title: "Start on port `2112`", body: "Run `npm run dev` (or `npm run build && npm run start`) and open `http://localhost:2112`." }
        ]
      },
      {
        t: "code",
        label: "Quick start commands (once src/ is published)",
        text: "git clone https://github.com/Aj-Niplex/niplex-play.git\ncd niplex-play\nnpm install\nnpm run dev\n# Opens on http://localhost:2112\n\n# Verification before PRs:\nnpx tsc --noEmit && npm run build"
      },
      { t: "h", text: "All 11 optional environment variables (`.env.example`)" },
      {
        t: "p",
        text: "Zero environment variables are required for Guest Mode. Copy `.env.example` to `.env.local` only for optional services:"
      },
      {
        t: "table",
        head: ["Variable", "Default / Example", "Purpose"],
        rows: [
          ["`NEXT_PUBLIC_APP_URL`", "`http://localhost:2112`", "Base URL of your self-hosted instance."],
          ["`NEXT_PUBLIC_SUPABASE_URL`", "*(empty)*", "Your own Supabase project URL for personal multi-profile sync."],
          ["`NEXT_PUBLIC_SUPABASE_ANON_KEY`", "*(empty)*", "Your own Supabase anon / publishable key (pair with `supabase/migrations/001_initial_schema.sql`)."],
          ["`PIPED_API_URL`", "*(empty)*", "Optional self-hosted Piped instance URL (falls back to `youtubei.js` + public pools)."],
          ["`NEXT_PUBLIC_AI_GATEWAY_URL`", "*(empty)*", "Optional client-visible OpenAI-compatible `/v1` gateway preset."],
          ["`AI_BASE_URL`", "*(empty)*", "Optional server-side OpenAI-compatible `/v1` base URL preset."],
          ["`AI_API_KEY`", "*(empty)*", "Optional OpenAI-compatible API key preset."],
          ["`AI_MODEL`", "`gemini-3.5-flash-lite`", "Optional default model override."],
          ["`GEMINI_API_KEY`", "*(empty)*", "Optional direct Google Gemini API key (users normally paste their own key in browser Settings)."],
          ["`GOOGLE_CLIENT_ID`", "*(empty)*", "Optional Google OAuth client ID for read-only YouTube subscriptions/playlists sync."],
          ["`GOOGLE_CLIENT_SECRET`", "*(empty)*", "Optional Google OAuth client secret for `/api/youtube/sync`."]
        ]
      },
      { t: "h", text: "License terms — Source-Available v1.0 (`LICENSE`)" },
      {
        t: "kv",
        rows: [
          ["Full license title", "`NiPlex Play Source-Available Non-Commercial & Personal Self-Hosting License (v1.0)` (GitHub `licenseInfo`: `Other` — NOT MIT and NOT OSI open-source)."],
          ["Allowed for free (§1)", "View, copy, fork, study and modify source; contribute PRs; run and self-host strictly for personal non-commercial use (including `localhost:2112` or a private single-user deployment **across your own devices**)."],
          ["Written approval required (§2)", "Commercial/company/agency/revenue-generating use; public or shared hosting, mirrors, SaaS or multi-user instances; removing copyright or attribution notices."],
          ["Attribution (§4)", "Retain the copyright notice, `LICENSE` file and attribution to `Adarsh Jaiswal (NiPlex)` in all copies, forks and personal deployments."],
          ["Contributions (§5)", "Pull Requests submitted to the official repository are licensed under this same Source-Available License."],
          ["Warranty (§6)", "Provided `\"AS IS\"` without warranty of any kind; unofficial YouTube extractors may break when upstream changes."],
          ["Full terms & contact", "`https://niplex-play.vercel.app/selfhost/terms` · Proton Mail (fast & confirmed): `aj-niplex@proton.me` · Gmail: `adarsh.jaiswal.2112.aj@gmail.com`."]
        ]
      }
    ]
  },
  {
    path: "changelog",
    title: "Version History & Changelog",
    summary: "Versioned release timeline from v1.0.0 through v1.3.1, distinguishing public repo HEAD from live Vercel deployments.",
    lead: "NiPlex Play's first public repo release launched on December 21, 2026. Below is the versioned release timeline tracking what shipped on the live deployment and how it relates to the public GitHub snapshot.",
    group: "Accounts & Hosting",
    updated: "2026-12-30",
    seeAlsoIds: ["overview", "ishani-ai", "lux-economy", "self-hosting"],
    keywords: ["changelog", "version", "history", "releases", "commits", "v1.0.0", "v1.1.0", "v1.2.0", "v1.3.0", "v1.3.1", "timeline"],
    blocks: [
      {
        t: "callout",
        tone: "info",
        title: "GitHub snapshot vs live deployment",
        text: "The public GitHub repo `Aj-Niplex/niplex-play` stops at commit `1279a7a` (`2026-12-22`, `package.json` `version: \"1.0.0\"`) and holds docs/config/icons only. Live `https://niplex-play.vercel.app` headers (edge cache age dating to `~2026-12-23`, CSP allowing `cdn.jsdelivr.net` and `unpkg.com` for Mermaid plus `challenges.cloudflare.com`) corroborate the `v1.3.1` deployment timeline below."
      },
      { t: "h", text: "Release summary" },
      {
        t: "table",
        head: ["Version", "Date (UTC)", "Headline"],
        rows: [
          ["`v1.3.1`", "2026-12-23", "Production Mermaid CSP fix, Markdown highlight & diagram scroll polish, privacy scrub and background audio upgrades"],
          ["`v1.3.0`", "2026-12-22", "Categorized Ishani AI tools, 14-day FIFO Lux expiry, Sunday IST resets, native font controls, zoomable diagrams & Festive Mode"],
          ["`v1.2.0`", "2026-12-22", "Lux coin & hard-mode student economy, quizzes, Weekly Inspection, `/api/tokens/sync`, `/api/rewards/inspection` & rich Ishani/TTS"],
          ["`v1.1.0`", "2026-12-22", "AMOLED-first UI upgrade, P0 player/a11y/security fixes, 512px vector SVG logo (`logo.svg`), `agents.md` & initial Gemini TTS"],
          ["`v1.0.0`", "2026-12-21", "Initial public source-available repo snapshot (`README`, `LICENSE` v1.0, `CONTRIBUTING`, `docs/`, `package.json`, `.env.example`)"]
        ]
      },
      { t: "h", text: "Detailed release notes" },
      {
        t: "entries",
        items: [
          {
            anchor: "v1-3-1",
            title: "v1.3.1 — Production Diagrams, Privacy Hardening & Background Audio (2026-12-23)",
            body: "Allowed Mermaid CDN origins (`cdn.jsdelivr.net`, `unpkg.com`) in production CSP headers (verified live on `niplex-play.vercel.app`, alongside `challenges.cloudflare.com`); added `black` highlight support and unwrapped backtick-escaped inline formatting tokens in Ishani responses; improved vertical scrolling for tall Mermaid flowcharts; scrubbed custom gateway hostnames from Ishani status prompts; and hardened audio-only / background playback across the watch player and floating mini-player."
          },
          {
            anchor: "v1-3-0",
            title: "v1.3.0 — Categorized Ishani Tools, FIFO Lux & Native Typography (2026-12-22)",
            body: "Shipped 6 on-demand Ishani AI tool categories (`docs`, `settings`, `lux`, `video`, `library`, `nav`) with Tool Trace pills and inline user-confirmed Marketplace/settings action cards; added 14-day rolling FIFO Lux expiry and unified Sunday `00:00 IST` resets; enforced profession-switch guardrails; expanded the Lux Marketplace (`28` base owned-pool perks / `30` live cards incl. 2 seasonal Holiday items, 11 themes & `Test FX` preview); added native App Font (`Roboto`, `Inter`, `System`, `Serif`, `Mono`) & Text Size (`85%–125%`) controls; added pinch/pan/zoom/fullscreen diagrams; and introduced optional Christmas Festive Mode."
          },
          {
            anchor: "v1-2-0",
            title: "v1.2.0 — Lux Economy & Weekly Clean-History Inspection (2026-12-22)",
            body: "Rebranded Tokens to Lux with a 512px vector coin icon; launched passive anti-cheat (`visible`, `unmuted`, `10s` deduplicated segments, single-tab lock), AI + zero-key quizzes, flashcards, Scholar Capsule, Daily Trio + Chest, 8 Trophy Case badges and Weekly Clean-History Inspection (`>=80%` quality & completion); added `/api/tokens/sync` and `/api/rewards/inspection` returning `200` `browser-fallback` in Guest Mode; and upgraded Ishani with rich formatting, sources, copy and TTS pause/resume."
          },
          {
            anchor: "v1-1-0",
            title: "v1.1.0 — AMOLED UI Upgrade, P0 Fixes & Initial Gemini TTS (2026-12-22)",
            body: "Adopted pure `#000000` AMOLED defaults, `viewportFit: 'cover'` mobile layout and CSS Grid sticky `/watch?v=<id>` player; fixed false red `LIVE` badges on VODs, replaced regex SVG checks with a strict `DOMParser` allowlist sanitizer, and modularized views; published the official 512px vector SVG logo (`public/icons/logo.svg`) and cleaned `agents.md` (commit `1279a7a`); and added initial Gemini TTS Listen/Auto-Speak, Mermaid/SVG/Callout/Math rendering and configurable Server/Browser chat history."
          },
          {
            anchor: "v1-0-0",
            title: "v1.0.0 — Initial Public Source-Available Repo Launch (2026-12-21)",
            body: "Created `Aj-Niplex/niplex-play` under the Source-Available Non-Commercial & Personal Self-Hosting License (v1.0) with `README.md`, `LICENSE`, `CONTRIBUTING.md`, `docs/LOCAL_SETUP.md`, `docs/OVERVIEW.md`, `package.json` (`next 14.2.28`, `youtubei.js ^10.5.0`) and `.env.example` (11 optional env vars). Note: app `src/` and `supabase/migrations/` remain unpublished in the public repo snapshot."
          }
        ]
      }
    ]
  },
  {
    path: "reference",
    title: "Routes, APIs & Boundaries",
    summary: "All 15 live-verified app routes, server API endpoints, mobile/desktop player shortcuts and explicit system boundaries.",
    lead: "A compact reference of every verified live route, API endpoint, player shortcut and intentional boundary of NiPlex Play.",
    group: "Accounts & Hosting",
    updated: "2026-12-30",
    seeAlsoIds: ["overview", "player-and-rvx", "self-hosting", "changelog"],
    keywords: ["reference", "routes", "api", "shortcuts", "gestures", "boundaries", "limits", "endpoints"],
    blocks: [
      { t: "h", text: "Live app routes (all verified `HTTP 200` on `niplex-play.vercel.app`)" },
      {
        t: "table",
        head: ["Route", "Purpose"],
        rows: [
          ["`/`", "Home feed with category pills, Continue Watching, Shorts/keyword filters, Load More pagination and optional AI Feed / Decision tags."],
          ["`/watch?v=<id>`", "Sticky AMOLED video player, SponsorBlock, RYD, A/B Loop, Pomodoro and video-aware Ishani. *(Note: `/watch/[id]` returns `404` — repo `docs/OVERVIEW.md` is stale here.)*"],
          ["`/ishani`", "Full-screen multimodal Ishani AI chat hub (photo + YouTube link `+` menu, Controlled/Auto toggle, TTS and diagrams)."],
          ["`/rewards`", "Lux balance, passive anti-cheat meter, 14-day FIFO expiry, Rank ladder, Scholar Capsule, Daily Trio, 8 Trophy badges, Weekly Inspection and 28-pool / 30-card Marketplace."],
          ["`/library`", "Watch history, saved videos, Watch Later, Liked Videos and playlists."],
          ["`/subscriptions`", "Subscribed channels feed (local or synced via optional OAuth / Supabase)."],
          ["`/search`", "Search videos, channels and playlists across `youtubei.js` / Piped / Invidious."],
          ["`/channel/[id]`", "Channel header, videos and subscription toggle."],
          ["`/playlist/[id]`", "Playlist view and sequential playback."],
          ["`/profiles`", "Separated Account and Netflix-style multi-profile switcher with post-creation workspace settings."],
          ["`/auth`", "Optional Supabase sign-in / sign-up (never required for Guest Mode)."],
          ["`/share`", "PWA Web Share Target handler for opening shared YouTube links straight in NiPlex Play."],
          ["`/settings`", "Appearance (fonts, scale, themes, Festive Mode), RVX & SponsorBlock controls, Decision thresholds, Developer Mode and BYOK AI keys."],
          ["`/docs`", "In-app documentation hub, FAQs, gesture/shortcut guide and pre-filled contact email templates."],
          ["`/selfhost/terms`", "Full Source-Available Non-Commercial & Personal Self-Hosting License (v1.0) terms."]
        ]
      },
      { t: "h", text: "Server API routes" },
      {
        t: "table",
        head: ["Endpoint", "Live probe / Method", "Behaviour"],
        rows: [
          ["`/api/ai/proxy`", "`POST` (`405` on GET)", "Stateless BYOK relay for Gemini Chat, Gemini TTS (`action: 'tts'`), key validation and OpenAI-compatible `/v1` gateways. Never logs/stores keys; blocks private LAN & cloud-metadata SSRF targets; falls back to direct browser fetch on `404`/`502`/`503` or network error."],
          ["`/api/tokens/sync`", "`GET` `200`", "Returns `{\"vault\":null,\"storage\":\"browser-fallback\"}` in Guest Mode; syncs Lux ledger & 14-day FIFO lots for authenticated Supabase profiles."],
          ["`/api/rewards/inspection`", "`GET` `200`", "Returns `{\"store\":null,\"storage\":\"browser-fallback\"}` in Guest Mode; recomputes Sunday `00:00 IST` Weekly Inspection claims server-side for signed-in profiles."],
          ["`/api/ishani/history`", "`GET` `200`", "Returns `{\"sessions\":[],\"storage\":\"browser-fallback\"}` in Guest Mode; syncs per-profile chat history (`preferences.custom_settings.ishaniChatHistory`) when signed in."],
          ["`/api/youtube/sync`", "`POST` (`405` on GET)", "Optional read-only Google OAuth YouTube subscriptions & playlists sync."],
          ["`/api/media/*`", "*(per `agents.md`)*", "YouTube / Piped / Invidious / oEmbed metadata, audio and comments routes."],
          ["`/api/rvx/*`", "*(per `agents.md`)*", "SponsorBlock and Return YouTube Dislike proxy routes."],
          ["`/api/auth/*`", "*(per `agents.md`)*", "Supabase auth callback & verified sign-out routes (`/api/auth/signout` returned `404`)."]
        ]
      },
      { t: "h", text: "Player shortcuts & gestures" },
      {
        t: "kv",
        rows: [
          ["Mobile touch", "`Single Tap` controls · `Double-Tap L/R` seek `±10s` · `Press & Hold` temp `2×` · `Swipe L/R Edge` brightness/volume · `Pinch` Fit/Fill zoom."],
          ["Desktop keys", "`Space`/`K` Play/Pause · `J`/`L` Seek · `F` Fullscreen · `C` Cycle zoom/crop · `M` Mute/Unmute."]
        ]
      },
      { t: "h", text: "Boundaries" },
      {
        t: "list",
        items: [
          "Public repo `Aj-Niplex/niplex-play` currently publishes docs/config/icons only (no `src/` or `supabase/` migrations yet); live app runs at `niplex-play.vercel.app`.",
          "Source-available for personal non-commercial self-hosting (`LICENSE` v1.0), not an open-source MIT project.",
          "Plays public YouTube media via `youtubei.js` and fallbacks (`Piped`, `Invidious`, `oEmbed`, `youtube-nocookie.com`); does not host or re-encode video files.",
          "AI features require your own API key (Gemini or OpenAI-compatible `/v1`); no shared server API key is bundled.",
          "Lux has zero cash value, cannot be bought or traded, and cannot be transferred between users.",
          "Completely standalone — zero dependency on any other NiPlex repository."
        ]
      }
    ]
  }
];

export type NpIndex = {
  pages: KmPage[];
  byPath: Map<string, KmPage>;
};

let cache: NpIndex | null = null;

export function getNp(): NpIndex {
  if (cache) return cache;
  const byPath = new Map<string, KmPage>();
  for (const p of NP_PAGES) byPath.set(p.path, p);
  cache = { pages: NP_PAGES, byPath };
  return cache;
}

export function getNpPage(path: string): KmPage | undefined {
  return getNp().byPath.get(path);
}

export function getNpAll(): KmPage[] {
  return NP_PAGES;
}

export function npSeeAlso(page: KmPage): { title: string; path: string }[] {
  const { byPath } = getNp();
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
      return b.text;
    case "callout":
      return (b.title ? b.title + ": " : "") + b.text;
    case "list":
      return b.items.map((i) => "- " + i).join("\n");
    case "kv":
      return b.rows.map(([k, v]) => k + ": " + v).join("\n");
    case "table":
      return [b.head.join(" | "), ...b.rows.map((r) => r.join(" | "))].join("\n");
    case "code":
      return b.text;
    case "steps":
      return b.items.map((s, i) => i + 1 + ". " + (s.title ? s.title + ": " : "") + s.body).join("\n");
    case "entries":
      return b.items.map((e) => e.title + "\n" + e.body).join("\n\n");
    default:
      return "";
  }
}

export function npPageText(page: KmPage): string {
  const parts = [page.lead || page.summary, ...page.blocks.map(blockPlain)];
  return parts.filter(Boolean).join("\n\n");
}
