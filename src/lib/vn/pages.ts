import type { Block, KmPage } from "@/lib/km/types";

export const VN_BASE = "/projects/vanshi";

export function vnUrl(path: string) {
  return path ? VN_BASE + "/" + path : VN_BASE;
}

export const VN_CHAPTERS: { title: string; paths: string[] }[] = [
  {
    title: "Product",
    paths: ["overview", "architecture", "hinglish-and-dictation"]
  },
  {
    title: "Android App",
    paths: ["android-app", "compatibility"]
  },
  {
    title: "Self-Hosting & API",
    paths: ["self-hosting", "custom-gateways", "api-reference", "brand-and-privacy"]
  }
];

const VN_PAGES: KmPage[] = [
  {
    path: "overview",
    title: "Overview & Alpha Notes",
    summary: "Talk messy. Type clean. A cute floating doodle bubble for private English + Hinglish voice dictation on Android.",
    lead: "Vanshi is a self-hosted, privacy-first Android voice-dictation assistant (com.niplex.vanshi) with a hand-drawn floating doodle bubble that turns rambling English and Hinglish speech into clean, app-aware text anywhere on your phone.",
    group: "Product",
    updated: "2026-12-29",
    seeAlsoIds: ["architecture", "android-app", "hinglish-and-dictation", "brand-and-privacy"],
    keywords: ["vanshi", "overview", "alpha", "hinglish", "voice dictation", "android", "doodle", "wispbyte", "apache"],
    blocks: [
      {
        t: "note",
        text: "Alpha v0.1 — Expect occasional bugs and frequent UI redesigns while Vanshi evolves. The repository (Aj-Niplex/vanshi) is private during Alpha and planned to be open-sourced under Apache License 2.0 after Beta v1."
      },
      { t: "h", text: "Why Vanshi exists" },
      {
        t: "p",
        text: "Typing long English and Hinglish thoughts on a phone keyboard is slow. Most cloud dictation apps keep your personal dictionary, tone rules, and voice history on someone else's servers — and rarely handle natural Indian English, Roman Hinglish, and per-app tone (WhatsApp vs Gmail vs Obsidian)."
      },
      {
        t: "p",
        text: "Vanshi splits the job cleanly: a lean native Kotlin + Jetpack Compose floating bubble sits over your existing keyboard (Gboard or Samsung Keyboard), while audio routes straight to **your own** self-hosted Wispbyte Python server. Your phone holds only its own `vsh_` client key — never upstream Groq or Gemini secrets."
      },
      { t: "h", text: "Core differentiators" },
      {
        t: "list",
        items: [
          "**Self-hosted & multi-user private**: every phone gets its own `vsh_` key with strict SQLite tenant isolation. Even the Owner Admin Console sees aggregate counts only — never user transcripts, dictionary words, snippets, or prompts.",
          "**English + Hinglish native**: defaults to natural Roman Hinglish (`kal milte hain office mein`), switchable per app to Devanagari script or clean English.",
          "**App-aware tone & rolling context**: WhatsApp gets casual short replies, Gmail gets structured paragraphs, Obsidian gets Markdown checklists, and recent takes within a configurable TTL connect follow-up sentences automatically.",
          "**Hybrid snippets + 20s Auto-Learn**: exact placeholder-protected voice triggers expand verbatim, fuzzy hints adapt naturally, and editing inserted text queues one-tap dictionary suggestions.",
          "**Cute & tactile, never corporate**: a 7-state hand-drawn speech-cloud pebble sticker mascot in a warm Vibecode Sketchbook palette instead of a glowing robot orb."
        ]
      },
      { t: "h", text: "Stack at a glance" },
      {
        t: "table",
        head: ["Layer", "Technology", "Role"],
        rows: [
          ["Android App", "Kotlin + Jetpack Compose (`minSdk 28`, `targetSdk 35`)", "7-state doodle bubble, audio capture, safe cursor splice, 6 Compose screens"],
          ["Backend", "Python 3.12+ / 3.14 + FastAPI + SQLite WAL", "Multi-tenant gateway, quotas, encrypted overrides, APK download & Admin Console"],
          ["Primary STT", "Groq `whisper-large-v3-turbo`", "Fast transcription with package-first prompt biasing & hallucination suppression"],
          ["Fallback STT", "Google `gemini-transcribe-1` (`v1beta`)", "Verbatim fallback (`store=False`), inline base64 or chunked Files API cleanup"],
          ["Formatter LLM", "Gemini Interactions API (`gemini-3.5-flash-lite`)", "Hinglish rules, snippets, dictionary, tone profile, rolling context & command mode"],
          ["Web (Wispbyte)", "Slim zero-build ES modules", "Password-protected **Download APK** (`#/download`) & Owner **Admin Console** (`#/admin`) only"]
        ]
      },
      { t: "h", text: "Where everything lives" },
      {
        t: "kv",
        rows: [
          ["Portfolio & Full Docs", "This hub (`aj-niplex.vercel.app/projects/vanshi`) holds all landing details, guides, API reference, media, and brand specs."],
          ["Wispbyte Host", "Kept intentionally lean — serves the REST API, password-gated **Download APK** screen, and privacy-scoped **Admin Console**."],
          ["Repository", "`Aj-Niplex/vanshi` — private during Alpha, planned open-source under **Apache 2.0** after Beta v1."]
        ]
      }
    ]
  },
  {
    path: "architecture",
    title: "Architecture & Pipeline",
    summary: "End-to-end flow from the floating doodle bubble through Wispbyte, Groq Whisper, Gemini Transcribe 1, snippets, and formatting.",
    lead: "Every dictation follows an explicit, leak-safe pipeline tuned for low-resource self-hosting (~80–120 MB idle RSS, runs on 256–512 MB+ RAM, single Uvicorn worker, SQLite WAL).",
    group: "Product",
    updated: "2026-12-29",
    seeAlsoIds: ["overview", "hinglish-and-dictation", "api-reference", "custom-gateways"],
    keywords: ["architecture", "pipeline", "diagram", "mermaid", "sqlite", "wal", "groq", "gemini", "httpx", "dictate"],
    blocks: [
      { t: "h", text: "System diagram" },
      {
        t: "mermaid",
        code: `flowchart TD
  A["Android Bubble (com.niplex.vanshi)"] -->|"M4A mono 48 kbps + X-API-Key: vsh_..."| B["Wispbyte FastAPI Backend"]
  B --> C{"Validate audio <= 25 MB & magic bytes"}
  C -->|"Bad / bare PCM"| X["415 / 400 (no quota charged)"]
  C -->|"Valid audio"| D["Pooled httpx → Groq whisper-large-v3-turbo"]
  D -->|"Timeout / 429 / fallback"| E["Gemini Transcribe 1 (v1beta, verbatim, store=False)"]
  D --> F["Hallucination & loop filter"]
  E --> F
  F --> G["Hybrid Snippets ([[SNIP_i_nonce]] shield)"]
  G --> H["Tenant Context (dict + schema v2 profile + TTL turns + cursor)"]
  H --> I["Gemini Interactions Formatter (tone / Hinglish / command)"]
  I --> J["Restore exact snippets + sanitize output"]
  J --> K["SQLite WAL History + Daily Telemetry (no admin text)"]
  J -->|"Inserted text"| A`
      },
      { t: "h", text: "Step-by-step `POST /v1/dictate` pipeline" },
      {
        t: "steps",
        items: [
          {
            title: "Validate before charging quota",
            body: "Form fields and audio (`<= 25 MB`) are validated before charging RPM/RPD quota. Temporary audio files are always unlinked in a `finally` block."
          },
          {
            title: "Magic-byte format sniffer",
            body: "Detects real audio MIME from bytes rather than trusting filenames. Rejects `alaw`/`mulaw`/bare `l16` with `415`; routes `aac`/`opus`/`aiff`/`l16;rate` directly to Gemini Transcribe 1."
          },
          {
            title: "Resolve upstream keys",
            body: "Checks for a per-user Fernet-encrypted Groq or Gemini override (`MASTER_ENCRYPTION_KEY`), otherwise falls back to the server's shared env keys."
          },
          {
            title: "Primary STT with fallback & cooldowns",
            body: "Sends audio over a shared pooled `httpx.AsyncClient` to Groq `whisper-large-v3-turbo` with a package-first `<= 800` char prompt bias. Applies reason-aware cooldowns (honouring `fallback_on_groq_auth=false`) and falls back to `gemini-transcribe-1` (`v1beta`, `mode={\"type\":\"verbatim\"}`, `store=False`, inline base64 `< 15 MB` or Files API with `finally` delete `>= 15 MB`)."
          },
          {
            title: "Hallucination & silence suppression",
            body: "`verbose_json` output runs through `app/hallucinations.py` to strip common Whisper phantom loops/silence phrases. Filtered or silent clips skip the LLM and History completely and record `latency_ms=0`."
          },
          {
            title: "Hybrid snippets shield",
            body: "Longest-match exact triggers are replaced with nonce placeholders (`[[SNIP_i_nonce]]`) before the formatter sees the text, honouring `case_sensitive`, while fuzzy Hinglish hints are passed gently to the LLM."
          },
          {
            title: "Tenant context assembly",
            body: "Loads package-first dictionary terms, schema v2 profile settings (`formality`, `punctuation_style`, `emoji_policy`, `hinglish_mode`, `thinking_level`), the last N turns within `context_ttl_minutes`, and optional `cursor_context` (only when `profile.use_cursor_context` is enabled)."
          },
          {
            title: "Gemini Interactions API formatting",
            body: "Calls `v1` GA or `v1beta` `*-latest` (auto-promoting `thinking_level` `'minimal'` → `'low'` on `gemini-4-*`). Handles command mode with fenced `<selected_text>`, Hinglish backtrack & Roman-script invariance rules, and strips `<think>`/`<thought>`, wrapping fences, or stray quotes. On LLM failure, returns degraded `200 OK` with raw transcript so a take is never lost."
          },
          {
            title: "Restore, persist & prune",
            body: "Restores exact snippets verbatim, saves History, increments dictionary/snippet usage counts, prunes expired entries when `history_retention_days > 0`, and records aggregate daily telemetry."
          }
        ]
      },
      { t: "h", text: "Six Day-1 runtime guardrails" },
      {
        t: "kv",
        rows: [
          ["Android 14+ Mic FGS", "`FOREGROUND_SERVICE_MICROPHONE` and `foregroundServiceType=\"microphone\"` declared so starting from a floating bubble never throws `SecurityException`."],
          ["Android 15+ Overlay Gate", "Bubble visibility state is verified before launching the microphone foreground service."],
          ["Non-destructive insertion", "Splices into `node.text` at `textSelectionStart/End`, falls back to `450 ms` `ACTION_PASTE` with clipboard save/restore, then clipboard-only."],
          ["Send-safe Auto-Learn", "The 20s edit watcher caches the last non-empty snapshot before Send clears the field and skips diffs when length shifts by `> 40%`."],
          ["Remote Gemini cleanup", "Any fallback audio uploaded via Gemini Files API is deleted inside `finally` alongside the local temp file."],
          ["SQLite WAL + to_thread", "`PRAGMA journal_mode=WAL;` plus `asyncio.to_thread` keeps History/Profiles responsive on low-vCPU hosts during slow dictations."]
        ]
      }
    ]
  },
  {
    path: "android-app",
    title: "Android App & Setup",
    summary: "Installing the APK, granting permissions (incl. Android 13+ Restricted Settings), bubble gestures, Retry Queue, and the 6s Quick-Reformat pill.",
    lead: "Vanshi (`com.niplex.vanshi`) runs on Android 9 through 15 (`minSdk 28`, `targetSdk 35`) with zero JS bridge, Encrypted DataStore + Tink storage, and 6 native Jetpack Compose screens.",
    group: "Android App",
    updated: "2026-12-29",
    seeAlsoIds: ["compatibility", "overview", "hinglish-and-dictation", "brand-and-privacy"],
    keywords: ["apk", "sideload", "permissions", "restricted settings", "accessibility", "gestures", "retry queue", "compose", "undo"],
    blocks: [
      { t: "h", text: "1. Install the official pre-signed APK" },
      {
        t: "list",
        items: [
          "**You never need to build or sign the APK yourself.** NiPlex signs and uploads the official release build for you.",
          "Download the pre-signed Vanshi APK from the shared download link (password-protected during Alpha with progressive `5 min` → `30 min` IP lockout on wrong attempts).",
          "Allow installing from unknown sources if Android prompts you — then just connect it to your backend.",
          "All official updates are signed with the same NiPlex release key, so future versions install cleanly over older APKs without losing local data."
        ]
      },
      { t: "h", text: "2. Grant permissions (Setup tab)" },
      {
        t: "table",
        head: ["Permission", "Why it is needed", "OS note"],
        rows: [
          ["Microphone (`RECORD_AUDIO`)", "Captures mono M4A/AAC clips (48 kbps, 16 kHz w/ 44.1 kHz fallback)", "Android 14+ mic FGS"],
          ["Display Over Other Apps", "Keeps the floating doodle bubble visible over Gboard/Samsung", "Required on Android 15+ before mic starts"],
          ["Accessibility Service", "Detects active app package, hides in banking apps, splices text safely, runs 20s Auto-Learn watcher", "See Restricted Settings note below"],
          ["Notifications", "Shows active recording indicator while mic FGS runs", "Android 13+ runtime prompt"],
          ["Unrestricted Battery", "Prevents Xiaomi/Samsung/Vivo/Oppo OEM killers from closing the bubble", "Recommended for daily use"]
        ]
      },
      {
        t: "note",
        text: "Android 13+ Restricted Settings: if the Accessibility toggle is greyed out after sideloading, open **Settings → Apps → Vanshi → ⋮ → Allow restricted settings**, then return to **Settings → Accessibility → Downloaded apps → Vanshi** and turn **Use Vanshi** ON (leave Shortcut OFF)."
      },
      {
        t: "note",
        text: "Accessibility recovery tip: if **Use Vanshi** shows ON after an app update or reboot but stops detecting apps or inserting text, toggle **Use Vanshi OFF and back ON** in Android Accessibility Settings."
      },
      { t: "h", text: "3. Connect to your Wispbyte server" },
      {
        t: "steps",
        items: [
          { title: "Open Settings (Prefs)", body: "Enter your HTTPS Wispbyte server URL and the personal `vsh_` gateway key created for you in the Owner Admin Console." },
          { title: "Save securely", body: "Tap **Save Connection**. Only the URL and `vsh_` key are saved on-device inside DataStore 1.3.0 encrypted with Android Keystore + Tink." },
          { title: "Verify connection", body: "Go back to **Setup** and tap **Ping /health & /v1/me** to confirm reachability and authentication." },
          { title: "Turn on the bubble", body: "Toggle **Floating Bubble ON** (or add the **Vanshi** Quick Settings tile)." }
        ]
      },
      { t: "h", text: "4. Daily gestures & safety nets" },
      {
        t: "kv",
        rows: [
          ["Tap bubble", "Toggle hands-free recording (tap again to finish and insert)."],
          ["Hold bubble", "Push-to-talk — release to send immediately."],
          ["Drag to ✕ zone", "Circular cancel target appears at the bottom; drop to discard audio safely with zero upload."],
          ["Tap in Error state", "Retry the last failed take directly from the bubble without opening the app."],
          ["6s Quick Pill", "Right after insertion, a compact non-focusable pill (`Undo · Shorter · Formal · Raw`) floats for ~6 seconds so you can revert or reformat with zero audio re-upload."],
          ["Silence gate", "`SilenceGateLogic` checks takes client-side (`70 ms` windows) and drops too-short/quiet clips with \"Too quiet — try again\" so you never waste STT quota."],
          ["Offline Retry Queue", "Failed M4A clips stay strictly on-device in **History → Offline Retry Queue** for manual Play, Retry, or Delete."]
        ]
      },
      { t: "h", text: "5. The 6 Compose screens" },
      {
        t: "list",
        items: [
          "**Setup**: permission checklist, live `/health` + `/v1/me` ping, floating bubble toggle.",
          "**History (Log)**: searchable past dictations, quick reformat (`Shorter` / `Formal` / `Bullets` / `Raw`), and on-device Offline Retry Queue.",
          "**Dictionary**: personal words, spellings, pronunciations, and one-tap **Auto-Learn** review queue.",
          "**App Profiles**: per-package tone rules, Hinglish mode, formality, punctuation, emoji policy, model, `thinking_level`, and context TTL.",
          "**Snippets**: exact placeholder-shielded triggers (`case_sensitive` supported) and fuzzy Hinglish hints.",
          "**Settings (Prefs)**: server URL, encrypted `vsh_` key, preferred STT, fallback toggles, and history retention days."
        ]
      }
    ]
  },
  {
    path: "hinglish-and-dictation",
    title: "Hinglish, Tones & Snippets",
    summary: "Roman vs Devanagari invariance, per-app tone profiles, hybrid voice snippets, Auto-Learn watcher, rolling context, and command mode.",
    lead: "Vanshi is built around how bilingual Indian developers and students actually speak — switching fluidly between English, Hinglish, code terms, and formal emails.",
    group: "Product",
    updated: "2026-12-29",
    seeAlsoIds: ["architecture", "compatibility", "api-reference"],
    keywords: ["hinglish", "devanagari", "roman", "tone profiles", "snippets", "dictionary", "auto-learn", "command mode", "context"],
    blocks: [
      { t: "h", text: "English + Hinglish modes" },
      {
        t: "kv",
        rows: [
          ["Roman Hinglish (default)", "Keeps Hindi words in natural Latin script: *\"Yaar kal subah office mein milte hain, deploy check karna hai.\"*"],
          ["Devanagari Hinglish", "Outputs Hindi in Devanagari with proper danda (`।` / `॥`) spacing while preserving **Roman-script invariance** for emails, URLs, filenames, packages, and IDs."],
          ["English Only", "Translates or polishes mixed speech into crisp, natural English."]
        ]
      },
      { t: "h", text: "Per-app tone profiles (schema v2)" },
      {
        t: "p",
        text: "Every profile binds to an Android package name (plus a `default` fallback) so switching from WhatsApp to Gmail or Obsidian automatically switches tone, script, and context rules."
      },
      {
        t: "table",
        head: ["Field", "Purpose"],
        rows: [
          ["`package_name`", "Target Android package (e.g., `com.whatsapp`, `com.google.android.gm`, `md.obsidian`, or `default`)."],
          ["`hinglish_mode`", "`roman`, `devanagari`, or `english`."],
          ["`formality`", "Casual, balanced, or formal phrasing."],
          ["`punctuation_style`", "Standard, minimal, or strict punctuation control."],
          ["`emoji_policy`", "Keep, minimal, or none."],
          ["`context_ttl_minutes`", "How long recent dictations remain connected (e.g., 10 or 30 minutes)."],
          ["`use_cursor_context`", "Gates whether surrounding non-sensitive text is sent for smooth mid-sentence splicing."],
          ["`model` / `thinking_level`", "Per-app Gemini model override and thinking level (`gemini-4-*` auto-promotes `'minimal'` → `'low'`)."]
        ]
      },
      { t: "h", text: "Hybrid voice snippets" },
      {
        t: "list",
        items: [
          "**Exact snippets**: longest-match triggers swapped into nonce placeholders (`[[SNIP_i_nonce]]`) *before* Gemini runs, then restored verbatim after — ideal for emails, addresses, boilerplates, or code signatures. Supports `case_sensitive` matching.",
          "**Fuzzy snippets**: natural Hinglish hints passed to the formatter so phrasing adapts smoothly inside a sentence.",
          "**Trigger tip**: avoid everyday single words like `next` or `okay` so normal speech does not misfire."
        ]
      },
      { t: "h", text: "Quick-reformat & command mode" },
      {
        t: "list",
        items: [
          "**Quick-reformat (`POST /v1/history/{id}/reformat`)**: transform any previous entry into `shorter`, `formal`, `bullets`, or `raw` with **zero STT cost** (`raw` skips the LLM completely).",
          "**Command mode (`mode=\"command\"`)**: wraps selected text inside fenced `<selected_text>` tags so you can speak an edit instruction directly.",
          "**Backtrack rule**: saying corrections mid-sentence (*\"make that Tuesday, actually Wednesday\"*) resolves cleanly to the final intent.",
          "**Auto-Learn edit watcher**: watches edits for 20 seconds after insertion (Send-safe snapshot caching, skips `> 40%` length changes) and queues dictionary suggestions for explicit review."
        ]
      }
    ]
  },
  {
    path: "compatibility",
    title: "App Compatibility & Tips",
    summary: "Tested Android apps, insertion fallbacks, IME handling, Devanagari spacing, and sensitive banking app auto-hide.",
    lead: "Text fields behave differently across Android native apps and WebViews. Vanshi layers three safe insertion paths plus strict privacy exclusions.",
    group: "Android App",
    updated: "2026-12-29",
    seeAlsoIds: ["android-app", "hinglish-and-dictation", "brand-and-privacy"],
    keywords: ["compatibility", "whatsapp", "gmail", "obsidian", "chrome", "webview", "telegram", "slack", "banking", "upi"],
    blocks: [
      { t: "h", text: "Tested app matrix (Alpha v0.1)" },
      {
        t: "table",
        head: ["App", "Status", "Notes"],
        rows: [
          ["WhatsApp", "Good", "Direct cursor splice or `450 ms` paste fallback; Roman Hinglish default."],
          ["Gmail", "Good", "Structured email tone with clean paragraphs."],
          ["Obsidian", "Good", "Markdown bullets; paste fallback if the editor ignores `ACTION_SET_TEXT`."],
          ["Chrome WebView", "Fair", "Some web forms block `ACTION_SET_TEXT`; clipboard fallback kicks in (`Copied — no text box`)."],
          ["Telegram", "Good", "Fast chat tone with draft preservation."],
          ["Slack", "Good", "Concise channel updates; custom package profile supported."]
        ]
      },
      { t: "h", text: "Insertion fallback order" },
      {
        t: "steps",
        items: [
          { title: "Direct cursor splice", body: "Reads `node.text` and splices cleanly using `textSelectionStart` / `textSelectionEnd` so mid-message dictation never wipes an existing draft." },
          { title: "Paste fallback (450 ms)", body: "Saves the user's clipboard, pastes the formatted text via `ACTION_PASTE`, then restores the original clipboard after `450 ms`." },
          { title: "Clipboard-only safety net", body: "If no editable box is available (or Accessibility is unavailable), copies the text safely and notifies `Copied — no text box`." }
        ]
      },
      { t: "h", text: "Smart exclusions & polish" },
      {
        t: "list",
        items: [
          "**Sensitive fields & banking apps**: skips password, PIN, and numeric fields and auto-hides the bubble over blocklisted banking/UPI packages.",
          "**Keyboard-aware package detection**: `ImePackageMatcher` ensures the active keyboard package (Gboard, Samsung) never overrides the real foreground app profile.",
          "**Devanagari danda spacing**: normalizes spacing around `।` and `॥` automatically when Devanagari output is selected.",
          "**Roman-script invariance**: emails, URLs, filenames, and IDs stay in Roman script even in Devanagari mode."
        ]
      }
    ]
  },
  {
    path: "self-hosting",
    title: "Self-Hosting on Wispbyte",
    summary: "Python 3.12+/3.14 deployment, startup variables, safe Git auto-pull, HTTPS via Cloudflare Tunnel, backups, and password-gated APK hosting.",
    lead: "The Vanshi backend is designed for a lean single-worker Wispbyte Python container (~80–120 MB idle RSS, runs on 256 MB+ RAM, SQLite WAL, zero heavy background daemons).",
    group: "Self-Hosting & API",
    updated: "2026-12-29",
    seeAlsoIds: ["custom-gateways", "api-reference", "architecture"],
    keywords: ["wispbyte", "deploy", "self-hosting", "env", "python", "uvicorn", "github_token", "cloudflare tunnel", "apk"],
    blocks: [
      { t: "h", text: "1. Wispbyte startup panel settings" },
      {
        t: "kv",
        rows: [
          ["Runtime image", "Python **3.12+** (tested on Wispbyte `python_3.14` image). Lightweight: **~80–120 MB idle RSS** (`256 MB` minimum, `512 MB+` comfortable)."],
          ["PY_FILE", "`main.py` (root wrapper delegates cleanly to `backend/main.py`)."],
          ["REQUIREMENTS_FILE", "`requirements.txt` (delegates to `backend/requirements.txt` including pure-Python `uvicorn` and `fastapi`)."],
          ["PY_PACKAGES", "Leave **empty** — no manual `uvicorn` entry needed."],
          ["AUTO_UPDATE", "Set to `0` when using `GITHUB_TOKEN` (built-in `backend/auto_update.py` handles safe header-authenticated fast-forward pulls and dependency reinstalls)."]
        ]
      },
      { t: "h", text: "2. Environment variables" },
      {
        t: "table",
        head: ["Variable", "Required", "Purpose"],
        rows: [
          ["`ADMIN_API_KEY`", "Yes", "Unlocks the Owner Admin Console (`#/admin`). Never store this on any phone."],
          ["`GROQ_API_KEY`", "Yes*", "Primary fast STT key (`whisper-large-v3-turbo`)."],
          ["`GEMINI_API_KEY`", "Yes*", "Formatter + fallback STT key (`gemini-3.5-flash-lite` / `gemini-transcribe-1`)."],
          ["`MASTER_ENCRYPTION_KEY`", "Optional", "Fernet key required only to store encrypted per-user custom Groq/Gemini keys."],
          ["`APK_DOWNLOAD_PASSWORD`", "Optional", "Enables password-gated `#/download` with `5 min` → `30 min` progressive IP lockout."],
          ["`GITHUB_TOKEN`", "Optional", "Fine-grained PAT (`Contents: Read-only`) for safe HTTPS auto-pull via `GIT_CONFIG_*` header auth."],
          ["`APP_API_KEY`", "Optional", "Optional bootstrap `vsh_` owner gateway key on a fresh DB (must differ from `ADMIN_API_KEY`)."],
          ["`TRUST_PROXY_HEADERS`", "Optional", "Default `true` behind Cloudflare Tunnel/proxies; set `false` if exposed directly so lockout IPs cannot be spoofed."]
        ]
      },
      {
        t: "code",
        label: "Generate MASTER_ENCRYPTION_KEY once",
        text: "python -c \"from cryptography.fernet import Fernet; print(Fernet.generate_key().decode())\""
      },
      { t: "h", text: "3. Optional: Mirroring the APK (#/download)" },
      {
        t: "p",
        text: "**Self-hosters only need to run the backend** — just install the official pre-signed Vanshi APK from NiPlex and paste your server URL + `vsh_` key. You do **not** need to build, sign, or upload an APK unless you want your own server to host the file for friends."
      },
      {
        t: "p",
        text: "If you do want to mirror the pre-signed APK on your instance, place it at `./data/vanshi-release.apk` (or set `APK_PATH`), or upload it remotely using your `ADMIN_API_KEY`. The backend validates ZIP magic bytes (`<= 150 MB`) and writes atomically."
      },
      {
        t: "code",
        label: "Optional (maintainer / mirror): upload the pre-signed APK via Admin API",
        text: "curl -X PUT -H \"X-Admin-Key: $ADMIN_API_KEY\" \\\n  -F \"apk=@vanshi-release.apk\" \\\n  https://<your-domain>/admin/v1/apk"
      },
      {
        t: "list",
        items: [
          "1st wrong download password locks that IP for **5 minutes**; repeat mistakes lock for **30 minutes**.",
          "Successful unlocks return a **5-minute IP-bound** token link (max 3 GETs).",
          "Keep `APK_DOWNLOAD_PASSWORD`, APKs, and `.env` strictly out of Git."
        ]
      },
      { t: "h", text: "4. HTTPS, keepalive & backups" },
      {
        t: "list",
        items: [
          "Verify `https://<your-domain>/health` before entering the URL on a phone. If your host only gives plain `http://IP:PORT`, put **Cloudflare Tunnel** in front for free HTTPS.",
          "Log into the Wispbyte panel at least once every **14 days** so free containers are not archived.",
          "Back up `./data/dictation.db` regularly and store `MASTER_ENCRYPTION_KEY` separately."
        ]
      }
    ]
  },
  {
    path: "custom-gateways",
    title: "Custom Groq & Gemini Gateways",
    summary: "Route STT and formatting requests through your own proxy or gateway with automatic path normalization and model overrides.",
    lead: "If you run a Cloudflare worker or custom AI router in front of Groq and Google AI Studio, Vanshi supports global base URL overrides out of the box.",
    group: "Self-Hosting & API",
    updated: "2026-12-29",
    seeAlsoIds: ["self-hosting", "architecture", "api-reference"],
    keywords: ["gateway", "proxy", "groq_base_url", "gemini_base_url", "stt model", "v1beta", "normalization", "fallback"],
    blocks: [
      { t: "h", text: "Configuration variables" },
      {
        t: "code",
        label: "Example custom gateway env vars (generic placeholders)",
        text: "GROQ_BASE_URL=https://your-gateway.example/groq/openai/v1\nGEMINI_BASE_URL=https://your-gateway.example/gemini\n\n# Optional STT model overrides:\nGROQ_STT_MODEL=whisper-large-v3-turbo\nGEMINI_STT_MODEL=gemini-transcribe-1"
      },
      { t: "h", text: "Automatic path normalization" },
      {
        t: "kv",
        rows: [
          ["GROQ_BASE_URL", "Trailing `/audio/transcriptions` is stripped automatically before the client appends `/audio/transcriptions`."],
          ["GEMINI_BASE_URL", "Trailing `/v1` or `/v1beta` is stripped automatically so `google-genai` never sends double `/v1beta/v1beta/interactions` requests."],
          ["Required upstream paths", "Your gateway must forward native Groq `/audio/transcriptions` and native Gemini `/v1/interactions` + `/v1beta/interactions`."]
        ]
      },
      { t: "h", text: "Fallback & cooldown behaviour" },
      {
        t: "list",
        items: [
          "Per-user settings control `enable_stt_fallback` and `fallback_on_groq_auth`.",
          "Reason-aware cooldowns temporarily skip a failing Groq endpoint so dictations stay snappy instead of timing out repeatedly.",
          "When `fallback_on_groq_auth=false`, auth failures surface immediately instead of silently burning Gemini quota."
        ]
      }
    ]
  },
  {
    path: "api-reference",
    title: "REST API Reference",
    summary: "Complete map of public health/download endpoints, tenant-isolated /v1/* endpoints, and privacy-scoped /admin/v1/* endpoints.",
    lead: "The Wispbyte backend serves three cleanly separated surfaces: public status/APK download, tenant-authenticated `/v1/*` (`X-API-Key: vsh_...`), and owner-only `/admin/v1/*` (`X-Admin-Key`).",
    group: "Self-Hosting & API",
    updated: "2026-12-29",
    seeAlsoIds: ["architecture", "self-hosting", "brand-and-privacy"],
    keywords: ["api", "rest", "endpoints", "v1", "dictate", "reformat", "stats", "admin", "download", "health"],
    blocks: [
      { t: "h", text: "Public & APK download routes" },
      {
        t: "table",
        head: ["Endpoint", "Auth", "Purpose"],
        rows: [
          ["`GET /health`", "Public", "Gateway status, STT/LLM flags, SQLite DB health, disk free MB."],
          ["`GET /download/status`", "Public", "APK readiness, filename, file size, and caller IP lockout countdown."],
          ["`POST /download/unlock`", "Password", "Verifies `APK_DOWNLOAD_PASSWORD` (constant-time) and returns a 5-min IP-bound URL."],
          ["`GET / HEAD /download/file?token=...`", "Token", "Streams the APK for a valid short-lived token (max 3 GETs, IP-bound)."]
        ]
      },
      { t: "h", text: "Tenant API (`/v1/*` — requires `vsh_` key)" },
      {
        t: "table",
        head: ["Endpoint", "Purpose"],
        rows: [
          ["`GET /v1/me`", "Key metadata and usage summary (quota-exempt)."],
          ["`POST /v1/dictate`", "Full audio → STT → snippets → Gemini format → History pipeline (`mode=\"command\"` supported)."],
          ["`GET / DELETE /v1/history`", "Search, paginate, or delete strictly your own dictations."],
          ["`POST /v1/history/{id}/reformat`", "Reformat an entry (`shorter` / `formal` / `bullets` / `raw`) with zero STT cost."],
          ["`GET /v1/stats`", "Tenant-isolated word totals, estimated time saved, streak, top apps, and split."],
          ["`CRUD /v1/dictionary`", "Personal vocabulary biasing STT and formatter."],
          ["`GET / POST / DELETE /v1/suggestions`", "Auto-Learn review queue created from quick post-insert edits."],
          ["`CRUD /v1/profiles`", "Per-package tone, model, `thinking_level`, Hinglish mode, punctuation, emoji policy, TTL."],
          ["`CRUD /v1/snippets`", "Exact placeholder-protected and fuzzy voice triggers."],
          ["`GET / PUT /v1/settings`", "Defaults, preferred STT, fallback toggles, and history retention days."]
        ]
      },
      { t: "h", text: "Owner Admin API (`/admin/v1/*` — requires `ADMIN_API_KEY`)" },
      {
        t: "table",
        head: ["Endpoint", "Purpose"],
        rows: [
          ["`GET /admin/v1/overview`", "Aggregate daily counts, latency, and health only — **zero user text**."],
          ["`CRUD /admin/v1/keys`", "Create, inspect, disable, rotate, revoke, or purge `vsh_` keys and RPM/RPD quotas."],
          ["`PUT /admin/v1/apk`", "Optional (maintainer/mirror): atomically upload the pre-signed APK (`<= 150 MB`, ZIP magic check)."]
        ]
      },
      {
        t: "note",
        text: "Every user-scoped table includes `api_key_id NOT NULL REFERENCES api_keys(id) ON DELETE CASCADE`. Cross-tenant ID lookups always return `404`."
      }
    ]
  },
  {
    path: "brand-and-privacy",
    title: "Brand Kit, Privacy & Roadmap",
    summary: "Locked Vibecode Sketchbook palette, 7-state doodle pebble spec, privacy/security model, and path from Alpha v0.1 to Apache 2.0.",
    lead: "Vanshi pairs a warm, honest indie visual system with strict self-hosted privacy boundaries.",
    group: "Self-Hosting & API",
    updated: "2026-12-29",
    seeAlsoIds: ["overview", "api-reference", "android-app"],
    keywords: ["brand", "palette", "typography", "mascot", "doodle", "privacy", "security", "roadmap", "apache", "license"],
    blocks: [
      { t: "h", text: "Visual system — Vibecode Sketchbook Editorial" },
      {
        t: "table",
        head: ["Token", "Light (Hero)", "Dark"],
        rows: [
          ["Paper Canvas", "`#FBF8F1` (subtle dot-grid)", "`#121311`"],
          ["Card Surface", "`#FFFFFF`", "`#1B1D19`"],
          ["Ink Charcoal / Text", "`#171614`", "`#F4F1EA`"],
          ["Forest Teal (Primary)", "`#0F5C52`", "`#6ED2BD`"],
          ["Coral Voice (Recording / Cheeks)", "`#E85D4A`", "`#FF8675`"],
          ["Butter Alpha (Thinking / Badge)", "`#F7C948`", "`#F5C75B`"],
          ["Sage Success (Inserted)", "`#1A6637`", "`#72D998`"]
        ]
      },
      {
        t: "kv",
        rows: [
          ["Typography", "`Newsreader` (display serif) · `Figtree` (body sans) · `Noto Sans Devanagari` (Hindi) · `JetBrains Mono` (code/status)."],
          ["Mascot", "The **Vanshi Doodle** — plump speech-cloud pebble with a tiny bottom-left tail, curly sprout tuft, rosy cheeks, and 7 states (`idle`, `recording`, `thinking`, `inserted`, `shrunk`, `cancel`, `error`)."],
          ["Depth & shape", "`16–24px` card radii, `999px` pills, crisp `1.5–2px` ink outlines, flat offset sticker shadows, zero blurry neon glow."]
        ]
      },
      { t: "h", text: "Privacy & security boundaries" },
      {
        t: "list",
        items: [
          "**No upstream API keys on phones**: the APK stores only `serverUrl` and a `vsh_` client key encrypted via Android Keystore + Tink.",
          "**No covert spying in Admin Console**: `/admin/v1/*` exposes key lifecycle, quotas, masked upstream key flags (`••••1234`), and aggregate daily usage/latency telemetry — never transcripts, dictionary terms, snippets, or prompts.",
          "**Immediate audio cleanup**: temp files are deleted in `finally` blocks; remote Gemini Files API fallback uploads are deleted immediately after transcription.",
          "**Log redaction**: exception logs omit transcripts, API keys, and raw SDK errors carrying secrets.",
          "**Android hardening**: `allowBackup=false`, cleartext HTTP blocked in release builds, password/PIN/numeric fields and banking/UPI apps skipped automatically.",
          "**Official maintainer signing**: NiPlex signs all official release APKs (CI env vars or external/gitignored `keystore.properties` — never in Git) so users simply install the APK and run their backend."
        ]
      },
      { t: "h", text: "Roadmap: Alpha → Beta v1 → Open Source" },
      {
        t: "steps",
        items: [
          { title: "Alpha v0.1 (Now)", body: "Private repo `Aj-Niplex/vanshi`, password-gated sideload APK, Wispbyte backend, 7-state doodle bubble, Hinglish + per-app tone profiles, quick-reformat, and lean Admin/Download web UI." },
          { title: "Alpha polish & testing", body: "Real-world feedback from trusted friends across Gboard, Samsung Keyboard, WhatsApp, Gmail, Obsidian, and WebViews; UI refinements and Python 3.14 CI parity." },
          { title: "Beta v1 & Open Source", body: "Once Beta v1 stabilizes, `Aj-Niplex/vanshi` is planned to go public under the **Apache License 2.0** (preserving `NOTICE` and `CONTRIBUTING.md`)." }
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
