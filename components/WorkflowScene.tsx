"use client";
/**
 * WorkflowScene — one honest picture of how work moves: input, transformation,
 * human review, output, and the exception branch that cannot release a report.
 * All words live in HTML, so it reads correctly with animation off, on a
 * screen reader, and as a vertical stepper on phones. Original design.
 */
import { useEffect, useRef, useState } from "react";
import type { Page } from "@/lib/types";

const NODES = [
  { x: 70, y: 190 }, { x: 360, y: 105 }, { x: 640, y: 205 }, { x: 930, y: 120 },
];
const PATH = "M70 190 C200 190 230 105 360 105 S510 205 640 205 S800 120 930 120";

const short = (s: string, n = 74) => (s.length <= n ? s : `${s.slice(0, n - 1).trimEnd()}…`);

export default function WorkflowScene({
  scene, title,
}: { scene?: Page["scene"]; title: string }) {
  const stages = [
    { key: "Input", text: scene?.input || "Your records arrive as they are — bank feeds, invoices, exports and the questions behind them." },
    { key: "Transformation", text: scene?.transformation || "Software organises, matches and drafts. Every suggestion keeps a trail back to its source." },
    { key: "Human review", text: scene?.review || "A reviewer investigates the exceptions and explains the judgement behind the result. Nothing signs itself off." },
    { key: "Output", text: scene?.output || "A deliverable you can act on: what changed, why it matters, and who acts next." },
  ];
  const exception =
    scene?.exception ||
    "Anything that fails a check leaves the main line and waits in a queue with its reason attached. It is inspected, corrected or returned to you — a report is never released around it.";

  const [active, setActive] = useState(2);
  const [playing, setPlaying] = useState(true);
  const [showException, setShowException] = useState(false);
  const [marker, setMarker] = useState(NODES[0]);
  const pathRef = useRef<SVGPathElement>(null);
  const wrap = useRef<HTMLDivElement>(null);
  const [inView, setInView] = useState(false);

  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) setPlaying(false);
    const el = wrap.current;
    if (!el) return;
    const io = new IntersectionObserver(([e]) => setInView(e.isIntersecting), { rootMargin: "80px" });
    io.observe(el);
    return () => io.disconnect();
  }, []);

  useEffect(() => {
    if (!playing || !inView) return;
    let raf = 0;
    const t0 = performance.now();
    const CYCLE = 7200;
    const tick = (now: number) => {
      raf = requestAnimationFrame(tick);
      const path = pathRef.current;
      if (!path || document.hidden) return;
      const t = ((now - t0) % CYCLE) / CYCLE;
      // travel, pause at the reviewer (0.46–0.62 of the cycle), then release
      let p: number;
      if (t < 0.46) p = (t / 0.46) * 0.665;
      else if (t < 0.62) p = 0.665;
      else if (t < 0.92) p = 0.665 + ((t - 0.62) / 0.3) * 0.335;
      else p = 1;
      const eased = p < 0.5 ? 2 * p * p : 1 - Math.pow(-2 * p + 2, 2) / 2;
      const pt = path.getPointAtLength(path.getTotalLength() * Math.min(1, Math.max(0, eased)));
      setMarker({ x: pt.x, y: pt.y });
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [playing, inView]);

  return (
    <div className={`workflow${playing ? "" : " is-paused"}`} ref={wrap}>
      <div className="workflow__head">
        <div className="stack stack--sm">
          <p className="eyebrow">How it moves</p>
          <h3 className="h3">{title}, step by step.</h3>
        </div>
        <div className="workflow__controls">
          <button type="button" className="btn btn--ghost btn--sm"
            aria-pressed={playing} onClick={() => setPlaying(!playing)}>
            {playing ? "Pause animation" : "Play animation"}
          </button>
          <button type="button" className="btn btn--ghost btn--sm"
            aria-expanded={showException} onClick={() => setShowException(!showException)}>
            {showException ? "Hide the exception" : "Inspect the exception"}
          </button>
        </div>
      </div>

      <svg className="workflow__svg" viewBox="0 0 1000 340" role="img"
        aria-label="Diagram: input flows to transformation, pauses at human review, then becomes the output. Exceptions branch to a queue.">
        <path className="workflow__track" d={PATH} />
        <path className="workflow__flow" d={PATH} ref={pathRef} />
        <path className={`workflow__branch${showException ? " is-on" : ""}`}
          d="M640 205 C640 275 700 300 792 300" />
        <circle cx={792} cy={300} r={showException ? 9 : 6}
          fill="none" stroke="#EEC562" strokeWidth={2} opacity={showException ? 1 : 0.4} />
        <text className="workflow__node-label" x={812} y={305}>QUEUE</text>
        {NODES.map((n, i) => (
          <g key={stages[i].key}>
            <circle className={`workflow__node${i === active ? " is-active" : ""}`}
              cx={n.x} cy={n.y} r={i === 2 ? 17 : 13} />
            <circle cx={n.x} cy={n.y} r={3.5} fill={i === active ? "#080E10" : "#EEC562"} />
            <text className="workflow__node-label" x={n.x} y={n.y - 30} textAnchor="middle">
              {stages[i].key.toUpperCase()}
            </text>
          </g>
        ))}
        <circle className="workflow__marker" cx={marker.x} cy={marker.y} r={7} />
      </svg>

      <div className="workflow__stages" role="group" aria-label="Workflow stages">
        {stages.map((s, i) => (
          <button key={s.key} type="button" className="workflow__stage"
            aria-pressed={i === active} onClick={() => setActive(i)}>
            <small>{String(i + 1).padStart(2, "0")} · {s.key}</small>
            <b>{short(s.text)}</b>
          </button>
        ))}
      </div>

      <div className="workflow__detail" aria-live="polite">
        <p className="eyebrow">{stages[active].key}</p>
        <p>{stages[active].text}</p>
      </div>

      {showException && (
        <p className="workflow__exception">
          <b>When something does not check out. </b>{exception}
        </p>
      )}
    </div>
  );
}
