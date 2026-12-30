"use client";

import Image from "next/image";
import Link from "next/link";
import { useState } from "react";

type MascotMood = "idle" | "recording" | "thinking" | "inserted" | "shrunk" | "cancel" | "error";

const BODY_PATH =
  "M32 62 C20 62 12 54 14 43 C11 35 16 25 26 24 C30 14 41 11 49 16 C51 7 63 8 61 17 C60 21 55 21 55 18 C67 16 79 22 80 33 C89 35 90 48 81 55 C75 61 62 63 48 63 L34 63 C29 69 22 72 20 71 C24 67 27 64 28 62 Z";
const INK = "#171614";

const MOODS: { id: MascotMood; short: string; label: string; note: string; fill: string }[] = [
  { id: "idle", short: "Ready", label: "Ready to listen", note: "Tap me anytime over Gboard!", fill: "#FFFDF7" },
  { id: "recording", short: "Listen", label: "Listening...", note: "Coral pulse + hand-drawn sound arcs", fill: "#E85D4A" },
  { id: "thinking", short: "Polish", label: "Polishing...", note: "Applying tone, dictionary & snippets", fill: "#F7C948" },
  { id: "inserted", short: "Done!", label: "Inserted!", note: "Spliced cleanly at your cursor", fill: "#6BD492" },
  { id: "shrunk", short: "Sleepy", label: "Sleepy peek", note: "Tucks gently to the screen edge", fill: "#FFFDF7" },
  { id: "cancel", short: "Cancel", label: "Drop to cancel", note: "Slide to ✕ to discard the take", fill: "#B92D20" },
  { id: "error", short: "Retry", label: "Oops — saved!", note: "Audio kept safe in Retry Queue", fill: "#FBEAE9" }
];

type ToneKey = "whatsapp" | "gmail" | "obsidian" | "bullets";

const TONE_DEMOS: Record<ToneKey, { label: string; app: string; script: string; output: string }> = {
  whatsapp: {
    label: "WhatsApp",
    app: "com.whatsapp",
    script: "Roman Hinglish",
    output: "Yaar kal subah office mein milte hain, Wispbyte ka deploy check karna hai."
  },
  gmail: {
    label: "Gmail",
    app: "com.google.android.gm",
    script: "Clean English",
    output: "Hi — let's meet at the office tomorrow morning to check the Wispbyte deployment."
  },
  obsidian: {
    label: "Obsidian",
    app: "md.obsidian",
    script: "Markdown Note",
    output: "- [ ] Meet at office tomorrow morning\n- [ ] Verify Wispbyte deployment"
  },
  bullets: {
    label: "Quick Bullets",
    app: "POST /v1/history/{id}/reformat",
    script: "Zero STT Cost",
    output: "• Meet tomorrow morning at the office\n• Check Wispbyte deployment status"
  }
};

function DoodleSvg({ mood }: { mood: MascotMood }) {
  const cfg = MOODS.find((m) => m.id === mood) || MOODS[0];
  const isHot = mood === "recording" || mood === "cancel";
  return (
    <svg viewBox="-6 -4 114 84" className={`vn-doodle-svg is-${mood}`} aria-hidden="true">
      <path d={BODY_PATH} fill={INK} transform="translate(2.5 3.5)" opacity="0.18" />
      <path d={BODY_PATH} fill={cfg.fill} stroke={INK} strokeWidth="3.4" strokeLinejoin="round" strokeLinecap="round" />
      <path
        d="M24 31 C26 26 32 22 39 22"
        fill="none"
        stroke="#FFFFFF"
        strokeWidth="3"
        strokeLinecap="round"
        opacity={isHot ? 0.42 : 0.85}
      />
      <ellipse cx="33" cy="47" rx="5.5" ry="3.2" fill={isHot ? "#FFB0A4" : "#F28B7E"} opacity={mood === "cancel" ? 0.55 : 0.88} />
      <ellipse cx="65" cy="47" rx="5.5" ry="3.2" fill={isHot ? "#FFB0A4" : "#F28B7E"} opacity={mood === "cancel" ? 0.55 : 0.88} />

      {mood === "idle" && (
        <>
          <circle cx="39" cy="40" r="3.4" fill={INK} />
          <path d="M54 40 Q58 35 62 40" fill="none" stroke={INK} strokeWidth="3" strokeLinecap="round" />
          <path d="M45 49 Q49.5 54 54 49" fill="none" stroke={INK} strokeWidth="2.8" strokeLinecap="round" />
        </>
      )}

      {mood === "shrunk" && (
        <>
          <path d="M34 40 Q39 45 44 40 M54 40 Q59 45 64 40" fill="none" stroke={INK} strokeWidth="2.9" strokeLinecap="round" />
          <circle cx="49" cy="50" r="1.8" fill={INK} />
          <path d="M24 55 Q34 48 44 55" fill="#FFFDF7" stroke={INK} strokeWidth="2.6" strokeLinecap="round" />
          <path d="M78 14 L85 14 L78 21 L85 21" fill="none" stroke="#0F5C52" strokeWidth="2.3" strokeLinecap="round" strokeLinejoin="round" />
        </>
      )}

      {mood === "recording" && (
        <>
          <ellipse cx="39" cy="39" rx="3.2" ry="4.1" fill={INK} />
          <ellipse cx="59" cy="39" rx="3.2" ry="4.1" fill={INK} />
          <ellipse cx="49" cy="50" rx="4.6" ry="5.3" fill="#0F5C52" stroke={INK} strokeWidth="2.5" />
          <path d="M5 31 Q0 41 5 51 M-1 26 Q-7 41 -1 56" fill="none" stroke="#0F5C52" strokeWidth="2.8" strokeLinecap="round" />
          <path d="M92 31 Q97 41 92 51 M98 26 Q104 41 98 56" fill="none" stroke="#F7C948" strokeWidth="2.8" strokeLinecap="round" />
        </>
      )}

      {mood === "cancel" && (
        <>
          <path d="M33 34 L43 30 M65 34 L55 30" fill="none" stroke="#FFFDF7" strokeWidth="2.8" strokeLinecap="round" />
          <circle cx="39" cy="41" r="3.1" fill="#FFFDF7" />
          <circle cx="59" cy="41" r="3.1" fill="#FFFDF7" />
          <path d="M40 52 Q44.5 48 49 52 Q53.5 56 58 52" fill="none" stroke="#FFFDF7" strokeWidth="2.8" strokeLinecap="round" />
          <circle cx="89" cy="63" r="9.5" fill="#FFFDF7" stroke={INK} strokeWidth="2.4" />
          <path d="M85 59 L93 67 M93 59 L85 67" fill="none" stroke="#B92D20" strokeWidth="2.6" strokeLinecap="round" />
        </>
      )}

      {mood === "thinking" && (
        <>
          <circle cx="41" cy="36" r="3.2" fill={INK} />
          <circle cx="61" cy="36" r="3.2" fill={INK} />
          <path d="M45 49 L53 48" fill="none" stroke={INK} strokeWidth="2.8" strokeLinecap="round" />
          <circle cx="80" cy="24" r="2.5" fill="#FFFFFF" stroke={INK} strokeWidth="2" />
          <circle cx="86" cy="17" r="3.4" fill="#FFFFFF" stroke={INK} strokeWidth="2" />
          <path
            d="M89 12 C87 10 88 5 93 5 C95 1 102 2 103 7 C107 7 107 14 102 14 L92 14 Z"
            fill="#FFFFFF"
            stroke={INK}
            strokeWidth="2"
            strokeLinejoin="round"
          />
        </>
      )}

      {mood === "inserted" && (
        <>
          <path d="M34 42 Q39 35 44 42 M54 42 Q59 35 64 42" fill="none" stroke={INK} strokeWidth="3.1" strokeLinecap="round" />
          <path d="M43 47 Q49 56 55 47 Z" fill="#E85D4A" stroke={INK} strokeWidth="2.3" strokeLinejoin="round" />
          <path d="M8 15 L10 21 L16 23 L10 25 L8 31 L6 25 L0 23 L6 21 Z" fill="#F7C948" stroke={INK} strokeWidth="1.6" />
          <path d="M92 10 L93.5 14.5 L98 16 L93.5 17.5 L92 22 L90.5 17.5 L86 16 L90.5 14.5 Z" fill="#E85D4A" stroke={INK} strokeWidth="1.5" />
        </>
      )}

      {mood === "error" && (
        <>
          <path d="M33 32 L43 29 M65 32 L55 29" fill="none" stroke={INK} strokeWidth="2.2" strokeLinecap="round" />
          <path d="M35 37 L43 45 M43 37 L35 45 M55 37 L63 45 M63 37 L55 45" fill="none" stroke={INK} strokeWidth="2.8" strokeLinecap="round" />
          <path d="M41 51 Q45 48 49 51 Q53 54 57 51" fill="none" stroke={INK} strokeWidth="2.6" strokeLinecap="round" />
          <path d="M3 28 L9 32 M2 37 L8 37 M94 28 L88 32" fill="none" stroke="#B3261E" strokeWidth="2.2" strokeLinecap="round" />
          <path
            d="M72 25 C72 25 67 32 67 35 C67 38 69.5 40 72 40 C74.5 40 77 38 77 35 C77 32 72 25 72 25 Z"
            fill="#DFF0EC"
            stroke="#0F5C52"
            strokeWidth="2.2"
          />
        </>
      )}
    </svg>
  );
}

/** Interactive landing playground & launch media showcase for /projects/vanshi. */
export function VanshiShowcase() {
  const [moodIdx, setMoodIdx] = useState(0);
  const [tone, setTone] = useState<ToneKey>("whatsapp");

  const mood = MOODS[moodIdx];
  const demo = TONE_DEMOS[tone];

  return (
    <section className="vn-showcase" aria-label="Vanshi interactive showcase">
      {/* Alpha notice strip */}
      <div className="vn-alpha-strip" role="note">
        <span className="vn-alpha-badge">ALPHA v0.1</span>
        <span>
          Early indie build — expect occasional bugs &amp; frequent redesigns. Private during Alpha; planned open-source under{" "}
          <strong>Apache License 2.0</strong> after Beta v1.
        </span>
      </div>

      {/* Hero playground card */}
      <div className="vn-hero-card">
        <div className="vn-hero-copy">
          <p className="vn-eyebrow">VIBECODE SKETCHBOOK · SELF-HOSTED VOICE</p>
          <h2>
            Talk messy. Type{" "}
            <span className="vn-accent-word">
              clean.
              <svg viewBox="0 0 180 16" className="vn-squiggle" aria-hidden="true">
                <path d="M3 10 Q28 2 52 9 T106 8 T177 9" fill="none" stroke="#E85D4A" strokeWidth="4.5" strokeLinecap="round" />
              </svg>
            </span>
          </h2>
          <p className="vn-sub">
            A plump hand-drawn floating doodle bubble over Gboard or Samsung Keyboard. It listens to messy English &amp; Hinglish, expands your personal snippets verbatim, formats tone for the app you&apos;re in, and splices cleanly without wiping your draft.
          </p>
          <div className="vn-hero-pills">
            <span className="vn-chip">Audio deleted immediately</span>
            <span className="vn-chip">Private <code>vsh_</code> keys</span>
            <span className="vn-chip">Zero admin transcript access</span>
            <span className="vn-chip">Android 9–15</span>
          </div>
          <div className="vn-hero-actions">
            <Link href="/projects/vanshi/overview" className="btn btn-primary">
              Start reading docs →
            </Link>
            <Link href="/projects/vanshi/android-app" className="btn">
              Android setup guide
            </Link>
          </div>
        </div>

        <div className="vn-mascot-col">
          <button
            type="button"
            className="vn-mascot-stage"
            onClick={() => setMoodIdx((i) => (i + 1) % MOODS.length)}
            aria-label={`Cycle Vanshi doodle mascot expression (currently ${mood.label})`}
          >
            <span className="vn-tap-hint">tap me! ({moodIdx + 1}/7)</span>
            <DoodleSvg mood={mood.id} />
            <strong>{mood.label}</strong>
            <span className="vn-stage-note">{mood.note}</span>
          </button>
          <div className="vn-mood-bar" role="group" aria-label="Choose doodle mascot mood">
            {MOODS.map((m, i) => (
              <button
                key={m.id}
                type="button"
                className={"vn-mood-pill" + (i === moodIdx ? " is-active" : "")}
                aria-pressed={i === moodIdx}
                onClick={() => setMoodIdx(i)}
              >
                {m.short}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Bento: Tone switcher + Privacy + Quick pills */}
      <div className="vn-bento">
        <div className="vn-card vn-bento-wide">
          <div className="vn-card-head">
            <strong>One messy voice note. Four outputs.</strong>
            <div className="vn-tone-tabs" role="group" aria-label="Preview app tone">
              {(Object.keys(TONE_DEMOS) as ToneKey[]).map((k) => (
                <button
                  key={k}
                  type="button"
                  className={"vn-tone-tab" + (tone === k ? " is-active" : "")}
                  aria-pressed={tone === k}
                  onClick={() => setTone(k)}
                >
                  {TONE_DEMOS[k].label}
                </button>
              ))}
            </div>
          </div>
          <div className="vn-ba-box is-in">
            <span className="vn-ba-tag">YOU SAY:</span>
            <span>&ldquo;uh yaar kal subah office mein meet karte hain wispbyte ka deploy check karna hai&rdquo;</span>
          </div>
          <div className="vn-ba-box is-out">
            <div className="vn-ba-meta">
              <code>{demo.app}</code>
              <span>{demo.script}</span>
            </div>
            <pre>{demo.output}</pre>
          </div>
        </div>

        <div className="vn-card vn-card-butter">
          <strong>6s Quick Pill &amp; Snippets</strong>
          <p>
            After every insert, a tiny floating pill pops up for ~6 seconds so you can undo or reformat with zero audio re-upload:
          </p>
          <div className="vn-quick-pill" aria-hidden="true">
            <span>↩ Undo</span>
            <span>Shorter</span>
            <span>Formal</span>
            <span>Raw</span>
          </div>
          <p className="vn-small">
            Exact snippets stay shielded behind <code>[[SNIP_i_nonce]]</code> placeholders so emails, IDs, and links never get paraphrased.
          </p>
        </div>
      </div>

      {/* Launch Film + Hand-drawn Sticker Sheet */}
      <div className="vn-media-grid">
        <figure className="vn-media-card">
          <div className="vn-card-head">
            <strong>60s Alpha v0.1 Launch Film</strong>
            <span className="pill">1080p · Music &amp; SFX</span>
          </div>
          <video
            className="vn-video"
            controls
            playsInline
            preload="metadata"
            poster="/media/vanshi-poster.jpg"
            aria-label="Vanshi Alpha v0.1 60-second launch film"
          >
            <source src="/media/vanshi-launch.mp4" type="video/mp4" />
            <a href="/media/vanshi-launch.mp4">Download launch film (MP4)</a>
          </video>
          <figcaption>Built in early Alpha — shows the doodle bubble, Hinglish switching, and sketchbook vibe in motion.</figcaption>
        </figure>

        <figure className="vn-media-card">
          <div className="vn-card-head">
            <strong>Vanshi Doodle Sticker Sheet</strong>
            <span className="pill">Locked Brand Art</span>
          </div>
          <div className="vn-sheet-wrap">
            <Image
              src="/logos/vanshi-doodle-sheet.jpg"
              alt="Hand-drawn 6-pose Vanshi Doodle Pebble sticker sheet (idle, listening, thinking, inserted, sleepy, and cancel); the 7th error state is rendered live in SVG above"
              width={720}
              height={480}
              className="vn-sheet-img"
            />
          </div>
          <figcaption>
            Original 6-pose reference art from the locked <code>brand/</code> identity kit. The 7th <code>error</code> state is rendered live in SVG above (7 states total).
          </figcaption>
        </figure>
      </div>
    </section>
  );
}
