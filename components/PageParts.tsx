/** Shared server-rendered page furniture: hero, blocks, cards, lists.
 *  All words about the business come from lib/content.json or nav-data. */
import Link from "next/link";
import type { Block, Page } from "@/lib/types";
import { getPage, relatedPages } from "@/lib/content";
import { MARKETS, PRACTICES } from "./nav-data";
import ParticleN from "./ParticleN";
import Reveal from "./Reveal";
import Section, { CtaBand, SectionHead, type Theme } from "./Section";

const SHORT: Record<string, string> = {
  "/": "Home", "/about": "About", "/how-we-work": "How we work",
  "/technology": "Technology", "/pricing": "Pricing",
  "/compare": "Compare your options", "/referrals": "Referrals",
  "/security": "Security", "/contact": "Contact", "/services": "Services",
  "/industries": "Industries", "/global": "Global", "/resources": "Resources",
  "/insights": "Insights",
};

/** Short label for cards, crumbs and lists. Practice-overview titles are
 *  full sentences, so those use the practice name instead. */
export function shortLabel(page: Page): string {
  if (SHORT[page.route]) return SHORT[page.route];
  if (page.kind === "practice-overview" && page.practice) return page.practice;
  if (page.kind === "market") return MARKETS.find((m) => m.href === page.route)?.label ?? page.title;
  return page.title;
}

export function eyebrowFor(page: Page): string {
  if (page.practice) return page.practice;
  return {
    industry: "Industries", market: "Global", guide: "Insights",
    index: shortLabel(page), core: "Neura Fiscal", home: "Neura Fiscal",
  }[page.kind] ?? "Neura Fiscal";
}

const SECTIONS: Record<string, { label: string; href: string }> = {
  services: { label: "Services", href: "/services" },
  industries: { label: "Industries", href: "/industries" },
  global: { label: "Global", href: "/global" },
  insights: { label: "Insights", href: "/insights" },
};

export function PageHero({ page }: { page: Page }) {
  const seg = page.route.split("/")[1];
  const parent = page.route.includes("/", 1) ? SECTIONS[seg] : undefined;
  const practice =
    page.kind === "service" ? PRACTICES.find((p) => p.label === page.practice) : undefined;
  const crumbs = [
    { label: "Home", href: "/" },
    ...(parent ? [parent] : []),
    ...(practice ? [{ label: practice.label, href: practice.href }] : []),
  ];
  return (
    <header className="page-hero theme-obsidian">
      <div className="container">
        <nav className="breadcrumbs" aria-label="Breadcrumb">
          {crumbs.map((c) => (
            <span key={c.href} className="cluster" style={{ gap: 8 }}>
              <Link href={c.href}>{c.label}</Link>
              <span className="sep" aria-hidden="true">/</span>
            </span>
          ))}
          <span aria-current="page">{shortLabel(page)}</span>
        </nav>
        <div className="page-hero__grid">
          <Reveal className="stack stack--lg">
            <p className="eyebrow">{eyebrowFor(page)}</p>
            <h1 className="display">{page.h1}</h1>
            {page.intro[0] ? <p className="lede">{page.intro[0]}</p> : null}
            {page.route !== "/contact" ? (
              <div className="cluster">
                <Link className="btn btn--gold" href="/contact">
                  {page.cta ?? "Book a free consultation"}{" "}
                  <span className="btn__arrow" aria-hidden="true">→</span>
                </Link>
              </div>
            ) : null}
          </Reveal>
          <div className="hero__art" aria-hidden="true">
            <ParticleN variant="small" />
          </div>
        </div>
      </div>
    </header>
  );
}

export const isQuestion = (b: Block) => Boolean(b.heading?.trim().endsWith("?"));
export const slugId = (s: string) =>
  s.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");

/** Non-question blocks in a sticky-rail prose layout. */
export function Blocks({ page, blocks, theme = "ivory" }: { page: Page; blocks: Block[]; theme?: Theme }) {
  if (!blocks.length) return null;
  return (
    <Section theme={theme}>
      <div className="rail-layout">
        <div className="rail stack">
          <p className="eyebrow">{eyebrowFor(page)}</p>
          <p className="kicker">{shortLabel(page)}</p>
          <ul className="stack stack--sm">
            {blocks.filter((b) => b.heading).map((b) => (
              <li key={b.heading}>
                <a className="text-link small" href={`#${slugId(b.heading!)}`}>{b.heading}</a>
              </li>
            ))}
          </ul>
        </div>
        <Reveal className="prose">
          {blocks.flatMap((b, i) => [
            ...(b.heading ? [<h2 key={`h${i}`} id={slugId(b.heading)}>{b.heading}</h2>] : []),
            ...b.paragraphs.map((p, j) => <p key={`p${i}-${j}`}>{p}</p>),
            ...(b.bullets?.length
              ? [<ul key={`u${i}`}>{b.bullets.map((x) => <li key={x}>{x}</li>)}</ul>]
              : []),
          ])}
        </Reveal>
      </div>
    </Section>
  );
}

export function Faq({ blocks, theme = "sage" }: { blocks: Block[]; theme?: Theme }) {
  if (!blocks.length) return null;
  return (
    <Section theme={theme}>
      <SectionHead eyebrow="Questions" title="Asked often, answered plainly." />
      <Reveal className="faq">
        {blocks.map((b, i) => (
          <details key={b.heading ?? i} open={i === 0}>
            <summary>{b.heading}</summary>
            {b.paragraphs.map((p, j) => <p key={j}>{p}</p>)}
            {b.bullets?.length ? (
              <ul className="check-list">{b.bullets.map((x) => <li key={x}>{x}</li>)}</ul>
            ) : null}
          </details>
        ))}
      </Reveal>
    </Section>
  );
}

export function PageCard({ page, index }: { page: Page; index?: number }) {
  return (
    <article className="card card--hover">
      <p className="card__index">
        {index !== undefined ? `${String(index + 1).padStart(2, "0")} · ` : ""}
        {eyebrowFor(page)}
      </p>
      <h3 className="h3">{shortLabel(page)}</h3>
      <p>{page.description}</p>
      <Link className="arrow-link" href={page.route}>
        Read more <span aria-hidden="true">→</span>
      </Link>
    </article>
  );
}

export function Related({ page, extra = [], theme = "ivory", title = "Keep going." }:
  { page: Page; extra?: string[]; theme?: Theme; title?: string }) {
  const seen = new Set<string>();
  const items = [...relatedPages(page), ...extra.map((r) => getPage(r))]
    .filter((p): p is Page => Boolean(p) && p!.route !== page.route && !seen.has(p!.route) && Boolean(seen.add(p!.route)))
    .slice(0, 6);
  if (!items.length) return null;
  return (
    <Section theme={theme}>
      <SectionHead eyebrow="Related" title={title} />
      <Reveal stagger className="related">
        {items.map((p, i) => <PageCard key={p.route} page={p} index={i} />)}
      </Reveal>
    </Section>
  );
}

/** The seven practices as an editorial list, from nav-data labels and blurbs. */
export function PracticesList() {
  return (
    <Reveal stagger className="editorial-list">
      {PRACTICES.map((p, i) => (
        <Link key={p.href} className="row-link" href={p.href}>
          <span className="row-link__index num">{String(i + 1).padStart(2, "0")}</span>
          <span>
            <span className="row-link__title">{p.label}</span>
            <span className="row-link__meta" style={{ display: "block" }}>{p.blurb}</span>
          </span>
          <span className="row-link__arrow" aria-hidden="true">→</span>
        </Link>
      ))}
    </Reveal>
  );
}

export function PageCta({ page }: { page: Page }) {
  return (
    <CtaBand
      title={<>Your numbers. <em>Your next move.</em></>}
      text="Tell us the decision you face and when you need to make it. We will use the conversation to identify a practical first step."
      href="/contact"
      label={page.cta ?? "Book a free consultation"}
      secondary={{ href: "/services", label: "Explore services" }}
    />
  );
}
