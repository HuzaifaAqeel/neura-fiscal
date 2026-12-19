import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import Calculators from "@/components/Calculators";
import ContactForm from "@/components/ContactForm";
import Dashboard from "@/components/Dashboard";
import { INDUSTRIES, MARKETS, PRACTICES } from "@/components/nav-data";
import {
  Blocks, Faq, PageCard, PageCta, PageHero, PracticesList, Related,
  isQuestion, shortLabel,
} from "@/components/PageParts";
import Reveal from "@/components/Reveal";
import SearchBox from "@/components/SearchBox";
import Section, { SectionHead } from "@/components/Section";
import WorkflowScene from "@/components/WorkflowScene";
import { getPage, pages, relatedPages } from "@/lib/content";
import type { Page } from "@/lib/types";

export const dynamicParams = false;

/** Every published route except home: 98 static pages. */
export function generateStaticParams() {
  return pages
    .filter((p) => p.route !== "/")
    .map((p) => ({ slug: p.route.slice(1).split("/") }));
}

type Props = { params: Promise<{ slug: string[] }> };
const routeOf = async ({ params }: Props) => `/${(await params).slug.join("/")}`;

export async function generateMetadata(props: Props): Promise<Metadata> {
  const page = getPage(await routeOf(props));
  if (!page) return {};
  const title = page.seoTitle ?? `${page.title} | Neura Fiscal`;
  const description = page.seoDescription ?? page.description;
  return {
    title: { absolute: title },
    description,
    alternates: { canonical: page.route },
    openGraph: { title, description, url: page.route, type: page.kind === "guide" ? "article" : "website" },
  };
}

/* ------------------------------------------------------------------ parts */

function Scene({ page, title }: { page: Page; title?: string }) {
  return (
    <Section theme="sage">
      <Reveal><WorkflowScene scene={page.scene} title={title ?? shortLabel(page)} /></Reveal>
    </Section>
  );
}

function RowList({ items }: { items: Page[] }) {
  return (
    <Reveal stagger className="editorial-list">
      {items.map((p, i) => (
        <Link key={p.route} className="row-link" href={p.route}>
          <span className="row-link__index num">{String(i + 1).padStart(2, "0")}</span>
          <span>
            <span className="row-link__title">{shortLabel(p)}</span>
            <span className="row-link__meta" style={{ display: "block" }}>{p.description}</span>
          </span>
          <span className="row-link__arrow" aria-hidden="true">→</span>
        </Link>
      ))}
    </Reveal>
  );
}

const rest = (page: Page) => page.intro.slice(1);

/* ------------------------------------------------- service like pages */

function DetailPage({ page }: { page: Page }) {
  const questions = page.blocks.filter(isQuestion);
  const main = page.blocks.filter((b) => !isQuestion(b));
  return (
    <>
      <Blocks page={page} blocks={main} theme="ivory" />
      {page.scene ? <Scene page={page} /> : null}
      <Faq blocks={questions} theme={page.scene ? "ivory" : "sage"} />
      <Related page={page} theme={page.scene ? "sage" : "ivory"} />
    </>
  );
}

function PracticeOverview({ page }: { page: Page }) {
  const services = relatedPages(page);
  const other = page.blocks.filter((b) => b.heading !== "Choose a starting point");
  const others = PRACTICES.filter((p) => p.href !== page.route);
  return (
    <>
      <Section theme="ivory">
        <SectionHead eyebrow={page.practice} title="Choose a starting point." />
        <RowList items={services} />
      </Section>
      <Blocks page={page} blocks={other.filter((b) => !isQuestion(b))} theme="sage" />
      <Faq blocks={other.filter(isQuestion)} theme="ivory" />
      <Section theme="ivory" tight>
        <SectionHead eyebrow="Services" title="The other practices." />
        <ul className="pill-list">
          {others.map((p) => (
            <li key={p.href}><Link className="pill" href={p.href}>{p.label}</Link></li>
          ))}
          <li><Link className="pill" href="/services">All services</Link></li>
        </ul>
      </Section>
    </>
  );
}

/* ------------------------------------------------------------ index pages */

function ServicesIndex({ page }: { page: Page }) {
  return (
    <>
      <Section theme="ivory">
        <div className="stack stack--lg">
          {rest(page).map((p) => <p key={p} className="callout measure">{p}</p>)}
          <SearchBox label="Search services, industries and guides" />
        </div>
        <div style={{ marginTop: 56 }}>
        <Reveal stagger className="grid-2">
          {PRACTICES.map((p, i) => (
            <article className="card card--hover" key={p.href}>
              <p className="card__index num">{String(i + 1).padStart(2, "0")} · {p.links.length} services</p>
              <h2 className="h3"><Link href={p.href}>{p.label}</Link></h2>
              <p>{p.blurb}</p>
              <ul className="pill-list">
                {p.links.map((l) => (
                  <li key={l.href}><Link className="pill" href={l.href}>{l.label}</Link></li>
                ))}
              </ul>
              <Link className="arrow-link" href={p.href}>
                Open the practice <span aria-hidden="true">→</span>
              </Link>
            </article>
          ))}
        </Reveal>
        </div>
      </Section>
      <Section theme="sage" tight>
        <SectionHead eyebrow="Not sure yet" title="Start with the decision, not the service name." />
        <div className="cluster">
          <Link className="btn btn--dark" href="/compare">Compare your options</Link>
          <Link className="btn btn--ghost" href="/pricing">See how pricing works</Link>
          <Link className="btn btn--ghost" href="/industries">Browse by industry</Link>
        </div>
      </Section>
    </>
  );
}

function ResourcesIndex({ page }: { page: Page }) {
  return (
    <>
      <Section theme="ivory">
        <div className="stack stack--lg" style={{ marginBottom: 56 }}>
          {rest(page).map((p) => <p key={p} className="callout measure">{p}</p>)}
          <SearchBox label="Search the site" />
        </div>
        <SectionHead eyebrow="Calculators" title="Fifteen checks, your assumptions." />
        <Calculators />
      </Section>
      <Section theme="sage">
        <SectionHead
          eyebrow="Sample report"
          title="The thinking behind the numbers."
          lede="An illustrative sample management brief. Change the assumptions and watch the conclusion move. The figures are invented for demonstration and labelled that way."
        />
        <Reveal><Dashboard /></Reveal>
      </Section>
      <Section theme="ivory" tight>
        <div className="grid-2">
          <article className="card">
            <p className="card__index">Downloads</p>
            <h2 className="h3">Not yet released.</h2>
            <p>
              Checklists and templates are not published yet, so there is nothing to
              download here and no email address is being collected for one. The
              calculators above and the guides work now, in the open.
            </p>
            <Link className="arrow-link" href="/insights">Read the guides <span aria-hidden="true">→</span></Link>
          </article>
          <article className="card">
            <p className="card__index">Insights</p>
            <h2 className="h3">Notes for the next decision.</h2>
            <p>Practical guides to cash, margins, research and automation. Each guide includes a check you can run with your own records.</p>
            <Link className="arrow-link" href="/insights">All insights <span aria-hidden="true">→</span></Link>
          </article>
        </div>
      </Section>
    </>
  );
}

function IndexPage({ page }: { page: Page }) {
  if (page.route === "/services") return <ServicesIndex page={page} />;
  if (page.route === "/resources") return <ResourcesIndex page={page} />;
  const items =
    page.route === "/industries" ? pages.filter((p) => p.kind === "industry")
    : page.route === "/global" ? pages.filter((p) => p.kind === "market")
    : pages.filter((p) => p.kind === "guide");
  return (
    <>
      <Section theme="ivory">
        {rest(page).map((p) => (
          <p key={p} className="callout measure" style={{ marginBottom: 56 }}>{p}</p>
        ))}
        {page.route === "/industries" ? (
          <RowList items={items} />
        ) : (
          <Reveal stagger className="grid-2">
            {items.map((p, i) => <PageCard key={p.route} page={p} index={i} />)}
          </Reveal>
        )}
      </Section>
      {page.route === "/global" ? (
        <Section theme="sage" tight>
          <SectionHead eyebrow="Tax and compliance" title="Records prepared for the authority you answer to." />
          <ul className="pill-list">
            {(PRACTICES.find((p) => p.label === "Tax and compliance")?.links ?? []).map((l) => (
              <li key={l.href}><Link className="pill" href={l.href}>{l.label}</Link></li>
            ))}
          </ul>
        </Section>
      ) : null}
      <Related
        page={page}
        theme="sage"
        extra={page.route === "/insights" ? ["/resources", "/services"] : ["/services", "/pricing", "/resources"]}
      />
    </>
  );
}

/* ----------------------------------------------------------------- guides */

function GuidePage({ page }: { page: Page }) {
  const others = pages.filter((p) => p.kind === "guide" && p.route !== page.route).map((p) => p.route);
  return (
    <>
      <Section theme="ivory">
        <div className="rail-layout">
          <div className="rail stack">
            <p className="eyebrow">Insights</p>
            <p className="kicker">A check you can run with your own records.</p>
            <Link className="arrow-link" href="/resources">
              Open the calculators <span aria-hidden="true">→</span>
            </Link>
          </div>
          <Reveal as="article" className="prose">
            {rest(page).map((p, i) => <p key={i} style={i === 0 ? { fontSize: "1.18rem" } : undefined}>{p}</p>)}
            {page.blocks.flatMap((b, i) => [
              ...(b.heading ? [<h2 key={`h${i}`}>{b.heading}</h2>] : []),
              ...b.paragraphs.map((p, j) => <p key={`p${i}-${j}`}>{p}</p>),
            ])}
          </Reveal>
        </div>
      </Section>
      {page.route === "/insights/a-profitable-month-can-still-use-cash" ? (
        <Section theme="sage">
          <SectionHead eyebrow="Try it" title="Profit on one side, cash on the other." />
          <Reveal><Dashboard /></Reveal>
        </Section>
      ) : page.route === "/insights/test-the-second-run-first" ? (
        <Scene page={page} title="A workflow" />
      ) : (
        <Section theme="sage">
          <SectionHead eyebrow="Try it" title="Put your assumptions to work." />
          <Calculators />
        </Section>
      )}
      <Related page={page} theme="ivory" title="More notes." extra={others} />
    </>
  );
}

/* ------------------------------------------------------------------- core */

function ProseIntro({ page, eyebrow }: { page: Page; eyebrow: string }) {
  return (
    <div className="rail-layout">
      <div className="rail stack">
        <p className="eyebrow">{eyebrow}</p>
        <p className="kicker">{shortLabel(page)}</p>
      </div>
      <Reveal className="prose">
        {rest(page).map((p, i) => <p key={i} style={i === 0 ? { fontSize: "1.18rem" } : undefined}>{p}</p>)}
      </Reveal>
    </div>
  );
}

function CorePage({ page }: { page: Page }) {
  switch (page.route) {
    case "/contact":
      return (
        <>
          <Section theme="ivory">
            <div className="split split--wide-right">
              <div className="stack stack--lg">
                {rest(page).map((p) => <p key={p} className="callout">{p}</p>)}
                <div className="stack">
                  <p className="eyebrow">Before you write</p>
                  <ul className="check-list">
                    <li><Link className="text-link" href="/how-we-work">How we work</Link>, from the first call to the first report.</li>
                    <li><Link className="text-link" href="/pricing">Pricing</Link>, and what each scope covers.</li>
                    <li><Link className="text-link" href="/security">Security</Link>, and what to keep out of a general enquiry.</li>
                  </ul>
                </div>
              </div>
              <Reveal><ContactForm /></Reveal>
            </div>
          </Section>
          <Related page={page} theme="sage" extra={["/services", "/resources", "/insights"]} />
        </>
      );

    case "/pricing": {
      const names = ["Essential", "Growth", "Strategic"];
      const scopes = page.intro.slice(1, 4);
      const note = page.intro[4];
      return (
        <>
          <Section theme="obsidian">
            <SectionHead
              eyebrow="Scopes, not price tags"
              title="Three scopes. A written fee before work begins."
              lede="No list prices here. Start with a free consultation, receive a written fee and scope, then decide."
            />
            <Reveal stagger className="grid-3">
              {scopes.map((text, i) => (
                <article className="card card--hover" key={names[i]}>
                  <p className="card__index num">{String(i + 1).padStart(2, "0")}</p>
                  <h2 className="h3">{names[i]}</h2>
                  <p>{text}</p>
                  <Link className="arrow-link" href="/contact">
                    Discuss {names[i]} <span aria-hidden="true">→</span>
                  </Link>
                </article>
              ))}
            </Reveal>
            {note ? <p className="callout measure" style={{ marginTop: 56 }}>{note}</p> : null}
          </Section>
          <Section theme="sage" tight>
            <SectionHead eyebrow="Compare" title="Weigh it against the alternatives." />
            <div className="cluster">
              <Link className="btn btn--dark" href="/compare">Compare your options</Link>
              <Link className="btn btn--ghost" href="/resources">Run the finance team comparison</Link>
            </div>
          </Section>
          <Related page={page} theme="ivory" extra={["/services", "/how-we-work", "/resources"]} />
        </>
      );
    }

    case "/how-we-work":
      return (
        <>
          <Section theme="ivory">
            <SectionHead eyebrow="The sequence" title="Five handovers, each with a purpose." />
            <Reveal stagger className="editorial-list">
              {rest(page).map((step, i) => (
                <div className="row-link" key={step}>
                  <span className="row-link__index num">{String(i + 1).padStart(2, "0")}</span>
                  <span className="row-link__title" style={{ fontSize: "clamp(1.3rem,2.4vw,2rem)" }}>
                    {step.replace(/^\d+\s+/, "")}
                  </span>
                  <span aria-hidden="true" />
                </div>
              ))}
            </Reveal>
          </Section>
          <Scene page={page} title="Your work" />
          <Related page={page} theme="ivory" extra={["/technology", "/security", "/pricing"]} />
        </>
      );

    case "/compare": {
      const labels = ["An in-house team", "A freelance bookkeeper", "An accounting practice", "An independent CFO", "Neura Fiscal"];
      return (
        <>
          <Section theme="ivory">
            <SectionHead eyebrow="The options" title="Each one is right for somebody." />
            <Reveal stagger className="grid-2">
              {rest(page).map((text, i) => (
                <article className="card card--hover" key={labels[i] ?? text}>
                  <p className="card__index num">{String(i + 1).padStart(2, "0")}</p>
                  <h2 className="h3">{labels[i]}</h2>
                  <p>{text}</p>
                  {i === rest(page).length - 1 ? (
                    <Link className="arrow-link" href="/services">See the practices <span aria-hidden="true">→</span></Link>
                  ) : null}
                </article>
              ))}
            </Reveal>
          </Section>
          <Related page={page} theme="sage" extra={["/pricing", "/resources", "/how-we-work"]} />
        </>
      );
    }

    case "/referrals": {
      const [how, ...qa] = rest(page);
      const faq = qa.map((text) => {
        const i = text.indexOf("? ");
        return i === -1
          ? { heading: text, paragraphs: [] }
          : { heading: text.slice(0, i + 1), paragraphs: [text.slice(i + 2)] };
      });
      return (
        <>
          <Section theme="ivory">
            <p className="big-line" style={{ maxWidth: "34ch" }}>{how}</p>
          </Section>
          <Faq blocks={faq} theme="sage" />
          <Related page={page} theme="ivory" extra={["/about", "/services", "/contact"]} />
        </>
      );
    }

    case "/technology": {
      const automation = PRACTICES.find((p) => p.label.startsWith("AI automation"));
      return (
        <>
          <Section theme="ivory"><ProseIntro page={page} eyebrow="Technology" /></Section>
          <Scene page={page} title="A connection" />
          <Section theme="ivory">
            <SectionHead
              eyebrow="AI automation and workflow engineering"
              title="Connect the tools you already use."
              lede="You choose where a person approves."
              action={<Link className="btn btn--dark" href={automation?.href ?? "/services"}>Open the practice</Link>}
            />
            <ul className="pill-list">
              {(automation?.links ?? []).map((l) => (
                <li key={l.href}><Link className="pill" href={l.href}>{l.label}</Link></li>
              ))}
            </ul>
          </Section>
          <Related page={page} theme="sage" extra={["/security", "/how-we-work", "/insights/test-the-second-run-first"]} />
        </>
      );
    }

    case "/security":
      return (
        <>
          <Section theme="ivory"><ProseIntro page={page} eyebrow="Security" /></Section>
          <Scene page={page} title="Access and approval" />
          <Related page={page} theme="ivory" extra={["/technology", "/how-we-work", "/contact"]} />
        </>
      );

    case "/about":
      return (
        <>
          <Section theme="ivory">
            <ProseIntro page={page} eyebrow="About" />
            <Reveal stagger className="grid-4">
              {[
                [PRACTICES.length, "practices, from bookkeeping to workflow engineering"],
                [pages.filter((p) => p.kind === "service").length, "services, each with its scope and exclusions stated"],
                [INDUSTRIES.length, "industries, each with a first measure to bring"],
                [MARKETS.length, "markets, with the local calendar agreed at the start"],
              ].map(([n, label]) => (
                <div className="stat" key={label as string} style={{ marginTop: 64 }}>
                  <p className="stat__value num">{n}</p>
                  <p className="stat__label">{label}</p>
                </div>
              ))}
            </Reveal>
          </Section>
          <Section theme="petrol">
            <SectionHead eyebrow="Services" title="Seven practices, one scope." />
            <PracticesList />
          </Section>
          <Related page={page} theme="sage" extra={["/how-we-work", "/technology", "/global"]} />
        </>
      );

    default:
      return (
        <>
          <Section theme="ivory"><ProseIntro page={page} eyebrow="Neura Fiscal" /></Section>
          <Related page={page} theme="sage" extra={["/services", "/resources", "/pricing"]} />
        </>
      );
  }
}

/* ------------------------------------------------------------------- page */

export default async function CatchAll(props: Props) {
  const page = getPage(await routeOf(props));
  if (!page || page.route === "/") notFound();
  return (
    <>
      <PageHero page={page} />
      {page.kind === "practice-overview" ? <PracticeOverview page={page} />
        : page.kind === "index" ? <IndexPage page={page} />
        : page.kind === "guide" ? <GuidePage page={page} />
        : page.kind === "core" ? <CorePage page={page} />
        : <DetailPage page={page} />}
      {page.route === "/contact" ? null : <PageCta page={page} />}
    </>
  );
}
