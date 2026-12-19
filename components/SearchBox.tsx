"use client";
/** Site search over a slim generated index (lib/search-index.json, about
 *  22 KB), so the full content file never ships to the browser. */
import Link from "next/link";
import { useId, useMemo, useState } from "react";
import index from "@/lib/search-index.json";

type Entry = { route: string; title: string; label: string; description: string; kind: string };
const ENTRIES = index as Entry[];
const KIND: Record<string, string> = {
  service: "Service", "practice-overview": "Practice", industry: "Industry",
  market: "Market", guide: "Guide", core: "Company", index: "Section", home: "Home",
};

export default function SearchBox({ label = "Search the site" }: { label?: string }) {
  const uid = useId();
  const [q, setQ] = useState("");
  const query = q.trim().toLowerCase();
  const results = useMemo(() => {
    if (query.length < 2) return [];
    const terms = query.split(/\s+/);
    return ENTRIES
      .map((e) => {
        const hay = `${e.label} ${e.title} ${e.description} ${e.kind}`.toLowerCase();
        if (!terms.every((t) => hay.includes(t))) return null;
        const score = e.label.toLowerCase().includes(query) ? 0 : e.title.toLowerCase().includes(query) ? 1 : 2;
        return { e, score };
      })
      .filter((x): x is { e: Entry; score: number } => Boolean(x))
      .sort((a, b) => a.score - b.score)
      .slice(0, 8)
      .map((x) => x.e);
  }, [query]);

  return (
    <div className="search" role="search">
      <div className="field">
        <label htmlFor={`${uid}-q`}>{label}</label>
        <div className="search__row">
          <input
            id={`${uid}-q`}
            type="search"
            value={q}
            placeholder="Try cash flow, bookkeeping, SaaS, automation"
            autoComplete="off"
            onChange={(e) => setQ(e.target.value)}
          />
          {q ? (
            <button type="button" className="btn btn--ghost btn--sm" onClick={() => setQ("")}>
              Clear
            </button>
          ) : null}
        </div>
      </div>
      <p className="visually-hidden" aria-live="polite">
        {query.length >= 2 ? `${results.length} results for ${q}` : ""}
      </p>
      {query.length >= 2 ? (
        results.length ? (
          <ul className="search__results">
            {results.map((e) => (
              <li key={e.route}>
                <Link href={e.route} className="search__hit">
                  <span className="card__index">{KIND[e.kind] ?? e.kind}</span>
                  <span className="search__hit-title">{e.label}</span>
                  <span className="muted small">{e.description}</span>
                </Link>
              </li>
            ))}
          </ul>
        ) : (
          <p className="muted search__empty">
            Nothing matches that yet. Try a shorter word, or browse the{" "}
            <Link className="text-link" href="/services">services</Link> instead.
          </p>
        )
      ) : null}
    </div>
  );
}
