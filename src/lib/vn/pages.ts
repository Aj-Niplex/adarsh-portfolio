import type { Block, KmPage } from "@/lib/km/types";

export const VN_BASE = "/projects/vanshi";

export function vnUrl(path: string) {
  return path ? VN_BASE + "/" + path : VN_BASE;
}

export const VN_CHAPTERS: { title: string; paths: string[] }[] = [
  {
    title: "Overview",
    paths: ["overview", "architecture", "hinglish-and-dictation"]
  },
  {
    title: "Android Client",
    paths: ["android-app", "compatibility"]
  },
  {
    title: "Deployment & Reference",
    paths: ["self-hosting", "custom-gateways", "api-reference", "brand-and-privacy"]
  }
];

const VN_PAGES: KmPage[] = [
  {
    path: "overview",
    title: "Overview",
    summary: "Self-hosted, multi-user Android voice dictation with English and Hinglish code-switching, per-app tone profiles, and strict tenant privacy.",
    lead: "Vanshi (com.niplex.vanshi) is a self-hosted Android voice-dictation assistant built with Kotlin, Jetpack Compose, and a lightweight Python FastAPI backend. It pairs a floating overlay control over any keyboard with app-aware formatting, hybrid voice snippets, and isolated per-user storage.",
    group: "Overview",
    updated: "2026-12-30",
    seeAlsoIds: ["architecture", "android-app", "self-hosting", "brand-and-privacy"],
    keywords: ["vanshi", "overview", "alpha", "hinglish", "voice dictation", "android", "wispbyte", "apache"],
    blocks: [
      {
        t: "note",
        text: "Release stage: Alpha v0.1. Core workflows are functional, though occasional defects and interface revisions should be expected. The source repository (Aj-Niplex/vanshi) is private during Alpha and planned for public release under the Apache License 2.0 following Beta v1."
      },
      { t: "h", text: "Problem statement" },
      {
        t: "p",
        text: "Typing long bilingual messages on mobile keyboards is slow, and most commercial dictation services retain personal dictionaries, style rules, and voice histories on third-party infrastructure. Few handle Indian English, Roman Hinglish, and context-specific tone transitions (for example, chat versus email versus structured notes) reliably."
      },
      {
        t: "p",
        text: "Vanshi separates the client and inference gateway cleanly. A native Android application handles audio capture, overlay interaction, and non-destructive text insertion. All transcription and formatting execute through a backend instance you control, authenticating each device with a scoped `vsh_` client key rather than upstream provider credentials."
      },
      { t: "h", text: "Key capabilities" },
      {
        t: "list",
        items: [
          "**Multi-user privacy isolation**: Every device authenticates with an independent `vsh_` key backed by strict SQLite tenant scoping (`api_key_id`). The Owner Admin Console exposes aggregate telemetry and key lifecycle controls only—never transcripts, dictionary entries, snippets, or prompts.",
          "**First-run Setup Wizard**: Deploy on any Python 3.12+ host (including Wispbyte) and configure the Admin password, required Groq and Gemini API keys (with direct generation links below each input), and your first phone key directly in the browser.",
          "**English and Hinglish code-switching**: Defaults to natural Roman Hinglish with per-app switches for Devanagari (preserving Roman script for URLs, emails, and identifiers) and English-only output.",
          "**Per-app tone profiles and rolling context**: Matches formatting style to the active Android package (WhatsApp, Gmail, Obsidian, Telegram, Slack, or custom packages) and connects recent dictations within a configurable TTL.",
          "**Hybrid voice snippets and Auto-Learn**: Exact triggers remain verbatim behind nonce placeholders; fuzzy triggers guide phrasing naturally. A 20-second post-insertion edit watcher queues dictionary suggestions for explicit review.",
          "**Zero-build maintenance**: End users install the official pre-signed APK provided by NiPlex and connect it to their backend—no Android toolchain or keystore management is required."
        ]
      },
      { t: "h", text: "Technology stack" },
      {
        t: "table",
        head: ["Component", "Technology", "Responsibility"],
        rows: [
          ["Android client", "Kotlin, Jetpack Compose (`minSdk 28`, `targetSdk 35`)", "Floating bubble overlay, audio capture, safe cursor insertion, six settings/history screens"],
          ["Backend API", "Python 3.12+ / 3.14, FastAPI, SQLite WAL", "Multi-tenant gateway, Setup Wizard, quotas, encrypted secrets, Admin Console"],
          ["Primary STT", "Groq `whisper-large-v3-turbo`", "Low-latency transcription with package-first prompt biasing and hallucination filtering"],
          ["Fallback STT", "Google `gemini-transcribe-1` (`v1beta`)", "Verbatim fallback (`store=False`) with inline base64 or cleaned-up Files API uploads"],
          ["Formatter LLM", "Gemini Interactions API (`gemini-3.5-flash-lite`)", "Hinglish rules, snippet protection, per-app tone profiles, rolling context, command mode"],
          ["Hosted web UI", "Zero-build ES modules", "First-run Setup Wizard, Owner Admin Console (`#/admin`), optional APK download (`#/download`)"]
        ]
      },
      { t: "h", text: "Documentation layout" },
      {
        t: "kv",
        rows: [
          ["Portfolio documentation", "This portal hosts all architectural guides, deployment instructions, API specifications, and brand references."],
          ["Self-hosted web surface", "The backend web UI stays intentionally minimal: Setup Wizard, Admin Console, and optional password-protected APK download."],
          ["Source & license", "`Aj-Niplex/vanshi` — private during Alpha; planned Apache License 2.0 release after Beta v1."]
        ]
      }
    ]
  },
  {
    path: "architecture",
    title: "Architecture & Pipeline",
    summary: "End-to-end audio-to-text pipeline from Android capture through validation, STT fallback, snippet shielding, formatting, and SQLite WAL persistence.",
    lead: "Every dictation request executes through a deterministic, resource-conscious pipeline engineered for single-worker self-hosting (~80–120 MB idle RSS, 256–512 MB+ RAM, SQLite WAL).",
    group: "Overview",
    updated: "2026-12-30",
    seeAlsoIds: ["overview", "hinglish-and-dictation", "api-reference", "custom-gateways"],
    keywords: ["architecture", "pipeline", "diagram", "mermaid", "sqlite", "wal", "groq", "gemini", "httpx", "dictate"],
    blocks: [
      { t: "h", text: "Request flow" },
      {
        t: "mermaid",
        code: `flowchart TD
  A["Android Client (com.niplex.vanshi)"] -->|"M4A mono 48 kbps + X-API-Key: vsh_..."| B["FastAPI Backend"]
  B --> C{"Validate audio <= 25 MB & magic bytes"}
  C -->|"Invalid / unsupported PCM"| X["415 / 400 (no quota charged)"]
  C -->|"Valid audio"| D["Pooled httpx -> Groq whisper-large-v3-turbo"]
  D -->|"Timeout / 429 / fallback"| E["Gemini Transcribe 1 (v1beta, verbatim, store=False)"]
  D --> F["Hallucination & loop filter"]
  E --> F
  F --> G["Hybrid Snippets ([[SNIP_i_nonce]] shield)"]
  G --> H["Tenant Context (dictionary + profile v2 + TTL turns + cursor)"]
  H --> I["Gemini Interactions Formatter (tone / Hinglish / command)"]
  I --> J["Restore exact snippets + sanitize output"]
  J --> K["SQLite WAL History + Aggregate Telemetry"]
  J -->|"Formatted text"| A`
      },
      { t: "h", text: "Dictation pipeline stages (POST /v1/dictate)" },
      {
        t: "steps",
        items: [
          {
            title: "Pre-quota validation",
            body: "Form fields and audio payloads (`<= 25 MB`) are validated before charging RPM or RPD quota. Temporary files are unconditionally removed in a `finally` block."
          },
          {
            title: "Magic-byte format detection",
            body: "Determines actual audio MIME type from file headers rather than filenames. Unsupported raw formats (`alaw`, `mulaw`, bare `l16`) return `415`; `aac`, `opus`, `aiff`, and `l16;rate` route directly to Gemini Transcribe 1."
          },
          {
            title: "Provider credential resolution",
            body: "Resolves optional per-tenant Fernet-encrypted Groq or Gemini overrides first, otherwise uses the shared server credentials configured via environment variables or the first-run Setup Wizard."
          },
          {
            title: "Primary STT and resilient fallback",
            body: "Uploads audio over a pooled `httpx.AsyncClient` to Groq `whisper-large-v3-turbo` with a package-first prompt bias (`<= 800` chars). Applies reason-aware cooldowns (respecting `fallback_on_groq_auth=false`) and falls back to `gemini-transcribe-1` (`v1beta`, `mode={\"type\":\"verbatim\"}`, `store=False`, inline base64 `< 15 MB` or Files API with guaranteed `finally` deletion `>= 15 MB`)."
          },
          {
            title: "Silence and hallucination filtering",
            body: "Transcripts pass through `app/hallucinations.py` to remove known Whisper phantom loops and silence artifacts. Filtered clips skip formatting and history storage and record `latency_ms=0`."
          },
          {
            title: "Hybrid snippet protection",
            body: "Longest-match exact triggers are replaced with nonce placeholders (`[[SNIP_i_nonce]]`) before LLM formatting, honouring `case_sensitive` flags. Fuzzy Hinglish hints are supplied as contextual guidance."
          },
          {
            title: "Tenant context assembly",
            body: "Combines package-first dictionary entries, schema v2 profile parameters (`formality`, `punctuation_style`, `emoji_policy`, `hinglish_mode`, `thinking_level`), recent turns within `context_ttl_minutes`, and optional `cursor_context` (gated by `profile.use_cursor_context`)."
          },
          {
            title: "LLM formatting and degradation guard",
            body: "Invokes the Gemini Interactions API (`v1` GA or `v1beta` `*-latest`), automatically promoting `thinking_level` `'minimal'` to `'low'` on `gemini-4-*`. Supports command mode with fenced `<selected_text>`, strips reasoning tags or wrapping fences, and returns degraded `200 OK` raw text on upstream failure so user speech is not lost."
          },
          {
            title: "Restoration, persistence, and retention",
            body: "Restores exact snippets verbatim, writes History, increments term/snippet usage counters, enforces `history_retention_days`, and logs aggregate daily telemetry without content."
          }
        ]
      },
      { t: "h", text: "Runtime guardrails" },
      {
        t: "kv",
        rows: [
          ["Android 14+ microphone FGS", "Declares `FOREGROUND_SERVICE_MICROPHONE` and `foregroundServiceType=\"microphone\"` to satisfy API 34+ background capture rules."],
          ["Android 15+ overlay gate", "Confirms the floating overlay is visibly attached before starting the microphone foreground service."],
          ["Non-destructive insertion", "Splices into `node.text` at `textSelectionStart/End`, falls back to `450 ms` `ACTION_PASTE` with clipboard save/restore, then clipboard-only."],
          ["Send-safe Auto-Learn", "Caches the last non-empty field snapshot before chat apps clear the input on Send and skips diffs exceeding a `40%` length change."],
          ["Remote file cleanup", "Deletes Gemini Files API fallback uploads inside `finally` alongside local temporary audio."],
          ["SQLite WAL + to_thread", "Enables `PRAGMA journal_mode=WAL;` and runs synchronous SDK/DB operations via `asyncio.to_thread` so read endpoints stay responsive on low-vCPU hosts."]
        ]
      }
    ]
  },
  {
    path: "hinglish-and-dictation",
    title: "Hinglish, Tone Profiles & Snippets",
    summary: "Language mode behavior, schema v2 per-package tone profiles, placeholder-protected voice snippets, Auto-Learn suggestions, and command mode.",
    lead: "Vanshi models natural bilingual speech patterns—allowing seamless switching between English, Roman Hinglish, Devanagari script, and application-specific formatting rules.",
    group: "Overview",
    updated: "2026-12-30",
    seeAlsoIds: ["architecture", "compatibility", "api-reference"],
    keywords: ["hinglish", "devanagari", "roman", "tone profiles", "snippets", "dictionary", "auto-learn", "command mode", "context"],
    blocks: [
      { t: "h", text: "Language modes" },
      {
        t: "kv",
        rows: [
          ["Roman Hinglish (default)", "Renders Hindi phrases in Latin script for casual chat apps (e.g., *\"Yaar kal subah office mein milte hain, deploy check karna hai.\"*)."],
          ["Devanagari Hinglish", "Outputs Hindi in Devanagari with normalized danda (`।` / `॥`) spacing while preserving **Roman-script invariance** for URLs, email addresses, filenames, and identifiers."],
          ["English only", "Polishes or translates mixed-language dictation into standard English prose."]
        ]
      },
      { t: "h", text: "Per-app tone profiles (schema v2)" },
      {
        t: "p",
        text: "Profiles bind formatting parameters to an Android package name, falling back to `default` when no package-specific rule exists."
      },
      {
        t: "table",
        head: ["Field", "Description"],
        rows: [
          ["`package_name`", "Target Android package (e.g., `com.whatsapp`, `com.google.android.gm`, `md.obsidian`, or `default`)."],
          ["`hinglish_mode`", "`roman`, `devanagari`, or `english`."],
          ["`formality`", "Output register: casual, balanced, or formal."],
          ["`punctuation_style`", "Minimal, standard, or strict punctuation control."],
          ["`emoji_policy`", "Keep, minimal, or none."],
          ["`context_ttl_minutes`", "Window during which prior dictations inform follow-up sentences."],
          ["`use_cursor_context`", "Controls whether nearby non-sensitive text is attached for smooth mid-sentence splicing."],
          ["`model` / `thinking_level`", "Per-package Gemini model override and thinking budget (`gemini-4-*` promotes `'minimal'` to `'low'`)."]
        ]
      },
      { t: "h", text: "Hybrid voice snippets" },
      {
        t: "list",
        items: [
          "**Exact snippets**: Longest-match triggers are shielded inside `[[SNIP_i_nonce]]` tokens before LLM formatting and restored verbatim afterward. Ideal for email addresses, mailing details, links, and standard boilerplate. Supports `case_sensitive` matching.",
          "**Fuzzy snippets**: Lightweight phrasing hints supplied to the formatter so expansions integrate naturally into surrounding grammar.",
          "**Authoring guidance**: Prefer distinctive multi-word triggers rather than common single words (such as `next` or `okay`) to avoid accidental expansion."
        ]
      },
      { t: "h", text: "Quick reformat, command mode, and Auto-Learn" },
      {
        t: "list",
        items: [
          "**Zero-STT reformatting (`POST /v1/history/{id}/reformat`)**: Re-renders any history entry as `shorter`, `formal`, `bullets`, or `raw` without re-uploading audio (`raw` bypasses the LLM entirely).",
          "**Command mode (`mode=\"command\"`)**: Wraps highlighted text inside fenced `<selected_text>` tags so spoken instructions apply directly to the selection.",
          "**Self-correction handling**: Mid-sentence revisions (e.g., *\"schedule it Tuesday, actually Wednesday\"*) resolve to the final stated intent.",
          "**Auto-Learn review queue**: Monitors user edits for 20 seconds post-insertion and proposes personal dictionary additions for explicit confirmation—never auto-mutating the dictionary silently."
        ]
      }
    ]
  },
  {
    path: "android-app",
    title: "Android App & Setup",
    summary: "Installing the official pre-signed APK, configuring permissions, connecting to your backend, daily gestures, and native Compose screens.",
    lead: "The Vanshi Android client (com.niplex.vanshi) targets Android 9 through 15 (minSdk 28, targetSdk 35) with native Jetpack Compose UI and Android Keystore + Tink credential encryption.",
    group: "Android Client",
    updated: "2026-12-30",
    seeAlsoIds: ["compatibility", "overview", "self-hosting", "brand-and-privacy"],
    keywords: ["apk", "sideload", "permissions", "restricted settings", "accessibility", "gestures", "retry queue", "compose", "undo"],
    blocks: [
      { t: "h", text: "1. Install the official pre-signed APK" },
      {
        t: "list",
        items: [
          "End users and self-hosters **never need to build or sign the APK**. NiPlex signs and publishes the official release artifact.",
          "Download the pre-signed APK from the distribution link provided to you (password-protected during Alpha, with progressive `5 min` → `30 min` per-IP lockout on failed attempts).",
          "Enable installation from unknown sources if Android prompts during sideloading.",
          "All official releases share the same NiPlex signing key so upgrades install in place without clearing local app configuration."
        ]
      },
      { t: "h", text: "2. Configure required permissions" },
      {
        t: "table",
        head: ["Permission", "Purpose", "Platform note"],
        rows: [
          ["Microphone (`RECORD_AUDIO`)", "Captures mono M4A/AAC clips (48 kbps, 16 kHz w/ 44.1 kHz fallback)", "Android 14+ mic FGS"],
          ["Display Over Other Apps", "Renders the floating control above Gboard or Samsung Keyboard", "Required on Android 15+ before capture"],
          ["Accessibility Service", "Detects the active app package, hides in banking apps, splices text, tracks 20s edits", "See Restricted Settings note below"],
          ["Notifications", "Displays the active recording foreground notification", "Android 13+ runtime permission"],
          ["Unrestricted Battery", "Prevents aggressive OEM background killers from stopping the overlay", "Recommended on Xiaomi, Samsung, Vivo, Oppo"]
        ]
      },
      {
        t: "note",
        text: "Android 13+ Restricted Settings: if the Accessibility switch appears disabled after sideloading, open **Settings → Apps → Vanshi → ⋮ → Allow restricted settings**, then return to **Settings → Accessibility → Downloaded apps → Vanshi** and enable **Use Vanshi** (leave Shortcut disabled)."
      },
      {
        t: "note",
        text: "Recovery note: if **Use Vanshi** remains enabled after an update or reboot but stops detecting fields, toggle **Use Vanshi OFF and back ON** in Android Accessibility Settings."
      },
      { t: "h", text: "3. Connect to your backend" },
      {
        t: "steps",
        items: [
          { title: "Retrieve your credentials", body: "Copy your HTTPS backend URL and the `vsh_` client key generated by the Setup Wizard or Owner Admin Console." },
          { title: "Save connection", body: "Open **Settings (Prefs)** inside Vanshi, enter the URL and `vsh_` key, and tap **Save Connection**. Credentials are encrypted on-device with DataStore 1.3.0 and Tink." },
          { title: "Verify health and auth", body: "Open **Setup** and run **Ping /health & /v1/me** to confirm TLS connectivity and authentication." },
          { title: "Enable the overlay", body: "Toggle **Floating Bubble ON** or add the **Vanshi** Quick Settings tile." }
        ]
      },
      { t: "h", text: "4. Interaction model and safeguards" },
      {
        t: "kv",
        rows: [
          ["Tap bubble", "Starts or stops hands-free recording."],
          ["Hold bubble", "Push-to-talk capture; releasing uploads immediately."],
          ["Drag to cancel target", "Discards the current recording locally without uploading."],
          ["Tap in error state", "Retries the most recent failed dictation directly from the overlay."],
          ["6-second Quick Pill", "Floats `Undo · Shorter · Formal · Raw` briefly after insertion for instant revert or zero-STT reformatting."],
          ["On-device silence gate", "Drops overly brief or silent takes via `70 ms` energy windows before upload to conserve STT quota."],
          ["Offline Retry Queue", "Retains failed M4A clips locally under **History → Offline Retry Queue** for manual playback, retry, or deletion."]
        ]
      },
      { t: "h", text: "5. Application screens" },
      {
        t: "list",
        items: [
          "**Setup**: Permission checklist, connectivity/auth check, and floating overlay toggle.",
          "**History**: Searchable dictation log, quick-reformat actions, and local Offline Retry Queue.",
          "**Dictionary**: Personal vocabulary entries and the Auto-Learn approval queue.",
          "**App Profiles**: Per-package tone, script mode, formality, punctuation, emoji policy, model, and context TTL.",
          "**Snippets**: Exact placeholder-shielded triggers and fuzzy expansion hints.",
          "**Settings**: Backend URL, encrypted `vsh_` key, preferred STT, fallback toggles, and retention period."
        ]
      }
    ]
  },
  {
    path: "compatibility",
    title: "App Compatibility & Tips",
    summary: "Verified Android applications, text-insertion fallback hierarchy, IME package resolution, and sensitive-field exclusions.",
    lead: "Text inputs vary significantly across native widgets and embedded WebViews. Vanshi combines a three-tier insertion strategy with strict security exclusions.",
    group: "Android Client",
    updated: "2026-12-30",
    seeAlsoIds: ["android-app", "hinglish-and-dictation", "brand-and-privacy"],
    keywords: ["compatibility", "whatsapp", "gmail", "obsidian", "chrome", "webview", "telegram", "slack", "banking", "upi"],
    blocks: [
      { t: "h", text: "Verified app matrix (Alpha v0.1)" },
      {
        t: "table",
        head: ["Application", "Status", "Behavior"],
        rows: [
          ["WhatsApp", "Good", "Direct cursor splice or `450 ms` paste fallback; Roman Hinglish default."],
          ["Gmail", "Good", "Structured email register with clean paragraph breaks."],
          ["Obsidian", "Good", "Markdown checklists and notes; paste fallback if editors reject `ACTION_SET_TEXT`."],
          ["Chrome WebView", "Fair", "Certain forms restrict `ACTION_SET_TEXT`; clipboard fallback surfaces `Copied — no text box`."],
          ["Telegram", "Good", "Concise chat output preserving existing drafts."],
          ["Slack", "Good", "Clear channel updates; supports custom package profiles."]
        ]
      },
      { t: "h", text: "Three-tier text insertion" },
      {
        t: "steps",
        items: [
          { title: "Direct cursor splice", body: "Reads existing `node.text` and splices at `textSelectionStart` / `textSelectionEnd` so mid-draft dictation never overwrites prior text." },
          { title: "Clipboard paste fallback (450 ms)", body: "Snapshots the current clipboard, executes `ACTION_PASTE`, and restores the previous clipboard content after `450 ms`." },
          { title: "Clipboard-only fallback", body: "Copies formatted text safely when no editable field is reachable and notifies `Copied — no text box`." }
        ]
      },
      { t: "h", text: "Safety exclusions and script handling" },
      {
        t: "list",
        items: [
          "**Sensitive input protection**: Automatically skips password, PIN, and numeric fields and hides the overlay inside blocklisted banking and UPI apps.",
          "**IME-aware resolution**: `ImePackageMatcher` prevents the active keyboard package (Gboard, Samsung Keyboard) from shadowing the foreground application profile.",
          "**Devanagari punctuation**: Normalizes spacing around `।` and `॥` automatically in Devanagari mode.",
          "**Roman-script invariance**: Preserves URLs, email addresses, filenames, and IDs in Latin script regardless of active output mode."
        ]
      }
    ]
  },
  {
    path: "self-hosting",
    title: "Self-Hosting & One-Click Setup",
    summary: "Deploy the lightweight Python backend on Wispbyte (or any Python 3.12+ host) and finish setup in the browser with zero manual env vars.",
    lead: "The Vanshi backend requires only ~80–120 MB idle RSS (256 MB minimum, 512 MB+ comfortable) as a single Uvicorn worker with SQLite WAL. Self-hosters deploy the backend only and finish configuration in a 60-second browser Setup Wizard.",
    group: "Deployment & Reference",
    updated: "2026-12-30",
    seeAlsoIds: ["custom-gateways", "api-reference", "android-app"],
    keywords: ["wispbyte", "deploy", "self-hosting", "setup wizard", "env", "python", "uvicorn", "github_token", "cloudflare tunnel"],
    blocks: [
      { t: "h", text: "1. Fast start — 60-second browser Setup Wizard (recommended)" },
      {
        t: "p",
        text: "You **do not** need to configure environment variables manually to run a fresh server. Deploy the Python backend, open your server URL in a browser, and complete the guided form once:"
      },
      {
        t: "steps",
        items: [
          { title: "Start the backend container", body: "Deploy `Aj-Niplex/vanshi` on Wispbyte (or any Python 3.12+ host) with `PY_FILE=main.py` and `REQUIREMENTS_FILE=requirements.txt`. Leave `PY_PACKAGES` empty." },
          { title: "Open the Setup Wizard", body: "Visit `https://<your-domain>/#/admin`. Fresh instances detect that no credentials exist yet and present the **Configure Your Vanshi Server** wizard automatically." },
          { title: "Enter required API keys", body: "Choose an Admin password (or click **Generate**), then paste your required **Groq** key (`console.groq.com/keys`) and **Gemini** key (`aistudio.google.com/apikey`). Clickable links sit directly below each input box." },
          { title: "Launch and copy your phone key", body: "Leave **Also generate my first Android phone key (`vsh_...`)** checked and click **Save & Launch Vanshi**. Copy the one-time `vsh_` key into the pre-signed Android APK. The wizard then locks permanently (`HTTP 409`)." }
        ]
      },
      {
        t: "note",
        text: "All Setup Wizard secrets are stored encrypted with an auto-generated `0600` Fernet key beside the SQLite database; the Admin password is stored solely as a salted PBKDF2-SHA256 hash. Rotate Groq or Gemini keys anytime inside **Admin Console → Server API Keys** with zero restart."
      },
      { t: "h", text: "2. Runtime requirements and Wispbyte startup panel" },
      {
        t: "kv",
        rows: [
          ["Runtime image", "Python **3.12+** (verified on Wispbyte `python_3.14`). Footprint: **~80–120 MB idle RSS** (`256 MB` minimum, `512 MB+` comfortable)."],
          ["PY_FILE", "`main.py` (root entry wrapper delegating to `backend/main.py`)."],
          ["REQUIREMENTS_FILE", "`requirements.txt` (includes pure-Python `uvicorn`, `fastapi`, and runtime dependencies)."],
          ["PY_PACKAGES", "Leave **empty**."],
          ["AUTO_UPDATE", "Set to `0` when using `GITHUB_TOKEN`; `backend/auto_update.py` handles authenticated fast-forward pulls and changed-package reinstalls."]
        ]
      },
      { t: "h", text: "3. Optional environment variable overrides" },
      {
        t: "p",
        text: "Environment variables always take precedence over Setup Wizard values for automated or headless deployments."
      },
      {
        t: "table",
        head: ["Variable", "Requirement", "Purpose"],
        rows: [
          ["`ADMIN_API_KEY`", "Optional*", "Pre-locks the Owner Admin Console (`#/admin`) and disables the first-run wizard."],
          ["`GROQ_API_KEY`", "Optional*", "Pre-configures primary STT (`whisper-large-v3-turbo`). Generate at `console.groq.com/keys`."],
          ["`GEMINI_API_KEY`", "Optional*", "Pre-configures formatting and fallback STT. Generate at `aistudio.google.com/apikey`."],
          ["`MASTER_ENCRYPTION_KEY`", "Optional", "Explicit Fernet key for encrypting stored provider overrides (auto-generated by wizard if unset)."],
          ["`APK_DOWNLOAD_PASSWORD`", "Optional", "Enables password-gated `#/download` with progressive `5 min` → `30 min` IP lockout."],
          ["`GITHUB_TOKEN`", "Optional", "Fine-grained PAT (`Contents: Read-only`) for safe HTTPS auto-pull."],
          ["`APP_API_KEY`", "Optional", "Seeds a bootstrap `vsh_` owner key on fresh database creation."],
          ["`TRUST_PROXY_HEADERS`", "Optional", "Defaults to `true` behind Cloudflare Tunnel/proxies; set `false` when directly exposed."]
        ]
      },
      {
        t: "code",
        label: "Generate an explicit Fernet key (only if managing env vars manually)",
        text: "python -c \"from cryptography.fernet import Fernet; print(Fernet.generate_key().decode())\""
      },
      { t: "h", text: "4. Optional: Mirroring the pre-signed APK (#/download)" },
      {
        t: "p",
        text: "Self-hosters only need to run the backend—install the official pre-signed APK from NiPlex and connect it to your server. If you wish to mirror the pre-signed APK for trusted friends, set `APK_DOWNLOAD_PASSWORD` and upload it to `./data/vanshi-release.apk` (or via `PUT /admin/v1/apk`)."
      },
      {
        t: "code",
        label: "Optional maintainer / mirror upload (<= 150 MB, ZIP magic validated)",
        text: "curl -X PUT -H \"X-Admin-Key: $ADMIN_API_KEY\" \\\n  -F \"apk=@vanshi-release.apk\" \\\n  https://<your-domain>/admin/v1/apk"
      },
      { t: "h", text: "5. TLS, backups, and operational hygiene" },
      {
        t: "list",
        items: [
          "Always expose the backend over HTTPS (use **Cloudflare Tunnel** if your host assigns plain HTTP) so `vsh_` keys and voice audio remain encrypted in transit.",
          "Verify `https://<your-domain>/health` before entering the URL on mobile clients.",
          "Back up `./data/dictation.db` and `./data/.master_key` (or `MASTER_ENCRYPTION_KEY`) periodically.",
          "On free Wispbyte containers, sign into the panel at least once every **14 days** to prevent archival."
        ]
      }
    ]
  },
  {
    path: "custom-gateways",
    title: "Custom Groq & Gemini Gateways",
    summary: "Route upstream speech-to-text and formatting traffic through custom proxies with automatic URL normalization and model overrides.",
    lead: "Deployments sitting behind a Cloudflare Worker or unified AI router can override Groq and Gemini endpoints globally from the Setup Wizard, Admin Console, or environment variables.",
    group: "Deployment & Reference",
    updated: "2026-12-30",
    seeAlsoIds: ["self-hosting", "architecture", "api-reference"],
    keywords: ["gateway", "proxy", "groq_base_url", "gemini_base_url", "stt model", "v1beta", "normalization", "fallback"],
    blocks: [
      { t: "h", text: "Endpoint and model overrides" },
      {
        t: "code",
        label: "Optional custom gateway environment variables",
        text: "GROQ_BASE_URL=https://your-gateway.example/groq/openai/v1\nGEMINI_BASE_URL=https://your-gateway.example/gemini\n\n# Optional model overrides:\nGROQ_STT_MODEL=whisper-large-v3-turbo\nGEMINI_STT_MODEL=gemini-transcribe-1"
      },
      { t: "h", text: "Automatic path normalization" },
      {
        t: "kv",
        rows: [
          ["GROQ_BASE_URL", "Strips accidental trailing `/audio/transcriptions` segments before appending `/audio/transcriptions`."],
          ["GEMINI_BASE_URL", "Strips trailing `/v1` or `/v1beta` segments so `google-genai` does not emit duplicate `/v1beta/v1beta/interactions` paths."],
          ["Required upstream routes", "Proxies must forward native Groq `/audio/transcriptions` and native Gemini `/v1/interactions` and `/v1beta/interactions`."]
        ]
      },
      { t: "h", text: "Fallback and cooldown semantics" },
      {
        t: "list",
        items: [
          "Tenant settings expose `enable_stt_fallback` and `fallback_on_groq_auth` for fine-grained failover control.",
          "Reason-aware cooldowns temporarily bypass an unhealthy Groq upstream to keep dictation latency predictable.",
          "Setting `fallback_on_groq_auth=false` surfaces authentication errors directly instead of consuming Gemini fallback quota."
        ]
      }
    ]
  },
  {
    path: "api-reference",
    title: "REST API Reference",
    summary: "Complete specification of public health, Setup Wizard, APK download, tenant /v1/*, and privacy-scoped /admin/v1/* endpoints.",
    lead: "The backend exposes four distinct API surfaces: public status/setup, optional password-gated APK distribution, tenant-isolated `/v1/*` (`X-API-Key: vsh_...`), and owner-only `/admin/v1/*` (`X-Admin-Key`).",
    group: "Deployment & Reference",
    updated: "2026-12-30",
    seeAlsoIds: ["architecture", "self-hosting", "brand-and-privacy"],
    keywords: ["api", "rest", "endpoints", "setup", "v1", "dictate", "reformat", "stats", "admin", "providers", "download"],
    blocks: [
      { t: "h", text: "Public, Setup Wizard, and APK endpoints" },
      {
        t: "table",
        head: ["Endpoint", "Auth", "Purpose"],
        rows: [
          ["`GET /health`", "Public", "Service status, STT/LLM flags, SQLite health, free disk space (MB), and uptime."],
          ["`GET /setup/status`", "Public", "Non-secret bootstrap flags plus official Groq/Gemini key generation URLs."],
          ["`POST /setup/init`", "One-time", "Atomically stores hashed admin password, encrypted Groq/Gemini keys, and optional first `vsh_` key; permanently returns `409` afterward."],
          ["`GET /download/status`", "Public", "APK availability, file metadata, and caller IP lockout countdown."],
          ["`POST /download/unlock`", "Password", "Constant-time verification against `APK_DOWNLOAD_PASSWORD`; issues a 5-min IP-bound URL."],
          ["`GET / HEAD /download/file?token=...`", "Token", "Streams the APK for a valid short-lived token (IP-bound, max 3 GETs)."]
        ]
      },
      { t: "h", text: "Tenant endpoints (/v1/* — X-API-Key: vsh_...)" },
      {
        t: "table",
        head: ["Endpoint", "Purpose"],
        rows: [
          ["`GET /v1/me`", "Key metadata and usage summary (quota-exempt)."],
          ["`POST /v1/dictate`", "Executes the audio → STT → snippets → formatter → History pipeline (`mode=\"command\"` supported)."],
          ["`GET / DELETE /v1/history`", "Searches, paginates, or deletes entries owned by the authenticated key."],
          ["`POST /v1/history/{id}/reformat`", "Re-renders an existing entry (`shorter`, `formal`, `bullets`, `raw`) with zero STT cost."],
          ["`GET /v1/stats`", "Returns tenant-isolated word totals, estimated time saved, streak, and top apps."],
          ["`CRUD /v1/dictionary`", "Manages personal vocabulary biasing STT and formatting."],
          ["`GET / POST / DELETE /v1/suggestions`", "Processes Auto-Learn suggestions generated from post-insertion edits."],
          ["`CRUD /v1/profiles`", "Configures per-package tone, model, `thinking_level`, script mode, punctuation, emoji policy, and TTL."],
          ["`CRUD /v1/snippets`", "Manages exact placeholder-protected and fuzzy voice triggers."],
          ["`GET / PUT /v1/settings`", "Controls default model, preferred STT, fallback toggles, and retention policy."]
        ]
      },
      { t: "h", text: "Owner Admin endpoints (/admin/v1/* — X-Admin-Key)" },
      {
        t: "table",
        head: ["Endpoint", "Purpose"],
        rows: [
          ["`GET /admin/v1/overview`", "Aggregate daily volume, latency, and health metrics only — zero user content."],
          ["`GET / PUT /admin/v1/providers`", "Inspect masked status (`••••1234`) and rotate shared Groq/Gemini keys or gateway URLs live."],
          ["`CRUD /admin/v1/keys`", "Create, inspect, enable/disable, rotate, revoke, or purge `vsh_` keys and RPM/RPD quotas."],
          ["`PUT /admin/v1/apk`", "Optional (maintainer/mirror): atomically upload the pre-signed APK (`<= 150 MB`, ZIP magic validated)."]
        ]
      },
      {
        t: "note",
        text: "All tenant tables enforce `api_key_id NOT NULL REFERENCES api_keys(id) ON DELETE CASCADE`. Cross-tenant resource lookups return `404`."
      }
    ]
  },
  {
    path: "brand-and-privacy",
    title: "Security, Privacy & Brand System",
    summary: "Security boundaries, data-retention guarantees, canonical visual system, and Alpha-to-Apache-2.0 release roadmap.",
    lead: "Vanshi pairs strict self-hosted data isolation with a consistent, accessible design system documented for contributors and media releases.",
    group: "Deployment & Reference",
    updated: "2026-12-30",
    seeAlsoIds: ["overview", "api-reference", "self-hosting"],
    keywords: ["brand", "palette", "typography", "mascot", "doodle", "privacy", "security", "roadmap", "apache", "license"],
    blocks: [
      { t: "h", text: "Security and privacy model" },
      {
        t: "list",
        items: [
          "**No upstream secrets on mobile**: Android stores only the backend URL and a scoped `vsh_` client key encrypted with Android Keystore + Tink.",
          "**No plaintext secrets in SQLite**: The Setup Wizard hashes Admin passwords with salted PBKDF2-SHA256 (`100,000` rounds) and encrypts provider keys via Fernet (`0600` local key file or `MASTER_ENCRYPTION_KEY`).",
          "**Admin telemetry boundary**: `/admin/v1/*` exposes key lifecycle, quotas, masked key suffixes (`••••1234`), and aggregate counts only—never transcripts, dictionary entries, snippets, or prompts.",
          "**Ephemeral audio handling**: Local temporary clips and remote Gemini Files API fallback uploads are deleted inside `finally` blocks.",
          "**Redacted logging**: Exception handlers omit transcripts, keys, and raw upstream error bodies containing secrets.",
          "**Android hardening**: Disables cloud backups (`allowBackup=false`), blocks cleartext HTTP in release builds, and skips password/PIN/numeric fields and blocklisted banking/UPI packages.",
          "**Official maintainer signing**: NiPlex signs official release APKs via CI secrets or external/gitignored `keystore.properties`, so end users install directly without managing keystores."
        ]
      },
      { t: "h", text: "Canonical visual tokens" },
      {
        t: "table",
        head: ["Token", "Light theme", "Dark theme"],
        rows: [
          ["Paper canvas", "`#FBF8F1` (subtle dot grid)", "`#121311`"],
          ["Surface", "`#FFFFFF`", "`#1B1D19`"],
          ["Ink / primary text", "`#171614`", "`#F4F1EA`"],
          ["Primary (Forest Teal)", "`#0F5C52`", "`#6ED2BD`"],
          ["Accent (Coral Voice)", "`#E85D4A`", "`#FF8675`"],
          ["Highlight (Butter)", "`#F7C948`", "`#F5C75B`"],
          ["Success (Sage)", "`#1A6637`", "`#72D998`"]
        ]
      },
      {
        t: "kv",
        rows: [
          ["Typography", "`Newsreader` (display) · `Figtree` (body) · `Noto Sans Devanagari` (Devanagari) · `JetBrains Mono` (code/status)."],
          ["Mascot system", "Seven-state hand-drawn speech-cloud pebble (`idle`, `recording`, `thinking`, `inserted`, `shrunk`, `cancel`, `error`)."]
        ]
      },
      { t: "h", text: "Release roadmap" },
      {
        t: "steps",
        items: [
          { title: "Alpha v0.1 (current)", body: "Private repository, zero-env browser Setup Wizard, official pre-signed sideload APK, Wispbyte deployment support, Hinglish + tone profiles, and Admin Console." },
          { title: "Beta hardening", body: "Expanded real-device compatibility testing, UI polish based on tester feedback, and Python 3.14 CI parity." },
          { title: "Beta v1 — open source", body: "Planned public release of `Aj-Niplex/vanshi` under the **Apache License 2.0** (preserving `NOTICE` and `CONTRIBUTING.md`)." }
        ]
      }
    ]
  }
];

export type VnIndex = {
  pages: KmPage[];
  byPath: Map<string, KmPage>;
};

let cache: VnIndex | null = null;

export function getVn(): VnIndex {
  if (cache) return cache;
  const byPath = new Map<string, KmPage>();
  for (const p of VN_PAGES) byPath.set(p.path, p);
  cache = { pages: VN_PAGES, byPath };
  return cache;
}

export function vnSeeAlso(page: KmPage): { title: string; path: string }[] {
  const { byPath } = getVn();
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

export function vnPageText(page: KmPage): string {
  const parts = [page.lead || page.summary, ...page.blocks.map(blockPlain)];
  return parts.filter(Boolean).join("\n\n");
}
