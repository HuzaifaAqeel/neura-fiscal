"use client";
/**
 * Header with a real mega menu. Triggers are disclosure buttons (never
 * hover-only), Escape closes and restores focus, clicking outside dismisses,
 * and the phone drawer traps focus while it is open. Nav is embedded from the
 * approved sitemap (components/nav-data.ts) so the header cannot break if a
 * content file changes shape.
 */
import { useCallback, useEffect, useRef, useState } from "react";
import { COMPANY, INDUSTRIES, MARKETS, PRACTICES, type NavLink } from "./nav-data";

type Panel = "services" | "industries" | "global" | "company" | null;

const SIMPLE: Record<string, { title: string; blurb: string; links: NavLink[]; all?: NavLink }> = {
  industries: {
    title: "Your sector, measured properly.",
    blurb: "Each industry page leads with the measure that matters there, and says where it stops being useful.",
    links: INDUSTRIES, all: { label: "All industries", href: "/industries" },
  },
  global: {
    title: "Records here. Authority there.",
    blurb: "We separate the records we can prepare from the filings only a locally authorised adviser can sign.",
    links: MARKETS, all: { label: "How global work is scoped", href: "/global" },
  },
  company: {
    title: "Human judgment. Machine intelligence.",
    blurb: "Software organises the records. A reviewer investigates the exceptions. You keep the authority.",
    links: [...COMPANY, { label: "Resources", href: "/resources" }],
  },
};

export default function Header() {
  const [panel, setPanel] = useState<Panel>(null);
  const [practice, setPractice] = useState(0);
  const [scrolled, setScrolled] = useState(false);
  const [drawer, setDrawer] = useState(false);
  const [openGroup, setOpenGroup] = useState<string | null>("Services");
  const root = useRef<HTMLElement>(null);
  const triggers = useRef<Record<string, HTMLButtonElement | null>>({});
  const burger = useRef<HTMLButtonElement>(null);
  const drawerRef = useRef<HTMLDivElement>(null);
  const closeTimer = useRef<number>(0);
  const scrolledRef = useRef(false);
  scrolledRef.current = scrolled;

  useEffect(() => {
    let last = window.scrollY;
    const on = () => {
      const y = window.scrollY;
      setScrolled(y > 140 && y > last + 4 ? true : y < last - 4 || y <= 140 ? false : scrolledRef.current);
      last = y;
    };
    on();
    window.addEventListener("scroll", on, { passive: true });
    return () => window.removeEventListener("scroll", on);
  }, []);

  const close = useCallback((restore = false) => {
    setPanel((p) => {
      if (restore && p) triggers.current[p]?.focus();
      return null;
    });
  }, []);

  useEffect(() => {
    if (!panel && !drawer) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        if (drawer) { setDrawer(false); burger.current?.focus(); }
        else close(true);
      }
      if (e.key === "Tab" && drawer && drawerRef.current) {
        const f = drawerRef.current.querySelectorAll<HTMLElement>("a[href],button:not([disabled])");
        if (!f.length) return;
        const first = f[0], last = f[f.length - 1];
        if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
        else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
      }
    };
    const onDown = (e: PointerEvent) => {
      if (panel && root.current && !root.current.contains(e.target as Node)) close();
    };
    document.addEventListener("keydown", onKey);
    document.addEventListener("pointerdown", onDown);
    return () => { document.removeEventListener("keydown", onKey); document.removeEventListener("pointerdown", onDown); };
  }, [panel, drawer, close]);

  useEffect(() => {
    document.body.classList.toggle("drawer-open", drawer);
    if (drawer) drawerRef.current?.querySelector<HTMLElement>("button,a[href]")?.focus();
    return () => document.body.classList.remove("drawer-open");
  }, [drawer]);

  const hover = (p: Panel) => { window.clearTimeout(closeTimer.current); setPanel(p); };
  const leave = () => { closeTimer.current = window.setTimeout(() => setPanel(null), 160); };

  const trigger = (key: Exclude<Panel, null>, label: string) => (
    <button
      ref={(n) => { triggers.current[key] = n; }}
      type="button" className="site-nav__link"
      aria-expanded={panel === key} aria-controls={`mega-${key}`}
      onClick={() => setPanel(panel === key ? null : key)}
      onMouseEnter={() => hover(key)}
    >
      {label}
    </button>
  );

  const active = PRACTICES[practice];

  return (
    <>
      <header
        ref={root}
        className={`site-header${scrolled ? " is-scrolled" : ""}${panel || drawer ? " is-open" : ""}`}
        onMouseLeave={leave}
      >
        <div className="site-header__bar">
          <a className="site-header__logo" href="/" aria-label="Neura Fiscal — home">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src="/brand/Reverse.svg" alt="Neura Fiscal" width={150} height={35} />
          </a>

          <div className="nav-pill">
          <nav className="site-nav" aria-label="Primary">
            <span className="site-nav__item">{trigger("services", "Services")}</span>
            <span className="site-nav__item">{trigger("industries", "Industries")}</span>
            <span className="site-nav__item">{trigger("global", "Global")}</span>
            <span className="site-nav__item">{trigger("company", "Company")}</span>
            <a className="site-nav__link" href="/insights" onMouseEnter={() => hover(null)}>Insights</a>
            <a className="site-nav__link" href="/pricing" onMouseEnter={() => hover(null)}>Pricing</a>
          </nav>

          <a className="nav-cta" href="/contact">
            <span className="nav-cta__label">Book a consultation</span>
            <span className="nav-cta__plus" aria-hidden="true">+</span>
          </a>
          </div>
          <button
            ref={burger} type="button" className="site-header__burger"
            aria-expanded={drawer} aria-controls="site-drawer"
            aria-label={drawer ? "Close menu" : "Open menu"}
            onClick={() => setDrawer(!drawer)}
          ><span aria-hidden="true">{drawer ? "×" : "+"}</span></button>
        </div>

        {panel === "services" && (
          <div className="mega" id="mega-services" onMouseEnter={() => hover("services")}>
            <div className="mega__inner mega__services">
              <div>
                <p className="eyebrow" style={{ marginBottom: 18 }}>Seven practices</p>
                {PRACTICES.map((p, i) => (
                  <button
                    key={p.href} type="button"
                    className={`mega__practice${i === practice ? " is-active" : ""}`}
                    aria-pressed={i === practice}
                    onMouseEnter={() => setPractice(i)} onFocus={() => setPractice(i)}
                    onClick={() => setPractice(i)}
                  >
                    <small>{String(i + 1).padStart(2, "0")}</small>{p.label}
                  </button>
                ))}
              </div>
              <div>
                <div className="mega__panel-head">
                  <p>{active.blurb}</p>
                  <a className="arrow-link" href={active.href}>Practice overview <span aria-hidden="true">→</span></a>
                </div>
                <div className="mega__links">
                  {active.links.map((l) => (
                    <a key={l.href} className="mega__link" href={l.href}>{l.label}<span aria-hidden="true">→</span></a>
                  ))}
                </div>
                <a className="arrow-link" href="/services" style={{ marginTop: 18 }}>
                  Every service <span aria-hidden="true">→</span>
                </a>
              </div>
            </div>
          </div>
        )}

        {panel && panel !== "services" && (
          <div className="mega" id={`mega-${panel}`} onMouseEnter={() => hover(panel)}>
            <div className="mega__inner mega__simple">
              <div>
                <h2>{SIMPLE[panel].title}</h2>
                <p className="mega__blurb">{SIMPLE[panel].blurb}</p>
                {SIMPLE[panel].all && (
                  <a className="arrow-link" href={SIMPLE[panel].all!.href} style={{ marginTop: 16 }}>
                    {SIMPLE[panel].all!.label} <span aria-hidden="true">→</span>
                  </a>
                )}
              </div>
              <div className={`mega__links${SIMPLE[panel].links.length > 8 ? " mega__links--3" : ""}`}>
                {SIMPLE[panel].links.map((l) => (
                  <a key={l.href} className="mega__link" href={l.href}>{l.label}<span aria-hidden="true">→</span></a>
                ))}
              </div>
            </div>
          </div>
        )}
      </header>

      {drawer && (
        <div className="drawer" id="site-drawer" ref={drawerRef} role="dialog" aria-modal="true" aria-label="Menu">
          <nav aria-label="Mobile">
            <div className="drawer__group">
              <button type="button" className="drawer__toggle" aria-expanded={openGroup === "Services"}
                onClick={() => setOpenGroup(openGroup === "Services" ? null : "Services")}>
                Services <span aria-hidden="true">{openGroup === "Services" ? "−" : "+"}</span>
              </button>
              {openGroup === "Services" && (
                <div className="drawer__links">
                  {PRACTICES.map((p) => (
                    <span key={p.href} style={{ display: "contents" }}>
                      <a className="drawer__practice" href={p.href}>{p.label}</a>
                      {p.links.map((l) => <a key={l.href} href={l.href}>{l.label}</a>)}
                    </span>
                  ))}
                </div>
              )}
            </div>
            {([["Industries", INDUSTRIES], ["Global", MARKETS], ["Company", COMPANY]] as const).map(([name, links]) => (
              <div className="drawer__group" key={name}>
                <button type="button" className="drawer__toggle" aria-expanded={openGroup === name}
                  onClick={() => setOpenGroup(openGroup === name ? null : name)}>
                  {name} <span aria-hidden="true">{openGroup === name ? "−" : "+"}</span>
                </button>
                {openGroup === name && (
                  <div className="drawer__links">
                    {links.map((l) => <a key={l.href} href={l.href}>{l.label}</a>)}
                  </div>
                )}
              </div>
            ))}
            <div className="drawer__group"><a className="drawer__toggle" href="/insights">Insights</a></div>
            <div className="drawer__group"><a className="drawer__toggle" href="/resources">Resources</a></div>
            <div className="drawer__group"><a className="drawer__toggle" href="/pricing">Pricing</a></div>
          </nav>
          <div className="drawer__foot">
            <a className="btn btn--gold btn--lg" href="/contact">Book a free consultation</a>
            <p className="caption">Finance connected. Human judgment. Machine intelligence.</p>
          </div>
        </div>
      )}
    </>
  );
}
