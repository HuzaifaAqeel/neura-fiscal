"use client";
/**
 * White screen, one short black sentence dead center. The words spread
 * apart until the sentence spans almost the full width, then the black
 * hero is there. First visit per tab, hard ceiling 1.5s, any input skips,
 * reduced motion never sees it. It decorates the load; it never gates it.
 */
import { useEffect, useState } from "react";

export default function Preloader() {
  const [phase, setPhase] = useState<"off" | "on" | "spread" | "leaving">("off");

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
      window.setTimeout(() => setPhase("off"), 320);
    };
    const timers = [
      window.setTimeout(() => setPhase((p) => (p === "on" ? "spread" : p)), 160),
      window.setTimeout(finish, 1150),
      window.setTimeout(() => { done = true; setPhase("off"); }, 1500),
    ];
    const events: (keyof WindowEventMap)[] = ["pointerdown", "keydown", "wheel", "touchstart"];
    events.forEach((e) => window.addEventListener(e, finish, { passive: true, once: true }));
    return () => {
      timers.forEach(clearTimeout);
      events.forEach((e) => window.removeEventListener(e, finish));
    };
  }, []);

  if (phase === "off") return null;
  return (
    <div className={`preloader${phase === "leaving" ? " is-leaving" : ""}`} aria-hidden="true">
      <p className={`preloader__sentence${phase !== "on" ? " is-spread" : ""}`}>
        <span>Finance</span>
        <span>connected.</span>
      </p>
    </div>
  );
}
