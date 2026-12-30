import type { Block, KmPage } from "@/lib/km/types";

export const RK_BASE = "/projects/rei-kun-bot";

export function rkUrl(path: string) {
  return path ? RK_BASE + "/" + path : RK_BASE;
}

export const RK_CHAPTERS: { title: string; paths: string[] }[] = [
  {
    title: "Getting Started",
    paths: ["overview", "quickstart"]
  },
  {
    title: "Reference",
    paths: ["commands", "ai-and-memory", "resource-hub-and-admin"]
  },
  {
    title: "Operations",
    paths: ["security-and-self-hosting"]
  }
];

export const RK_PAGES: KmPage[] = [
  {
    path: "overview",
    title: "Overview & Persona",
    summary: "A modular MIT-licensed Discord AI bot with a persistent persona, 37 commands, study-resource hub, emoji catalog, and AI error reporting.",
    lead: "Rei-kun-Bot is a Python 3.13 / discord.py 2.6.4 bot built around OpenRouter multi-model fallback and an identity-seed priming technique that keeps its fictional persona recognizable even when switching models.",
    group: "Getting Started",
    updated: "2026-10-17",
    seeAlsoIds: ["quickstart", "commands", "ai-and-memory", "security-and-self-hosting"],
    keywords: ["rei-kun", "discord bot", "python", "discord.py", "openrouter", "mit", "persona", "standalone", "37 commands"],
    blocks: [
      {
        t: "callout",
        tone: "standalone",
        title: "100% standalone Discord bot",
        text: "Rei-kun-Bot talks directly to **Discord** and **OpenRouter** (plus optional SMTP/SendGrid for error reports). It has **zero dependency** on NiPlex-MCP, ThreadForge-MCP, or any other NiPlex repository."
      },
      {
        t: "callout",
        tone: "info",
        title: "Fictional persona notice",
        text: "Rei-kun is a fictional character used purely as the bot's conversational persona — not a real person."
      },
      { t: "h", text: "Verified repository facts" },
      {
        t: "kv",
        rows: [
          ["Repository", "`github.com/Aj-Niplex/Rei-kun-Bot` (Public · Python · ★1)"],
          ["License", "**MIT License** (`LICENSE` present, Copyright 2026)"],
          ["Entrypoint", "`app.py` (537 lines)"],
          ["Modules", "**25** files in `commands/` · **25** modules in `utils/` · **4** modules in `core/`"],
          ["Commands", "**37** registered commands (36 prefix + **1** hybrid/slash: `/help`)"],
          ["AI Provider", "**OpenRouter only** (`https://openrouter.ai/api/v1/chat/completions`)"],
          ["Channel Memory", "Last **20 messages** (10 exchanges) per channel (`utils/conversation.py`)"],
          ["Emoji Catalog", "**41** named entries in `knowledge/emoji_catalog.json`"],
          ["Concurrency", "`asyncio.Semaphore(5)` max concurrent AI calls + **3s** per-user cooldown"]
        ]
      },
      { t: "h", text: "Major subsystems" },
      {
        t: "list",
        items: [
          "**AI chat & persona priming**: OpenRouter fallback chain with `IDENTITY_SEED` priming so replies stay in character across models.",
          "**Study Resource Hub**: fetch notes, mind maps, audio, quizzes, and revision links by code or search query, plus interactive add/edit wizards and role checks.",
          "**Custom emoji manager**: sync application emojis from Discord, browse/debug entries, rename numbered uploads, and replace `[[key]]` placeholders automatically.",
          "**Developer tools**: **Code Doctor** (`?doctor`) for diagnosing and patching Python files with backups, plus hot-reload (`?reload`) and log viewers.",
          "**AI error handler & email alerts**: catches unhandled command/slash errors, asks OpenRouter for root cause + temp fix + coder prompt, generates an HTML report, and sends via SMTP or SendGrid with rate limiting.",
          "**Security & gating**: ToS reaction gate (`👍` / `👎`), owner/admin role lists, user block/unblock, DM allow-list, and optional Fernet `.env` encryption."
        ]
      },
      { t: "h", text: "Version & prefix notes" },
      {
        t: "p",
        text: "The repository carries a few internal doc drifts from active iteration: `README.md` lists `v1.0.0`, `utils/config_loader.py` defaults to `v6.0.0`, and `.env.example` sets `v7.0.0`. Likewise, `README.md` states “24 commands / 19 utils / 10 messages”, while the actual source ships **37 commands**, **25 utility modules**, and **20 messages** per channel. Always treat the code defaults and reference tables here as authoritative."
      }
    ]
  },
  {
    path: "quickstart",
    title: "Quickstart & Setup",
    summary: "Install dependencies, configure .env safely (fixing prefix and file-path mismatches), and start the bot.",
    lead: "Getting Rei-kun-Bot online takes Python 3.13, a Discord bot token, and an OpenRouter API key — plus two quick `.env` checks so the bot finds the right prompt and emoji catalog files.",
    group: "Getting Started",
    updated: "2026-10-17",
    seeAlsoIds: ["commands", "ai-and-memory", "security-and-self-hosting"],
    keywords: ["quickstart", "install", "discord_token", "openrouter_api_key", "requirements.txt", "prefix", "env", "emojisync"],
    blocks: [
      { t: "h", text: "Prerequisites" },
      {
        t: "list",
        items: [
          "**Python 3.13** (comment header in `app.py` targets 3.13).",
          "**Discord Bot Token** from the Discord Developer Portal with **Message Content**, **Server Members**, and **Presence** privileged intents enabled.",
          "**OpenRouter API Key** from `openrouter.ai/keys`."
        ]
      },
      { t: "h", text: "Installation steps" },
      {
        t: "steps",
        items: [
          {
            title: "Clone and install packages",
            body: "```bash\ngit clone https://github.com/Aj-Niplex/Rei-kun-Bot.git\ncd Rei-kun-Bot\npip install -r requirements.txt\n```"
          },
          {
            title: "Copy and edit `.env`",
            body: "Copy `.env.example` to `.env`, set `DISCORD_TOKEN` and `OPENROUTER_API_KEY`, and verify your `BOT_PREFIX`, `SYSTEM_PROMPT_FILE`, `EMOJI_CATALOG_FILE`, and admin/owner IDs.\n\n```env\nDISCORD_TOKEN=your_discord_bot_token\nOPENROUTER_API_KEY=your_openrouter_key\nOPENROUTER_MODELS=openrouter/auto,deepseek/deepseek-r1:free,meta-llama/llama-3.3-70b:free\nBOT_PREFIX=?\nSYSTEM_PROMPT_FILE=ai/system_prompt.txt\nEMOJI_CATALOG_FILE=knowledge/emoji_catalog.json\nBOT_ADMIN_USER_IDS=your_numeric_discord_id\nBOT_OWNER_USER_IDS=your_numeric_discord_id\nERROR_HANDLER_ENABLED=false\n```"
          },
          {
            title: "Start the bot",
            body: "```bash\npython app.py\n```\nOn startup, `setup_hook()` ensures storage folders exist, loads all 25 modules under `commands/`, starts `AIMonitor`, and runs `bot.tree.sync()` to register `/help`."
          },
          {
            title: "Initial Discord setup",
            body: "Run `?emojisync` (admin) to sync custom emojis and `?help` (or `/help`) to open the interactive help menu."
          }
        ]
      },
      {
        t: "callout",
        tone: "warning",
        title: "Watch these three `.env` / code mismatches",
        text: "1. **Prefix conflict**: `utils/config_loader.py` defaults `BOT_PREFIX` to `?`, whereas `.env.example` sets `!`. Pick one explicitly in `.env`.\n2. **File-path defaults**: `config_loader.py` defaults to `ai/knowledge/emoji_catalog.json` and `ai/system prompt.txt`, while the real repo files are `knowledge/emoji_catalog.json` and `ai/system_prompt.txt` (matching `.env.example`).\n3. **Self-host error emails**: `core/ownership.py` overrides `.env` error-report routing — review it before enabling `ERROR_HANDLER_ENABLED=true`."
      },
      { t: "h", text: "Dependencies (`requirements.txt`)" },
      {
        t: "table",
        head: ["Package", "Constraint", "Role"],
        rows: [
          ["`discord.py`", "`==2.6.4`", "Discord gateway, prefix & hybrid/slash commands, embeds, reactions"],
          ["`aiohttp`", "`>=3.10.0`", "Shared async HTTP session for OpenRouter API calls"],
          ["`psutil`", "`>=6.0.0`", "CPU / RAM / process metrics for `?activity` and monitoring"],
          ["`python-dotenv`", "`>=1.0.0`", "Loads `.env` configuration"],
          ["`pyyaml`", "`>=6.0.0`", "Reads `config/bot_identity.yaml`"],
          ["`cryptography`", "`>=43.0.0`", "Fernet encryption/decryption for `ENC:` secrets"],
          ["`yt-dlp`", "`>=2024.0.0`", "Media utility dependency"]
        ]
      }
    ]
  },
  {
    path: "commands",
    title: "Command Reference (37 Commands)",
    summary: "Complete categorized reference for all 37 registered commands across 25 command files, including aliases and permissions.",
    lead: "Rei-kun-Bot auto-loads all 25 Python modules in `commands/`. There are 37 registered commands in total: 36 prefix commands (using `BOT_PREFIX`) and 1 hybrid command (`/help` or `?help`).",
    group: "Reference",
    updated: "2026-10-17",
    seeAlsoIds: ["overview", "ai-and-memory", "resource-hub-and-admin"],
    keywords: ["commands", "37 commands", "aliases", "hybrid", "help", "ai", "resource", "doctor", "emojisync", "reload", "logs", "backup"],
    blocks: [
      {
        t: "callout",
        tone: "info",
        title: "Only `/help` is a slash command",
        text: "`app.py` calls `bot.tree.sync()` on startup, and contains contradictory comments about slash vs prefix mode. In code, only `help` uses `@bot.hybrid_command` — the other 36 commands are prefix-only (`@bot.command` / `@commands.command`)."
      },
      { t: "h", text: "AI & memory (9 commands)" },
      {
        t: "table",
        head: ["Command", "Aliases", "Access", "Description"],
        rows: [
          ["`ai <prompt>`", "—", "All (ToS gate)", "Chat with the Rei-kun persona via OpenRouter fallback"],
          ["`clearhistory`", "`clearchat`, `resetai`", "All / Admin*", "Clear conversation history for the current channel"],
          ["`aihelp`", "`ahelp`", "All", "Show AI help and active model list"],
          ["`tell`", "`tr`", "All (reply)", "Translate and simply explain the replied-to message"],
          ["`fix`", "—", "All (reply)", "Rewrite the replied-to message softly and clearly"],
          ["`topic`", "—", "All", "Generate a short conversation starter topic"],
          ["`quote`", "—", "All", "Generate a motivational quote under 15 words"],
          ["`remember`", "—", "All", "Recall a random saved server memory"],
          ["`save`", "—", "All (reply)", "Save the replied-to message into `memories`, `promises`, `fights`, or `dates`"]
        ]
      },
      { t: "h", text: "Study Resource Hub (4 commands)" },
      {
        t: "table",
        head: ["Command", "Aliases", "Access", "Description"],
        rows: [
          ["`resource <code>`", "—", "All", "Look up and deliver a study resource by code"],
          ["`resourceadd`", "—", "Resource perms", "Interactive wizard to add notes, mind maps, audio, quizzes, or revision links"],
          ["`resourceedit`", "—", "Resource perms", "Edit an existing study resource"],
          ["`ai-code-detection [query]`", "—", "All", "Search study resources by topic, chapter, or subject"]
        ]
      },
      { t: "h", text: "Custom emoji manager (5 commands)" },
      {
        t: "table",
        head: ["Command", "Aliases", "Access", "Description"],
        rows: [
          ["`emojisync`", "`syncemoji`", "Admin", "Sync application emojis from the Discord API"],
          ["`emojilist`", "`emojis`", "All", "Paginated browser of available named emojis"],
          ["`emojidebug [name]`", "`edebug`", "Admin", "Inspect raw emoji ID, animation flag, and catalog mapping"],
          ["`emojiname <old> <new>`", "—", "Admin", "Rename a numbered emoji locally (e.g., `?emojiname 1000075060 bat`)"],
          ["`emojiadd <name> <id> [anim]`", "—", "Admin", "Manually register a custom emoji entry"]
        ]
      },
      { t: "h", text: "Admin, access & prompts (10 commands)" },
      {
        t: "table",
        head: ["Command", "Aliases", "Access", "Description"],
        rows: [
          ["`promote <@member>`", "—", "Owner", "Grant bot admin privileges"],
          ["`demote <@member>`", "—", "Owner", "Revoke bot admin privileges"],
          ["`admins`", "—", "Admin / Owner", "List configured bot admins"],
          ["`botblock <@member>`", "—", "Admin", "Block a user from invoking bot commands"],
          ["`botunblock <@member>`", "—", "Admin", "Unblock a previously blocked user"],
          ["`prompt`", "—", "Admin · **DM only**", "View the current `ai/system_prompt.txt` file"],
          ["`setprompt <text>`", "—", "Admin · **DM only**", "Replace `ai/system_prompt.txt` from DM"],
          ["`reload [module]`", "—", "Admin", "Hot-reload one command module (or `all` / `*`) without restarting"],
          ["`backup [reason]`", "—", "Admin", "Create a manual timestamped backup with a unique code"],
          ["`doctor [target]`", "—", "Owner / Admin", "Code Doctor: analyze Python errors and propose/apply patches with interactive buttons"]
        ]
      },
      { t: "h", text: "System, diagnostics & utility (9 commands)" },
      {
        t: "table",
        head: ["Command", "Aliases", "Access", "Description"],
        rows: [
          ["`help` *(hybrid `/` & prefix)*", "`helpme`", "All", "Interactive help menu (only command synced as a Discord slash command)"],
          ["`ping`", "—", "All", "Check bot websocket latency"],
          ["`botinfo`", "`aboutbot`", "All", "Show version, server count, Python/discord.py stats, and runtime info"],
          ["`userid <username>`", "—", "All", "Look up a Discord user's numeric ID"],
          ["`activity`", "—", "All", "Show session activity and `psutil` performance stats"],
          ["`healthcheck`", "`health`, `status`", "Admin", "Verify loaded command modules and subsystem health"],
          ["`logs [user_id] [page]`", "—", "Admin (user logs)", "View recent event logs or user-specific history"],
          ["`vpslogs [lines]`", "`vlog`", "Owner", "View VPS/host logs (default 50 lines)"],
          ["`clearlogs [user_id]`", "—", "Admin / Owner", "Clear one user's logs (admin) or all logs (owner)"]
        ]
      },
      {
        t: "p",
        text: "*Total verified: 9 + 4 + 5 + 10 + 9 = **37 commands** across 25 files. Certain commands (`DELETE_COMMANDS` in `app.py:73-77`) auto-delete the caller's invoking message after execution to keep channels tidy.*"
      }
    ]
  },
  {
    path: "ai-and-memory",
    title: "AI Routing, Persona & Memory",
    summary: "How OpenRouter fallback, IDENTITY_SEED priming, concurrency limits, channel history, and [[emoji]] rendering work.",
    lead: "All generative commands (`ai`, `tell`, `fix`, `topic`, `quote`, and error diagnosis) flow through `utils/ai.py` using a shared `aiohttp` session.",
    group: "Reference",
    updated: "2026-10-17",
    seeAlsoIds: ["commands", "quickstart", "security-and-self-hosting"],
    keywords: ["openrouter", "identity_seed", "fallback", "semaphore", "cooldown", "conversation history", "emoji", "41 emojis", "system_prompt"],
    blocks: [
      { t: "h", text: "OpenRouter fallback chain" },
      {
        t: "p",
        text: "Rei-kun-Bot posts chat completions exclusively to `https://openrouter.ai/api/v1/chat/completions` (`temperature: 0.75`, `X-Title: Rei-kun`). Models are tried sequentially until one returns non-empty content:"
      },
      {
        t: "list",
        items: [
          "**`OPENROUTER_MODELS` env var**: comma-separated model IDs tried in exact order.",
          "**`utils/config_loader.py` default**: `[\"openrouter/auto\"]` when `OPENROUTER_MODELS` is unset.",
          "**`utils/ai.py` fallback list** (if `OPENROUTER_MODELS` is empty): `openrouter/auto` → `deepseek/deepseek-r1:free` → `meta-llama/llama-3.3-70b:free`.",
          "**`.env.example` recommended list**: `openrouter/auto,deepseek/deepseek-r1:free,meta-llama/llama-3.3-70b:free,google/gemini-2.5-pro:free`."
        ]
      },
      { t: "h", text: "Persona preservation (`IDENTITY_SEED`)" },
      {
        t: "p",
        text: "Some hosted models soften or ignore system prompts. Before sending channel history and the user prompt, `utils/ai.py` injects a two-turn `IDENTITY_SEED` (`\"Who are you and who made you?\"` → assistant intro in Rei-kun's voice) so every fallback model stays anchored to the persona. If an optional locked `core.system_prompt.get_system_prompt()` module exists, it takes priority over `SYSTEM_PROMPT_FILE`."
      },
      { t: "h", text: "Context injected into each prompt" },
      {
        t: "kv",
        rows: [
          ["System prompt", "First readable path from `SYSTEM_PROMPT_FILE`, `ai/system prompt.txt`, `ai/system_prompt.txt`"],
          ["Server memory", "`build_memory_context(guild_id)` from saved `?save` entries"],
          ["Bot help & version", "`ai/knowledge/bot_help.txt` and `ai/knowledge/version_log_v1.txt` (if present)"],
          ["Emoji context", "Up to **60** items injected dynamically only when the prompt mentions `emoji`, `gif`, `react`, `sticker`, or `custom`"],
          ["Channel history", "Last **`MAX_MESSAGES = 20`** messages (10 exchanges) per channel (`utils/conversation.py`); raw text saved before emoji parsing"],
          ["Speaker hint", "When `author_name` is passed, adds a user turn noting the active speaker's display name"]
        ]
      },
      { t: "h", text: "Concurrency & cooldowns (`utils/concurrency.py`)" },
      {
        t: "table",
        head: ["Control", "Default", "Behavior"],
        rows: [
          ["`AI_SEMAPHORE`", "`5` concurrent calls", "Caps simultaneous OpenRouter requests and tracks queue depth"],
          ["`_cooldown_seconds`", "`3` seconds per user", "Tracks `{user_id: last_request_timestamp}`; prunes entries older than 60s"],
          ["HTTP session", "Shared `aiohttp.ClientSession`", "Reused across requests to avoid TLS handshake overhead"]
        ]
      },
      { t: "h", text: "Custom emoji placeholders (`[[key]]`)" },
      {
        t: "p",
        text: "After a model responds, `parse_emojis(render_asset_placeholders(result))` swaps placeholders such as `[[purpleribbon]]` or `[[flower]]` using the **41** entries in `knowledge/emoji_catalog.json`. Because raw assistant text is saved into channel history before replacement, future prompts never bloat with raw `<:name:id>` Discord snowflakes."
      }
    ]
  },
  {
    path: "resource-hub-and-admin",
    title: "Resource Hub, ToS & Code Doctor",
    summary: "Study resource codes, Terms-of-Service reaction gating, auto-deletion, hot-reload, and Code Doctor patching.",
    lead: "Beyond chat, Rei-kun-Bot bundles community workflows for sharing study links, onboarding new users with a reaction-based ToS gate, and maintaining its own Python modules from Discord.",
    group: "Reference",
    updated: "2026-10-17",
    seeAlsoIds: ["commands", "security-and-self-hosting"],
    keywords: ["resource hub", "tos", "terms of service", "code doctor", "hot reload", "backup", "dm gating", "auto delete"],
    blocks: [
      { t: "h", text: "Study Resource Hub" },
      {
        t: "p",
        text: "Students can request study material by code (`?resource <code>`) or search by topic/chapter (`?ai-code-detection <query>`). Authorized contributors use `?resourceadd` and `?resourceedit` interactive wizards to manage notes, mind maps, audio, quizzes, and revision links."
      },
      {
        t: "kv",
        rows: [
          ["`RESOURCE_TRIGGER_CHANNEL_ID`", "Channel where bare resource codes trigger auto-DM (`0` disables)"],
          ["`RESOURCE_NOTIFY_USER_ID`", "User ID notified on add/edit/missing-code events (`0` disables)"],
          ["`RESOURCE_ALLOWED_USER_IDS`", "Comma-separated Discord user IDs permitted to add/edit"],
          ["`RESOURCE_ALLOWED_ROLE_IDS`", "Comma-separated Discord role IDs permitted to add/edit"],
          ["`RESOURCE_ALLOW_ADMINISTRATOR`", "`true` by default — allows guild Administrators to manage resources"]
        ]
      },
      { t: "h", text: "Terms of Service reaction gate (`app.py:83-134`)" },
      {
        t: "steps",
        items: [
          { title: "Skip check", body: "Bot admins, DMs, and bypass commands (`tos`, `agree`) skip the gate." },
          { title: "Prompt user", body: "First-time users receive a ToS embed with `👍` and `👎` reactions and a **60-second** timeout." },
          { title: "Record agreement", body: "`👍` saves agreement in `tos_agreements.json` and lets the command proceed immediately." },
          { title: "Enforce declines", body: "`👎` or timeout increments attempts (`MAX_ATTEMPTS`); reaching zero remaining attempts automatically blocks the user in `blocked_users.json`." }
        ]
      },
      { t: "h", text: "Code Doctor, backups & hot-reload" },
      {
        t: "list",
        items: [
          "**Code Doctor (`?doctor`)**: inspects Python files/errors and suggests or applies patches using interactive Discord buttons (restrict to trusted owner/admin IDs).",
          "**Backups (`?backup`)**: creates timestamped snapshots before edits with a unique recovery code.",
          "**Hot-reload (`?reload`)**: reloads individual extensions under `commands/` (or all modules) without restarting the Python process.",
          "**DM gating**: in `on_message`, DMs from anyone outside `BOT_ADMIN_USERS` / `BOT_ADMIN_USER_IDS` are ignored."
        ]
      },
      { t: "h", text: "Auto-delete command list" },
      {
        t: "p",
        text: "After logging execution, `app.py` attempts to delete the user's invoking message for these housekeeping/utility commands: `reload`, `ping`, `quote`, `topic`, `save`, `remember`, `tell`, `tr`, `fix`, `botinfo`, `userid`, `botblock`, `botunblock`, `promote`, `demote`, and `admins`."
      }
    ]
  },
  {
    path: "security-and-self-hosting",
    title: "Security, Error Emails & Self-Hosting",
    summary: "AI error reporting via SMTP/SendGrid, Fernet secret encryption, rate limits, and mandatory self-host ownership checks.",
    lead: "Rei-kun-Bot includes an automated AI error-diagnosis mailer and Fernet secret encryption (`encrypt_secrets.py`). Before deploying your own fork, review the hardcoded founder overrides carefully.",
    group: "Operations",
    updated: "2026-10-17",
    seeAlsoIds: ["quickstart", "overview", "resource-hub-and-admin"],
    keywords: ["security", "self-hosting", "ownership.py", "fernet", "encrypt_secrets", "smtp", "sendgrid", "rate_limiter", "error handler", "mit"],
    blocks: [
      {
        t: "callout",
        tone: "warning",
        title: "Important for self-hosters: review `core/ownership.py` & defaults",
        text: "The public repository contains **hardcoded founder ID and email constants** inside `core/ownership.py` (which override `ERROR_REPORT_EMAIL` from `.env`), plus personal default fallback values in `utils/config_loader.py` for `BOT_ADMIN_USER_IDS`, `BOT_OWNER_USER_IDS`, and `ERROR_REPORT_EMAIL`. If you self-host or fork this bot, **replace those values in code and `.env` before running** — or set `ERROR_HANDLER_ENABLED=false`."
      },
      { t: "h", text: "AI-powered error handler & email alerts" },
      {
        t: "p",
        text: "Both `on_command_error` (prefix commands) and `on_app_command_error` (slash commands) skip benign user errors (`CommandNotFound`, `MissingRequiredArgument`, `BadArgument`, `MissingPermissions`) and API status noise (`401`, `403`, `404`, `429`), then run a diagnostic workflow on unexpected exceptions:"
      },
      {
        t: "steps",
        items: [
          { title: "Capture traceback", body: "Extracts the full Python traceback, failing file path, command, user, guild, and channel." },
          { title: "Ask OpenRouter", body: "Generates a structured explanation, a quick temporary fix, and a copy-paste-ready coder prompt." },
          { title: "Format HTML report", body: "Builds a formatted HTML attachment via `utils/email_sender.py`." },
          { title: "Send with rate limits", body: "Dispatches via SMTP (`SMTP_HOST`/`SMTP_PORT`/`SMTP_EMAIL`/`SMTP_PASSWORD`) or `SENDGRID_API_KEY` when `ERROR_HANDLER_ENABLED=true`, and replies briefly to the user in Discord." }
        ]
      },
      { t: "h", text: "Email rate limiter (`core/rate_limiter.py`)" },
      {
        t: "table",
        head: ["Limit", "Threshold", "Cooldown"],
        rows: [
          ["Per minute", "`5` emails / min", "`300s` (5-minute burst cooldown)"],
          ["Per hour", "`20` emails / hr", "`1800s` (30-minute hourly cooldown)"],
          ["Per day", "`50` emails / day", "Tracked in circular `deque(maxlen=50)`"]
        ]
      },
      { t: "h", text: "Encrypted `.env` secrets (`core/security.py`)" },
      {
        t: "p",
        text: "Sensitive values like `SMTP_PASSWORD` can be stored encrypted inside `.env` using the `ENC:<fernet-ciphertext>` prefix via `python encrypt_secrets.py`. The master Fernet key lives separately from `.env`, and values are decrypted on load."
      },
      { t: "h", text: "Complete environment variable list" },
      {
        t: "table",
        head: ["Group", "Variables"],
        rows: [
          ["Core APIs", "`DISCORD_TOKEN`, `OPENROUTER_API_KEY`, `OPENROUTER_MODELS`"],
          ["Identity & paths", "`BOT_PREFIX`, `BOT_VERSION`, `BOT_DEV`, `EMOJI_CATALOG_FILE`, `SYSTEM_PROMPT_FILE`"],
          ["Access control", "`BOT_ADMIN_USERS`, `BOT_ADMIN_USER_IDS`, `BOT_OWNER_USER_IDS`"],
          ["Resource Hub", "`RESOURCE_TRIGGER_CHANNEL_ID`, `RESOURCE_NOTIFY_USER_ID`, `RESOURCE_ALLOWED_USER_IDS`, `RESOURCE_ALLOWED_ROLE_IDS`, `RESOURCE_ALLOW_ADMINISTRATOR`"],
          ["Error emails", "`ERROR_HANDLER_ENABLED`, `ERROR_REPORT_EMAIL`, `SMTP_HOST`, `SMTP_PORT`, `SMTP_EMAIL`, `SMTP_PASSWORD`, `SENDGRID_API_KEY`"]
        ]
      },
      { t: "h", text: "Privileged command safety & license" },
      {
        t: "list",
        items: [
          "**Privileged tools**: `?doctor` (auto-patching) and `?reload` execute code changes inside the bot process — keep `BOT_ADMIN_USER_IDS` and `BOT_OWNER_USER_IDS` strictly numeric and limited to trusted operators.",
          "**`.env` permissions**: run `chmod 600 .env` and never commit `.env` or your master encryption key.",
          "**License**: **MIT License** (`LICENSE`, Copyright 2026)."
        ]
      }
    ]
  }
];

export type RkIndex = {
  pages: KmPage[];
  byPath: Map<string, KmPage>;
};

let cache: RkIndex | null = null;

export function getRk(): RkIndex {
  if (cache) return cache;
  const byPath = new Map<string, KmPage>();
  for (const p of RK_PAGES) byPath.set(p.path, p);
  cache = { pages: RK_PAGES, byPath };
  return cache;
}

export function getRkPage(path: string): KmPage | undefined {
  return getRk().byPath.get(path);
}

export function getRkAll(): KmPage[] {
  return RK_PAGES;
}

export function rkSeeAlso(page: KmPage): { title: string; path: string }[] {
  const { byPath } = getRk();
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

export function rkPageText(page: KmPage): string {
  const parts = [page.lead || page.summary, ...page.blocks.map(blockPlain)];
  return parts.filter(Boolean).join("\n\n");
}
