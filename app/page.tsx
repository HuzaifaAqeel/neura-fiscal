import type { Metadata } from "next";
import Link from "next/link";
import Dashboard from "@/components/Dashboard";
import {
  ByDesign, Eyebrow, FaqPanel, Opening, PracticeStack, PricingScopes,
  Solutions, Typewriter,
} from "@/components/HomeSections";
import { INDUSTRIES, MARKETS, PRACTICES } from "@/components/nav-data";
import Reveal from "@/components/Reveal";
import { PlusBtn } from "@/components/Section";
import { getPage, pages } from "@/lib/content";

const page = getPage("/")!;

export const metadata: Metadata = {
  title: { absolute: page.seoTitle ?? page.title },
  description: page.seoDescription ?? page.description,
  alternates: { canonical: "/" },
  openGraph: { title: page.seoTitle ?? page.title, description: page.description, url: "/" },
};

const MOVE_LINKS = [
  "/services/accounting-and-bookkeeping-overview",
  "/services/financial-advisory-and-fp-and-a-overview",
  "/services/market-research-and-business-intelligence-overview",
  "/services/ai-automation-and-workflow-engineering-overview",
];
const MOVE_NAMES = ["CLOSE", "PLAN", "MARKET", "WORKFLOW"];

function lead(text: string): [string, string] {
  const i = text.indexOf(". ");
  return i === -1 ? [text, ""] : [text.slice(0, i + 1), text.slice(i + 2)];
}

/** A real question and answer from a supplied service page. */
function faq(route: string, q: string) {
  const b = getPage(route)?.blocks.find((x) => x.heading === q);
  return b ? { q, a: b.paragraphs.join(" "), href: route } : null;
}

/** Small original monochrome diagrams for the four moves. */
function Diagram({ i }: { i: number }) {
  const s = { fill: "none", stroke: "rgba(255,255,255,.5)", strokeWidth: 1 } as const;
  if (i === 0) return (
    <svg viewBox="0 0 300 180" aria-hidden="true">
      {["Records in", "Balances agreed", "Close reviewed"].map((t, j) => (
        <g key={t}>
          {j > 0 && <line x1="150" y1={4 + j * 56} x2="150" y2={18 + j * 56} {...s} />}
          <rect x="72" y={18 + j * 56} width="156" height="38" rx="7" {...s} />
          <circle cx="90" cy={37 + j * 56} r="3" fill="#fff" />
          <text x="104" y={41 + j * 56} fill="#fff" fontSize="11">{t}</text>
        </g>
      ))}
    </svg>
  );
  if (i === 1) return (
    <svg viewBox="0 0 300 180" aria-hidden="true">
      <text x="24" y="30" fill="#999" fontSize="9" letterSpacing="2">CASH, 13 WEEKS</text>
      <text x="24" y="58" fill="#fff" fontSize="22">Forecast</text>
      {Array.from({ length: 6 }, (_, j) => (
        <line key={j} x1="24" x2="280" y1={76 + j * 18} y2={76 + j * 18}
          stroke="rgba(255,255,255,.18)" strokeDasharray="1 5" />
      ))}
      <path d="M24 158 C60 150 78 128 108 132 C138 136 150 104 182 108 C214 112 228 84 280 74"
        fill="none" stroke="#fff" strokeWidth="1.6" />
      <path d="M24 164 C70 160 120 150 170 146 C215 142 250 132 280 126"
        fill="none" stroke="rgba(255,255,255,.4)" strokeDasharray="3 4" />
      <circle cx="182" cy="108" r="3.5" fill="#fff" />
    </svg>
  );
  if (i === 2) return (
    <svg viewBox="0 0 300 180" aria-hidden="true">
      {([["A", 52, 44], ["B", 248, 36], ["C", 38, 132], ["D", 258, 140], ["E", 150, 24]] as const).map(([t, x, y]) => (
        <g key={t}>
          <line x1="150" y1="92" x2={x} y2={y} stroke="rgba(255,255,255,.35)" strokeDasharray="2 4" />
          <rect x={x - 15} y={y - 15} width="30" height="30" rx="7" {...s} />
          <text x={x} y={y + 4} fill="#fff" fontSize="11" textAnchor="middle">{t}</text>
        </g>
      ))}
      <rect x="128" y="70" width="44" height="44" rx="9" fill="#fff" />
      <path d="M150 84v16M142 92h16" stroke="#000" strokeWidth="2" />
    </svg>
  );
  return (
    <svg viewBox="0 0 300 180" aria-hidden="true">
      {([["Source connected", 1], ["Uncertain items to review", 1], ["Approver named", 1],
        ["Second run tested", 0], ["Recovery route agreed", 0]] as const).map(([t, done], j) => (
        <g key={t} opacity={done ? 1 : 0.45}>
          <text x="26" y={38 + j * 30} fill="#000" fontSize="11">{done ? "✓" : "•"}</text>
          <text x="46" y={38 + j * 30} fill="#000" fontSize="11.5">{t}</text>
        </g>
      ))}
    </svg>
  );
}

function Head({ eyebrow, title, lede }: { eyebrow: string; title: string; lede?: string }) {
  return (
    <Reveal className="nf-head">
      <Eyebrow>{eyebrow}</Eyebrow>
      <h2>{title}</h2>
      {lede ? <p>{lede}</p> : null}
    </Reveal>
  );
}

export default function Home() {
  const [moves, sample, judgment, arrangement, closing] = page.blocks;
  const pricing = getPage("/pricing")!;
  const services = getPage("/services")!;
  const guides = pages.filter((p) => p.kind === "guide");
  const moveData = moves.paragraphs.map((text, i) => {
    const [title, rest] = lead(text);
    return {
      title, copy: rest, href: MOVE_LINKS[i],
      label: PRACTICES.find((p) => p.href === MOVE_LINKS[i])?.label ?? "Open the practice",
    };
  });
  const faqs = [
    faq("/services/monthly-bookkeeping", "Can I keep my current software?"),
    faq("/services/monthly-bookkeeping", "Can you start with incomplete records?"),
    faq("/services/accounts-payable", "Can you pay suppliers?"),
    faq("/services/outsourced-finance-department", "Can our existing accountant stay involved?"),
    faq("/services/outsourced-finance-department", "What stays with our team?"),
    faq("/services/fractional-cfo", "How do you handle uncertainty?"),
    faq("/services/automation-audit", "What happens if the workflow fails?"),
    faq("/services/monthly-bookkeeping", "What should I bring to the first conversation?"),
  ].filter(Boolean) as { q: string; a: string; href: string }[];

  const scopes = [
    { name: "Essential", line: pricing.intro[1], items: ["One current ledger", "Monthly close", "Reconciliations", "Statements", "Exceptions named in writing"] },
    { name: "Growth", line: pricing.intro[2], items: ["The Essential close", "Budget comparison", "Margin review", "Monthly discussion", "Assumptions in the open"] },
    { name: "Strategic", line: pricing.intro[3], items: ["The Growth scope", "Monthly update to an existing 13-week cash forecast", "Two scenarios", "Two meetings in total", "A named reviewer"] },
  ];

  return (
    <>
      <Opening
        intro={page.intro[0]}
        manifesto={[
          "Our purpose is to put reliable evidence within reach of the people making decisions. We want growing businesses to have access to a finance function that grows with them.",
          "We start by agreeing what the work must explain. We make assumptions visible, name the reviewer and give you a record you can take with you.",
        ]}
      />

      <section className="nf nf--white" aria-label="Practices">
        <Head eyebrow="THE PRACTICES" title="Seven practices, one scope."
          lede={`${services.intro[0]} ${services.intro[1] ?? ""}`} />
        <PracticeStack practices={PRACTICES} />
      </section>

      <section className="nf nf--white nf--caps" aria-label="Capabilities">
        <Head eyebrow="CAPABILITIES" title={`${moves.heading}.`}
          lede="One finance function, four moves. Each one can start on its own, and each one names who reviews the result." />
        <Reveal className="engine">
          <div className="engine__card">
            <div className="engine__bar">
              <span className="mono-sm">NEURA FISCAL · MONTHLY BRIEF</span>
              <span className="engine__dot" aria-hidden="true" />
            </div>
            <div className="engine__who">
              <span className="mark-tile mark-tile--lg">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src="/brand/Symbol-Reverse.svg" alt="" width={24} height={24} />
              </span>
              <span>
                <b>The thinking behind the numbers</b>
                <small>Illustrative sample · reviewed by a person</small>
              </span>
            </div>
            <ul>
              {["What changed since last month", "Why it matters, in plain words", "Who will act, and by when"].map((x) => (
                <li key={x}>{x}<span aria-hidden="true">✓</span></li>
              ))}
            </ul>
          </div>
          <svg className="engine__wires" viewBox="0 0 1200 72" preserveAspectRatio="none" aria-hidden="true">
            <path d="M600 0 V30 M150 30 H1050 M150 30 V72 M450 30 V72 M750 30 V72 M1050 30 V72"
              fill="none" stroke="#D8D8D8" />
            {[150, 450, 750, 1050].map((x) => <circle key={x} cx={x} cy="30" r="2.5" fill="#BBB" />)}
          </svg>
        </Reveal>
        <Reveal stagger className="cap-cards">
          {moveData.map((m, i) => (
            <article className="cap-card" key={m.title}>
              <div className="cap-card__bar">
                <span className="mono-sm">{MOVE_NAMES[i]}</span>
                <span className="mono-sm muted">{String(i + 1).padStart(2, "0")}</span>
              </div>
              <div className={`cap-card__panel${i === 3 ? " cap-card__panel--light" : ""}`}>
                <Diagram i={i} />
              </div>
              <h3><Link href={m.href}>{m.title}</Link></h3>
            </article>
          ))}
        </Reveal>
      </section>

      <section className="nf nf--white" aria-label="How it works">
        <Head eyebrow="HOW IT WORKS" title="It starts with a decision."
          lede="From the first call to the first report, each handover has a purpose. Tell us the decision you face and when you need to make it." />
        <Typewriter />
      </section>

      <section className="nf nf--white nf--sample" aria-label="Sample report">
        <Head eyebrow="A SAMPLE, LABELLED AS ONE" title={sample.heading ?? ""} lede={sample.paragraphs[0]} />
        <Reveal><Dashboard /></Reveal>
        <p className="nf__center-link">
          <Link className="arrow-link" href="/resources">Try the fifteen calculators <span aria-hidden="true">→</span></Link>
        </p>
      </section>

      <Solutions panels={moveData} />
      <ByDesign title={judgment.heading ?? ""} copy={judgment.paragraphs[0]} />

      <section className="nf nf--black" aria-label="Industries">
        <Head eyebrow="INDUSTRIES" title="Finance built around the way you earn."
          lede="From subscription renewals to project costs, the right measure depends on your business model." />
        <Reveal stagger className="row-grid">
          {INDUSTRIES.map((x, i) => (
            <Link key={x.href} className="nf-row" href={x.href}>
              <span className="mono-sm muted">{String(i + 1).padStart(2, "0")}</span>
              <span className="nf-row__title">{x.label}</span>
              <span aria-hidden="true">→</span>
            </Link>
          ))}
        </Reveal>
        <div className="row-grid row-grid--markets">
          {MARKETS.map((x) => (
            <Link key={x.href} className="nf-row" href={x.href}>
              <span className="mono-sm muted">[ GLOBAL ]</span>
              <span className="nf-row__title">{x.label}</span>
              <span aria-hidden="true">→</span>
            </Link>
          ))}
          <Link className="nf-row" href="/industries">
            <span className="mono-sm muted">[ ALL ]</span>
            <span className="nf-row__title">All industries</span>
            <span aria-hidden="true">→</span>
          </Link>
          <Link className="nf-row" href="/global">
            <span className="mono-sm muted">[ ALL ]</span>
            <span className="nf-row__title">How global work is scoped</span>
            <span aria-hidden="true">→</span>
          </Link>
        </div>
      </section>

      <section className="nf nf--black" aria-label="Pricing">
        <Head eyebrow="PRICING" title={pricing.h1} lede={pricing.intro[0]} />
        <PricingScopes
          scopes={scopes}
          project={[
            arrangement.paragraphs[0],
            "Research and automation can be commissioned independently.",
            pricing.intro[4],
          ]}
        />
        <p className="nf__note">{pricing.intro[4]}</p>
        <p className="nf__center-link">
          <Link className="arrow-link" href="/pricing">How pricing works <span aria-hidden="true">→</span></Link>
          {"   ·   "}
          <Link className="arrow-link" href="/compare">Compare your options <span aria-hidden="true">→</span></Link>
        </p>
      </section>

      <section className="nf nf--black" aria-label="Insights">
        <Head eyebrow="INSIGHTS" title="Notes for the next decision."
          lede="Practical guides to cash, margins, research and automation. Each guide includes a check you can run with your own records." />
        <Reveal stagger className="insight-rows">
          {guides.map((g, i) => (
            <Link key={g.route} className="insight-row" href={g.route}>
              <span className="mono-sm muted">{String(i + 1).padStart(2, "0")}</span>
              <span className="insight-row__title">{g.title}</span>
              <span className="insight-row__meta">{g.description}</span>
              <span aria-hidden="true">→</span>
            </Link>
          ))}
        </Reveal>
      </section>

      {faqs.length > 0 && (
        <section className="nf nf--black nf--faq" aria-label="Questions">
          <Head eyebrow="QUESTIONS" title="Asked often, answered plainly." />
          <FaqPanel items={faqs} />
        </section>
      )}

      <section className="nf-cta" aria-label="Next step">
        <Reveal>
          <Eyebrow>NEXT STEP</Eyebrow>
          <h2>{closing.heading}</h2>
          <p>{closing.paragraphs[0]}</p>
          <div className="nf-cta__btns">
            <PlusBtn href="/contact" label={page.cta ?? "Book a free consultation"} />
          </div>
        </Reveal>
      </section>
    </>
  );
}
