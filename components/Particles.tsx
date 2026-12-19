"use client";
/**
 * Original 2D-canvas particle engine with 3D projection.
 * One point cloud, several target shapes, scroll-driven eased morphs,
 * faint connecting lines, sparse starfield, cursor repulsion.
 * The N is sampled from the approved Neura Fiscal logo paths.
 */
import { useEffect, useRef, type RefObject } from "react";

export type ShapeName =
  | "n" | "scatter" | "grid" | "knot" | "sphere" | "star" | "columns" | "growth";

const MAIN = "M5 80V25C5 -3 40 -10 53 15L77 61V0H95V55C95 83 60 90 47 65L23 19V80Z";
const CAP = "M77 0H95V14H77Z";

function rng(seed: number) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

type Cloud = { xyz: Float32Array; cap: Uint8Array };

function sampleN(n: number, rand: () => number): Cloud {
  const S = 448;
  const cv = document.createElement("canvas");
  cv.width = S; cv.height = S;
  const ctx = cv.getContext("2d", { willReadFrequently: true })!;
  const k = S / 112;
  ctx.setTransform(k, 0, 0, k, 6 * k, 16 * k);
  ctx.fillStyle = "#f00"; ctx.fill(new Path2D(MAIN));
  ctx.fillStyle = "#0f0"; ctx.fill(new Path2D(CAP));
  const d = ctx.getImageData(0, 0, S, S).data;
  const solid = (x: number, y: number) =>
    x >= 0 && y >= 0 && x < S && y < S && d[(y * S + x) * 4 + 3] > 140;
  const hits: number[] = [];
  const edges: number[] = [];
  for (let y = 0; y < S; y += 3)
    for (let x = 0; x < S; x += 3) {
      if (!solid(x, y)) continue;
      const i = (y * S + x) * 4;
      const pt = [x / S - 0.5, y / S - 0.5, d[i + 1] > 140 ? 1 : 0];
      hits.push(...pt);
      // Outline points: any empty neighbour one sample step away.
      if (!solid(x - 3, y) || !solid(x + 3, y) || !solid(x, y - 3) || !solid(x, y + 3))
        edges.push(...pt);
    }
  const xyz = new Float32Array(n * 3);
  const cap = new Uint8Array(n);
  // The mark is the whole object. No ring around it: a torus of points
  // fought the letterform and the N stopped reading as the logo. Most
  // points fill the mark, the rest sit on its outline so the edges of
  // the stems and the diagonal stay crisp at any sway angle.
  const edgeN = Math.floor(n * 0.36);
  const fillN = n - edgeN;
  const put = (i: number, src: number[], k: number, count: number, jitter: number) => {
    const total = src.length / 3;
    const h = Math.floor((k / count) * total) % total;
    xyz[i * 3] = src[h * 3] * 1.72 + (rand() - 0.5) * jitter;
    xyz[i * 3 + 1] = src[h * 3 + 1] * 1.72 + (rand() - 0.5) * jitter;
    xyz[i * 3 + 2] = ((i % 3) - 1) * 0.1 + (rand() - 0.5) * 0.035;
    cap[i] = src[h * 3 + 2];
  };
  for (let i = 0; i < fillN; i++) put(i, hits, i, fillN, 0.006);
  for (let i = 0; i < edgeN; i++) put(fillN + i, edges, i, edgeN, 0.003);
  return { xyz, cap };
}

function makeShape(name: ShapeName, n: number): Cloud {
  const rand = rng(0x4e4652 + name.length * 7919 + name.charCodeAt(0) * 131);
  if (name === "n") return sampleN(n, rand);
  const xyz = new Float32Array(n * 3);
  const cap = new Uint8Array(n);
  const set = (i: number, x: number, y: number, z: number) => {
    xyz[i * 3] = x; xyz[i * 3 + 1] = y; xyz[i * 3 + 2] = z;
  };
  for (let i = 0; i < n; i++) {
    const t = i / n;
    if (name === "scatter") {
      const a = rand() * Math.PI * 2, r = Math.sqrt(rand());
      set(i, Math.cos(a) * r * 1.9, Math.sin(a) * r * 1.05, (rand() - 0.5) * 0.8);
    } else if (name === "grid") {
      // Ledger plane: neat rows and columns, a few points lifted like totals.
      const cols = 52, rows = Math.ceil(n / cols);
      const c = i % cols, r = Math.floor(i / cols);
      const lift = r % 7 === 6 ? 0.14 : 0;
      set(i, (c / (cols - 1) - 0.5) * 2.2, (r / Math.max(1, rows - 1) - 0.5) * 1.5,
        lift + Math.sin(c * 0.35) * 0.03);
    } else if (name === "sphere" || name === "star") {
      const ga = Math.PI * (3 - Math.sqrt(5));
      const y = 1 - t * 2, rad = Math.sqrt(Math.max(0, 1 - y * y)), th = ga * i;
      let R = 0.95;
      if (name === "star") R = 0.8 + Math.pow(Math.abs(Math.sin(th * 3) * Math.cos(y * 4.2)), 1.6) * 0.34;
      set(i, Math.cos(th) * rad * R, y * R * 1.08, Math.sin(th) * rad * R);
    } else if (name === "knot") {
      const u = t * Math.PI * 2 * 6; // six passes fill the tube
      const p = 2, q = 3;
      const r0 = 2 + Math.cos(q * (u / 6)) * 0.55;
      const cx = r0 * Math.cos(p * (u / 6)) * 0.34;
      const cy = r0 * Math.sin(p * (u / 6)) * 0.34;
      const cz = Math.sin(q * (u / 6)) * 0.34;
      const a = rand() * Math.PI * 2, tube = 0.16 * Math.sqrt(rand());
      set(i, cx + Math.cos(a) * tube, cy * 1.12 + Math.sin(a) * tube, cz + (rand() - 0.5) * 0.2);
    } else if (name === "columns") {
      const col = i % 5;
      const spread = [0.05, 0.1, 0.14, 0.1, 0.05][col];
      set(i, (col - 2) * 0.62 + (rand() - 0.5) * spread * 2,
        (rand() - 0.5) * 2.1, (rand() - 0.5) * 0.35);
    } else {
      // Growth: points gathered along a rising curve with a soft halo.
      const x = (t - 0.5) * 2.3;
      const y = -(Math.exp(t * 2.1) - 1) / (Math.exp(2.1) - 1) * 1.7 + 0.85;
      const halo = rand() < 0.35 ? 0.34 : 0.07;
      set(i, x + (rand() - 0.5) * halo, y + (rand() - 0.5) * halo * 1.6, (rand() - 0.5) * 0.4);
    }
  }
  return { xyz, cap };
}

/** Map 0..1 scroll to 0..count-1 shape progress with a hold on each shape. */
export function holdProgress(t: number, count: number) {
  if (count < 2) return 0;
  const seg = Math.min(0.9999, Math.max(0, t)) * count;
  const i = Math.floor(seg), f = seg - i;
  if (i >= count - 1) return count - 1;
  const m = Math.min(1, Math.max(0, (f - 0.55) / 0.45));
  return i + m * m * (3 - 2 * m);
}

export default function Particles({
  shapes, progress, rotate = "spin", scale = 0.37, centerY = 0.5, centerX = 0.5,
  cursor = false, lines = true, className = "", density = 1,
}: {
  shapes: ShapeName[];
  progress?: RefObject<number>;
  rotate?: "spin" | "oscillate" | "sway" | "none";
  scale?: number; centerY?: number; centerX?: number;
  cursor?: boolean; lines?: boolean; className?: string; density?: number;
}) {
  const ref = useRef<HTMLCanvasElement>(null);
  const key = shapes.join(",");

  useEffect(() => {
    const cv = ref.current;
    if (!cv) return;
    const ctx = cv.getContext("2d");
    if (!ctx) return;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const small = window.innerWidth < 720;
    const n = Math.round((small ? 1400 : 3000) * density);
    const clouds = (key.split(",") as ShapeName[]).map((s) => makeShape(s, n));
    const stars = Array.from({ length: 150 }, (_, i) => {
      const r = rng(1234 + i * 97);
      return { x: r(), y: r(), a: 0.15 + r() * 0.55, s: r() < 0.85 ? 1 : 1.6 };
    });
    const off = new Float32Array(n * 2);
    const proj = new Float32Array(n * 3);
    let W = 0, H = 0, raf = 0, visible = true, dead = false;
    let mx = -9999, my = -9999;
    const t0 = performance.now();

    const resize = () => {
      const r = cv.getBoundingClientRect();
      const dpr = Math.min(window.devicePixelRatio || 1, 1.75);
      W = Math.max(1, r.width); H = Math.max(1, r.height);
      cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    resize();
    const ro = new ResizeObserver(() => { resize(); if (reduced) draw(t0); });
    ro.observe(cv);
    const io = new IntersectionObserver(([e]) => { visible = e.isIntersecting; }, { rootMargin: "120px" });
    io.observe(cv);
    const onMove = (e: PointerEvent) => {
      const r = cv.getBoundingClientRect();
      mx = e.clientX - r.left; my = e.clientY - r.top;
    };
    if (cursor && !reduced) window.addEventListener("pointermove", onMove, { passive: true });

    function draw(now: number) {
      const t = (now - t0) / 1000;
      ctx!.clearRect(0, 0, W, H);
      for (const s of stars) {
        ctx!.fillStyle = `rgba(255,255,255,${s.a * 0.6})`;
        ctx!.fillRect(s.x * W, s.y * H, s.s, s.s);
      }
      const p = Math.min(clouds.length - 1, Math.max(0, progress?.current ?? 0));
      const i0 = Math.floor(p), i1 = Math.min(clouds.length - 1, i0 + 1), f = p - i0;
      const A = clouds[i0], B = clouds[i1];
      // "sway" is for the N: upright, face on, at most about 8 degrees
      // either way, so the letterform never distorts or tips over.
      const ry = rotate === "sway" ? (reduced ? 0 : Math.sin(t * 0.32) * 0.14)
        : reduced ? 0.32
        : rotate === "spin" ? 0.45 + Math.sin(t * 0.16) * 0.65
        : rotate === "oscillate" ? Math.sin(t * 0.3) * 0.24 + 0.06 : 0.3;
      const rx = rotate === "sway" ? (reduced ? 0 : Math.sin(t * 0.24 + 1) * 0.04)
        : -0.1 + (reduced ? 0 : Math.sin(t * 0.2) * 0.05);
      const cy = Math.cos(ry), sy = Math.sin(ry), cx = Math.cos(rx), sx = Math.sin(rx);
      const S = Math.min(W, H * 1.25) * scale * (W < 720 ? 1.15 : 1);
      const ox = W * centerX, oy = H * centerY;

      for (let i = 0; i < n; i++) {
        const j = i * 3;
        let x = A.xyz[j] + (B.xyz[j] - A.xyz[j]) * f;
        let y = A.xyz[j + 1] + (B.xyz[j + 1] - A.xyz[j + 1]) * f;
        let z = A.xyz[j + 2] + (B.xyz[j + 2] - A.xyz[j + 2]) * f;
        if (!reduced) { // slow breathing drift, per point
          x += Math.sin(t * 0.5 + i * 1.7) * 0.006;
          y += Math.cos(t * 0.42 + i * 2.3) * 0.006;
        }
        const x1 = x * cy + z * sy, z1 = -x * sy + z * cy;
        const y1 = y * cx - z1 * sx, z2 = y * sx + z1 * cx;
        const persp = 3.4 / (3.4 + z2);
        let px = ox + x1 * S * persp, py = oy + y1 * S * persp;
        if (cursor && !reduced) {
          const dx = px - mx, dy = py - my, d2 = dx * dx + dy * dy;
          let tx = 0, ty = 0;
          if (d2 < 14400 && d2 > 1) {
            const d = Math.sqrt(d2), push = (1 - d / 120) ** 2 * 46;
            tx = (dx / d) * push; ty = (dy / d) * push;
          }
          off[i * 2] += (tx - off[i * 2]) * 0.09;
          off[i * 2 + 1] += (ty - off[i * 2 + 1]) * 0.09;
          px += off[i * 2]; py += off[i * 2 + 1];
        }
        proj[j] = px; proj[j + 1] = py; proj[j + 2] = z2;
      }

      if (lines) {
        ctx!.lineWidth = 0.6;
        ctx!.strokeStyle = "rgba(255,255,255,0.09)";
        ctx!.beginPath();
        for (let i = 0; i < n; i++) {
          for (const step of [1, 14]) {
            const m = i + step;
            if (m >= n) continue;
            const dx = proj[i * 3] - proj[m * 3], dy = proj[i * 3 + 1] - proj[m * 3 + 1];
            const d2 = dx * dx + dy * dy;
            if (d2 < 1500 && d2 > 4) {
              ctx!.moveTo(proj[i * 3], proj[i * 3 + 1]);
              ctx!.lineTo(proj[m * 3], proj[m * 3 + 1]);
            }
          }
        }
        ctx!.stroke();
      }
      for (let i = 0; i < n; i++) {
        const z = proj[i * 3 + 2];
        const a = Math.min(1, Math.max(0.28, 0.92 - z * 0.42));
        const isCap = A.cap[i] && f < 0.5;
        ctx!.fillStyle = isCap ? `rgba(233,185,73,${a})` : `rgba(255,255,255,${a})`;
        const s = z < -0.25 ? 2.1 : z < 0.25 ? 1.7 : 1.2;
        ctx!.fillRect(proj[i * 3] - s / 2, proj[i * 3 + 1] - s / 2, s, s);
      }
    }

    if (reduced) draw(t0);
    else {
      const loop = (now: number) => {
        if (dead) return;
        if (visible) draw(now);
        raf = requestAnimationFrame(loop);
      };
      raf = requestAnimationFrame(loop);
    }
    return () => {
      dead = true; cancelAnimationFrame(raf); ro.disconnect(); io.disconnect();
      window.removeEventListener("pointermove", onMove);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key]);

  return <canvas ref={ref} className={`particles ${className}`.trim()} aria-hidden="true" />;
}
