"use client";

import { useEffect, useState } from "react";
import { DooIcon } from "@/components/doodles/DooIcon";

type Mode = "light" | "dark";

function systemMode(): Mode {
  if (typeof window === "undefined" || !window.matchMedia) return "dark";
  return window.matchMedia("(prefers-color-scheme: light)").matches ? "light" : "dark";
}

function applyMode(next: Mode) {
  document.documentElement.dataset.mode = next;
  const meta = document.querySelector<HTMLMetaElement>('meta[name="color-scheme"]');
  if (meta) meta.content = next;
}

export function ThemeSwitcher() {
  const [mode, setMode] = useState<Mode>("dark");

  useEffect(() => {
    const initial = document.documentElement.dataset.mode === "light" ? "light" : "dark";
    setMode(initial);

    const onStorage = (event: StorageEvent) => {
      if (event.key !== "mode") return;
      const next: Mode =
        event.newValue === "light" || event.newValue === "dark" ? event.newValue : systemMode();
      setMode(next);
      applyMode(next);
    };
    window.addEventListener("storage", onStorage);
    return () => window.removeEventListener("storage", onStorage);
  }, []);

  function toggleMode() {
    const current: Mode = document.documentElement.dataset.mode === "light" ? "light" : "dark";
    const next: Mode = current === "dark" ? "light" : "dark";
    setMode(next);
    applyMode(next);

    try {
      if (next === systemMode()) {
        localStorage.removeItem("mode");
      } else {
        localStorage.setItem("mode", next);
      }
    } catch {
      /* storage may be blocked; theme still applies for this session */
    }
  }

  const label = mode === "dark" ? "Switch to light mode" : "Switch to dark mode";

  return (
    <button
      type="button"
      className="theme-toggle"
      onClick={toggleMode}
      aria-label={label}
      title={label}
    >
      <DooIcon name={mode === "dark" ? "sun" : "moon"} size={18} aria-hidden />
    </button>
  );
}
