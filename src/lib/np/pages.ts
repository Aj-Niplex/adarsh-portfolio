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

const NP_PAGES: KmPage[] = [
  {
    path: "overview",
    title: "Overview & Design",
    summary: "AMOLED-first interface, native typography controls, mobile PWA layout and zero-key Guest Mode.",
    lead: "NiPlex Play is a study-first, ad-free YouTube web client and PWA built with Next.js 14, pure AMOLED blacks, an optional BYOK AI assistant (Ishani) and a non-monetary Lux learning economy.",
    group: "Product",
    updated: "2026-12-22",
    seeAlsoIds: ["player-and-rvx", "ishani-ai", "lux-economy", "changelog"],
    keywords: ["overview", "amoled", "pwa", "fonts", "font scale", "festive", "guest mode", "design", "ui"],
    blocks: [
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
          ["Typography controls", "Native App Font selector (`Roboto`, `Inter`, `System`, `Serif`, `Mono`) and Text Size scale (`85%` to `125%`) in Settings → Appearance."],
          ["Festive Mode", "Optional Christmas toggle that overlays a pure-vector Santa hat on the header logo without modifying the underlying SVG mark."],
          ["Reduced motion", "Respects `prefers-reduced-motion` across celebrations, transitions and animations."]
        ]
      },
      { t: "h", text: "Works with zero keys" },
      {
        t: "list",
        items: [
          "Open the app and start watching immediately in Guest Mode (`guest-local`). No login, no Supabase project and no AI API key are required.",
          "Zero authenticated server calls are made in Guest Mode, so there are no background 401 errors.",
          "Watch history, subscriptions, playlists, theme choices, typography settings and Lux progress are stored locally in browser `localStorage`.",
          "Offline self-check quizzes, flashcards, study notes and Pomodoro focus blocks work without an AI key."
        ]
      },
      { t: "h", text: "Core stack" },
      {
        t: "table",
        head: ["Layer", "Technology"],
        rows: [
          ["Framework", "Next.js 14 (App Router), React 18, TypeScript, Tailwind CSS"],
          ["Video & metadata", "`youtubei.js` primary client with Piped and Invidious fallbacks"],
          ["Playback enhancements", "SponsorBlock segment skip and Return YouTube Dislike counts"],
          ["AI proxy", "Stateless `/api/ai/proxy` forwarding user-supplied Gemini or OpenAI-compatible keys"],
          ["Optional cloud sync", "User-owned Supabase Auth + Postgres with Row-Level Security (`is_profile_owner`)"]
        ]
      }
    ]
  },
  {
    path: "player-and-rvx",
    title: "Player & RVX Controls",
    summary: "Ad-Free Shield, SponsorBlock, Return YouTube Dislike, A/B Loop, Study Speed Bar and Android YouTube handoff.",
    lead: "Playback controls bring RVX Extended parity to the web player while adding study-focused tools for lectures and long-form videos.",
    group: "Product",
    updated: "2026-12-22",
    seeAlsoIds: ["overview", "feed-and-filters", "reference"],
    keywords: ["player", "rvx", "sponsorblock", "ryd", "dislikes", "ad-free", "miniplayer", "ab loop", "pomodoro", "android"],
    blocks: [
      { t: "h", text: "RVX parity on the web" },
      {
        t: "list",
        items: [
          "**Ad-Free Shield**: locked ON by default across the feed and watch page.",
          "**SponsorBlock**: skips sponsor reads, intros, outros, self-promo and interaction reminders automatically based on category toggles.",
          "**Return YouTube Dislike**: restores community dislike counts beside the like button.",
          "**Ambient Mode**: subtle colour glow behind the video player that can be toggled off on AMOLED screens.",
          "**Floating MiniPlayer**: keeps playback pinned while browsing the feed, subscriptions or library."
        ]
      },
      { t: "h", text: "Study playback tools" },
      {
        t: "kv",
        rows: [
          ["A/B Loop", "Mark a start and end timestamp to repeat a single derivation, formula or language clip."],
          ["Study Speed Bar", "Quick playback speed presets tailored for lectures and revision."],
          ["Pomodoro Focus", "Built-in focus timer (`25m` / `50m`) wired into the Lux economy."],
          ["Sticky Mobile Player", "CSS Grid layout keeps the mobile `/watch` player pinned at `y=56px` while scrolling notes, comments or Ishani."],
          ["Audio-Only Mode", "Listen to lectures or podcasts without rendering video frames."]
        ]
      },
      { t: "h", text: "Android Open in YouTube handoff" },
      {
        t: "p",
        text: "On Android devices, the watch page includes an **Open in YouTube** handoff that launches the current video and timestamp in an external client via Android intent."
      },
      {
        t: "list",
        items: [
          "Defaults to `app.rvx.android.youtube` for RVX Extended users.",
          "Supports a gated `rvxPackageName` override in Settings for stock YouTube or alternative ReVanced package IDs."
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
    updated: "2026-12-22",
    seeAlsoIds: ["player-and-rvx", "ishani-ai"],
    keywords: ["feed", "filters", "shorts", "decision model", "spam", "clickbait", "cooldown", "pagination"],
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
          ["4-hour AI Feed cooldown", "Prevents constant feed regeneration and keeps API token spend predictable."],
          ["BS / Spam / Fraud pills", "Optional Decision Model labels highlight clickbait, engagement bait or misleading claims directly on video cards."],
          ["Watched-video guarantee", "Videos already in your watch history are never hidden by automated filters."]
        ]
      },
      {
        t: "note",
        text: "AI Feed curation and Decision Model labels are strictly optional and only run when you supply your own API key in Settings."
      }
    ]
  },
  {
    path: "ishani-ai",
    title: "Ishani AI & WatchGuard",
    summary: "BYOK AI assistant with 6 categorized client tools, WatchGuard secret scanning, zoomable diagrams and plain-text TTS.",
    lead: "Ishani lives in the center of the mobile bottom bar and inside the watch page. You bring your own Gemini or OpenAI-compatible key; the server acts only as a stateless proxy and never stores or logs keys.",
    group: "AI & Economy",
    updated: "2026-12-22",
    seeAlsoIds: ["overview", "lux-economy", "accounts-and-profiles"],
    keywords: ["ishani", "ai", "byok", "watchguard", "tools", "gemini", "tts", "mermaid", "svg", "zoom", "markdown"],
    blocks: [
      { t: "h", text: "BYOK architecture & privacy" },
      {
        t: "list",
        items: [
          "Supports a **Google Gemini API key** or any **OpenAI-compatible endpoint** (custom base URL, key and model).",
          "Keys are stored only in your browser's `localStorage` and forwarded per request through `/api/ai/proxy`.",
          "The proxy is stateless: it does not persist prompts, replies or credentials to any database or log."
        ]
      },
      { t: "h", text: "WatchGuard secret scanner" },
      {
        t: "p",
        text: "Before any prompt or tool call leaves the client, WatchGuard runs `scanForSecrets()` on user text and `scanToolArgumentsForSecrets()` on structured tool arguments to catch accidental API keys, bearer tokens or private credentials."
      },
      { t: "h", text: "On-demand categorized tools" },
      {
        t: "p",
        text: "Instead of dumping full documentation and settings JSON into every prompt, Ishani loads scoped client-side tools on demand across six categories, running up to 3 tool rounds per message with compact **Tool Trace** pills."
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
        t: "note",
        text: "Ishani never auto-spends Lux and never auto-applies a profession switch. Purchases and guarded settings always appear as explicit user-confirmed action cards."
      },
      { t: "h", text: "Rich Markdown, diagrams & TTS" },
      {
        t: "kv",
        rows: [
          ["Chat fallback chain", "`gemini-3.5-flash-lite` → `gemini-3.1-flash-lite` → `gemini-3.6-flash` → `gemini-3.8-flash` → `gemini-2.5-flash-lite`."],
          ["Formatting", "Allowlisted inline tokens, `:::sources` and `[^1]` footnotes, callouts and tables with one-tap TSV or Markdown copy."],
          ["Zoomable diagrams", "Mermaid diagrams and sanitized SVG charts render inside `ZoomableSvgViewport` with 50%–400% zoom, pinch, pan, wheel, double-tap and fullscreen."],
          ["Plain-text TTS", "Strips Markdown before speaking. Fallback chain: `gemini-3.8-flash-lite-tts` → `gemini-3.8-flash-tts` → `gemini-3.1-flash-tts-preview` → offline Device Voice, with an ephemeral RAM-only audio cache and pause/resume."]
        ]
      }
    ]
  },
  {
    path: "lux-economy",
    title: "Lux Economy & Weekly Inspection",
    summary: "Non-monetary learning currency with hard-mode student caps, 14-day FIFO expiry, Weekly Inspection and a 31-perk Marketplace.",
    lead: "Lux is an in-app learning currency with zero real money and zero pay-to-win. It rewards active recall over passive watching, expires unused lots after 14 days and resets weekly cycles every Sunday at 00:00 IST.",
    group: "AI & Economy",
    updated: "2026-12-22",
    seeAlsoIds: ["ishani-ai", "overview", "reference"],
    keywords: ["lux", "economy", "student", "hard mode", "fifo", "expiry", "weekly inspection", "marketplace", "badges", "rank", "ist"],
    blocks: [
      { t: "h", text: "Student hard mode vs standard mode" },
      {
        t: "table",
        head: ["Rule", "Student (`student_hard`)", "Standard (`standard`)"],
        rows: [
          ["Passive watch cap", "`18 Lux/day` (1/5m first 60m, 1/10m 61–120m)", "`54 Lux/day`"],
          ["Active study cap", "`150 Lux/day`", "`250 Lux/day`"],
          ["Lesson completion", "`+50 Lux`", "`+40 Lux`"],
          ["Watch history delete", "`15 Lux` per item (or 1 History Delete Pass); `60 Lux` clear all", "Free"],
          ["Profession switch", "`200 Lux` fee to leave Student; max `2/week` across all professions", "Max `2/week` across all professions"]
        ]
      },
      { t: "h", text: "Active learning payouts" },
      {
        t: "kv",
        rows: [
          ["AI Video Quiz", "`+30` / `+45` / `+55 Lux` by difficulty and score."],
          ["Zero-Key Self-Check Quiz", "`+15` / `+20` / `+25 Lux` (works completely offline without an AI key)."],
          ["Flashcards", "`+15` / `+20 Lux` per completed recall set."],
          ["Concept Map & Study Notes", "`+10 Lux` for concept maps, `+12 Lux` for structured study notes."],
          ["Pomodoro Focus Block", "`+20` / `+45 Lux` for completed focus sessions."],
          ["Daily Check-In", "`3 / 5 / 7 / 10 / 12 Lux` gated on 10m watch, 1 quiz or 3 flashcards."]
        ]
      },
      { t: "h", text: "14-day rolling FIFO expiry & IST reset" },
      {
        t: "list",
        items: [
          "Every earned Lux lot expires **14 days** after it is earned (for example, earned Dec 7 expires Dec 21).",
          "Spending drains the soonest-expiring lots first (**FIFO**), so active learners do not lose currency while using the Marketplace.",
          "Your **Rank** is based on lifetime earned progress and never drops when lots expire.",
          "The `/rewards` page highlights an `Expiring in <=3d` pill and a collapsible expiry schedule.",
          "All weekly caps, badges, inspection windows and profession-switch counters reset together on **Sunday 00:00 IST (`UTC+05:30`)**."
        ]
      },
      { t: "h", text: "Weekly Clean-History Inspection" },
      {
        t: "p",
        text: "Each Sunday cycle evaluates your non-music watch history against two thresholds: **>=80% History Quality** and **>=80% Lesson Completion**. Music videos are excluded from the quality ratio."
      },
      {
        t: "table",
        head: ["Tier", "Payout & bonus"],
        rows: [
          ["Scholar Pass", "`+80 Lux` + Streak Freeze eligibility"],
          ["Honors", "`+150 Lux` + Streak Freeze + multiplier"],
          ["Valedictorian", "`+250 Lux` + Streak Freeze + 7-day multiplier"]
        ]
      },
      {
        t: "p",
        text: "Below 80%, the inspection shows zero-shaming coaching feedback on which habits held back the score rather than punishing the balance."
      },
      { t: "h", text: "Progression & 31-perk Marketplace" },
      {
        t: "list",
        items: [
          "**5-tier Rank Ladder**: `Curious` → `Apprentice` → `Scholar` → `Luminary` → `Archon`.",
          "**8 Trophy Case badges**, **Daily Trio + Chest**, **Weekend Study Sprint** (`+90 Lux` + 1 Streak Freeze) and a **Quiz-Gated Scholar Capsule** replacing passive luck spins.",
          "**31-perk Marketplace**: 12 `data-lux-theme` AMOLED colour palettes, utility passes (Streak Freeze, History Delete Pass), identity badges and previewable celebration effects (`Test FX`)."
        ]
      }
    ]
  },
  {
    path: "accounts-and-profiles",
    title: "Guest Mode & Cloud Profiles",
    summary: "Local-first Guest Mode with zero 401s, plus optional Netflix-style multi-profile cloud sync via your own Supabase project.",
    lead: "Every core feature runs locally in your browser without an account. Cloud sync is strictly opt-in and designed around user-owned Supabase databases with Row-Level Security.",
    group: "Accounts & Hosting",
    updated: "2026-12-22",
    seeAlsoIds: ["self-hosting", "overview"],
    keywords: ["guest", "profiles", "supabase", "rls", "sync", "localstorage", "accounts", "privacy"],
    blocks: [
      { t: "h", text: "Two operating modes" },
      {
        t: "table",
        head: ["Aspect", "Guest Mode (`guest-local`)", "Cloud Profiles (Supabase)"],
        rows: [
          ["Setup required", "None — works immediately", "Sign in on a Supabase-connected deployment"],
          ["Where data lives", "Browser `localStorage`", "Postgres tables scoped by `is_profile_owner` RLS"],
          ["Multi-profile support", "Single local profile", "Netflix-style profile switcher per account"],
          ["Server token sync", "Skipped cleanly (zero 401s)", "`/api/tokens/sync` and `/api/rewards/inspection`"],
          ["API keys", "Local only", "Still local only — AI keys are never synced to Supabase"]
        ]
      },
      { t: "h", text: "Security model" },
      {
        t: "list",
        items: [
          "No `service_role` key is used in client or normal user API routes.",
          "Database tables enforce Supabase Row-Level Security (`is_profile_owner`) so one user cannot read or mutate another profile's history, settings or Lux ledger.",
          "Deleting watch history or clearing local data takes effect immediately in browser storage."
        ]
      }
    ]
  },
  {
    path: "self-hosting",
    title: "Self-Hosting & License",
    summary: "Run NiPlex Play locally on port 2112 and review the Source-Available Non-Commercial & Personal Self-Hosting License.",
    lead: "NiPlex Play is source-available, not open-source or MIT. Personal local self-hosting is free; public, shared or commercial deployments require written permission.",
    group: "Accounts & Hosting",
    updated: "2026-12-22",
    seeAlsoIds: ["accounts-and-profiles", "reference"],
    keywords: ["self-hosting", "license", "source-available", "terms", "install", "port 2112", "env", "clone"],
    blocks: [
      { t: "h", text: "Run locally in three steps" },
      {
        t: "steps",
        items: [
          { title: "Clone the public repository", body: "Pull `https://github.com/Aj-Niplex/niplex-play` with Git." },
          { title: "Install dependencies", body: "Run `npm install` (Node.js 18+ recommended)." },
          { title: "Start the dev server", body: "Run `npm run dev` and open `http://localhost:2112`." }
        ]
      },
      {
        t: "code",
        label: "Local quick start",
        text: "git clone https://github.com/Aj-Niplex/niplex-play.git\ncd niplex-play\nnpm install\nnpm run dev\n# Opens on http://localhost:2112"
      },
      { t: "h", text: "Optional environment variables" },
      {
        t: "p",
        text: "You do not need any `.env.local` file to use NiPlex Play in Guest Mode or with BYOK Ishani. Only add Supabase variables if you want multi-device cloud profiles:"
      },
      {
        t: "code",
        label: ".env.local (optional)",
        text: "NEXT_PUBLIC_SUPABASE_URL=https://your-project.supabase.co\nNEXT_PUBLIC_SUPABASE_ANON_KEY=your-anon-key"
      },
      { t: "h", text: "License terms (v1.0)" },
      {
        t: "kv",
        rows: [
          ["License type", "Source-Available Non-Commercial & Personal Self-Hosting License (v1.0) — not MIT and not OSI open-source."],
          ["Allowed for free", "Reading the source, learning from it and running a private personal instance for yourself."],
          ["Not allowed without permission", "Public or shared third-party hosting, commercial SaaS redistribution, paid wrappers or removing license notices."],
          ["Full terms & enquiries", "Published at `https://niplex-play.vercel.app/selfhost/terms`. Written permission requests: `aj-niplex@proton.me`."]
        ]
      }
    ]
  },
  {
    path: "changelog",
    title: "Version History & Changelog",
    summary: "Versioned release timeline from v1.0.0 through v1.3.1, tracking every major feature and fix shipped in NiPlex Play.",
    lead: "NiPlex Play's first public source-available release (v1.0.0) launched on December 21, 2026. Below is the versioned release timeline so visitors and the site AI can verify when each capability shipped.",
    group: "Accounts & Hosting",
    updated: "2026-12-23",
    seeAlsoIds: ["overview", "ishani-ai", "lux-economy", "self-hosting"],
    keywords: ["changelog", "version", "history", "releases", "commits", "first version", "v1.0.0", "v1.1.0", "v1.2.0", "v1.3.0", "v1.3.1", "timeline", "when"],
    blocks: [
      { t: "h", text: "Release summary" },
      {
        t: "table",
        head: ["Version", "Date (UTC)", "Headline"],
        rows: [
          ["`v1.3.1`", "2026-12-23", "Production Mermaid CSP fix, Markdown highlight & diagram scroll polish, privacy scrub and background audio upgrades"],
          ["`v1.3.0`", "2026-12-22", "Categorized Ishani AI tools, 14-day FIFO Lux expiry, Sunday IST resets, native font controls, zoomable diagrams & Festive Mode"],
          ["`v1.2.0`", "2026-12-22", "Lux coin & hard-mode student economy, AI + zero-key quizzes, Weekly Clean-History Inspection and rich Ishani chat/TTS"],
          ["`v1.1.0`", "2026-12-22", "AMOLED-first UI upgrade, P0 player/a11y/security fixes, 512px vector SVG brand logo and initial Ishani Gemini TTS"],
          ["`v1.0.0`", "2026-12-21", "Initial public source-available release: ad-free Next.js 14 YouTube PWA, Guest Mode, SponsorBlock, RYD and stateless BYOK AI proxy"]
        ]
      },
      { t: "h", text: "Detailed release notes" },
      {
        t: "entries",
        items: [
          {
            anchor: "v1-3-1",
            title: "v1.3.1 — Production Diagrams, Privacy Hardening & Background Audio (2026-12-23)",
            body: "Allowed Mermaid CDN origins in production CSP headers so Mermaid architecture diagrams render reliably; added `black` highlight support and unwrapped backtick-escaped inline formatting tokens in Ishani responses; improved vertical scrolling for tall Mermaid flowcharts; scrubbed custom gateway hostnames from Ishani status prompts; and hardened audio-only / background playback across the watch player and floating mini-player."
          },
          {
            anchor: "v1-3-0",
            title: "v1.3.0 — Categorized Ishani Tools, FIFO Lux & Native Typography (2026-12-22)",
            body: "Shipped 6 on-demand Ishani AI tool categories (`docs`, `settings`, `lux`, `video`, `library`, `nav`) with Tool Trace pills and inline user-confirmed Marketplace/settings action cards; added 14-day rolling FIFO Lux expiry and unified Sunday 00:00 IST resets; enforced `200 Lux` / `2/week` profession-switch guardrails and student watch-history delete fees; expanded the Marketplace to 31 perks with 12 `data-lux-theme` palettes and `Test FX`; added native App Font (`Roboto`, `Inter`, `System`, `Serif`, `Mono`) & Text Size (`85%–125%`) controls; added `ZoomableSvgViewport` pinch/pan/zoom/fullscreen for Mermaid and SVG charts; and introduced optional Christmas Festive Mode."
          },
          {
            anchor: "v1-2-0",
            title: "v1.2.0 — Lux Economy & Weekly Clean-History Inspection (2026-12-22)",
            body: "Rebranded Tokens to Lux with a 512px vector coin icon; launched Hard-Mode Student Economy (`18 Lux/d` passive cap, `150 Lux/d` active cap), AI + zero-key self-check quizzes, flashcards and Pomodoro payouts; added Weekly Clean-History Inspection (`>=80%` quality & completion tiers); added `/api/tokens/sync` and `/api/rewards/inspection` with zero Guest Mode 401s; and upgraded Ishani with rich formatting, sources, copy and TTS pause/resume."
          },
          {
            anchor: "v1-1-0",
            title: "v1.1.0 — AMOLED UI Upgrade, P0 Fixes & Initial Gemini TTS (2026-12-22)",
            body: "Adopted pure `#000000` AMOLED defaults, `viewportFit: 'cover'` mobile layout and CSS Grid sticky `/watch` player; fixed false red `LIVE` badges on VODs, replaced regex SVG checks with a strict `DOMParser` allowlist sanitizer, and modularized Watch, Player, Ishani and Settings views; published the official 512px vector SVG logo and `agents.md` guide; and added initial Ishani Gemini TTS Listen/Auto-Speak, Mermaid/SVG/Callout/Math rendering and configurable Server/Browser chat history."
          },
          {
            anchor: "v1-0-0",
            title: "v1.0.0 — Initial Public Source-Available Release (2026-12-21)",
            body: "Launched the first version of NiPlex Play under the Source-Available Non-Commercial & Personal Self-Hosting License (v1.0). Included Next.js 14 App Router UI, `youtubei.js` primary playback with Piped/Invidious fallbacks, Ad-Free Shield, SponsorBlock, Return YouTube Dislike, zero-key Guest Mode (`guest-local`), optional Supabase RLS cloud profiles, stateless `/api/ai/proxy` BYOK relay, initial Token Vault gamification and PWA support."
          }
        ]
      }
    ]
  },
  {
    path: "reference",
    title: "Routes, APIs & Boundaries",
    summary: "App routes, backend API endpoints, keyboard shortcuts and explicit system boundaries.",
    lead: "A compact reference of where everything lives in NiPlex Play and what the client intentionally does not do.",
    group: "Accounts & Hosting",
    updated: "2026-12-22",
    seeAlsoIds: ["overview", "player-and-rvx", "self-hosting", "changelog"],
    keywords: ["reference", "routes", "api", "shortcuts", "boundaries", "limits"],
    blocks: [
      { t: "h", text: "App routes" },
      {
        t: "table",
        head: ["Route", "Purpose"],
        rows: [
          ["`/`", "Home feed with filters, Load More pagination and optional AI Feed / Decision Model pills."],
          ["`/watch?v=<id>`", "Sticky AMOLED video player, SponsorBlock, RYD, A/B Loop, Pomodoro and video-aware Ishani."],
          ["`/ishani`", "Full-screen Ishani AI chat hub with Tool Trace pills, Mermaid/SVG zoom and TTS."],
          ["`/rewards`", "Lux balance, 14-day FIFO expiry schedule, Rank ladder, Trophy Case, Weekly Inspection and 31-perk Marketplace."],
          ["`/library`", "Watch history (with student delete fee guardrails), subscriptions, playlists and study notes."],
          ["`/settings`", "Appearance (fonts, scale, themes, Festive Mode), RVX & player options, BYOK AI keys and Profession settings."],
          ["`/docs`", "In-app documentation hub covering the same topics."],
          ["`/selfhost/terms`", "Full Source-Available Non-Commercial & Personal Self-Hosting License (v1.0)."]
        ]
      },
      { t: "h", text: "Server API routes" },
      {
        t: "table",
        head: ["Endpoint", "Behaviour"],
        rows: [
          ["`/api/ai/proxy`", "Stateless proxy forwarding user-supplied Gemini or OpenAI-compatible requests; never logs or stores keys."],
          ["`/api/tokens/sync`", "Syncs Lux ledger and 14-day FIFO lots for authenticated Supabase profiles (never called in Guest Mode)."],
          ["`/api/rewards/inspection`", "Computes and records Sunday 00:00 IST Weekly Clean-History Inspection tiers for signed-in profiles."]
        ]
      },
      { t: "h", text: "Boundaries" },
      {
        t: "list",
        items: [
          "NiPlex Play is a web client for public YouTube media via `youtubei.js` and public fallbacks; it does not host or re-encode video files.",
          "It is source-available for personal self-hosting, not an open-source MIT project.",
          "AI features require your own API key (Gemini or OpenAI-compatible); no free shared server key is bundled.",
          "Lux has zero cash value, cannot be bought or traded, and cannot be transferred between users.",
          "Upstream YouTube, Piped, Invidious, SponsorBlock or Return YouTube Dislike changes can affect playback or counts until updated."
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
