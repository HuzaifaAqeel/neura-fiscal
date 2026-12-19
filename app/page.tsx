import type { Metadata } from "next";
import Link from "next/link";
import Dashboard from "@/components/Dashboard";
import { INDUSTRIES, MARKETS, PRACTICES } from "@/components/nav-data";
import { PageCard, PracticesList } from "@/components/PageParts";
import ParticleN from "@/components/ParticleN";
import Reveal from "@/components/Reveal";
import Section, { CtaBand, SectionHead } from "@/components/Section";
import WorkflowScene from "@/components/WorkflowScene";
import { getPage, pages } from "@/lib/content";

const page = getPage("/")!;

export const metadata: Metadata = {
  title: { absolute: page.seoTitle ?? page.title },
  description: page.seoDescription ?? page.description,
  alternates: { canonical: "/" },
  openGraph: { title: page.seoTitle ?? page.title, description: page.description, url: "/" },
};

/** The four supplied moves, each linked to the practice that does that work. */
const MOVE_LINKS = [
  "/services/accounting-and-bookkeeping-overview",
  "/services/financial-advisory-and-fp-and-a-overview",
  "/services/market-research-and-business-intelligence-overview",
  "/services/ai-automation-and-workflow-engineering-overview",
];

/** Split a supplied paragraph into its opening sentence and the rest, verbatim. */
function lead(text: string): [string, string] {
  const i = text.indexOf(". ");
  return i === -1 ? [text, ""] : [text.slice(0, i + 1), text.slice(i + 2)];
}

export default function Home() {
  const [moves, sample, judgment, arrangement, closing] = page.blocks;
  const guides = pages.filter((p) => p.kind === "guide");
  const serviceCount = pages.filter((p) => p.kind === "service").length;
  const [oneProject, ongoing, compareNote] = arrangement.paragraphs[0]
    .split(/(?<=\.)\s+/)
    .concat("", "", "");

  return (
    <>
      {/* obsidian hero */}
      <header className="hero theme-obsidian">
        <div className="container">
          <div className="hero__grid">
            <div className="hero__copy">
              <p className="eyebrow">Neura Fiscal</p>
              <h1 className="display display--xl">Finance <em>connected.</em></h1>
              <p className="lede">{page.intro[0]}</p>
              <div className="cluster">
                <Link className="btn btn--gold btn--lg" href="/contact">
                  {page.cta} <span className="btn__arrow" aria-hidden="true">→</span>
                </Link>
                <Link className="btn btn--ghost btn--lg" href="/services">Explore services</Link>
              </div>
              <p className="hero__meta num">
                <span><b>{PRACTICES.length}</b> practices</span>
                <span><b>{serviceCount}</b> services</span>
                <span><b>{INDUSTRIES.length}</b> industries</span>
                <span><b>{MARKETS.length}</b> markets</span>
              </p>
            </div>
            <div className="hero__art" aria-hidden="true">
              <ParticleN variant="hero" />
            </div>
          </div>
        </div>
        <p className="hero__scroll" aria-hidden="true">Scroll</p>
      </header>

      {/* petrol: the four moves */}
      <Section theme="petrol">
        <SectionHead eyebrow="What we do" title={moves.heading} />
        <Reveal stagger className="grid-2">
          {moves.paragraphs.map((text, i) => {
            const [title, rest] = lead(text);
            const practice = PRACTICES.find((p) => p.href === MOVE_LINKS[i]);
            return (
              <article className="card card--hover" key={title}>
                <p className="card__index num">{String(i + 1).padStart(2, "0")}</p>
                <h3 className="h3">{title}</h3>
                <p>{rest}</p>
                <Link className="arrow-link" href={MOVE_LINKS[i]}>
                  {practice?.label} <span aria-hidden="true">→</span>
                </Link>
              </article>
            );
          })}
        </Reveal>
      </Section>

      {/* ivory: the sample report */}
      <Section theme="ivory">
        <SectionHead
          eyebrow="A sample, labelled as one"
          title={sample.heading}
          lede={sample.paragraphs[0]}
          action={<Link className="btn btn--dark" href="/resources">Try the calculators</Link>}
        />
        <Reveal><Dashboard /></Reveal>
      </Section>

      {/* sage: human judgment */}
      <Section theme="sage">
        <SectionHead eyebrow="How we work" title={judgment.heading} lede={judgment.paragraphs[0]} />
        <Reveal><WorkflowScene title="Your work" /></Reveal>
        <p style={{ marginTop: 28 }}>
          <Link className="arrow-link" href="/how-we-work">
            See how an engagement runs <span aria-hidden="true">→</span>
          </Link>
        </p>
      </Section>

      {/* petrol: seven practices */}
      <Section theme="petrol">
        <SectionHead
          eyebrow="Services"
          title="Seven practices, one scope."
          lede="Choose an ongoing finance function, a one-off brief or a workflow build. If your books are current, you can go straight to planning."
          action={<Link className="btn btn--ghost" href="/services">All services</Link>}
        />
        <PracticesList />
      </Section>

      {/* obsidian: industries strip */}
      <Section theme="obsidian" tight>
        <SectionHead
          eyebrow="Industries"
          title="Finance built around the way you earn."
          lede="From subscription renewals to project costs, the right measure depends on your business model."
        />
        <div className="marquee" aria-hidden="true">
          <div className="marquee__track">
            {[...INDUSTRIES, ...INDUSTRIES].map((x, i) => (
              <span key={`${x.href}-${i}`}>{x.label} <b>·</b></span>
            ))}
          </div>
        </div>
        <ul className="pill-list" style={{ marginTop: 36 }}>
          {INDUSTRIES.map((x) => (
            <li key={x.href}><Link className="pill" href={x.href}>{x.label}</Link></li>
          ))}
          <li><Link className="pill" href="/industries">All industries</Link></li>
        </ul>
        <ul className="pill-list" style={{ marginTop: 18 }} aria-label="Markets">
          {MARKETS.map((x) => (
            <li key={x.href}><Link className="pill" href={x.href}>{x.label}</Link></li>
          ))}
        </ul>
      </Section>

      {/* ivory: one project or an ongoing team */}
      <Section theme="ivory">
        <SectionHead eyebrow="Ways to start" title={arrangement.heading} />
        <Reveal stagger className="grid-2">
          <article className="card card--hover">
            <p className="card__index">One project</p>
            <h3 className="h3">A defined question.</h3>
            <p>{oneProject}</p>
            <Link className="arrow-link" href="/contact">Bring us one decision <span aria-hidden="true">→</span></Link>
          </article>
          <article className="card card--hover">
            <p className="card__index">An ongoing team</p>
            <h3 className="h3">A calendar and a lead contact.</h3>
            <p>{ongoing}</p>
            <Link className="arrow-link" href="/services/outsourced-finance-department-overview">
              Outsourced finance department <span aria-hidden="true">→</span>
            </Link>
          </article>
        </Reveal>
        <div className="split" style={{ marginTop: 44, alignItems: "center" }}>
          <p className="callout">{compareNote}</p>
          <div className="cluster">
            <Link className="btn btn--dark" href="/pricing">Compare packages</Link>
            <Link className="btn btn--ghost" href="/compare">Compare your options</Link>
          </div>
        </div>
      </Section>

      {/* sage: insights */}
      <Section theme="sage">
        <SectionHead
          eyebrow="Insights"
          title="Notes for the next decision."
          lede="Practical guides to cash, margins, research and automation. Each guide includes a check you can run with your own records."
          action={<Link className="btn btn--ghost" href="/insights">All insights</Link>}
        />
        <Reveal stagger className="grid-4">
          {guides.map((g, i) => <PageCard key={g.route} page={g} index={i} />)}
        </Reveal>
      </Section>

      <CtaBand
        title={<>Your numbers. <em>Your next move.</em></>}
        text={closing.paragraphs[0]}
        href="/contact"
        label={page.cta ?? "Book a free consultation"}
        secondary={{ href: "/pricing", label: "See how pricing works" }}
      />
    </>
  );
}
