import type { Block, KmPage } from "@/lib/km/types";

export const TF_BASE = "/projects/threadforge-mcp";

export function tfUrl(path: string) {
  return path ? TF_BASE + "/" + path : TF_BASE;
}

export const TF_CHAPTERS: { title: string; paths: string[] }[] = [
  {
    title: "Getting Started",
    paths: ["overview", "quickstart"]
  },
  {
    title: "Reference",
    paths: ["tools-reference", "models-and-storage", "configuration"]
  },
  {
    title: "Operations",
    paths: ["troubleshooting"]
  }
];

export const TF_PAGES: KmPage[] = [
  {
    path: "overview",
    title: "Overview & Architecture",
    summary: "Persistent multi-turn chat threads and shared artifacts served over MCP, backed by the GitHub REST API.",
    lead: "ThreadForge-MCP (v0.1.8) is a compact, single-file Python FastMCP server that gives any MCP client a conversational partner with thread IDs, automatic Gemini model fallback, inline context compression, and GitHub-backed artifact storage.",
    group: "Getting Started",
    since: "v0.1.0",
    updated: "2026-11-29",
    seeAlsoIds: ["quickstart", "tools-reference", "models-and-storage", "troubleshooting"],
    keywords: ["threadforge", "mcp", "fastmcp", "overview", "standalone", "gemini", "github storage", "artifacts", "v0.1.8"],
    blocks: [
      {
        t: "callout",
        tone: "standalone",
        title: "Works 100% standalone",
        text: "ThreadForge-MCP calls the GitHub REST API directly with `httpx` and runs on its own over `stdio` or `streamable-http` (such as Horizon Prefect). It has **zero runtime dependency** on NiPlex-MCP or any other repository."
      },
      {
        t: "callout",
        tone: "bridge",
        title: "Optional NiPlex-MCP proxy bridge",
        text: "If you already run a larger gateway, **NiPlex-MCP** can optionally proxy all **12** ThreadForge tools so clients with a single-connector limit (like Claude Desktop or Claude.ai) can reach persistent threads without adding a second MCP connection."
      },
      {
        t: "callout",
        tone: "warning",
        title: "Prototype status & no LICENSE file yet",
        text: "The repository is a public prototype (`SERVER_VERSION = \"v0.1.8\"`, `pyproject.toml` still at `0.1.0`) and currently has **no `LICENSE` file** on GitHub. Treat it as unlicensed / all rights reserved until an explicit license is added, and do not expose `streamable-http` publicly without authentication and quotas."
      },
      { t: "h", text: "At a glance" },
      {
        t: "kv",
        rows: [
          ["Repository", "`github.com/Aj-Niplex/ThreadForge-MCP` (Public · Python)"],
          ["Entrypoint", "Single top-level `server.py` (722 lines)"],
          ["Runtime Version", "`v0.1.8` (`pyproject.toml` still declares `0.1.0`)"],
          ["MCP Tools", "**12** `@mcp.tool()` functions (chat, diagnostics, threads, artifacts, model preference)"],
          ["Provider", "Google Gemini via `google-genai` (multiple Gemini models — not multiple providers)"],
          ["Persistence", "GitHub Contents REST API (`metadata.json`, `messages.json`, `conversation.md`, `artifacts/`)"],
          ["Transports", "`stdio` (default local) or `streamable-http` (remote / Horizon Prefect)"],
          ["License", "None yet (no `LICENSE` file in repository)"]
        ]
      },
      { t: "h", text: "How a `chat` call flows" },
      {
        t: "mermaid",
        code: `flowchart LR
  C["MCP Client (Claude, Grok, Inspector)"] -->|"chat(message, thread_id?)"| S["ThreadForge FastMCP (server.py)"]
  S -->|"GET metadata.json + messages.json"| G["GitHub Contents API"]
  S -->|"If len(messages) > 30 (inline)"| M["maybe_compress() → Gemini summary"]
  S -->|"Shuffled or preferred model + fallback"| Gemini["Google Gemini (v1beta)"]
  Gemini -->|"Reply"| S
  S -->|"PUT metadata, messages, conversation.md"| G
  S -->|"Markdown reply + thread_id + model"| C`
      },
      { t: "h", text: "Why shared artifacts matter" },
      {
        t: "p",
        text: "Both the **host agent** (connected to ThreadForge over MCP) and **ThreadForge itself** read and write the same per-thread `artifacts/` directory through five CRUD tools (`save_artifact`, `list_artifacts`, `get_artifact`, `update_artifact`, `delete_artifact`). Neither side needs direct GitHub credentials to collaborate on notes, decisions, or snippets."
      },
      { t: "h", text: "Key boundaries" },
      {
        t: "list",
        items: [
          "**Single provider today**: “multi-model” means routing and fallback across multiple Gemini models via `google-genai`, not cross-provider routing to OpenAI or Anthropic.",
          "**Inline compression**: history compression runs synchronously inside `chat()` before the reply call, not in a background worker.",
          "**GitHub API limits**: storage speed, rate limits, and concurrent write SHA conflicts are governed by the GitHub REST API.",
          "**Single owner default**: `OWNER = \"Aj-Niplex\"` is hardcoded in `server.py:69` — self-hosters must edit that constant to target a different GitHub account or org.",
          "**Sensitive content**: choose a **private** storage repository if threads contain personal notes, credentials, or internal plans."
        ]
      }
    ]
  },
  {
    path: "quickstart",
    title: "Quickstart & Deployment",
    summary: "Run ThreadForge-MCP locally over stdio, test with the MCP Inspector, or deploy streamable-http on Horizon Prefect.",
    lead: "ThreadForge requires Python 3.10+, a Google Gemini API key, and a GitHub token with Contents read/write access on your storage repository.",
    group: "Getting Started",
    updated: "2026-11-29",
    seeAlsoIds: ["configuration", "tools-reference", "troubleshooting"],
    keywords: ["quickstart", "install", "uv", "stdio", "streamable-http", "inspector", "horizon prefect", "setup"],
    blocks: [
      { t: "h", text: "Prerequisites" },
      {
        t: "list",
        items: [
          "**Python 3.10+** (managed with `uv`).",
          "**`GEMINI_API_KEY`** from Google AI Studio.",
          "**`GITHUB_TOKEN`** (or `GH_TOKEN`) with `Contents: Read and write` permission on the storage repository (default `Aj-Niplex/save-data`).",
          "Remember to edit `OWNER` in `server.py` (line 69) if you want threads stored under a different GitHub user or organization."
        ]
      },
      { t: "h", text: "Local setup (`stdio`)" },
      {
        t: "steps",
        items: [
          {
            title: "Clone and sync dependencies",
            body: "Install dependencies from `pyproject.toml` using `uv`.\n\n```bash\ngit clone https://github.com/Aj-Niplex/ThreadForge-MCP.git\ncd ThreadForge-MCP\nuv sync\n```"
          },
          {
            title: "Create your `.env` file",
            body: "Copy `.env.example` to `.env` and fill in your keys.\n\n```env\nGEMINI_API_KEY=your_gemini_api_key_here\nGITHUB_TOKEN=ghp_your_token_with_contents_rw\n# Optional overrides\n# THREADFORGE_STORAGE_REPO=save-data\n# THREADFORGE_STORAGE_ROOT=Chatbot MCP data\n# THREADFORGE_MODELS=gemini-2.5-flash,gemini-3.1-flash-lite\n# GEMINI_API_VERSION=v1beta\n# MCP_TRANSPORT=stdio\n```"
          },
          {
            title: "Run the server",
            body: "Launch the FastMCP server directly over `stdio`.\n\n```bash\nuv run python server.py\n```"
          },
          {
            title: "Smoke-test with MCP Inspector",
            body: "Inspect all 12 tools interactively and run `health` followed by `test_models`.\n\n```bash\nuv run mcp dev server.py\n```"
          }
        ]
      },
      { t: "h", text: "Remote deployment (Horizon Prefect)" },
      {
        t: "p",
        text: "ThreadForge supports `streamable-http` for remote MCP hosts such as Horizon Prefect:"
      },
      {
        t: "list",
        items: [
          "Connect the repository in `horizon.prefect.io` (or your preferred Python MCP host).",
          "Set `GEMINI_API_KEY`, `GITHUB_TOKEN`, and `MCP_TRANSPORT=streamable-http` as server secrets.",
          "Optionally pin `THREADFORGE_MODELS` after running `list_models` and `test_models` against your key.",
          "Verify connectivity with the read-only `health` tool before creating threads."
        ]
      },
      {
        t: "callout",
        tone: "tip",
        title: "Verify token whitespace & packaging",
        text: "ThreadForge strips stray spaces and wrapping quotes from `GITHUB_TOKEN`/`GH_TOKEN` automatically. Note that `pyproject.toml` still points Hatch wheel packaging at `packages = [\"src/threadforge\"]` (which does not exist), so run `server.py` directly rather than building a wheel."
      },
      { t: "h", text: "Dependencies (`pyproject.toml`)" },
      {
        t: "table",
        head: ["Package", "Constraint", "Purpose"],
        rows: [
          ["`fastmcp`", "`>=2.0.0`", "MCP server framework, tool registration, `stdio` & `streamable-http` transports"],
          ["`google-genai`", "`>=1.0.0`", "Gemini client (`v1beta` default), chat history, model listing & probes"],
          ["`httpx`", "`>=0.27.0`", "Raw GitHub Contents REST API calls (30s timeout; 15s for `health`)"],
          ["`pydantic`", "`>=2.0.0`", "Schema validation"],
          ["`python-dotenv`", "`>=1.0.0`", "Loads `.env` on startup"],
          ["`mcp[cli]` *(dev)*", "`>=1.0.0`", "Local MCP Inspector via `uv run mcp dev server.py`"]
        ]
      }
    ]
  },
  {
    path: "tools-reference",
    title: "Tools Reference (12 Tools)",
    summary: "Complete parameter and behavior reference for all 12 @mcp.tool() functions exposed by server.py.",
    lead: "ThreadForge-MCP exposes 12 MCP tools across four categories: conversation, diagnostics, thread management, and shared artifacts. Earlier README notes only listed 9 — `test_models`, `list_models`, and `health` are live in v0.1.8.",
    group: "Reference",
    updated: "2026-11-29",
    seeAlsoIds: ["overview", "models-and-storage", "troubleshooting"],
    keywords: ["tools", "12 tools", "chat", "test_models", "list_models", "health", "list_threads", "get_thread", "save_artifact", "list_artifacts", "get_artifact", "update_artifact", "delete_artifact", "set_model_preference"],
    blocks: [
      {
        t: "callout",
        tone: "info",
        title: "Count verified against `server.py`",
        text: "There are **12** `@mcp.tool()` definitions in `server.py` (matching NiPlex-MCP's 12-tool proxy count). The three diagnostic tools (`test_models`, `list_models`, `health`) were added without updating the repository README table."
      },
      { t: "h", text: "Summary table" },
      {
        t: "table",
        head: ["Tool", "Category", "Access", "Purpose"],
        rows: [
          ["`chat`", "Conversation", "Read / Write + LLM", "Send a message, continue or create a thread, run inline compression, and persist"],
          ["`set_model_preference`", "Routing", "Write", "Set or clear a thread's preferred Gemini model (persisted in `metadata.json`)"],
          ["`list_threads`", "Threads", "Read", "List thread folder names from `STORAGE_ROOT` (reverse-sorted lexicographically)"],
          ["`get_thread`", "Threads", "Read", "Fetch metadata + summary + last 6 messages, or full Markdown history"],
          ["`save_artifact`", "Artifacts", "Write", "Create or overwrite `{kind}_{title}.md` inside `{thread_id}/artifacts/`"],
          ["`list_artifacts`", "Artifacts", "Read", "List sorted filenames in `{thread_id}/artifacts/`"],
          ["`get_artifact`", "Artifacts", "Read", "Read one artifact's full Markdown content by filename"],
          ["`update_artifact`", "Artifacts", "Write", "Replace body (and optionally title) of an existing artifact; fails clearly if missing"],
          ["`delete_artifact`", "Artifacts", "Destructive Write", "Delete an artifact from GitHub (recoverable only from Git history)"],
          ["`health`", "Diagnostics", "Read-only", "Report server version, key presence, storage target, and GitHub repo push permission"],
          ["`list_models`", "Diagnostics", "Read-only", "List `generateContent`-capable models for both `v1` and `v1beta`"],
          ["`test_models`", "Diagnostics", "Probe (LLM)", "Probe configured + candidate models in parallel (20s cap, 8 workers) with a system instruction"]
        ]
      },
      { t: "h", text: "Conversation & routing" },
      {
        t: "entries",
        items: [
          {
            anchor: "chat",
            title: "chat(message, thread_id=None, model=None, system_prompt=None)",
            meta: "Read/Write · LLM",
            body: "Primary entrypoint. Generates a UUIDv4 `thread_id` if omitted, loads thread history from GitHub, appends the user message, runs synchronous `maybe_compress(thread)` if `len(messages) > 30`, builds the system prompt (appending `thread[\"summary\"]` if present), calls `call_with_fallback()`, saves the exchange, and returns Markdown containing the thread ID, model used, `SERVER_VERSION`, and reply."
          },
          {
            anchor: "set_model_preference",
            title: "set_model_preference(thread_id, model=None)",
            meta: "Write",
            body: "Persists `thread[\"model_preference\"]` in `metadata.json`. Pass `model=None` to revert to random top-tier selection."
          }
        ]
      },
      { t: "h", text: "Thread inspection" },
      {
        t: "entries",
        items: [
          {
            anchor: "list_threads",
            title: "list_threads(limit=20)",
            meta: "Read",
            body: "Lists subdirectories under `{OWNER}/{STORAGE_REPO}/{STORAGE_ROOT}` via GitHub Contents API, sorted in reverse alphabetical order and sliced to `limit`. Note: because `chat` generates UUIDv4 IDs, ordering is lexicographical rather than chronological."
          },
          {
            anchor: "get_thread",
            title: "get_thread(thread_id, full=False)",
            meta: "Read",
            body: "When `full=False`, returns metadata, summary, and the last 6 messages truncated to 300 chars each. When `full=True`, returns the full conversation formatted as Markdown."
          }
        ]
      },
      { t: "h", text: "Shared artifacts" },
      {
        t: "entries",
        items: [
          {
            anchor: "save_artifact",
            title: "save_artifact(thread_id, title, content, kind=\"note\")",
            meta: "Write",
            body: "Sanitizes `title` (max 80 chars, spaces → `_`) into `{kind}_{safe_title}.md` and creates or overwrites it under `artifacts/` with a metadata header (`Kind`, `Thread`, `Filename`, `Updated`)."
          },
          {
            anchor: "list_artifacts",
            title: "list_artifacts(thread_id)",
            meta: "Read",
            body: "Returns a sorted Markdown list of files in `{STORAGE_ROOT}/{thread_id}/artifacts/`."
          },
          {
            anchor: "get_artifact",
            title: "get_artifact(thread_id, filename)",
            meta: "Read",
            body: "Fetches `{filename}` (strips any leading path segments via `.split(\"/\")[-1]`) from the thread's `artifacts/` folder."
          },
          {
            anchor: "update_artifact",
            title: "update_artifact(thread_id, filename, content, title=None)",
            meta: "Write",
            body: "Checks the file exists first (returns a clear message if missing), infers `kind` from the `{kind}_` filename prefix, refreshes the header timestamp, and overwrites using the existing GitHub SHA."
          },
          {
            anchor: "delete_artifact",
            title: "delete_artifact(thread_id, filename)",
            meta: "Destructive Write",
            body: "Deletes the artifact via GitHub Contents `DELETE` with the current SHA. Recoverable only from repository Git history."
          }
        ]
      },
      { t: "h", text: "Diagnostics" },
      {
        t: "entries",
        items: [
          {
            anchor: "health",
            title: "health()",
            meta: "Read-only · Safe",
            body: "Prints `SERVER_VERSION`, whether `GEMINI_API_KEY` and `GITHUB_TOKEN` are set, the storage path, configured model order, and live GitHub repo accessibility (`OK` with `push=true/false`, or clear `401` / `404` guidance)."
          },
          {
            anchor: "list_models",
            title: "list_models()",
            meta: "Read-only",
            body: "Queries both `v1` and `v1beta` endpoints for your `GEMINI_API_KEY` and lists every model advertising `generateContent`, plus the currently configured `TOP_TIER_MODELS` order."
          },
          {
            anchor: "test_models",
            title: "test_models(models=\"\")",
            meta: "Probe · LLM",
            body: "Sends `\"Reply with just the word OK.\"` with `system_instruction=\"Be terse.\"` in parallel (`ThreadPoolExecutor(max_workers=8)`, 20s timeout per model) and reports pass/fail and latency. When `models` is empty, probes `TOP_TIER_MODELS` plus `CANDIDATE_MODELS`."
          }
        ]
      }
    ]
  },
  {
    path: "models-and-storage",
    title: "Models, Compression & Storage",
    summary: "Gemini routing pools, fallback order, synchronous inline compression, and the actual GitHub storage layout.",
    lead: "Understanding ThreadForge's model selection, compression trigger, and GitHub file writes helps avoid surprises with latency, API quotas, and system instructions.",
    group: "Reference",
    updated: "2026-11-29",
    seeAlsoIds: ["configuration", "tools-reference", "troubleshooting"],
    keywords: ["models", "gemini", "fallback", "compression", "storage", "save-data", "metadata.json", "messages.json", "conversation.md", "summary.md"],
    blocks: [
      { t: "h", text: "Default model pools (`server.py`)" },
      {
        t: "p",
        text: "All model calls use `google-genai` defaulting to API version **`v1beta`** (required because Gemini `v1` rejects `system_instruction` and excludes preview models)."
      },
      {
        t: "table",
        head: ["Pool", "Models", "Role"],
        rows: [
          ["`TOP_TIER_MODELS`", "`gemini-2.5-flash`, `gemini-3.1-flash-lite`, `gemini-3.8-flash`, `gemini-3.1-pro-preview`", "Default pool for `chat()` selection & fallback (overridable via `THREADFORGE_MODELS`)"],
          ["`CANDIDATE_MODELS`", "`gemini-3.5-flash`, `gemini-3.6-flash`, `gemini-3.7-flash`, `gemini-3.1-flash-lite`, `gemini-2.5-flash-lite`, `gemini-flash-latest`, `gemma-4-31b-it`", "Extra names probed automatically by `test_models()` when `models=\"\"`"],
          ["`CHEAP_COMPRESS_MODEL`", "`_models_override[0]` if set, else `gemini-2.5-flash`", "Preferred model passed to `call_with_fallback()` during history compression"]
        ]
      },
      { t: "h", text: "Selection & fallback behavior" },
      {
        t: "list",
        items: [
          "**When a preferred model is set** (per-call `model` or per-thread `model_preference`) **and exists in `TOP_TIER_MODELS`**: that model is tried first, followed by the remaining pool.",
          "**When no preferred model is set** (or the preferred name is not in `TOP_TIER_MODELS`): the pool is **randomly shuffled** on every call.",
          "**Retry trigger**: any raised exception or empty/whitespace-only reply moves to the next candidate. Errors are redacted (`GEMINI_API_KEY` replaced with `***`) and truncated to 160 chars each.",
          "**All failed**: raises `RuntimeError(\"All models failed. ...\")` listing every attempted model's error."
        ]
      },
      { t: "h", text: "Synchronous inline compression" },
      {
        t: "p",
        text: "Contrary to the README phrasing (“background context compression”), `maybe_compress(thread, max_messages=30)` runs **synchronously inline** inside `chat()` before generating the assistant's reply:"
      },
      {
        t: "steps",
        items: [
          { title: "Check threshold", body: "If `len(messages) <= 30`, returns immediately." },
          { title: "Split history", body: "Keeps the most recent `12` messages intact and sends `messages[:-12]` to be summarized into a single concise paragraph." },
          { title: "Update thread state", body: "Appends the summary to `thread[\"summary\"]` and replaces older messages with `{ \"role\": \"system\", \"content\": \"[Compressed earlier context]\\n...\" }` followed by the last 12 messages." },
          { title: "Best-effort failure", body: "Any exception during summarization is swallowed so the full history stays intact and `chat()` still proceeds." }
        ]
      },
      { t: "h", text: "Actual GitHub storage layout" },
      {
        t: "code",
        label: "Written inside {OWNER}/{THREADFORGE_STORAGE_REPO}/{THREADFORGE_STORAGE_ROOT}/",
        text: `{STORAGE_ROOT}/
└─ {thread_id}/
   ├─ metadata.json      # thread_id, created_at, updated_at, model_preference, summary
   ├─ messages.json      # full array of { role, content, ts, model? }
   ├─ conversation.md    # human-readable mirror (best-effort; errors ignored)
   └─ artifacts/
      └─ {kind}_{title}.md`
      },
      {
        t: "callout",
        tone: "warning",
        title: "No `summary.md` is written",
        text: "The repository README diagram shows a `summary.md` file, but `save_thread()` in `server.py` never creates it. Summaries are stored exclusively in the `summary` field of `metadata.json` (and injected as a system message inside `messages.json` after compression)."
      }
    ]
  },
  {
    path: "configuration",
    title: "Configuration & Environment",
    summary: "All environment variables read by server.py, including undocumented overrides missing from .env.example.",
    lead: "ThreadForge loads `.env` via `python-dotenv` on startup. Two key overrides (`THREADFORGE_MODELS` and `GEMINI_API_VERSION`) and the `GH_TOKEN` fallback are read directly in `server.py` even though they are omitted from `.env.example`.",
    group: "Reference",
    updated: "2026-11-29",
    seeAlsoIds: ["quickstart", "models-and-storage", "troubleshooting"],
    keywords: ["env", "environment variables", "GEMINI_API_KEY", "GITHUB_TOKEN", "GH_TOKEN", "THREADFORGE_MODELS", "GEMINI_API_VERSION", "MCP_TRANSPORT", "THREADFORGE_STORAGE_REPO", "THREADFORGE_STORAGE_ROOT"],
    blocks: [
      { t: "h", text: "Environment variables" },
      {
        t: "table",
        head: ["Variable", "Required", "Default", "Notes"],
        rows: [
          ["`GEMINI_API_KEY`", "Yes (for chat/models)", "`None`", "Google Gemini API key; redacted to `***` in error messages"],
          ["`GITHUB_TOKEN`", "Yes (for writes/private repos)", "`None`", "Bearer token with `Contents: Read and write` on storage repo; quotes/spaces stripped"],
          ["`GH_TOKEN`", "Fallback", "`None`", "Used automatically if `GITHUB_TOKEN` is unset or empty"],
          ["`THREADFORGE_STORAGE_REPO`", "No", "`save-data`", "Repository name under hardcoded `OWNER`"],
          ["`THREADFORGE_STORAGE_ROOT`", "No", "`Chatbot MCP data`", "Root folder path inside the storage repo"],
          ["`THREADFORGE_MODELS`", "No", "`TOP_TIER_MODELS`", "Comma-separated model override; **not in `.env.example`**. First item also becomes `CHEAP_COMPRESS_MODEL`"],
          ["`GEMINI_API_VERSION`", "No", "`v1beta`", "API version override (`v1beta` or `v1`); **not in `.env.example`**. `v1` rejects system instructions"],
          ["`MCP_TRANSPORT`", "No", "`stdio`", "Passed directly to `mcp.run(transport=...)`; use `streamable-http` for remote hosting"]
        ]
      },
      { t: "h", text: "Hardcoded constants in `server.py`" },
      {
        t: "kv",
        rows: [
          ["`OWNER` (`server.py:69`)", "`\"Aj-Niplex\"` — cannot be overridden via `.env` today; edit source to point at another GitHub account or org."],
          ["`GITHUB_API` (`server.py:68`)", "`\"https://api.github.com\"`"],
          ["`SERVER_VERSION` (`server.py:28`)", "`\"v0.1.8\"` (note: `pyproject.toml` still declares `\"0.1.0\"`)."],
          ["`max_messages` (`server.py:327`)", "`30` (keeps last `12` messages when compressing)."]
        ]
      },
      { t: "h", text: "Security checklist" },
      {
        t: "list",
        items: [
          "Scope `GITHUB_TOKEN` as a **fine-grained PAT** restricted to the single storage repository with `Contents: Read and write` only.",
          "Make the storage repository **private** if threads may contain personal context or work snippets.",
          "Never commit `.env` to Git; put secrets in your host's secret manager (e.g., Horizon Prefect secrets).",
          "Do not expose `streamable-http` publicly without gateway authentication (e.g., Horizon OAuth) and rate limits."
        ]
      }
    ]
  },
  {
    path: "troubleshooting",
    title: "Troubleshooting & Known Quirks",
    summary: "Common GitHub auth errors, Gemini v1 vs v1beta failures, and verified prototype quirks in v0.1.8.",
    lead: "Run the read-only `health` tool first, then `list_models` and `test_models` to isolate whether an error is GitHub storage, token permissions, or Gemini model availability.",
    group: "Operations",
    updated: "2026-11-29",
    seeAlsoIds: ["overview", "configuration", "tools-reference"],
    keywords: ["troubleshooting", "401", "403", "404", "v1beta", "system_instruction", "quirks", "bugs", "summary.md", "uuid", "pyproject"],
    blocks: [
      { t: "h", text: "Common errors" },
      {
        t: "table",
        head: ["Symptom", "Likely Cause", "Fix"],
        rows: [
          ["GitHub `401 Bad credentials`", "Expired, revoked, or mistyped `GITHUB_TOKEN`, or server not restarted after updating secrets", "Rotate token, update host secret, restart server, re-run `health()`"],
          ["GitHub `403` refused", "Token lacks `Contents: Read and write` on storage repo or hit GitHub rate limit", "Grant Contents read/write on the specific storage repo and wait if rate-limited"],
          ["GitHub `404` on `health()`", "Token cannot see `{OWNER}/{STORAGE_REPO}` (missing token or repo not granted to fine-grained PAT)", "Confirm repo name in `THREADFORGE_STORAGE_REPO`, `OWNER` in `server.py`, and PAT repo selection"],
          ["Gemini rejects `system_instruction`", "`GEMINI_API_VERSION` explicitly set to `v1`", "Unset `GEMINI_API_VERSION` or set it to `v1beta` (default in `v0.1.8`)"],
          ["`All models failed` / 503 high demand", "Selected or preview Gemini models temporarily overloaded or unavailable on your key tier", "Run `list_models()` and `test_models()`, then pin working IDs in `THREADFORGE_MODELS`"],
          ["`uv build` fails looking for `src/threadforge`", "`pyproject.toml` wheel target does not match the flat `server.py` layout", "Run `uv run python server.py` directly; no wheel build is needed"]
        ]
      },
      { t: "h", text: "Verified prototype quirks in `v0.1.8`" },
      {
        t: "p",
        text: "Documented honestly from the source so integrators can account for them:"
      },
      {
        t: "list",
        items: [
          "**`list_threads()` is reverse-UUID order, not chronological**: `chat()` creates UUIDv4 thread IDs, and `list_threads()` calls `sorted(dirs, reverse=True)[:limit]` on folder names rather than reading `updated_at`.",
          "**`get_thread()` never reports “not found”**: `load_thread()` returns a freshly initialized dict with `created_at` set when `metadata.json` is missing, so `if not thread.get(\"messages\") and not thread.get(\"created_at\"):` in `get_thread()` never triggers.",
          "**Compressed system message role mapping**: `maybe_compress()` inserts `{ \"role\": \"system\", \"content\": \"[Compressed earlier context]...\" }` into `thread[\"messages\"]`, and `call_model()` maps every non-`\"user\"` role to Gemini `\"model\"` (though `summary` is also properly appended to `system_instruction`).",
          "**`summary.md` is not written**: only `metadata.json`, `messages.json`, and best-effort `conversation.md` are saved by `save_thread()`.",
          "**Synchronous compression adds latency**: when a thread crosses 30 messages, `maybe_compress()` runs inside the `chat()` call before generating the reply.",
          "**Concurrent writes can conflict**: `save_thread()` uses per-file GitHub SHAs without retry locking; avoid firing parallel `chat` calls against the exact same `thread_id`.",
          "**Hardcoded `OWNER` & stale `pyproject.toml`**: `OWNER = \"Aj-Niplex\"` is hardcoded in `server.py:69`, `pyproject.toml` still declares `version = \"0.1.0\"`, and there is no `LICENSE` file yet."
        ]
      }
    ]
  }
];

export type TfIndex = {
  pages: KmPage[];
  byPath: Map<string, KmPage>;
};

let cache: TfIndex | null = null;

export function getTf(): TfIndex {
  if (cache) return cache;
  const byPath = new Map<string, KmPage>();
  for (const p of TF_PAGES) byPath.set(p.path, p);
  cache = { pages: TF_PAGES, byPath };
  return cache;
}

export function getTfPage(path: string): KmPage | undefined {
  return getTf().byPath.get(path);
}

export function getTfAll(): KmPage[] {
  return TF_PAGES;
}

export function tfSeeAlso(page: KmPage): { title: string; path: string }[] {
  const { byPath } = getTf();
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

export function tfPageText(page: KmPage): string {
  const parts = [page.lead || page.summary, ...page.blocks.map(blockPlain)];
  return parts.filter(Boolean).join("\n\n");
}
