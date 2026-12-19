"use client";
/** Scroll reveal. Content is in the HTML either way; reduced motion shows it at once. */
import { useEffect, useRef, type CSSProperties, type ReactNode } from "react";

export default function Reveal({
  children,
  className = "",
  delay = 0,
  stagger = false,
  as: Tag = "div",
}: {
  children: ReactNode;
  className?: string;
  /** ms, for hand-tuned sequences */
  delay?: number;
  /** animate direct children in turn instead of the wrapper */
  stagger?: boolean;
  as?: "div" | "section" | "li" | "span" | "article" | "figure";
}) {
  const ref = useRef<HTMLElement | null>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (
      window.matchMedia("(prefers-reduced-motion: reduce)").matches ||
      !("IntersectionObserver" in window)
    ) { el.classList.add("is-in"); return; }
    const io = new IntersectionObserver(
      (entries) => entries.forEach((e) => {
        if (e.isIntersecting) { e.target.classList.add("is-in"); io.unobserve(e.target); }
      }),
      { threshold: 0.12, rootMargin: "0px 0px -6% 0px" },
    );
    io.observe(el);
    // safety: nothing stays hidden because an observer misfired
    const t = window.setTimeout(() => el.classList.add("is-in"), 4000);
    return () => { io.disconnect(); window.clearTimeout(t); };
  }, []);

  const style = delay ? ({ "--reveal-delay": `${delay}ms` } as CSSProperties) : undefined;
  return (
    <Tag
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      ref={ref as any}
      className={`reveal${stagger ? " reveal--stagger" : ""} ${className}`.trim()}
      style={style}
    >
      {children}
    </Tag>
  );
}
