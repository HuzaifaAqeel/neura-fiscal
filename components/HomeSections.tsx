"use client";
/** Home showpieces, original code: opening particle N into manifesto,
 *  isometric practice stack, typewriter brief, pinned particle panels,
 *  pinned statement, pricing scopes, FAQ master and detail.
 *  All business words arrive as props from lib/content.json or nav-data. */
import Link from "next/link";
import { useEffect, useRef, useState, type ReactNode, type RefObject } from "react";
import Particles, { holdProgress, type ShapeName } from "./Particles";

const clamp = (v: number, a = 0, b = 1) => Math.min(b, Math.max(a, v));

function useScroll(ref: RefObject<HTMLElement | null>, fn: (el: HTMLElement) => void) {
  useEffect(() => {
    let raf = 0;
    const run = () => { if (ref.current) fn(ref.current); };
    const on = () => { cancelAnimationFrame(raf); raf = requestAnimationFrame(run); };
    run();
    window.addEventListener("scroll", on, { passive: true });
    window.addEventListener("resize", on);
    return () => { window.removeEventListener("scroll", on); window.removeEventListener("resize", on); cancelAnimationFrame(raf); };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
}

export function Eyebrow({ children }: { children: ReactNode }) {
  return <p className="bracket">[&nbsp;&nbsp;{children}&nbsp;&nbsp;]</p>;
}

/* ---------------------------------------------------------- hero+manifesto */

export function Opening({ intro, manifesto }: { intro: string; manifesto: string[] }) {
  const root = useRef<HTMLDivElement>(null);
  const words = useRef<HTMLDivElement>(null);
  const progress = useRef(0);

  useScroll(root, (el) => {
    const vh = window.innerHeight;
    const y = -el.getBoundingClientRect().top;
    const p = clamp(y / (vh * 0.92));
    progress.current = p * p * (3 - 2 * p);
    const spans = words.current?.querySelectorAll<HTMLElement>("[data-w]");
    if (!spans) return;
    const t = clamp((y - vh * 0.3) / (vh * 1.0));
    spans.forEach((s, i) => {
      const local = clamp(t * spans.length - i);
      const v = Math.round(30 + local * 225);
      s.style.color = `rgb(${v},${v},${v})`;
    });
  });

  return (
    <div className="opening" ref={root}>
      <div className="opening__canvas">
        <Particles shapes={["n", "scatter"]} progress={progress} rotate="sway"
          scale={0.33} centerY={0.46} cursor density={1.25} />
      </div>
      <div className="opening__flow">
        <header className="nf-hero">
          <p className="nf-hero__copy">{intro}</p>
          <p className="nf-hero__meta" aria-hidden="true">[ FINANCE&nbsp;&nbsp;·&nbsp;&nbsp;RESEARCH&nbsp;&nbsp;·&nbsp;&nbsp;AUTOMATION ]</p>
          <span className="scroll-pill" aria-hidden="true"><i /></span>
          <h1 className="nf-hero__h1">Finance connected.</h1>
        </header>
        <section className="manifesto" aria-label="Manifesto">
          <Eyebrow>MANIFESTO</Eyebrow>
          <div ref={words}>
            {manifesto.map((para, pi) => (
              <p className="manifesto__text" key={pi}>
                {para.split(" ").map((w, i) => (
                  <span data-w key={i}>{w} </span>
                ))}
              </p>
            ))}
          </div>
        </section>
      </div>
    </div>
  );
}

/* -------------------------------------------------------- practice stack */

type Practice = { label: string; href: string; blurb: string };

function Plate({ y, active, seed }: { y: number; active: boolean; seed: number }) {
  const cx = 430, w = 275, h = 132;
  const pts = (s: number, dy = 0) =>
    `${cx},${y + dy - h * s} ${cx + w * s},${y + dy} ${cx},${y + dy + h * s} ${cx - w * s},${y + dy}`;
  const line = active ? "rgba(255,255,255,.75)" : "#DCDCDC";
  const faint = active ? "rgba(255,255,255,.38)" : "#E7E7E7";
  const chips = [[-0.52, -0.1], [0.45, -0.32], [0.58, 0.22], [-0.35, 0.38], [0.05, -0.62]];
  return (
    <g className="plate" style={{ transition: "opacity .6s" }}>
      <polygon points={`${cx - w},${y} ${cx},${y + h} ${cx + w},${y} ${cx + w},${y + 9} ${cx},${y + h + 9} ${cx - w},${y + 9}`}
        fill={active ? "#1c1c1c" : "#EFEFEF"} />
      <polygon points={pts(1)} fill={active ? "#000" : "rgba(255,255,255,.94)"}
        stroke={active ? "#000" : "#D8D8D8"} strokeWidth="1" />
      <polygon points={pts(0.9)} fill="none" stroke={faint} />
      <polygon points={pts(0.62)} fill="none" stroke={faint} />
      {/* traces */}
      {[0.78, 0.5, 0.3].map((s, i) => (
        <polyline key={s} fill="none" stroke={i ? faint : line} strokeWidth="0.8"
          points={`${cx - w * s},${y + (i - 1) * 8} ${cx - w * s * 0.4},${y - h * s * 0.55} ${cx + w * 0.1},${y - h * s * 0.55} ${cx + w * s * 0.7},${y - h * 0.1}`} />
      ))}
      {chips.map(([dx, dy], i) => {
        const x = cx + dx * w + ((seed * 37 + i * 53) % 40) - 20;
        const yy = y + dy * h;
        const s = 26 + ((seed + i * 7) % 3) * 9;
        return (
          <g key={i}>
            <polygon points={`${x},${yy - s * 0.32} ${x + s},${yy} ${x},${yy + s * 0.32} ${x - s},${yy}`}
              fill={active ? "#171717" : "#F4F4F4"} stroke={line} strokeWidth="0.8" />
            <circle cx={x} cy={yy} r="1.6" fill={active ? "#fff" : "#C9C9C9"} />
          </g>
        );
      })}
      {/* central processor */}
      <polygon points={pts(0.3)} fill={active ? "#111" : "#F7F7F7"} stroke={line} />
      <polygon points={pts(0.19)} fill={active ? "#EDEDED" : "#ECECEC"} stroke={line} />
      {Array.from({ length: 9 }, (_, i) => (
        <line key={i} x1={cx - 52 + i * 13} y1={y - 30 + Math.abs(i - 4) * 4}
          x2={cx - 52 + i * 13} y2={y + 30 - Math.abs(i - 4) * 4}
          stroke={active ? "rgba(0,0,0,.18)" : "#DDD"} strokeWidth="0.7" />
      ))}
      {Array.from({ length: 12 }, (_, i) => (
        <circle key={`d${i}`} r="1.4" fill={active ? "#fff" : "#CFCFCF"}
          cx={cx - w * 0.82 + i * (w * 1.64 / 11)} cy={y + ((i % 2) ? 1 : -1) * (h * 0.72 - Math.abs(i - 5.5) * 11)} />
      ))}
    </g>
  );
}

export function PracticeStack({ practices }: { practices: Practice[] }) {
  const [active, setActive] = useState(0);
  const [paused, setPaused] = useState(false);
  useEffect(() => {
    if (paused || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const t = window.setInterval(() => setActive((a) => (a + 1) % practices.length), 3400);
    return () => window.clearInterval(t);
  }, [paused, practices.length, active]);

  const top = 150, gap = 74;
  const ay = top + active * gap;
  return (
    <div className="stackviz" onMouseEnter={() => setPaused(true)} onMouseLeave={() => setPaused(false)}
      onFocus={() => setPaused(true)} onBlur={() => setPaused(false)}>
      <div className="stackviz__row">
        <svg viewBox="0 0 860 760" className="stackviz__svg" role="img"
          aria-label={`Seven practice layers. Highlighted: ${practices[active].label}.`}>
          <ellipse cx="430" cy="736" rx="240" ry="14" fill="rgba(0,0,0,.07)" />
          {[[155, 150], [705, 150], [430, 18]].map(([x, y], i) => (
            <line key={i} x1={x} y1={y} x2={x} y2={top + 6 * gap + (i === 2 ? 132 : 0)}
              stroke="#D9D9D9" strokeDasharray="2 5" />
          ))}
          {[...practices].map((p, i) => ({ p, i })).reverse().map(({ i }) => (
            <Plate key={i} y={top + i * gap} active={i === active} seed={i + 1} />
          ))}
          <path d={`M705 ${ay} H760 V380 H858`} fill="none" stroke="#999" strokeWidth="1"
            style={{ transition: "d .5s" }} />
          <circle cx="760" cy={ay} r="2.5" fill="#000" />
          <circle cx="858" cy="380" r="2" fill="#000" />
        </svg>
        <div className="stackviz__label" key={active}>
          <p className="mono-sm">{String(active + 1).padStart(2, "0")} / {String(practices.length).padStart(2, "0")}</p>
          <h3><Link href={practices[active].href}>{practices[active].label}.</Link></h3>
          <p>{practices[active].blurb}</p>
          <Link className="arrow-link" href={practices[active].href}>Open the practice <span aria-hidden="true">→</span></Link>
        </div>
      </div>
      <div className="dashes" role="tablist" aria-label="Practices">
        {practices.map((p, i) => (
          <button key={p.href} type="button" role="tab" aria-selected={i === active}
            aria-label={p.label} className={`dash${i === active ? " is-on" : ""}`}
            onClick={() => setActive(i)}>
            <i key={i === active ? `run-${active}` : "idle"} className={i === active && !paused ? "is-running" : ""} />
          </button>
        ))}
      </div>
      <ul className="visually-hidden">
        {practices.map((p) => <li key={p.href}><Link href={p.href}>{p.label}</Link></li>)}
      </ul>
    </div>
  );
}

/* ------------------------------------------------------------ typewriter */

const BRIEFS = [
  {
    pill: "Cash and capacity",
    prompt: "Can we afford to hire two people next quarter?",
    steps: ["Reading the latest actuals", "Testing cash and capacity", "Reviewer checks the exceptions"],
    answer: "You get the assumptions in the open, the cash low point named, and a person who can explain the judgement behind the result.",
    href: "/services/financial-advisory-and-fp-and-a-overview",
  },
  {
    pill: "Check the market",
    prompt: "What do our customers see when they compare us?",
    steps: ["Naming the real alternatives", "Tracing the evidence", "Stating the limitations"],
    answer: "Compare the alternatives your customers see. Trace the evidence behind each conclusion, then decide what to test next.",
    href: "/services/market-research-and-business-intelligence-overview",
  },
  {
    pill: "Better workflow",
    prompt: "Connect the bank export to the reporting pack.",
    steps: ["Choosing a source and an action", "Sending uncertain items to review", "Testing the second run first"],
    answer: "Choose where people need to approve the next step. Only the approved version feeds the reporting pack.",
    href: "/services/ai-automation-and-workflow-engineering-overview",
  },
];

export function Typewriter() {
  const [idx, setIdx] = useState(0);
  const [chars, setChars] = useState(0);
  const [step, setStep] = useState(-1);
  const b = BRIEFS[idx];

  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      setChars(b.prompt.length); setStep(b.steps.length); return;
    }
    setChars(0); setStep(-1);
    let c = 0;
    const type = window.setInterval(() => {
      c += 1; setChars(c);
      if (c >= b.prompt.length) {
        window.clearInterval(type);
        b.steps.forEach((_, i) => window.setTimeout(() => setStep(i), 500 + i * 650));
        window.setTimeout(() => setStep(b.steps.length), 500 + b.steps.length * 650);
      }
    }, 36);
    return () => window.clearInterval(type);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [idx]);

  return (
    <div className="brief">
      <div className="brief__box">
        <p className="mono-sm muted">WHAT WOULD YOU LIKE TO WORK ON?</p>
        <p className="brief__prompt" aria-label={b.prompt}>
          <span aria-hidden="true">{b.prompt.slice(0, chars)}<i className="caret" /></span>
        </p>
        <div className="brief__foot">
          <span><b aria-hidden="true">+</b>&nbsp;&nbsp;One decision, or a department to run</span>
          <Link className="brief__send" href="/contact" aria-label="Bring us this decision">↑</Link>
        </div>
      </div>
      <div className="brief__response" aria-live="polite">
        <div className="brief__who">
          <span className="mark-tile" aria-hidden="true"><img src="/brand/Symbol-Reverse.svg" alt="" width={18} height={18} /></span>
          <b>Neura Fiscal</b>
          <span className="mono-sm muted">{step < b.steps.length ? "WORKING" : "REVIEWED"}</span>
        </div>
        {step >= 0 && step < b.steps.length && (
          <p className="brief__step"><span className="spinner" aria-hidden="true" /> {b.steps[step]}</p>
        )}
        {step >= b.steps.length && <p className="brief__answer">{b.answer}</p>}
      </div>
      <div className="brief__pills">
        {BRIEFS.map((x, i) => (
          <button key={x.pill} type="button" className={i === idx ? "is-on" : ""}
            aria-pressed={i === idx} onClick={() => setIdx(i)}>{x.pill}</button>
        ))}
      </div>
      <p className="brief__note">
        ILLUSTRATIVE. A PERSON REVIEWS EVERY RESULT.{" "}
        <Link href={b.href}>SEE THE PRACTICE</Link> · <Link href="/how-we-work">HOW WE WORK</Link> ·{" "}
        <Link href="/resources">CALCULATORS</Link>
      </p>
    </div>
  );
}

/* --------------------------------------------------------- pinned panels */

export type Panel = { title: string; copy: string; href: string; label: string };

export function Solutions({ panels }: { panels: Panel[] }) {
  const root = useRef<HTMLElement>(null);
  const bars = useRef<HTMLDivElement>(null);
  const progress = useRef(0);
  const [active, setActive] = useState(0);
  const shapes: ShapeName[] = ["grid", "knot", "sphere", "star"];

  useScroll(root, (el) => {
    const r = el.getBoundingClientRect();
    const t = clamp(-r.top / Math.max(1, r.height - window.innerHeight));
    progress.current = holdProgress(t, panels.length);
    const i = Math.min(panels.length - 1, Math.floor(t * panels.length + 0.12));
    setActive((a) => (a === i ? a : i));
    bars.current?.querySelectorAll<HTMLElement>("i").forEach((bar, bi) => {
      bar.style.transform = `scaleX(${clamp(t * panels.length - bi)})`;
    });
  });

  return (
    <section className="solutions" ref={root} aria-label="What we do">
      <div className="solutions__stage">
        <Particles shapes={shapes} progress={progress} scale={0.27} centerY={0.52} />
        <Eyebrow>WHAT WE DO</Eyebrow>
        {panels.map((p, i) => (
          <div className={`solutions__panel${i === active ? " is-on" : ""}`} key={p.title}>
            <h2>{p.title}</h2>
            <div className="solutions__copy">
              <p className="mono-sm muted">{String(i + 1).padStart(2, "0")} / 04</p>
              <p>{p.copy}</p>
              <Link className="arrow-link" href={p.href} tabIndex={i === active ? 0 : -1}>
                {p.label} <span aria-hidden="true">→</span>
              </Link>
            </div>
          </div>
        ))}
        <div className="solutions__bars" ref={bars} aria-hidden="true">
          {panels.map((p) => <span key={p.title}><i /></span>)}
        </div>
      </div>
    </section>
  );
}

export function ByDesign({ title, copy }: { title: string; copy: string }) {
  const root = useRef<HTMLElement>(null);
  const progress = useRef(0);
  useScroll(root, (el) => {
    const r = el.getBoundingClientRect();
    const t = clamp(-r.top / Math.max(1, r.height - window.innerHeight));
    const m = clamp((t - 0.12) / 0.7);
    progress.current = m * m * (3 - 2 * m);
  });
  return (
    <section className="bydesign" ref={root} aria-label="By design">
      <div className="bydesign__stage">
        <Particles shapes={["star", "columns"]} progress={progress} scale={0.38} rotate="oscillate" />
        <div className="bydesign__text">
          <Eyebrow>BY DESIGN</Eyebrow>
          <h2>{title}</h2>
          <p>{copy}</p>
        </div>
      </div>
    </section>
  );
}

/* ---------------------------------------------------------------- pricing */

export type Scope = { name: string; line: string; items: string[] };

export function PricingScopes({ scopes, project }: { scopes: Scope[]; project: string[] }) {
  const [mode, setMode] = useState<"ongoing" | "project">("ongoing");
  return (
    <>
      <div className="toggle" role="group" aria-label="Arrangement">
        <button type="button" className={mode === "ongoing" ? "is-on" : ""}
          aria-pressed={mode === "ongoing"} onClick={() => setMode("ongoing")}>Ongoing scopes</button>
        <button type="button" className={mode === "project" ? "is-on" : ""}
          aria-pressed={mode === "project"} onClick={() => setMode("project")}>One project</button>
      </div>
      {mode === "ongoing" ? (
        <div className="price-block">
          {scopes.map((s, i) => (
            <article className={`price-card${i === 1 ? " price-card--mid" : ""}`} key={s.name}>
              <div className="price-card__top">
                <span className="mono-sm">{String(i + 1).padStart(2, "0")}</span>
                <span className="mono-sm">{i === 1 ? "PLANNING INCLUDED" : "+"}</span>
              </div>
              <h3>{s.name}</h3>
              <p className="price-card__line">{s.line}</p>
              <p className="price-card__fee">Written fee</p>
              <p className="price-card__period">Agreed before work begins</p>
              <Link className="plus-btn" href="/contact">
                <span className="plus-btn__tile" aria-hidden="true">+</span>
                <span className="plus-btn__label">Discuss {s.name}</span>
              </Link>
              <p className="mono-sm muted price-card__inc">WHAT&apos;S INCLUDED</p>
              <ul>
                {s.items.map((x) => <li key={x}><span aria-hidden="true">✓</span>{x}</li>)}
              </ul>
            </article>
          ))}
        </div>
      ) : (
        <div className="price-project">
          {project.map((p, i) => (
            <div key={i}>
              <p className="mono-sm muted">{String(i + 1).padStart(2, "0")}</p>
              <p>{p}</p>
            </div>
          ))}
          <Link className="plus-btn" href="/contact">
            <span className="plus-btn__tile" aria-hidden="true">+</span>
            <span className="plus-btn__label">Bring us one decision</span>
          </Link>
        </div>
      )}
    </>
  );
}

/* -------------------------------------------------------------------- FAQ */

export function FaqPanel({ items }: { items: { q: string; a: string; href: string }[] }) {
  const [active, setActive] = useState(0);
  const it = items[active];
  return (
    <div className="faqx">
      <div className="faqx__list" role="tablist" aria-label="Questions">
        {items.map((x, i) => (
          <button key={x.q} type="button" role="tab" aria-selected={i === active}
            className={i === active ? "is-on" : ""} onClick={() => setActive(i)}>
            <span className="mono-sm muted">{String(i + 1).padStart(2, "0")}</span>
            <span className="faqx__q">{x.q}</span>
            <span aria-hidden="true">›</span>
          </button>
        ))}
      </div>
      <div className="faqx__detail" key={active}>
        <div className="faqx__detail-top">
          <span className="mono-sm muted">[ ANSWER ]</span>
          <img src="/brand/Symbol-Reverse.svg" alt="" width={30} height={30} />
        </div>
        <div className="faqx__detail-body">
          <h3>{it.q}</h3>
          <p>{it.a}</p>
          <Link className="arrow-link" href={it.href}>Read the service <span aria-hidden="true">→</span></Link>
        </div>
        <p className="mono-sm muted faqx__foot">ANSWERED PLAINLY · LIMITS STATED IN WRITING</p>
      </div>
    </div>
  );
}
