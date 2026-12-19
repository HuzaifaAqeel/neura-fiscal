import type { ReactNode } from "react";
import Reveal from "./Reveal";

export type Theme = "obsidian" | "petrol" | "ivory" | "sage";

/** A colour world with the house spacing. Themes recolour everything inside. */
export default function Section({
  children, theme = "ivory", id, className = "", tight = false, labelledBy,
}: {
  children: ReactNode; theme?: Theme; id?: string; className?: string;
  tight?: boolean; labelledBy?: string;
}) {
  return (
    <section id={id} aria-labelledby={labelledBy}
      className={`section theme-${theme}${tight ? " section--tight" : ""} ${className}`.trim()}>
      <div className="container">{children}</div>
    </section>
  );
}

export function SectionHead({
  eyebrow, title, lede, action,
}: { eyebrow?: string; title: ReactNode; lede?: string; action?: ReactNode }) {
  return (
    <Reveal className={`section-head${action ? " section-head--row" : ""}`}>
      <div className="stack">
        {eyebrow ? <p className="eyebrow">{eyebrow}</p> : null}
        <h2 className="h2">{title}</h2>
        {lede ? <p className="lede">{lede}</p> : null}
      </div>
      {action}
    </Reveal>
  );
}

/** Closing band. Copy is passed in — nothing here invents an offer. */
export function CtaBand({
  eyebrow = "Next step", title, text, href = "/contact",
  label = "Book a free consultation", secondary,
}: {
  eyebrow?: string; title: ReactNode; text?: string; href?: string;
  label?: string; secondary?: { href: string; label: string };
}) {
  return (
    <Section theme="obsidian" className="cta-band">
      <Reveal className="cta-band__grid">
        <div className="stack stack--lg">
          <p className="eyebrow">{eyebrow}</p>
          <h2 className="display display--md">{title}</h2>
          {text ? <p className="lede">{text}</p> : null}
        </div>
        <div className="stack">
          <a className="btn btn--gold btn--lg" href={href}>
            {label} <span className="btn__arrow" aria-hidden="true">→</span>
          </a>
          {secondary ? (
            <a className="btn btn--ghost btn--lg" href={secondary.href}>{secondary.label}</a>
          ) : null}
        </div>
      </Reveal>
    </Section>
  );
}

/** Split plus-tile button: the white tile expands behind the label on hover. */
export function PlusBtn({ href, label, dark = false }: { href: string; label: string; dark?: boolean }) {
  return (
    <a className={`plus-btn${dark ? " plus-btn--dark" : ""}`} href={href}>
      <span className="plus-btn__tile" aria-hidden="true">+</span>
      <span className="plus-btn__label">{label}</span>
    </a>
  );
}
