"use client";

import Link from "next/link";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { DooIcon } from "@/components/doodles/DooIcon";
import { GitHubStarButton } from "@/components/GitHubStarButton";
import {
  bridgesForNode,
  ECOSYSTEM_BRIDGES,
  ECOSYSTEM_NODES,
  type EcosystemAccent,
  type EcosystemNode
} from "./EcosystemData";

export interface EcosystemCanvasProps {
  variant?: "backdrop" | "explorer";
  className?: string;
  /** Optional live star counts keyed by GitHub repo name (from getGitHubStars()). */
  starCounts?: Record<string, number>;
  /** Optional pre-selected node slug (explorer variant). */
  initialSelected?: string;
}

interface Palette {
  bg: string;
  surface: string;
  surface2: string;
  ink: string;
  muted: string;
  border: string;
  shadow: string;
  coral: string;
  teal: string;
  amber: string;
  indigo: string;
  isLight: boolean;
}

interface ProjectedNode {
  node: EcosystemNode;
  x: number;
  y: number;
  z: number;
  scale: number;
  radius: number;
}

function readPalette(): Palette {
  const styles = getComputedStyle(document.documentElement);
  const v = (name: string, fallback: string) => styles.getPropertyValue(name).trim() || fallback;
  const isLight = document.documentElement.dataset.mode === "light";
  return {
    bg: v("--bg", isLight ? "#fdfaf2" : "#121215"),
    surface: v("--surface", isLight ? "#fffef9" : "#1a1a20"),
    surface2: v("--surface-2", isLight ? "#f4eee0" : "#23232b"),
    ink: v("--ink", isLight ? "#171614" : "#f3efe6"),
    muted: v("--muted", isLight ? "#665f54" : "#a19b91"),
    border: v("--border", isLight ? "#cfc4b0" : "#34343f"),
    shadow: isLight ? "rgba(23, 22, 20, 0.22)" : "rgba(0, 0, 0, 0.55)",
    coral: v("--coral", isLight ? "#d94c38" : "#f06d58"),
    teal: v("--teal", isLight ? "#0f766e" : "#34c2b2"),
    amber: v("--amber", isLight ? "#c98a10" : "#f2c049"),
    indigo: v("--indigo", isLight ? "#4b55b8" : "#8f98f5"),
    isLight
  };
}

function accentColor(palette: Palette, accent: EcosystemAccent): string {
  return palette[accent];
}

function repoNameFromUrl(url?: string): string | null {
  if (!url) return null;
  const match = url.match(/github\.com\/[^/]+\/([^/?#]+)/i);
  return match ? match[1] : null;
}

/** Deterministic hand-inked wobbly ring around a node so each frame stays crisp with zero flicker. */
function traceWobblyCircle(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  r: number,
  seed: number,
  wobble: number
) {
  const steps = 28;
  ctx.beginPath();
  for (let i = 0; i <= steps; i++) {
    const a = (i / steps) * Math.PI * 2;
    const wave =
      Math.sin(a * 3 + seed * 1.9) * wobble +
      Math.cos(a * 5 - seed * 2.7) * (wobble * 0.45);
    const rr = r + wave;
    const px = cx + Math.cos(a) * rr;
    const py = cy + Math.sin(a) * rr;
    if (i === 0) ctx.moveTo(px, py);
    else ctx.lineTo(px, py);
  }
  ctx.closePath();
}

function rotatePoint(
  p: [number, number, number],
  yaw: number,
  pitch: number
): [number, number, number] {
  const cosY = Math.cos(yaw);
  const sinY = Math.sin(yaw);
  const x1 = p[0] * cosY + p[2] * sinY;
  const z1 = -p[0] * sinY + p[2] * cosY;

  const cosP = Math.cos(pitch);
  const sinP = Math.sin(pitch);
  const y2 = p[1] * cosP - z1 * sinP;
  const z2 = p[1] * sinP + z1 * cosP;

  return [x1, y2, z2];
}

export function EcosystemCanvas({
  variant = "explorer",
  className,
  starCounts,
  initialSelected = "niplex-harness"
}: EcosystemCanvasProps) {
  const isBackdrop = variant === "backdrop";
  const wrapRef = useRef<HTMLDivElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  const [selectedId, setSelectedId] = useState<string>(initialSelected);
  const [hoveredId, setHoveredId] = useState<string | null>(null);
  const [bridgesOn, setBridgesOn] = useState<boolean>(true);
  const [paused, setPaused] = useState<boolean>(false);
  const [prefersReduced, setPrefersReduced] = useState<boolean>(false);

  // Simulation refs (kept out of React state for smooth 60fps canvas rendering).
  const paletteRef = useRef<Palette | null>(null);
  const rotRef = useRef({ yaw: -0.35, pitch: 0.24, vyaw: 0.0022, vpitch: 0 });
  const targetDriftRef = useRef({ yaw: 0, pitch: 0 });
  const dragRef = useRef({ active: false, moved: false, startX: 0, startY: 0, lastX: 0, lastY: 0 });
  const projectedRef = useRef<ProjectedNode[]>([]);
  const phaseRef = useRef(0);
  const visibleRef = useRef(true);
  const tabHiddenRef = useRef(false);
  const stateRef = useRef({ selectedId, hoveredId, bridgesOn, paused, prefersReduced });
  stateRef.current = { selectedId, hoveredId, bridgesOn, paused, prefersReduced };

  const selectedNode = useMemo(
    () => ECOSYSTEM_NODES.find((n) => n.id === selectedId) ?? ECOSYSTEM_NODES[0],
    [selectedId]
  );

  const selectedBridges = useMemo(() => bridgesForNode(selectedNode.id), [selectedNode.id]);

  const drawFrameRef = useRef<(animate: boolean) => void>(() => {});

  const drawFrame = useCallback(
    (animate: boolean) => {
      const canvas = canvasRef.current;
      const wrap = wrapRef.current;
      if (!canvas || !wrap) return;

      const ctx = canvas.getContext("2d");
      if (!ctx) return;

      const palette = paletteRef.current ?? readPalette();
      paletteRef.current = palette;

      const width = wrap.clientWidth;
      const height = wrap.clientHeight;
      if (width <= 0 || height <= 0) return;

      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const targetW = Math.round(width * dpr);
      const targetH = Math.round(height * dpr);
      if (canvas.width !== targetW || canvas.height !== targetH) {
        canvas.width = targetW;
        canvas.height = targetH;
      }

      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, width, height);

      const { selectedId: selId, hoveredId: hovId, bridgesOn: showBridges } = stateRef.current;
      const rot = rotRef.current;

      if (animate) {
        phaseRef.current += 0.016;
        if (isBackdrop) {
          rot.yaw += 0.0014;
          const desiredPitch = 0.22 + targetDriftRef.current.pitch * 0.22;
          rot.pitch += (desiredPitch - rot.pitch) * 0.04;
        } else if (!dragRef.current.active) {
          rot.yaw += rot.vyaw;
          rot.pitch += rot.vpitch;
          // Gentle inertia decay back to a calm drift speed.
          rot.vyaw += (0.002 - rot.vyaw) * 0.018;
          rot.vpitch *= 0.92;
          rot.pitch = Math.max(-0.85, Math.min(0.85, rot.pitch));
        }
      }

      const cx = width * (isBackdrop ? 0.62 : 0.5);
      const cy = height * (isBackdrop ? 0.48 : 0.5);
      const spread = Math.min(width, height) * (isBackdrop ? 0.34 : 0.32);
      const cameraDist = 3.9;

      // Subtle sketchbook orbital guide ellipses for 3D depth cue.
      ctx.save();
      ctx.translate(cx, cy);
      ctx.strokeStyle = palette.border;
      ctx.globalAlpha = isBackdrop ? 0.3 : 0.55;
      ctx.lineWidth = 1;
      ctx.setLineDash([4, 6]);
      ctx.beginPath();
      ctx.ellipse(0, 0, spread * 1.32, spread * 0.52, -0.14 + Math.sin(rot.yaw * 0.3) * 0.06, 0, Math.PI * 2);
      ctx.stroke();
      ctx.beginPath();
      ctx.ellipse(0, 0, spread * 1.04, spread * 0.96, 0.22, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();

      // Subtle ambient dust dots in 3D space (pure sketchbook stars).
      ctx.save();
      for (let i = 0; i < 18; i++) {
        const a = i * 2.39996;
        const r = 1.35 + (i % 3) * 0.28;
        const pyRaw = ((i % 5) - 2) * 0.38;
        const [rx, ry, rz] = rotatePoint([Math.cos(a) * r, pyRaw, Math.sin(a) * r], rot.yaw * 0.65, rot.pitch * 0.65);
        const s = cameraDist / (cameraDist + rz);
        const dx = cx + rx * spread * s;
        const dy = cy + ry * spread * s;
        ctx.fillStyle = i % 3 === 0 ? palette.coral : i % 3 === 1 ? palette.teal : palette.muted;
        ctx.globalAlpha = (isBackdrop ? 0.22 : 0.32) * Math.max(0.25, Math.min(1, s));
        ctx.beginPath();
        ctx.arc(dx, dy, (isBackdrop ? 1.5 : 1.9) * s, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();

      // Project all 7 active nodes.
      const projected: ProjectedNode[] = ECOSYSTEM_NODES.map((node, index) => {
        const wobbleY = animate ? Math.sin(phaseRef.current * 1.2 + index * 1.1) * 0.04 : 0;
        const [rx, ry, rz] = rotatePoint([node.pos[0], node.pos[1] + wobbleY, node.pos[2]], rot.yaw, rot.pitch);
        const driftX = isBackdrop ? targetDriftRef.current.yaw * 26 * (1 / (cameraDist + rz)) : 0;
        const scale = cameraDist / (cameraDist + rz);
        const baseR = isBackdrop ? 14 : 26;
        return {
          node,
          x: cx + rx * spread * scale + driftX,
          y: cy + ry * spread * scale,
          z: rz,
          scale,
          radius: baseR * scale
        };
      });

      const byId = new Map(projected.map((p) => [p.node.id, p]));

      // Draw optional bridge lines when Bridges: ON.
      if (showBridges || isBackdrop) {
        for (const bridge of ECOSYSTEM_BRIDGES) {
          const from = byId.get(bridge.from);
          const to = byId.get(bridge.to);
          if (!from || !to) continue;

          const active = !isBackdrop && (selId === bridge.from || selId === bridge.to || hovId === bridge.from || hovId === bridge.to);
          ctx.save();
          ctx.beginPath();
          const midX = (from.x + to.x) / 2;
          const midY = (from.y + to.y) / 2 - 18 * Math.min(from.scale, to.scale);
          ctx.moveTo(from.x, from.y);
          ctx.quadraticCurveTo(midX, midY, to.x, to.y);
          ctx.strokeStyle = active ? palette.indigo : palette.muted;
          ctx.lineWidth = active ? 2.4 : 1.6;
          ctx.globalAlpha = isBackdrop ? 0.36 : active ? 0.92 : 0.56;
          ctx.setLineDash([6, 6]);
          ctx.lineDashOffset = animate ? -phaseRef.current * 24 : 0;
          ctx.stroke();

          // Animated pulse bead travelling along optional bridge.
          if (!isBackdrop || active) {
            const t = (phaseRef.current * 0.28 + (bridge.id === "harness-to-mcp" ? 0 : 0.45)) % 1;
            const omt = 1 - t;
            const bx = omt * omt * from.x + 2 * omt * t * midX + t * t * to.x;
            const by = omt * omt * from.y + 2 * omt * t * midY + t * t * to.y;
            ctx.setLineDash([]);
            ctx.globalAlpha = isBackdrop ? 0.48 : 0.95;
            ctx.fillStyle = active ? palette.coral : palette.indigo;
            ctx.beginPath();
            ctx.arc(bx, by, active ? 4.5 : 3.5, 0, Math.PI * 2);
            ctx.fill();
            ctx.strokeStyle = palette.ink;
            ctx.lineWidth = 1.2;
            ctx.stroke();
          }
          ctx.restore();
        }
      }

      // Painter's algorithm sort: back to front.
      projected.sort((a, b) => b.z - a.z);
      projectedRef.current = projected;

      // Draw each node as a crisp hand-inked sketchbook badge.
      for (let i = 0; i < projected.length; i++) {
        const p = projected[i];
        const seed = p.node.id.charCodeAt(0) + p.node.id.charCodeAt(2) * 0.3;
        const accent = accentColor(palette, p.node.accent);
        const isSelected = !isBackdrop && p.node.id === selId;
        const isHovered = !isBackdrop && p.node.id === hovId;
        const hasBridge = ECOSYSTEM_BRIDGES.some((b) => b.from === p.node.id || b.to === p.node.id);
        const isIsolated = !showBridges || !hasBridge;

        ctx.save();
        const depthAlpha = isBackdrop ? Math.max(0.28, Math.min(0.62, 0.46 - p.z * 0.14)) : Math.max(0.62, Math.min(1, 0.88 - p.z * 0.14));
        ctx.globalAlpha = isSelected || isHovered ? 1 : depthAlpha;

        // Hard offset sketchbook shadow.
        const off = (isSelected ? 4 : 2.5) * p.scale;
        traceWobblyCircle(ctx, p.x + off, p.y + off, p.radius, seed, isBackdrop ? 0.8 : 1.15);
        ctx.fillStyle = palette.shadow;
        ctx.fill();

        // Main node card fill.
        traceWobblyCircle(ctx, p.x, p.y, p.radius, seed, isBackdrop ? 0.8 : 1.15);
        ctx.fillStyle = isSelected ? accent : palette.surface;
        ctx.fill();

        // Outer crisp ink outline.
        ctx.lineWidth = isSelected ? 2.6 : isHovered ? 2.2 : 1.8;
        ctx.strokeStyle = isSelected ? palette.ink : isHovered ? accent : palette.ink;
        ctx.stroke();

        // Hand-inked inner accent ring for non-selected nodes.
        if (!isSelected) {
          ctx.beginPath();
          ctx.arc(p.x, p.y, Math.max(4, p.radius - 4.5 * p.scale), 0, Math.PI * 2);
          ctx.strokeStyle = accent;
          ctx.lineWidth = isBackdrop ? 1.5 : 2;
          ctx.globalAlpha *= isIsolated && !isBackdrop && !showBridges ? 0.95 : 0.8;
          ctx.stroke();
        }

        // Private / Public small corner dot indicator (explorer mode).
        if (!isBackdrop) {
          const badgeX = p.x + p.radius * 0.68;
          const badgeY = p.y - p.radius * 0.68;
          ctx.beginPath();
          ctx.arc(badgeX, badgeY, 5.2 * p.scale, 0, Math.PI * 2);
          ctx.fillStyle = p.node.visibility === "public" ? palette.teal : palette.amber;
          ctx.fill();
          ctx.strokeStyle = palette.ink;
          ctx.lineWidth = 1.4;
          ctx.stroke();
        }

        // Node short monogram inside circle.
        ctx.fillStyle = isSelected ? (palette.isLight ? "#ffffff" : "#121215") : palette.ink;
        ctx.font = `700 ${Math.round((isBackdrop ? 9 : 12.5) * p.scale)}px "JetBrains Mono", ui-monospace, monospace`;
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";
        ctx.fillText(p.node.code, p.x, p.y + 0.5);

        // Node label beneath circle (explorer mode only for crisp hero readability).
        if (!isBackdrop) {
          const labelY = p.y + p.radius + 14 * p.scale;
          ctx.font = `600 ${Math.max(10, Math.round(12 * p.scale))}px "Instrument Sans", ui-sans-serif, system-ui, sans-serif`;
          const textW = ctx.measureText(p.node.short).width;
          const pillW = textW + 14;
          const pillH = 20;

          ctx.fillStyle = isSelected ? palette.ink : palette.surface;
          ctx.strokeStyle = isSelected ? palette.ink : palette.border;
          ctx.lineWidth = 1.2;
          ctx.beginPath();
          ctx.roundRect(p.x - pillW / 2, labelY - pillH / 2, pillW, pillH, 999);
          ctx.fill();
          ctx.stroke();

          ctx.fillStyle = isSelected ? palette.bg : palette.ink;
          ctx.fillText(p.node.short, p.x, labelY + 0.5);
        }

        ctx.restore();
      }
    },
    [isBackdrop]
  );

  drawFrameRef.current = drawFrame;

  // Initialize motion preference, theme observer, visibility pausing, and rAF loop.
  useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    const syncMotion = () => {
      const reduced = mq.matches;
      setPrefersReduced(reduced);
      if (reduced) setPaused(true);
    };
    syncMotion();
    mq.addEventListener("change", syncMotion);

    // Re-read CSS tokens when user toggles Light / Dark mode.
    const mo = new MutationObserver(() => {
      paletteRef.current = readPalette();
      drawFrameRef.current(false);
    });
    mo.observe(document.documentElement, { attributes: true, attributeFilter: ["data-mode"] });

    const onVisibility = () => {
      tabHiddenRef.current = document.hidden;
    };
    document.addEventListener("visibilitychange", onVisibility);

    // Pause animation when skipped by content-visibility: auto (with IntersectionObserver fallback).
    const wrap = wrapRef.current;
    let observer: IntersectionObserver | null = null;
    const onCvChange = (event: Event) => {
      const e = event as Event & { skipped?: boolean };
      if (typeof e.skipped === "boolean") {
        visibleRef.current = !e.skipped;
      }
    };
    if (wrap) {
      if ("contentVisibility" in document.documentElement.style) {
        wrap.addEventListener("contentvisibilityautostatechange", onCvChange);
      } else if ("IntersectionObserver" in window) {
        observer = new IntersectionObserver(
          (entries) => {
            visibleRef.current = entries.some((entry) => entry.isIntersecting);
          },
          { rootMargin: "160px" }
        );
        observer.observe(wrap);
      }
    }

    const onResize = () => drawFrameRef.current(false);
    window.addEventListener("resize", onResize);

    // Backdrop subtle pointer drift (no drag).
    const onWindowPointerMove = (e: PointerEvent) => {
      if (!isBackdrop || !wrap) return;
      const rect = wrap.getBoundingClientRect();
      if (rect.width <= 0 || rect.height <= 0) return;
      const nx = ((e.clientX - rect.left) / rect.width - 0.5) * 2;
      const ny = ((e.clientY - rect.top) / rect.height - 0.5) * 2;
      targetDriftRef.current = {
        yaw: Math.max(-1, Math.min(1, nx)),
        pitch: Math.max(-1, Math.min(1, ny))
      };
    };
    if (isBackdrop) {
      window.addEventListener("pointermove", onWindowPointerMove, { passive: true });
    }

    let rafId = 0;
    paletteRef.current = readPalette();
    drawFrameRef.current(false);

    const tick = () => {
      const { paused: isPaused } = stateRef.current;
      const canAnimate = !isPaused && !tabHiddenRef.current && visibleRef.current;
      if (canAnimate) {
        drawFrameRef.current(true);
      }
      rafId = window.requestAnimationFrame(tick);
    };
    rafId = window.requestAnimationFrame(tick);

    return () => {
      window.cancelAnimationFrame(rafId);
      mq.removeEventListener("change", syncMotion);
      mo.disconnect();
      document.removeEventListener("visibilitychange", onVisibility);
      window.removeEventListener("resize", onResize);
      if (isBackdrop) {
        window.removeEventListener("pointermove", onWindowPointerMove);
      }
      if (wrap) {
        wrap.removeEventListener("contentvisibilityautostatechange", onCvChange);
      }
      observer?.disconnect();
    };
  }, [isBackdrop]);

  // Redraw immediately when selection, hover, or bridge toggle changes (even while paused).
  useEffect(() => {
    drawFrame(false);
  }, [selectedId, hoveredId, bridgesOn, paused, drawFrame]);

  function findHitNode(clientX: number, clientY: number): EcosystemNode | null {
    const canvas = canvasRef.current;
    if (!canvas) return null;
    const rect = canvas.getBoundingClientRect();
    const x = clientX - rect.left;
    const y = clientY - rect.top;
    // Search front-to-back (reverse of painter's order).
    const list = projectedRef.current;
    for (let i = list.length - 1; i >= 0; i--) {
      const p = list[i];
      const dx = x - p.x;
      const dy = y - p.y;
      const hitR = p.radius + 12;
      if (dx * dx + dy * dy <= hitR * hitR) return p.node;
    }
    return null;
  }

  function handlePointerDown(e: React.PointerEvent<HTMLCanvasElement>) {
    if (isBackdrop) return;
    dragRef.current = {
      active: true,
      moved: false,
      startX: e.clientX,
      startY: e.clientY,
      lastX: e.clientX,
      lastY: e.clientY
    };
    e.currentTarget.setPointerCapture(e.pointerId);
  }

  function handlePointerMove(e: React.PointerEvent<HTMLCanvasElement>) {
    if (isBackdrop) return;
    const drag = dragRef.current;
    if (drag.active) {
      const dx = e.clientX - drag.lastX;
      const dy = e.clientY - drag.lastY;
      drag.lastX = e.clientX;
      drag.lastY = e.clientY;
      if (Math.hypot(e.clientX - drag.startX, e.clientY - drag.startY) > 5) {
        drag.moved = true;
      }
      rotRef.current.yaw += dx * 0.0085;
      rotRef.current.pitch = Math.max(-0.85, Math.min(0.85, rotRef.current.pitch + dy * 0.0085));
      rotRef.current.vyaw = dx * 0.0045;
      rotRef.current.vpitch = dy * 0.003;
      drawFrame(false);
    } else {
      const hit = findHitNode(e.clientX, e.clientY);
      const nextHover = hit ? hit.id : null;
      if (nextHover !== hoveredId) setHoveredId(nextHover);
    }
  }

  function handlePointerUp(e: React.PointerEvent<HTMLCanvasElement>) {
    if (isBackdrop) return;
    const drag = dragRef.current;
    if (!drag.moved) {
      const hit = findHitNode(e.clientX, e.clientY);
      if (hit) setSelectedId(hit.id);
    }
    drag.active = false;
    if (e.currentTarget.hasPointerCapture(e.pointerId)) {
      e.currentTarget.releasePointerCapture(e.pointerId);
    }
  }

  function handlePointerLeave() {
    if (hoveredId !== null) setHoveredId(null);
  }

  if (isBackdrop) {
    return (
      <div
        ref={wrapRef}
        className={className ? `eco-backdrop ${className}` : "eco-backdrop"}
        aria-hidden="true"
      >
        <canvas ref={canvasRef} className="eco-canvas" />
      </div>
    );
  }

  const repoKey = repoNameFromUrl(selectedNode.repoUrl);
  const liveStars =
    selectedNode.visibility === "public"
      ? (repoKey && starCounts && typeof starCounts[repoKey] === "number"
          ? starCounts[repoKey]
          : selectedNode.stars)
      : undefined;

  return (
    <div className={className ? `eco-explorer ${className}` : "eco-explorer"}>
      <div className="eco-toolbar">
        <div className="eco-toolbar-copy">
          <span className="eco-kicker">Works alone · Optional bridges</span>
          <p className="eco-hint">
            Drag to orbit 3D map, tap any node to inspect. Every project runs standalone when bridges are off.
          </p>
        </div>
        <div className="eco-controls">
          <button
            type="button"
            className={bridgesOn ? "eco-ctrl is-active" : "eco-ctrl"}
            onClick={() => setBridgesOn((prev) => !prev)}
            title={bridgesOn ? "Hide optional bridges and view solo islands" : "Show optional bridges between repos"}
          >
            <DooIcon
              name={bridgesOn ? "link-chain-horizontal" : "check-tick-circle"}
              size={15}
              aria-hidden
            />
            <span>{bridgesOn ? "Bridges: ON" : "Islands: SOLO"}</span>
          </button>
          <button
            type="button"
            className="eco-ctrl"
            onClick={() => setPaused((prev) => !prev)}
          >
            <DooIcon name={paused ? "play-circle" : "cube"} size={15} aria-hidden />
            <span>{paused ? "Play motion" : "Pause motion"}</span>
          </button>
        </div>
      </div>

      <div className="eco-grid">
        <div className="eco-stage-col">
          <div ref={wrapRef} className="eco-stage">
            <canvas
              ref={canvasRef}
              className="eco-canvas is-interactive"
              style={{ cursor: hoveredId ? "pointer" : "grab" }}
              role="img"
              aria-label={`Interactive 3D map of ${ECOSYSTEM_NODES.length} NiPlex projects. ${bridgesOn ? "Showing optional bridges." : "Showing standalone islands only."}`}
              onPointerDown={handlePointerDown}
              onPointerMove={handlePointerMove}
              onPointerUp={handlePointerUp}
              onPointerCancel={handlePointerUp}
              onPointerLeave={handlePointerLeave}
            />
            <div className="eco-legend" aria-hidden="true">
              <span>
                <i className="eco-dot is-public" /> Public
              </span>
              <span>
                <i className="eco-dot is-private" /> Private
              </span>
              <span>
                <i className="eco-dash" /> Optional bridge
              </span>
            </div>
          </div>

          <div className="eco-node-chips" role="tablist" aria-label="Select ecosystem project">
            {ECOSYSTEM_NODES.map((node) => {
              const active = node.id === selectedNode.id;
              return (
                <button
                  key={node.id}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  className={active ? `eco-chip is-active is-${node.accent}` : "eco-chip"}
                  onClick={() => setSelectedId(node.id)}
                >
                  <span className="eco-chip-code">{node.code}</span>
                  <span>{node.short}</span>
                </button>
              );
            })}
          </div>
        </div>

        <aside className={`eco-inspector is-${selectedNode.accent}`} aria-live="polite">
          <div className="eco-inspector-head">
            <div className="eco-inspector-title">
              <span className={`eco-badge-code is-${selectedNode.accent}`}>{selectedNode.code}</span>
              <div>
                <h3>{selectedNode.name}</h3>
                <p className="eco-inspector-status">{selectedNode.status}</p>
              </div>
            </div>
            <span className={selectedNode.visibility === "public" ? "pill pill-teal" : "pill pill-amber"}>
              {selectedNode.visibility === "public" ? "Public" : "Private"}
            </span>
          </div>

          <p className="eco-inspector-summary">{selectedNode.summary}</p>

          <div className="eco-solo-box">
            <DooIcon name="check-tick-circle" size={16} aria-hidden />
            <div>
              <strong>Works alone</strong>
              <p>{selectedNode.soloGuarantee}</p>
            </div>
          </div>

          <div className="eco-inspector-block">
            <h4>
              {selectedBridges.length > 0 ? "Optional repo bridges" : "Optional external integrations"}
            </h4>
            {selectedBridges.length > 0 ? (
              <ul className="eco-bridge-list">
                {selectedBridges.map((bridge) => {
                  const otherId = bridge.from === selectedNode.id ? bridge.to : bridge.from;
                  const other = ECOSYSTEM_NODES.find((n) => n.id === otherId);
                  return (
                    <li key={bridge.id}>
                      <DooIcon name="link-chain-horizontal" size={14} aria-hidden />
                      <span>
                        <strong>{other ? other.name : otherId}:</strong> {bridge.detail}
                      </span>
                    </li>
                  );
                })}
              </ul>
            ) : (
              <ul className="eco-bridge-list">
                {selectedNode.externalOptions.map((opt) => (
                  <li key={opt}>
                    <DooIcon name="plugin-addon-puzzle" size={14} aria-hidden />
                    <span>{opt}</span>
                  </li>
                ))}
              </ul>
            )}
          </div>

          <div className="eco-inspector-meta">
            <span>
              <DooIcon name="balance-scale-law" size={14} aria-hidden />
              {selectedNode.license}
            </span>
            {prefersReduced ? <span>Reduced motion respected</span> : null}
          </div>

          <div className="eco-inspector-actions">
            <Link href={`/projects/${selectedNode.slug}`} className="btn btn-primary">
              <span>Read docs</span>
              <DooIcon name="arrow-right" size={16} aria-hidden />
            </Link>
            {selectedNode.visibility === "public" && selectedNode.repoUrl ? (
              <GitHubStarButton href={selectedNode.repoUrl} stars={liveStars} label="Star" />
            ) : null}
          </div>
        </aside>
      </div>
    </div>
  );
}
