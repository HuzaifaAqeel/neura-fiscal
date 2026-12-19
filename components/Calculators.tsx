"use client";
/** The 15 supplied calculators (lib/calculators.ts). Every figure comes from
 *  what the visitor enters. A null result is shown as an honest empty state,
 *  never as a number. */
import { useId, useMemo, useState } from "react";
import { calculators, run } from "@/lib/calculators";

const fmt = new Intl.NumberFormat("en-GB", { maximumFractionDigits: 2 });

function hintFor(label: string): string | undefined {
  if (label.includes("signed")) return "Can be negative. Borrowing positive, repayments negative.";
  if (label.includes("%")) return "A percentage from 0 to 100.";
  if (label.includes("count")) return "A whole number.";
  return undefined;
}

export default function Calculators() {
  const uid = useId();
  const [id, setId] = useState(calculators[0].id);
  const calc = calculators.find((c) => c.id === id) ?? calculators[0];
  const [values, setValues] = useState<Record<string, string[]>>({});
  const current = values[calc.id] ?? calc.defaults.map(String);
  const result = useMemo(() => run(calc, current), [calc, current]);
  const untouched = current.every((v, i) => v === String(calc.defaults[i]));

  const setValue = (i: number, v: string) =>
    setValues((p) => ({ ...p, [calc.id]: current.map((x, j) => (j === i ? v : x)) }));
  const reset = () =>
    setValues((p) => ({ ...p, [calc.id]: calc.defaults.map(String) }));

  return (
    <div className="calc">
      <div className="field calc__picker">
        <label htmlFor={`${uid}-tool`}>Choose a calculator</label>
        <select id={`${uid}-tool`} value={calc.id} onChange={(e) => setId(e.target.value)}>
          {calculators.map((c) => (
            <option key={c.id} value={c.id}>{c.name}</option>
          ))}
        </select>
        <p className="field__hint">
          {calculators.length} tools. Starting values are illustrative, so replace them
          with your own estimates. Nothing you type leaves this page.
        </p>
      </div>

      <div className="calc__grid">
        <form className="form" onSubmit={(e) => e.preventDefault()} aria-label={`${calc.name} inputs`}>
          <h3 className="h3">{calc.name}</h3>
          {calc.labels.map((label, i) => {
            const hint = hintFor(label);
            const inputId = `${uid}-${calc.id}-${i}`;
            return (
              <div className="field" key={label}>
                <label htmlFor={inputId}>{label}</label>
                <input
                  id={inputId}
                  type="number"
                  inputMode="decimal"
                  step={label.includes("count") ? 1 : "any"}
                  min={label.includes("signed") ? undefined : 0}
                  max={label.includes("%") ? 100 : undefined}
                  value={current[i]}
                  aria-describedby={hint ? `${inputId}-hint` : undefined}
                  aria-invalid={result === null && current[i].trim() === "" ? true : undefined}
                  onChange={(e) => setValue(i, e.target.value)}
                />
                {hint ? <p className="field__hint" id={`${inputId}-hint`}>{hint}</p> : null}
              </div>
            );
          })}
          <div className="cluster">
            <button type="button" className="btn btn--ghost btn--sm" onClick={reset} disabled={untouched}>
              Reset to starting values
            </button>
          </div>
        </form>

        <div className="calc__result" aria-live="polite">
          <p className="eyebrow">Result</p>
          {result === null ? (
            <>
              <p className="h3">No result for these inputs.</p>
              <p className="muted">
                Check for a blank field, a negative value where one is not allowed, a
                percentage over 100, or a count that is not a whole number. Some
                combinations have no answer at all, and the note below says why.
              </p>
            </>
          ) : (
            <p className="calc__value num">
              {fmt.format(result)}
              {calc.unit ? <span className="calc__unit"> {calc.unit}</span> : null}
            </p>
          )}
          <p className="calc__note"><b>Assumptions.</b> {calc.note}</p>
          <p className="caption">
            For planning only. The result describes the assumptions you enter, in
            whatever currency you entered them.
          </p>
        </div>
      </div>
    </div>
  );
}
