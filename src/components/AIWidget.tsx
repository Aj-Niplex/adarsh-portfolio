"use client";

import { FormEvent, useCallback, useEffect, useMemo, useRef, useState } from "react";
import { Bot, Check, ChevronDown, LoaderCircle, Mic, MicOff, RotateCcw, Search, Send, Square, TriangleAlert, Volume2, VolumeX, X } from "lucide-react";
import type { ChatEvent, SessionInfo } from "@/lib/chatTypes";
import { FREE_PER_MINUTE, SIGNED_IN_PER_MINUTE } from "@/lib/consent";
import { LottiePlayer } from "./LottiePlayer";
import { SignIn } from "./SignIn";
import { Markdown } from "./Markdown";

type Step = { id: string; label: string; detail?: string; status: "running" | "done" };
type Source = { title: string; url: string };
type DocSearchResult = {
  id: string;
  product: string;
  productName: string;
  group: string;
  title: string;
  section?: string;
  url: string;
  snippet: string;
  score: number;
};

type Msg = {
  id: number;
  role: "user" | "assistant" | "notice";
  content: string;
  steps?: Step[];
  sources?: Source[];
  links?: string[];
  docThread?: DocSearchResult[];
  docThreadState?: "loading" | "done" | "error";
  phase?: "working" | "writing" | "done" | "error";
  ms?: number;
  question?: string;
  /** A short line under a finished answer, for example when the connection dropped before the end. */
  note?: string;
};

// The server sends a heartbeat every few seconds, so a connection that says nothing for this long is dead.
const IDLE_MS = 25_000;
// No answer takes longer than this from first byte to last.
const TOTAL_MS = 75_000;

function readWithin(read: Promise<ReadableStreamReadResult<Uint8Array>>, ms: number) {
  return new Promise<ReadableStreamReadResult<Uint8Array>>((resolve, reject) => {
    const timer = setTimeout(() => reject(new Error("stalled")), ms);
    read.then(
      (value) => {
        clearTimeout(timer);
        resolve(value);
      },
      (error) => {
        clearTimeout(timer);
        reject(error);
      }
    );
  });
}

const GREETING =
  "Ask me about the projects: NiPlex-Harness, NiPlex-MCP, NiPlex Play, Vanshi, ThreadForge-MCP, Rei-kun-Bot, or Niplex Research AI. I read the site's docs before I answer, and you can watch each step.";

const SUGGESTIONS = [
  "What does NiPlex Play v1.3.1 do?",
  "How does NiPlex-Harness keep code safe?",
  "How is NiPlex-MCP structured?",
  "How does Vanshi handle Hinglish dictation?",
  "Compare ThreadForge-MCP, Rei-kun-Bot & Niplex Research AI",
  "Which projects work standalone vs connected?"
];

type BrowserSpeechRecognition = {
  lang: string;
  interimResults: boolean;
  maxAlternatives: number;
  onresult: ((event: { results: ArrayLike<{ isFinal?: boolean; 0?: { transcript?: string } }> }) => void) | null;
  onerror: (() => void) | null;
  onend: (() => void) | null;
  start: () => void;
  stop: () => void;
};

function stripMarkdownForSpeech(md: string): string {
  return md
    .replace(/```[\s\S]*?```/g, " Code block omitted. ")
    .replace(/!\[[^\]]*\]\([^)]*\)/g, "")
    .replace(/\[([^\]]+)\]\([^)]*\)/g, "$1")
    .replace(/`([^`]+)`/g, "$1")
    .replace(/^\s{0,3}#{1,6}\s+/gm, "")
    .replace(/^\s*>\s?/gm, "")
    .replace(/[*_~]+/g, "")
    .replace(/\|/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

let nextId = 1;

/** Sends the question. Retrying after a failure is decided by the caller, so attempts never stack. */
async function postChat(body: string, signal: AbortSignal, extraTries: number) {
  for (let attempt = 0; ; attempt++) {
    try {
      return await fetch("/api/chat", { method: "POST", headers: { "Content-Type": "application/json" }, body, signal });
    } catch (error) {
      if ((error as Error).name === "AbortError" || attempt >= extraTries) throw error;
      await new Promise((resolve) => setTimeout(resolve, 700));
    }
  }
}

function prefersReducedMotion() {
  return typeof window !== "undefined" && window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;
}

/** Reveals streamed text a little at a time so it reads like typing. */
function useTypewriter(target: string, live: boolean) {
  const [shown, setShown] = useState(() => (live ? 0 : target.length));
  const targetRef = useRef(target);
  targetRef.current = target;

  useEffect(() => {
    if (!live) {
      setShown(target.length);
      return;
    }
    if (prefersReducedMotion()) {
      setShown(target.length);
      return;
    }
    let frame = 0;
    const tick = () => {
      setShown((current) => {
        const full = targetRef.current.length;
        if (current >= full) return current;
        const backlog = full - current;
        let next = current + Math.max(1, Math.ceil(backlog / 14));
        const code = targetRef.current.charCodeAt(next - 1);
        if (code >= 0xd800 && code <= 0xdbff) next += 1;
        return Math.min(next, full);
      });
      frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [live, target.length === 0]); // eslint-disable-line react-hooks/exhaustive-deps

  return live ? target.slice(0, shown) : target;
}

function Trace({ steps, phase, ms }: { steps: Step[]; phase: Msg["phase"]; ms?: number }) {
  const working = phase === "working" || phase === "writing";
  const [open, setOpen] = useState(true);
  const wasWorking = useRef(working);

  useEffect(() => {
    // Fold the trace away once the answer is complete; the visitor can open it again.
    if (wasWorking.current && !working) setOpen(false);
    wasWorking.current = working;
  }, [working]);

  const reads = steps.filter((s) => s.id.startsWith("read:")).length;
  const summary = working
    ? "Reading the docs"
    : "Read " + reads + (reads === 1 ? " page" : " pages") + (ms ? " · " + (ms / 1000).toFixed(1) + "s" : "");

  return (
    <div className="trace">
      <button type="button" className="trace-head" onClick={() => setOpen((v) => !v)} aria-expanded={open}>
        {working ? <LoaderCircle size={13} className="spin" /> : <Check size={13} />}
        <span>{summary}</span>
        <ChevronDown size={13} className={"trace-chev" + (open ? " is-open" : "")} />
      </button>
      {open && (
        <ol className="trace-list">
          {steps.map((s) => (
            <li key={s.id} className={s.status === "running" ? "is-running" : "is-done"}>
              <span className="trace-icon" aria-hidden="true">
                {s.status === "running" ? <LoaderCircle size={12} className="spin" /> : <Check size={12} />}
              </span>
              <span className="trace-text">
                <span>{s.label}</span>
                {s.detail && <small>{s.detail}</small>}
              </span>
            </li>
          ))}
        </ol>
      )}
    </div>
  );
}

function DocsThread({ items, state }: { items?: DocSearchResult[]; state?: Msg["docThreadState"] }) {
  const [open, setOpen] = useState(false);
  const count = items?.length ?? 0;

  if (state !== "loading" && count === 0) return null;

  return (
    <div
      className="docs-thread"
      style={{
        margin: "6px 0 8px",
        border: "1px solid var(--border)",
        borderRadius: 10,
        background: "var(--surface-2)",
        overflow: "hidden"
      }}
    >
      <button
        type="button"
        onClick={() => state !== "loading" && setOpen((v) => !v)}
        aria-expanded={open}
        disabled={state === "loading"}
        style={{
          display: "flex",
          alignItems: "center",
          gap: 6,
          width: "100%",
          padding: "6px 10px",
          border: 0,
          background: "transparent",
          color: "var(--muted)",
          font: "inherit",
          fontSize: "0.75rem",
          fontWeight: 600,
          cursor: state === "loading" ? "default" : "pointer",
          textAlign: "left"
        }}
      >
        {state === "loading" ? <LoaderCircle size={12} className="spin" /> : <Search size={12} />}
        <span style={{ flex: 1 }}>
          {state === "loading" ? "Searching docs…" : `Docs thread · ${count} ${count === 1 ? "source" : "sources"}`}
        </span>
        {state !== "loading" && <ChevronDown size={12} className={"trace-chev" + (open ? " is-open" : "")} />}
      </button>
      {open && items && items.length > 0 && (
        <ul style={{ listStyle: "none", margin: 0, padding: "0 8px 8px", display: "grid", gap: 6 }}>
          {items.map((r) => {
            const safeHref = typeof r.url === "string" && r.url.startsWith("/") ? r.url : "/projects";
            return (
              <li
                key={r.id}
                style={{
                  border: "1px solid var(--border)",
                  borderRadius: 8,
                  background: "var(--surface)",
                  padding: "7px 9px"
                }}
              >
                <a
                  href={safeHref}
                  style={{ display: "grid", gap: 3, color: "inherit", textDecoration: "none" }}
                >
                  <span style={{ display: "flex", alignItems: "center", gap: 6, flexWrap: "wrap" }}>
                    <span
                      style={{
                        fontSize: "0.66rem",
                        fontWeight: 700,
                        padding: "1px 6px",
                        borderRadius: 999,
                        border: "1px solid var(--border)",
                        background: "var(--surface-2)",
                        color: "var(--teal)"
                      }}
                    >
                      {r.productName}
                    </span>
                    <strong style={{ fontSize: "0.78rem", color: "var(--ink)" }}>
                      {r.title}
                      {r.section ? ` · ${r.section}` : ""}
                    </strong>
                  </span>
                  {r.snippet && (
                    <span
                      style={{
                        fontSize: "0.73rem",
                        color: "var(--muted)",
                        lineHeight: 1.38,
                        display: "-webkit-box",
                        WebkitLineClamp: 2,
                        WebkitBoxOrient: "vertical",
                        overflow: "hidden"
                      }}
                    >
                      {r.snippet}
                    </span>
                  )}
                </a>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}

function Answer({
  msg,
  ttsSupported,
  speakingId,
  onToggleSpeak
}: {
  msg: Msg;
  ttsSupported: boolean;
  speakingId: number | null;
  onToggleSpeak: (id: number, text: string) => void;
}) {
  const live = msg.phase === "working" || msg.phase === "writing";
  const text = useTypewriter(msg.content, live);
  const typing = live || text.length < msg.content.length;
  const isSpeaking = speakingId === msg.id;
  const allowed = useMemo(() => new Set((msg.links || []).map((l) => l.replace(/\/+$/, "") || "/")), [msg.links]);
  const allowLink = useCallback(
    (href: string) => {
      if (href.startsWith("#")) return true;
      if (href.startsWith("mailto:")) return false;
      let target = href.replace(/[#?].*$/, "").replace(/\/+$/, "") || "/";
      // The same site on another address (a preview or local run) counts as an internal path.
      if (typeof window !== "undefined" && target.startsWith(window.location.origin)) {
        target = target.slice(window.location.origin.length) || "/";
      }
      return allowed.has(target);
    },
    [allowed]
  );

  return (
    <>
      {live && !text && (
        <div className="ai-anim">
          <LottiePlayer name="searching" label="" size={72} fallback={<Search size={28} className="pulse" />} />
          {(!msg.steps || msg.steps.length === 0) && <span className="chat-wait">One moment</span>}
        </div>
      )}
      {(msg.docThreadState === "loading" || (msg.docThread && msg.docThread.length > 0)) && (
        <DocsThread items={msg.docThread} state={msg.docThreadState} />
      )}
      {msg.steps && msg.steps.length > 0 && <Trace steps={msg.steps} phase={msg.phase} ms={msg.ms} />}
      {text && <Markdown text={text} streaming={typing} allowLink={allowLink} />}
      {!typing && msg.note && <p className="chat-endnote">{msg.note}</p>}
      {!typing && msg.phase === "done" && msg.content && ttsSupported && (
        <div className="chat-actions">
          <button
            type="button"
            className={"chat-action-btn" + (isSpeaking ? " is-active" : "")}
            onClick={() => onToggleSpeak(msg.id, msg.content)}
            aria-label={isSpeaking ? "Stop reading answer" : "Read answer aloud"}
          >
            {isSpeaking ? <VolumeX size={13} /> : <Volume2 size={13} />}
            <span>{isSpeaking ? "Stop" : "Listen"}</span>
          </button>
        </div>
      )}
      {!typing && msg.sources && msg.sources.length > 0 && msg.phase === "done" && (
        <div className="sources">
          <span>Sources</span>
          {msg.sources.map((s) => (
            <a key={s.url} href={s.url}>
              {s.title}
            </a>
          ))}
        </div>
      )}
    </>
  );
}

export function AIWidget() {
  const [open, setOpen] = useState(false);
  const [draft, setDraft] = useState("");
  const [busy, setBusy] = useState(false);
  const [messages, setMessages] = useState<Msg[]>([]);
  const [session, setSession] = useState<SessionInfo>({ available: false, signedIn: false, limit: FREE_PER_MINUTE });
  const [remaining, setRemaining] = useState<number | null>(null);
  const [blockedUntil, setBlockedUntil] = useState(0);
  const [now, setNow] = useState(() => Date.now());
  const [signInOpen, setSignInOpen] = useState(false);
  const [ttsSupported, setTtsSupported] = useState(false);
  const [speakingId, setSpeakingId] = useState<number | null>(null);
  const [sttSupported, setSttSupported] = useState(false);
  const [listening, setListening] = useState(false);
  const [searchDocsOn, setSearchDocsOn] = useState(true);

  const logRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLTextAreaElement>(null);
  const toggleRef = useRef<HTMLButtonElement>(null);
  const recognitionRef = useRef<BrowserSpeechRecognition | null>(null);
  const queueRef = useRef<Promise<void>>(Promise.resolve());
  const abortRef = useRef<AbortController | null>(null);
  const stickRef = useRef(true);
  const stoppedRef = useRef(false);
  const draftRef = useRef("");
  draftRef.current = draft;
  const [online, setOnline] = useState(true);
  // A question that failed because the phone was offline; it is asked again when the connection returns.
  const resumeRef = useRef<{ text: string; answerId: number; userId: number } | null>(null);
  const askRef = useRef<(question: string, isRetry?: boolean, exclude?: number[]) => Promise<void>>(async () => {});

  const stopSpeech = useCallback(() => {
    if (typeof window !== "undefined" && "speechSynthesis" in window) {
      try {
        window.speechSynthesis.cancel();
      } catch {
        /* ignore */
      }
    }
    setSpeakingId(null);
  }, []);

  const stopListening = useCallback(() => {
    try {
      recognitionRef.current?.stop();
    } catch {
      /* ignore */
    }
    recognitionRef.current = null;
    setListening(false);
  }, []);

  const toggleSpeak = useCallback(
    (id: number, content: string) => {
      if (typeof window === "undefined" || !("speechSynthesis" in window)) return;
      if (speakingId === id) {
        stopSpeech();
        return;
      }
      const clean = stripMarkdownForSpeech(content);
      if (!clean) return;
      try {
        window.speechSynthesis.cancel();
        const utterance = new SpeechSynthesisUtterance(clean);
        utterance.rate = 1.02;
        utterance.onend = () => setSpeakingId((cur) => (cur === id ? null : cur));
        utterance.onerror = () => setSpeakingId((cur) => (cur === id ? null : cur));
        setSpeakingId(id);
        window.speechSynthesis.speak(utterance);
      } catch {
        setSpeakingId(null);
      }
    },
    [speakingId, stopSpeech]
  );

  const toggleListening = useCallback(() => {
    if (typeof window === "undefined") return;
    if (listening) {
      stopListening();
      return;
    }
    const win = window as unknown as {
      SpeechRecognition?: new () => BrowserSpeechRecognition;
      webkitSpeechRecognition?: new () => BrowserSpeechRecognition;
    };
    const Ctor = win.SpeechRecognition || win.webkitSpeechRecognition;
    if (!Ctor) return;
    try {
      stopSpeech();
      const rec = new Ctor();
      rec.lang = "en-US";
      rec.interimResults = true;
      rec.maxAlternatives = 1;
      const prefix = draftRef.current.trim();
      rec.onresult = (event) => {
        let spoken = "";
        for (let i = 0; i < event.results.length; i++) {
          const piece = event.results[i]?.[0]?.transcript || "";
          spoken += piece;
        }
        const combined = (prefix ? prefix + " " : "") + spoken.trim();
        setDraft(combined.slice(0, 600));
      };
      rec.onerror = () => {
        recognitionRef.current = null;
        setListening(false);
      };
      rec.onend = () => {
        recognitionRef.current = null;
        setListening(false);
        inputRef.current?.focus();
      };
      recognitionRef.current = rec;
      setListening(true);
      rec.start();
    } catch {
      recognitionRef.current = null;
      setListening(false);
    }
  }, [listening, stopListening, stopSpeech]);

  const close = useCallback(() => {
    stopSpeech();
    stopListening();
    setOpen(false);
    // Hand keyboard focus back to the launcher so keyboard users keep their place.
    requestAnimationFrame(() => toggleRef.current?.focus());
  }, [stopSpeech, stopListening]);

  useEffect(() => {
    setTtsSupported(typeof window !== "undefined" && "speechSynthesis" in window);
    const win = typeof window !== "undefined"
      ? (window as unknown as { SpeechRecognition?: unknown; webkitSpeechRecognition?: unknown })
      : null;
    setSttSupported(Boolean(win && (win.SpeechRecognition || win.webkitSpeechRecognition)));
    fetch("/api/session", { cache: "no-store" })
      .then((r) => (r.ok ? r.json() : null))
      .then((data: SessionInfo | null) => data && setSession(data))
      .catch(() => {});
    return () => {
      abortRef.current?.abort();
      if (typeof window !== "undefined" && "speechSynthesis" in window) {
        try {
          window.speechSynthesis.cancel();
        } catch {
          /* ignore */
        }
      }
      try {
        recognitionRef.current?.stop();
      } catch {
        /* ignore */
      }
    };
  }, []);

  useEffect(() => {
    if (open) inputRef.current?.focus();
  }, [open]);

  /** A question taken back (Stop pressed before it was sent) returns to the box, or stays visible if the box already has a new draft. */
  const giveBack = useCallback((question: string) => {
    if (draftRef.current.trim()) {
      setMessages((cur) => [...cur, { id: nextId++, role: "notice", content: "Not sent: \"" + question.slice(0, 120) + (question.length > 120 ? "…" : "") + "\"" }]);
    } else {
      setDraft(question);
    }
  }, []);

  useEffect(() => {
    setOnline(navigator.onLine !== false);
    const up = () => {
      setOnline(true);
      const waiting = resumeRef.current;
      if (!waiting) return;
      resumeRef.current = null;
      setMessages((cur) => cur.filter((m) => m.id !== waiting.answerId && m.id !== waiting.userId));
      // Hold the chat during the short wait so a new question cannot start beside the resent one.
      setBusy(true);
      stoppedRef.current = false;
      setTimeout(() => {
        // Stop during the short wait takes the question back instead of sending it.
        if (stoppedRef.current) {
          giveBack(waiting.text);
          setBusy(false);
          return;
        }
        void askRef.current(waiting.text, true, [waiting.answerId, waiting.userId]);
      }, 400);
    };
    const down = () => setOnline(false);
    window.addEventListener("online", up);
    window.addEventListener("offline", down);
    return () => {
      window.removeEventListener("online", up);
      window.removeEventListener("offline", down);
    };
  }, []);

  useEffect(() => {
    const el = logRef.current;
    if (el && stickRef.current) el.scrollTop = el.scrollHeight;
  }, [messages, signInOpen, open]);

  useEffect(() => {
    if (blockedUntil <= Date.now()) return;
    const timer = setInterval(() => {
      setNow(Date.now());
      if (Date.now() >= blockedUntil) clearInterval(timer);
    }, 500);
    return () => clearInterval(timer);
  }, [blockedUntil]);

  const secondsLeft = Math.max(0, Math.ceil((blockedUntil - now) / 1000));
  const blocked = secondsLeft > 0;

  const patch = useCallback((id: number, fn: (m: Msg) => Msg) => {
    setMessages((cur) => cur.map((m) => (m.id === id ? fn(m) : m)));
  }, []);

  const enqueue = useCallback((delay: number, fn: () => void) => {
    const wait = prefersReducedMotion() ? 0 : delay;
    queueRef.current = queueRef.current.then(
      () =>
        new Promise<void>((resolve) => {
          setTimeout(() => {
            fn();
            resolve();
          }, wait);
        })
    );
    return queueRef.current;
  }, []);

  async function ask(question: string, isRetry = false, exclude: number[] = []) {
    const text = question.trim();
    if (!text || (busy && !isRetry) || blocked) {
      if (isRetry) setBusy(false);
      return;
    }
    // Offline: keep the question in the box. The banner explains, and nothing is sent into the void.
    if (typeof navigator !== "undefined" && navigator.onLine === false) {
      setOnline(false);
      if (isRetry) {
        // The connection went away during a quiet retry. The failed turn is already gone, so keep the
        // question in a notice and send it when the connection returns.
        const noticeId = nextId++;
        setMessages((cur) => [
          ...cur,
          { id: noticeId, role: "notice", content: "You're offline. \"" + text.slice(0, 80) + (text.length > 80 ? "…" : "") + "\" will be sent when you're back online." }
        ]);
        resumeRef.current = { text, answerId: noticeId, userId: -1 };
        setBusy(false);
      }
      return;
    }

    // An automatic retry replaces the failed turn, so that turn must not be sent along as history.
    const history = messages
      .filter((m) => !exclude.includes(m.id) && (m.role === "user" || m.role === "assistant") && m.phase !== "error" && m.content)
      .slice(-6)
      .map((m) => ({ role: m.role as "user" | "assistant", content: m.content }));

    const answerId = nextId++;
    const userId = nextId++;
    stickRef.current = true;
    stoppedRef.current = false;
    let gotText = false;
    const runDocsSearch = searchDocsOn;
    setMessages((cur) => [
      ...cur,
      { id: userId, role: "user", content: text },
      {
        id: answerId,
        role: "assistant",
        content: "",
        steps: [],
        phase: "working",
        question: text,
        ...(runDocsSearch ? { docThread: [], docThreadState: "loading" as const } : {})
      }
    ]);
    // Fire vector search in parallel without blocking or altering /api/chat.
    if (runDocsSearch) {
      fetch("/docs/search?q=" + encodeURIComponent(text) + "&k=4", { cache: "no-store" })
        .then((r) => (r.ok ? r.json() : null))
        .then((data: { results?: DocSearchResult[] } | null) => {
          const items = Array.isArray(data?.results) ? data.results.slice(0, 4) : [];
          patch(answerId, (m) => ({ ...m, docThread: items, docThreadState: "done" }));
        })
        .catch(() => {
          patch(answerId, (m) => ({ ...m, docThread: [], docThreadState: "error" }));
        });
    }
    // An automatic retry is not a new send: whatever the visitor has started typing meanwhile stays.
    if (!isRetry) setDraft("");
    setBusy(true);
    queueRef.current = Promise.resolve();
    const started = Date.now();
    const controller = new AbortController();
    abortRef.current = controller;

    let retrying = false;

    const fail = (message: string) =>
      enqueue(0, () => patch(answerId, (m) => ({ ...m, content: message, phase: "error", steps: m.steps?.map((s) => ({ ...s, status: "done" as const })) })));

    // Offline failures wait for the connection to return and then ask again by themselves.
    const failNet = (message: string) => {
      if (typeof navigator !== "undefined" && navigator.onLine === false) {
        setOnline(false);
        resumeRef.current = { text, answerId, userId };
        return fail("You're offline. Your question is kept and will be sent again when you're back online.");
      }
      return fail(message);
    };

    // A dropped connection or a brief server hiccup is tried once more, quietly, before the visitor sees an error.
    const retryOnce = () => {
      if (isRetry || gotText || stoppedRef.current) return false;
      if (typeof navigator !== "undefined" && navigator.onLine === false) return false;
      retrying = true;
      patch(answerId, (m) => ({ ...m, steps: [{ id: "retry", label: "Connection hiccup", detail: "Trying again", status: "running" as const }] }));
      setTimeout(() => {
        setMessages((cur) => cur.filter((m) => m.id !== answerId && m.id !== userId));
        if (stoppedRef.current) {
          giveBack(text);
          setBusy(false);
          return;
        }
        void askRef.current(text, true, [answerId, userId]);
      }, 1200);
      return true;
    };

    // Ends an answer that already has text, so the chat is never left waiting for an end that is not coming.
    const finish = (note?: string) =>
      enqueue(0, () =>
        patch(answerId, (m) => ({
          ...m,
          phase: "done",
          note,
          ms: Date.now() - started,
          steps: m.steps?.map((s) => ({ ...s, status: "done" as const }))
        }))
      );

    const apply = (ev: ChatEvent) => {
      if (ev.type === "step") {
        enqueue(90, () =>
          patch(answerId, (m) => {
            const steps = [...(m.steps || [])];
            const at = steps.findIndex((s) => s.id === ev.id);
            const running: Step = { id: ev.id, label: ev.label, detail: ev.detail, status: "running" };
            if (at === -1) steps.push(running);
            else steps[at] = { ...steps[at], ...running };
            return { ...m, steps, phase: ev.id === "write" ? "writing" : m.phase };
          })
        );
        if (ev.status === "done") {
          enqueue(130, () =>
            patch(answerId, (m) => ({ ...m, steps: m.steps?.map((s) => (s.id === ev.id ? { ...s, status: "done" as const } : s)) }))
          );
        }
      } else if (ev.type === "sources") {
        enqueue(0, () => patch(answerId, (m) => ({ ...m, sources: ev.items, links: ev.links })));
      } else if (ev.type === "token") {
        if (ev.text) gotText = true;
        enqueue(0, () => patch(answerId, (m) => ({ ...m, content: m.content + ev.text })));
      } else if (ev.type === "done") {
        enqueue(0, () => {
          patch(answerId, (m) => ({
            ...m,
            phase: "done",
            note: ev.cut ? "This answer was cut short. Ask again to get the rest." : undefined,
            ms: Date.now() - started,
            steps: m.steps?.map((s) => ({ ...s, status: "done" as const }))
          }));
          if (ev.usage.remaining !== null) setRemaining(ev.usage.remaining);
        });
      } else if (ev.type === "error") {
        fail(ev.message);
      }
    };

    try {
      const payload = JSON.stringify({ messages: [...history, { role: "user", content: text }] });
      // One layer of retries only: a failure here is retried once by retryOnce below, not inside the request.
      const response = await postChat(payload, controller.signal, 0);

      if (!response.ok) {
        // The server may answer with JSON or, on a timeout, a plain-text error page. Never show a parser error.
        const raw = await response.text();
        let data: { error?: string; retryAfter?: number; limit?: number; canSignIn?: boolean } = {};
        try {
          data = JSON.parse(raw);
        } catch {
          /* not JSON */
        }
        if (response.status === 429 && data.retryAfter) {
          setBlockedUntil(Date.now() + data.retryAfter * 1000);
          setNow(Date.now());
          setRemaining(0);
          setMessages((cur) => cur.filter((m) => m.id !== answerId));
          setMessages((cur) => [
            ...cur,
            { id: nextId++, role: "notice", content: (data.error || "You are asking too fast.") + " Try again in a moment." }
          ]);
        } else if ([500, 502, 503, 504].includes(response.status) && retryOnce()) {
          return;
        } else {
          const message =
            data.error ||
            (response.status === 504 || response.status === 408
              ? "That took too long. Please try again."
              : "The assistant is unavailable right now. Please try again shortly.");
          await failNet(message);
        }
        return;
      }

      if (!response.body) throw new Error("no body");
      const reader = response.body.getReader();
      const decoder = new TextDecoder();
      let buffer = "";
      let sawDone = false;
      let stalled = false;
      try {
        for (;;) {
          const { value, done } = await readWithin(reader.read(), IDLE_MS);
          if (done) break;
          buffer += decoder.decode(value, { stream: true });
          const lines = buffer.split("\n");
          buffer = lines.pop() || "";
          for (const line of lines) {
            if (!line.trim()) continue;
            try {
              const ev = JSON.parse(line) as ChatEvent;
              if (ev.type === "done" || ev.type === "error") sawDone = true;
              apply(ev);
            } catch {
              /* skip a malformed line */
            }
          }
          if (sawDone) break;
          if (Date.now() - started > TOTAL_MS) {
            stalled = true;
            break;
          }
        }
      } catch (error) {
        if (stoppedRef.current) throw error;
        // A silent or broken connection ends the wait; it does not hold the chat.
        stalled = (error as Error).message === "stalled";
      }
      // Release the connection whatever happened; the answer is complete or it is not coming.
      reader.cancel().catch(() => {});
      controller.abort();
      if (!sawDone) {
        if (gotText) await finish("The connection dropped, so this answer may be cut short.");
        else if (retryOnce()) return;
        else await failNet(stalled ? "The assistant stopped responding. Please try again." : "The connection dropped before the answer finished. Please try again.");
      }
    } catch (error) {
      if ((error as Error).name === "AbortError" || stoppedRef.current) {
        if (stoppedRef.current) {
          if (gotText) await finish("Stopped.");
          else {
            // Nothing came back yet: take the question back so it can be edited and sent again.
            setMessages((cur) => cur.filter((m) => m.id !== answerId && m.id !== userId));
            setDraft(text);
          }
        }
      } else {
        if (gotText) await finish("The connection dropped, so this answer may be cut short.");
        else if (!retryOnce()) await failNet("Could not reach the assistant. Check your connection and try again.");
      }
    } finally {
      await queueRef.current;
      if (!retrying) setBusy(false);
    }
  }
  askRef.current = ask;

  function stop() {
    stoppedRef.current = true;
    abortRef.current?.abort();
  }

  function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    void ask(draft);
  }

  function onSignedIn(info: SessionInfo) {
    setSession(info);
    setSignInOpen(false);
    setRemaining(null);
    setBlockedUntil(0);
  }

  async function signOut(forget: boolean) {
    try {
      const response = await fetch("/api/session" + (forget ? "?forget=1" : ""), { method: "DELETE" });
      const data = (await response.json()) as SessionInfo;
      setSession(data);
      setRemaining(null);
    } catch {
      /* leave the state as it is */
    }
  }

  const lastAnswer = [...messages].reverse().find((m) => m.role === "assistant");
  const canRetry = !busy && lastAnswer?.phase === "error" && lastAnswer.question && online;

  return (
    <>
      {open && (
        <section
          className="chat-panel"
          aria-label="Ask about the projects"
          onKeyDown={(e) => {
            if (e.key === "Escape") {
              e.stopPropagation();
              close();
            }
          }}
        >
          <header className="chat-head">
            <strong>Ask about the work</strong>
            <span style={{ display: "inline-flex", alignItems: "center", gap: 6 }}>
              <button
                type="button"
                onClick={() => window.dispatchEvent(new CustomEvent("open-docs-search"))}
                aria-label="Search docs (Command K)"
                title="Search docs (⌘K)"
                style={{
                  display: "inline-flex",
                  alignItems: "center",
                  gap: 5,
                  height: 30,
                  padding: "0 9px",
                  border: "1px solid var(--border)",
                  borderRadius: 8,
                  background: "var(--surface-2)",
                  color: "var(--muted)",
                  font: "inherit",
                  fontSize: "0.73rem",
                  fontWeight: 600,
                  cursor: "pointer"
                }}
              >
                <Search size={12} />
                <span>Search docs</span>
                <kbd
                  style={{
                    fontFamily: "var(--f-mono, monospace)",
                    fontSize: "0.66rem",
                    padding: "0 4px",
                    borderRadius: 4,
                    border: "1px solid var(--border)",
                    background: "var(--surface)",
                    color: "var(--ink)"
                  }}
                >
                  ⌘K
                </kbd>
              </button>
              <button type="button" className="chat-icon" onClick={close} aria-label="Close chat">
                <X size={16} />
              </button>
            </span>
          </header>

          <div
            className="chat-log"
            ref={logRef}
            aria-live="polite"
            onScroll={(e) => {
              const el = e.currentTarget;
              stickRef.current = el.scrollHeight - el.scrollTop - el.clientHeight < 60;
            }}
          >
            <p className="chat-note">
              Answers come from Google Gemini and only from this site&apos;s public project docs. Do not send passwords, keys or private data.
            </p>
            <div className="chat-msg from-ai">
              {messages.length === 0 && (
                <div className="ai-anim">
                  <LottiePlayer name="robot" label="" size={88} fallback={<Bot size={32} />} />
                </div>
              )}
              <p className="chat-plain">{GREETING}</p>
              {messages.length === 0 && (
                <div className="suggest">
                  {SUGGESTIONS.map((s) => (
                    <button type="button" key={s} onClick={() => void ask(s)} disabled={busy || blocked || !online}>
                      {s}
                    </button>
                  ))}
                </div>
              )}
            </div>
            {messages.map((m) =>
              m.role === "user" ? (
                <div className="chat-msg from-user" key={m.id}>
                  {m.content}
                </div>
              ) : m.role === "notice" ? (
                <div className="chat-msg from-notice" key={m.id} role="status">
                  {m.content}
                  {!session.signedIn && session.available && (
                    <button type="button" className="link-btn" onClick={() => setSignInOpen(true)}>
                      Sign in for {SIGNED_IN_PER_MINUTE} a minute
                    </button>
                  )}
                </div>
              ) : (
                <div className={"chat-msg from-ai" + (m.phase === "error" ? " is-error" : "")} key={m.id}>
                  {m.phase === "error" ? (
                    <>
                      <div className="ai-anim">
                        <LottiePlayer name="error" label="Something went wrong" size={112} fallback={<TriangleAlert size={40} />} />
                      </div>
                      {m.steps && m.steps.length > 0 && <Trace steps={m.steps} phase="error" />}
                      <p className="chat-plain">{m.content}</p>
                    </>
                  ) : (
                    <Answer msg={m} ttsSupported={ttsSupported} speakingId={speakingId} onToggleSpeak={toggleSpeak} />
                  )}
                </div>
              )
            )}
            {canRetry && (
              <button type="button" className="link-btn retry" onClick={() => void ask(lastAnswer!.question!)}>
                <RotateCcw size={13} /> Try again
              </button>
            )}
          </div>

          <div className="chat-meta">
            <span aria-live="polite">
              {blocked
                ? "Next question in " + secondsLeft + "s"
                : remaining !== null
                  ? remaining + " of " + session.limit + " questions left this minute"
                  : session.limit + " questions a minute"}
            </span>
            {session.signedIn ? (
              <span className="meta-actions">
                {session.email}
                <button type="button" className="link-btn" onClick={() => void signOut(false)}>
                  Sign out
                </button>
                <button type="button" className="link-btn" onClick={() => void signOut(true)}>
                  Delete my email
                </button>
              </span>
            ) : (
              session.available && (
                <button type="button" className="link-btn" onClick={() => setSignInOpen((v) => !v)} aria-expanded={signInOpen}>
                  Sign in for {SIGNED_IN_PER_MINUTE} a minute
                </button>
              )
            )}
          </div>

          {signInOpen && !session.signedIn && <SignIn onSignedIn={onSignedIn} onCancel={() => setSignInOpen(false)} />}

          {!online && (
            <p className="chat-offline" role="status">
              You&apos;re offline. Type your question; it can be sent once you&apos;re back online.
            </p>
          )}

          <div
            style={{
              display: "flex",
              alignItems: "center",
              justifyContent: "space-between",
              gap: 8,
              padding: "6px 12px 0",
              background: "var(--surface-2)",
              borderTop: "1px solid var(--border)"
            }}
          >
            <button
              type="button"
              onClick={() => setSearchDocsOn((v) => !v)}
              aria-pressed={searchDocsOn}
              style={{
                display: "inline-flex",
                alignItems: "center",
                gap: 5,
                padding: "3px 9px",
                borderRadius: 999,
                border: searchDocsOn ? "1px solid var(--teal)" : "1px solid var(--border)",
                background: searchDocsOn ? "var(--surface)" : "transparent",
                color: searchDocsOn ? "var(--teal)" : "var(--muted)",
                font: "inherit",
                fontSize: "0.72rem",
                fontWeight: 600,
                cursor: "pointer"
              }}
            >
              <Search size={11} />
              <span>Search docs</span>
              <span style={{ opacity: 0.78 }}>{searchDocsOn ? "ON" : "OFF"}</span>
            </button>
            <span style={{ fontSize: "0.7rem", color: "var(--muted)" }}>
              {searchDocsOn ? "Attaches top 4 doc sources" : "Vector thread paused"}
            </span>
          </div>

          <form className="chat-form" onSubmit={onSubmit}>
            <textarea
              ref={inputRef}
              value={draft}
              onChange={(e) => setDraft(e.target.value)}
              placeholder={blocked ? "Wait " + secondsLeft + "s" : "Ask a question"}
              rows={1}
              maxLength={600}
              aria-label="Your question"
              onKeyDown={(e) => {
                // Enter confirms an IME composition (Japanese, Chinese, Korean); it must not send the message.
                if (e.key === "Enter" && !e.shiftKey && !e.nativeEvent.isComposing && e.keyCode !== 229) {
                  e.preventDefault();
                  e.currentTarget.form?.requestSubmit();
                }
              }}
            />
            {sttSupported && !busy && (
              <button
                type="button"
                className={"chat-mic" + (listening ? " is-listening" : "")}
                aria-label={listening ? "Stop voice input" : "Speak your question"}
                aria-pressed={listening}
                disabled={blocked}
                onClick={toggleListening}
              >
                {listening ? <MicOff size={15} /> : <Mic size={15} />}
              </button>
            )}
            {busy ? (
              <button
                key="stop"
                type="button"
                className="chat-send is-stop"
                aria-label="Stop answering"
                onClick={(e) => {
                  e.preventDefault();
                  stop();
                }}
              >
                <Square size={14} fill="currentColor" />
              </button>
            ) : (
              <button key="send" type="submit" className="chat-send" aria-label="Send" disabled={blocked || !draft.trim()}>
                <Send size={16} />
              </button>
            )}
          </form>
        </section>
      )}
      <button
        type="button"
        ref={toggleRef}
        className={open ? "chat-toggle is-open" : "chat-toggle"}
        onClick={() => (open ? close() : setOpen(true))}
        aria-expanded={open}
        aria-label={open ? "Close chat" : "Ask about the work"}
      >
        {open ? (
          <X size={18} />
        ) : (
          <LottiePlayer name="robot" label="" size={34} defer fallback={<Bot size={20} />} />
        )}
        <span>{open ? "Close" : "Ask"}</span>
      </button>
    </>
  );
}
