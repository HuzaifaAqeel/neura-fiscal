"use client";
/**
 * Illustrative sample management report. The figures are invented for
 * demonstration and labelled that way everywhere they appear; they are not
 * client data and not a promise. Profit arithmetic is real. The cash bridge
 * is deliberately independent of profit, because cash moves on timing.
 */
import { useMemo, useState } from "react";

const BASE = { revenue: 85000, cost: 34000, overhead: 33000 };
const CASH = [
  { label: "Opening cash", value: 38000 },
  { label: "Customer receipts", value: 79000 },
  { label: "Supplier and payroll payments", value: -68000 },
  { label: "Tax and equipment", value: -6000 },
];
const fmt = (n: number) =>
  `${n < 0 ? "−" : ""}${Math.abs(Math.round(n)).toLocaleString("en-GB")}`;

export default function Dashboard() {
  const [v, setV] = useState(BASE);
  const profit = v.revenue - v.cost - v.overhead;
  const margin = v.revenue ? (profit / v.revenue) * 100 : 0;
  const gross = v.revenue ? ((v.revenue - v.cost) / v.revenue) * 100 : 0;
  const closing = CASH.reduce((a, c) => a + c.value, 0);
  const changed = v.revenue !== BASE.revenue || v.cost !== BASE.cost || v.overhead !== BASE.overhead;

  const conclusion = useMemo(() => {
    if (profit < 0)
      return <>At these assumptions the month <b>loses {fmt(-profit)}</b>. The question stops being growth and becomes which cost moves first, and how much cash is left while it does.</>;
    if (margin < 8)
      return <>Profitable, but thin: <b>{margin.toFixed(1)}% of revenue</b> survives the month. One late payer or one unplanned hire changes the answer, so this is a working-capital conversation.</>;
    if (margin < 20)
      return <>A sound month: <b>{margin.toFixed(1)}% operating margin</b> on a {gross.toFixed(0)}% gross margin. There is room to test a hire or a channel — against cash, not hope.</>;
    return <>Strong on paper: <b>{margin.toFixed(1)}% operating margin</b>. The useful check now is whether receipts keep up, because profit this size can still arrive late.</>;
  }, [profit, margin, gross]);

  const sliders: { key: keyof typeof BASE; label: string; min: number; max: number; hint: string }[] = [
    { key: "revenue", label: "Revenue", min: 40000, max: 140000, hint: "What you invoiced, not what landed." },
    { key: "cost", label: "Direct costs", min: 12000, max: 80000, hint: "The cost of delivering the work itself." },
    { key: "overhead", label: "Overheads", min: 14000, max: 75000, hint: "People, premises, software, the rest." },
  ];
  const bars = [
    { label: "Revenue", value: v.revenue, cls: "revenue" },
    { label: "Direct costs", value: v.cost, cls: "cost" },
    { label: "Overheads", value: v.overhead, cls: "overhead" },
    { label: "Operating profit", value: profit, cls: "profit" },
  ];
  const scale = Math.max(v.revenue, 1);

  return (
    <div className="dashboard">
      <div className="dashboard__bar">
        <span className="dashboard__tag">Illustrative sample</span>
        <span className="caption">Period 1–31 March · sample company · amounts in currency units · not client data</span>
        <span className="caption num">Status: reviewed sample</span>
      </div>

      <div className="dashboard__body">
        <div className="dashboard__main">
          <p className="eyebrow">Operating profit</p>
          <p className={`dashboard__profit${profit < 0 ? " is-negative" : ""}`} aria-live="polite">
            {fmt(profit)}
          </p>
          <p className="dashboard__conclusion">{conclusion}</p>

          <div className="bars" aria-hidden="true">
            {bars.map((b) => (
              <div className="bar__row" key={b.label}>
                <span className="muted">{b.label}</span>
                <span className="bar__track">
                  <span className={`bar__fill bar__fill--${b.cls}`}
                    style={{ width: `${Math.max(0, Math.min(100, (Math.abs(b.value) / scale) * 100))}%`, display: "block" }} />
                </span>
                <span className="bar__value">{fmt(b.value)}</span>
              </div>
            ))}
          </div>

          <div className="table-wrap" style={{ marginTop: 36 }}>
            <table className="data-table">
              <caption>The same sample, as a table. Profit = revenue − direct costs − overheads.</caption>
              <thead><tr><th scope="col">Line</th><th scope="col">Of revenue</th><th scope="col">Amount</th></tr></thead>
              <tbody>
                {bars.map((b, i) => (
                  <tr key={b.label} className={i === 3 ? "is-total" : ""}>
                    <td>{b.label}</td>
                    <td className="num">{v.revenue ? `${((b.value / v.revenue) * 100).toFixed(1)}%` : "—"}</td>
                    <td>{fmt(b.value)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        <div className="dashboard__side">
          <p className="eyebrow">Change the assumptions</p>
          <div className="dashboard__sliders">
            {sliders.map((s) => (
              <div className="field" key={s.key}>
                <label htmlFor={`dash-${s.key}`}>
                  {s.label} <span className="num gold" style={{ float: "right" }}>{fmt(v[s.key])}</span>
                </label>
                <input id={`dash-${s.key}`} type="range" min={s.min} max={s.max} step={1000}
                  value={v[s.key]} aria-describedby={`dash-${s.key}-hint`}
                  onChange={(e) => setV({ ...v, [s.key]: Number(e.target.value) })} />
                <span className="field__hint" id={`dash-${s.key}-hint`}>{s.hint}</span>
              </div>
            ))}
          </div>

          <hr className="divider" style={{ margin: "32px 0" }} />
          <p className="eyebrow">Cash bridge</p>
          <p className="caption" style={{ margin: "10px 0 16px" }}>
            Kept separate on purpose. A profitable month can still use cash when
            customers pay later than suppliers are paid.
          </p>
          <table className="data-table" style={{ minWidth: 0 }}>
            <caption className="visually-hidden">Illustrative cash bridge for the sample period</caption>
            <tbody>
              {CASH.map((c) => (
                <tr key={c.label}><td>{c.label}</td><td>{c.value > 0 && c.label !== "Opening cash" ? "+" : ""}{fmt(c.value)}</td></tr>
              ))}
              <tr className="is-total"><td>Closing cash</td><td>{fmt(closing)}</td></tr>
            </tbody>
          </table>
        </div>
      </div>

      <div className="dashboard__foot">
        <p className="caption">
          Illustrative sample only. Your report starts from your records, names its
          sources, and separates what has been checked from what still needs you.
        </p>
        <button type="button" className="btn btn--ghost btn--sm"
          disabled={!changed} onClick={() => setV(BASE)}>
          Reset the sample
        </button>
      </div>
    </div>
  );
}
