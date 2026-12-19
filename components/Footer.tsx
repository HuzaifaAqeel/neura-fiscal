"use client";
/**
 * Footer. Every link is a real route from the approved sitemap. No address,
 * phone, price or social profile is invented — add them here only when they
 * exist and are verified.
 */
import { useEffect, useRef, type CSSProperties } from "react";
import { COMPANY, MARKETS, PRACTICES, RESOURCES, type NavLink } from "./nav-data";

const COLS: { title: string; links: NavLink[] }[] = [
  { title: "Practices", links: PRACTICES.map((p) => ({ label: p.label, href: p.href })) },
  { title: "Company", links: [...COMPANY, { label: "Contact", href: "/contact" }] },
  { title: "Resources", links: RESOURCES },
  { title: "Markets", links: [...MARKETS, { label: "How global work is scoped", href: "/global" }] },
];

const WORD = "NEURA FISCAL";

export default function Footer() {
  const mark = useRef<HTMLParagraphElement>(null);

  useEffect(() => {
    const el = mark.current;
    if (!el) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) { el.classList.add("is-in"); return; }
    const io = new IntersectionObserver(
      ([e]) => { if (e.isIntersecting) { el.classList.add("is-in"); io.disconnect(); } },
      { threshold: 0.25 },
    );
    io.observe(el);
    const t = window.setTimeout(() => el.classList.add("is-in"), 5000);
    return () => { io.disconnect(); window.clearTimeout(t); };
  }, []);

  return (
    <footer className="site-footer">
      <div className="container">
        <div className="site-footer__top">
          <div className="site-footer__brand">
            <a href="/" aria-label="Neura Fiscal — home">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src="/brand/Reverse.svg" alt="Neura Fiscal" width={210} height={48} />
            </a>
            <p>
              Accounting, financial planning and market research for growing
              businesses. The thinking behind the numbers.
            </p>
            <a className="btn btn--gold" href="/contact" style={{ marginTop: 28 }}>
              Book a free consultation <span className="btn__arrow" aria-hidden="true">→</span>
            </a>
          </div>

          <nav className="site-footer__cols" aria-label="Footer">
            {COLS.map((c) => (
              <div key={c.title}>
                <h2>{c.title}</h2>
                <ul>
                  {c.links.map((l) => (
                    <li key={`${c.title}-${l.href}-${l.label}`}><a href={l.href}>{l.label}</a></li>
                  ))}
                </ul>
              </div>
            ))}
          </nav>
        </div>

        <div className="site-footer__legal">
          <p>© {new Date().getFullYear()} Neura Fiscal · neurafiscal.com</p>
          <p>Human judgment. Machine intelligence.</p>
          <p>
            Scope, authority and limits are agreed in writing before work starts.
            Sample figures on this site are illustrative, never client data.
          </p>
        </div>
      </div>

      <p className="wordmark" ref={mark} aria-hidden="true">
        {WORD.split("").map((ch, i) => (
          <span
            key={i}
            className={`wordmark__ch${i === WORD.length - 1 ? " wordmark__ch--gold" : ""}`}
            style={{ "--i": i } as CSSProperties}
          >
            {ch === " " ? "\u00A0" : ch}
          </span>
        ))}
      </p>
    </footer>
  );
}
