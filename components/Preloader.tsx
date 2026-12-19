"use client";
/**
 * First visit per tab only. Hard ceiling 950ms, pointer-events:none from the
 * first frame, skipped by any input and by reduced motion. It decorates the
 * load; it never gates it.
 */
import { useEffect, useState } from "react";

export default function Preloader() {
  const [phase, setPhase] = useState<"off" | "on" | "leaving">("off");

  useEffect(() => {
    let seen = true;
    try {
      seen = sessionStorage.getItem("nf-opening") === "1";
      sessionStorage.setItem("nf-opening", "1");
    } catch { seen = true; }
    if (seen || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    setPhase("on");
    let done = false;
    const finish = () => {
      if (done) return;
      done = true;
      setPhase("leaving");
      window.setTimeout(() => setPhase("off"), 280);
    };
    const fade = window.setTimeout(finish, 670);
    const hard = window.setTimeout(() => { done = true; setPhase("off"); }, 950);
    const skip = () => finish();
    const events: (keyof WindowEventMap)[] = ["pointerdown", "keydown", "wheel", "touchstart"];
    events.forEach((e) => window.addEventListener(e, skip, { passive: true, once: true }));
    return () => {
      window.clearTimeout(fade); window.clearTimeout(hard);
      events.forEach((e) => window.removeEventListener(e, skip));
    };
  }, []);

  if (phase === "off") return null;
  return (
    <div className={`preloader${phase === "leaving" ? " is-leaving" : ""}`} aria-hidden="true">
      <div className="preloader__inner">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img className="preloader__mark" src="/brand/Symbol-Reverse.svg" alt="" width={118} height={118} />
        <span className="preloader__line"><i /></span>
        <p className="preloader__word">Finance connected<em>.</em></p>
      </div>
    </div>
  );
}
