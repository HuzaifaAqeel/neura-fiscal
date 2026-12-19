"use client";
/**
 * ParticleN — an interactive particle sculpture of the actual Neura Fiscal
 * "Roll Forward" N. The two supplied SVG paths are rasterised offscreen with
 * Path2D, sampled with a seeded PRNG (same sculpture every visit), given a
 * shallow depth extrusion, and projected with restrained rotation (≤8°).
 * Gold is reserved for the terminal cap. Pointer pushes points aside with a
 * squared radial falloff; damped springs bring them home. Scrolling away
 * lets the mark loosen slightly, never dissolve. Reduced motion, or any
 * canvas failure, renders the static reverse symbol.
 */
import { useEffect, useRef, useState } from "react";

const MAIN = "M5 80V25C5 -3 40 -10 53 15L77 61V0H95V55C95 83 60 90 47 65L23 19V80Z";
const CAP = "M77 0H95V14H77Z";
/* Symbol-Logo.svg viewBox="-6 -16 112 112" */
const VB = { x: -6, y: -16, w: 112, h: 112 };
const COLOURS = ["#FDF6EC", "#DCE7D9", "#5FA79D", "#367C75", "#EEC562"] as const;

type Pt = {
  x: number; y: number; z: number; c: number; s: number;
  dx: number; dy: number; vx: number; vy: number;
  sx: number; sy: number; ph: number;
};

function mulberry32(seed: number) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function sampleMark(target: number): Pt[] {
  const S = 560; // 5x the viewBox
  const cv = document.createElement("canvas");
  cv.width = S; cv.height = S;
  const ctx = cv.getContext("2d", { willReadFrequently: true });
  if (!ctx) return [];
  const k = S / VB.w;
  ctx.setTransform(k, 0, 0, k, -VB.x * k, -VB.y * k);
  ctx.fillStyle = "#ff0000"; ctx.fill(new Path2D(MAIN));
  ctx.fillStyle = "#00ff00"; ctx.fill(new Path2D(CAP)); // cap painted last: it wins
  const data = ctx.getImageData(0, 0, S, S).data;
  const hits: { x: number; y: number; cap: boolean }[] = [];
  for (let y = 0; y < S; y += 2) {
    for (let x = 0; x < S; x += 2) {
      const i = (y * S + x) * 4;
      if (data[i + 3] < 140) continue;
      hits.push({ x: x / S - 0.5, y: y / S - 0.5, cap: data[i + 1] > 140 });
    }
  }
  if (!hits.length) return [];
  const rand = mulberry32(0x4e465243); // deterministic: "NFRC"
  for (let i = hits.length - 1; i > 0; i--) {
    const j = Math.floor(rand() * (i + 1));
    [hits[i], hits[j]] = [hits[j], hits[i]];
  }
  const pts: Pt[] = [];
  const n = Math.min(target, hits.length * 3);
  for (let i = 0; i < n; i++) {
    const h = hits[i % hits.length];
    const layer = i % 3; // front / core / back planes
    const r = rand();
    const ang = rand() * Math.PI * 2;
    const spread = 0.25 + rand() * 0.75;
    pts.push({
      x: h.x + (rand() - 0.5) * 0.004,
      y: h.y + (rand() - 0.5) * 0.004,
      // shallow extrusion, fuller through the diagonal so it reads as an object
      z: (layer - 1) * 0.055 + (rand() - 0.5) * 0.05 + Math.sin((h.x + 0.5) * Math.PI) * 0.03,
      c: h.cap ? 4 : r < 0.52 ? 0 : r < 0.72 ? 1 : r < 0.9 ? 2 : 3,
      s: 0.75 + rand() * 1.05,
      dx: 0, dy: 0, vx: 0, vy: 0,
      sx: Math.cos(ang) * spread, sy: Math.sin(ang) * spread - 0.15,
      ph: rand() * Math.PI * 2,
    });
  }
  return pts.sort((a, b) => a.c - b.c); // batch fillStyle changes
}

export default function ParticleN({
  className = "",
  variant = "hero",
}: {
  className?: string;
  variant?: "hero" | "footer" | "small";
}) {
  const wrap = useRef<HTMLDivElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const [still, setStill] = useState(false);

  useEffect(() => {
    const el = wrap.current, cv = canvas.current;
    if (!el || !cv) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) { setStill(true); return; }
    const ctx = cv.getContext("2d");
    if (!ctx) { setStill(true); return; }

    const coarse = window.matchMedia("(pointer: coarse)").matches;
    const w0 = el.clientWidth || 560;
    const target =
      variant === "small" ? 4200
      : w0 < 560 || coarse ? 2600
      : variant === "footer" ? 8000 : 15000;
    const pts = sampleMark(target);
    if (!pts.length) { setStill(true); return; }

    let W = 0, H = 0, raf = 0, running = false, visible = true, dead = false;
    let px = -9999, py = -9999, tx = 0, ty = 0, rx = 0, ry = 0;
    const t0 = performance.now();
    let last = t0;

    const resize = () => {
      const r = el.getBoundingClientRect();
      const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
      W = Math.max(1, r.width); H = Math.max(1, r.height);
      cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    resize();

    const frame = (now: number) => {
      if (dead) return;
      raf = requestAnimationFrame(frame);
      const dt = Math.min(48, Math.max(1, now - last)) / 16.7;
      last = now;
      const age = (now - t0) / 1000;
      const intro = Math.min(1, age / 1.05);
      const settle = 1 - Math.pow(1 - intro, 3); // easeOutCubic resolve

      // scroll: the mark loosens as it leaves, and re-forms on the way back
      const r = el.getBoundingClientRect();
      const vh = window.innerHeight || 1;
      const gone = Math.max(0, Math.min(1, (0 - r.top) / Math.max(1, r.height)));
      const coming = Math.max(0, Math.min(1, (r.top - vh * 0.72) / (vh * 0.5)));
      const loosen = Math.max(gone * 0.55, coming * 0.35);

      // restrained rotation: pointer-led, hard-capped at 8 degrees, plus a breath
      const max = (8 * Math.PI) / 180;
      const idle = Math.sin(age * 0.32) * 0.045;
      ry += ((Math.max(-max, Math.min(max, tx * max)) + idle) - ry) * 0.045 * dt;
      rx += ((Math.max(-max * 0.7, Math.min(max * 0.7, -ty * max * 0.7)) + Math.cos(age * 0.26) * 0.02) - rx) * 0.045 * dt;
      const cy = Math.cos(ry), sy2 = Math.sin(ry), cx = Math.cos(rx), sx2 = Math.sin(rx);

      const size = Math.min(W, H) * 1.02;
      const ox = W / 2, oy = H / 2;
      const reach = Math.max(70, size * 0.19);
      const reach2 = reach * reach;
      ctx.clearRect(0, 0, W, H);

      let colour = -1;
      for (const p of pts) {
        const drift = (1 - settle) * 0.16 + loosen * 0.13;
        const breathe = Math.sin(age * 0.7 + p.ph) * 0.0016;
        const x = p.x + p.sx * drift;
        const y = p.y + p.sy * drift + breathe;
        const z = p.z * (0.35 + 0.65 * settle);
        // rotate Y then X, then a gentle perspective divide
        const x1 = x * cy + z * sy2;
        const z1 = -x * sy2 + z * cy;
        const y1 = y * cx - z1 * sx2;
        const z2 = y * sx2 + z1 * cx;
        const f = 2.6 / (2.6 + z2);
        let sxp = ox + x1 * size * f;
        let syp = oy + y1 * size * f;

        // pointer displacement: squared falloff, epsilon-guarded direction
        const ddx = sxp + p.dx - px, ddy = syp + p.dy - py;
        const d2 = ddx * ddx + ddy * ddy;
        if (d2 < reach2) {
          const d = Math.sqrt(d2) + 0.001;
          const w = (1 - d / reach) ** 2;
          p.vx += (ddx / d) * w * 2.6 * dt;
          p.vy += (ddy / d) * w * 2.6 * dt - w * 0.35 * dt;
        }
        // damped spring home
        p.vx = (p.vx - p.dx * 0.045 * dt) * Math.pow(0.86, dt);
        p.vy = (p.vy - p.dy * 0.045 * dt) * Math.pow(0.86, dt);
        p.dx += p.vx * dt; p.dy += p.vy * dt;
        sxp += p.dx; syp += p.dy;

        if (p.c !== colour) { colour = p.c; ctx.fillStyle = COLOURS[colour]; }
        const depth = Math.max(0.25, Math.min(1, 0.78 + z2 * 2.4));
        ctx.globalAlpha = (p.c === 4 ? 1 : 0.62 + depth * 0.38) * settle * (1 - loosen * 0.35);
        const s = p.s * f * (size / 560) * 2.15 * (p.c === 4 ? 1.25 : 1);
        ctx.fillRect(sxp - s / 2, syp - s / 2, s, s);
      }
      ctx.globalAlpha = 1;
    };

    const start = () => {
      if (running || dead || !visible || document.hidden) return;
      running = true; last = performance.now();
      raf = requestAnimationFrame(frame);
    };
    const stop = () => { running = false; cancelAnimationFrame(raf); };

    const io = new IntersectionObserver(
      ([e]) => { visible = e.isIntersecting; visible ? start() : stop(); },
      { rootMargin: "120px" },
    );
    io.observe(el);
    const ro = new ResizeObserver(() => { resize(); });
    ro.observe(el);
    const onVis = () => (document.hidden ? stop() : start());
    document.addEventListener("visibilitychange", onVis);

    const onMove = (e: PointerEvent) => {
      if (e.pointerType === "touch") return; // no continuous touch tracking
      const r = el.getBoundingClientRect();
      px = e.clientX - r.left; py = e.clientY - r.top;
      tx = Math.max(-1, Math.min(1, (px / Math.max(1, r.width)) * 2 - 1));
      ty = Math.max(-1, Math.min(1, (py / Math.max(1, r.height)) * 2 - 1));
    };
    const onLeave = () => { px = -9999; py = -9999; tx = 0; ty = 0; };
    el.addEventListener("pointermove", onMove, { passive: true });
    el.addEventListener("pointerleave", onLeave);
    start();

    return () => {
      dead = true; stop(); io.disconnect(); ro.disconnect();
      document.removeEventListener("visibilitychange", onVis);
      el.removeEventListener("pointermove", onMove);
      el.removeEventListener("pointerleave", onLeave);
    };
  }, [variant]);

  return (
    <div ref={wrap} className={`particle-n particle-n--${variant} ${className}`.trim()} aria-hidden="true">
      <span className="particle-n__glow" />
      {still ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img className="particle-n__static" src="/brand/Symbol-Reverse.svg" alt="" />
      ) : (
        <canvas ref={canvas} />
      )}
    </div>
  );
}
