import type { Metadata } from "next";
import Link from "next/link";
import ParticleN from "@/components/ParticleN";
import SearchBox from "@/components/SearchBox";
import Section from "@/components/Section";

export const metadata: Metadata = { title: { absolute: "Page not found | Neura Fiscal" } };

export default function NotFound() {
  return (
    <>
      <header className="page-hero theme-obsidian">
        <div className="container">
          <div className="page-hero__grid">
            <div className="stack stack--lg">
              <p className="eyebrow">404</p>
              <h1 className="display">This page is <em>not in the ledger.</em></h1>
              <p className="lede">
                The address may have moved, or it may never have existed. Search below,
                or start from one of these.
              </p>
              <div className="cluster">
                <Link className="btn btn--gold" href="/">Home <span className="btn__arrow" aria-hidden="true">→</span></Link>
                <Link className="btn btn--ghost" href="/services">Services</Link>
                <Link className="btn btn--ghost" href="/contact">Contact</Link>
              </div>
            </div>
            <div className="hero__art" aria-hidden="true"><ParticleN variant="small" /></div>
          </div>
        </div>
      </header>
      <Section theme="ivory"><SearchBox /></Section>
    </>
  );
}
