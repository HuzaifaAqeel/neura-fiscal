// Faithful TypeScript port of the supplied
// 10-RESOURCES-AND-TOOLS/Calculators/calc.js — same 15 tools, labels, defaults,
// units, assumption notes, formulas and input validation. No rates, prices or
// benchmarks were added: every figure comes from what the visitor enters
// (the defaults are the supplied illustrative starting values).
// There is NO reward / referral estimator in the supplied calc.js, so none is
// exported here; per MASTER it must stay disabled until a signed policy exists.

export type Calculator = {
  /** Slug of the supplied name, for URLs/keys. */
  id: string;
  name: string;
  /** Input labels, in order. "signed", "%" and "count" in a label drive validation. */
  labels: string[];
  defaults: number[];
  unit: string;
  /** Supplied assumption / limitation note — show it next to the result. */
  note: string;
  compute: (...values: number[]) => number | null;
};

const slug = (s: string) => s.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");

type Row = [string, string, number[], (...v: number[]) => number | null, string, string];

// Verbatim from calc.js (name, comma labels, defaults, formula, unit, note).
const rows: Row[] = [
  ["Operating margin", "Revenue,Cost of sales,Operating expenses", [85000, 34000, 33000], (a, b, c) => (a ? (100 * (a - b - c)) / a : null), "%", "Operating profit divided by revenue. Excludes tax and financing."],
  ["Break-even", "Unit price,Unit variable cost,Fixed costs", [60, 35, 4200], (a, b, c) => (a > b ? Math.ceil(c / (a - b)) : null), "units", "Round up fixed costs divided by positive contribution. Assumes one sales mix."],
  ["Closing cash", "Opening cash,Receipts,Payments,Net financing signed", [10000, 4000, 6500, 500], (a, b, c, d) => a + b - c + d, "", "One period. Include borrowing as positive and repayments as negative."],
  ["Cash runway", "Available cash,Monthly payments,Monthly receipts", [120000, 55000, 45000], (a, b, c) => (b > c ? a / (b - c) : null), "months", "Assumes constant flows. No finite depletion period when receipts cover payments."],
  ["Net burn", "Operating payments,Operating receipts", [55000, 45000], (a, b) => a - b, "", "Monthly payments less receipts. Negative burn means cash generation."],
  ["Working capital", "Current assets,Current liabilities", [55000, 30000], (a, b) => a - b, "", "Current assets less current liabilities. Inventory may take time to sell."],
  ["Expense variance", "Actual cost,Budget", [3900, 3500], (a, b) => a - b, "", "A positive difference means over budget."],
  ["Acquisition cost", "Acquisition spend,New customers count", [3000, 12], (a, b) => (b ? a / b : null), "per win", "Match sales and marketing costs to the acquisition period."],
  ["Simple lifetime contribution", "Monthly revenue per account,Margin %,Monthly churn %", [150, 60, 3], (a, b, c) => (c ? (a * b) / c : null), "per account", "Constant churn and gross margin. No discounting, cohort changes or expansion."],
  ["Monthly recurring revenue", "Opening MRR,New MRR,Expansion,Contraction,Churned MRR", [5000, 900, 300, 100, 400], (a, b, c, d, e) => (d + e <= a + b + c ? a + b + c - d - e : null), "", "Recurring contract values only. Recognised revenue can differ."],
  ["Automation return", "Hours released monthly,Value per hour,Build cost,Monthly running cost", [20, 30, 1600, 100], (a, b, c, d) => (c + d ? (100 * (12 * a * b - c - 12 * d)) / (c + 12 * d) : null), "%", "First-year net capacity value divided by total first-year cost. Capacity is only a saving if realised."],
  ["Finance team comparison", "Annual salary,Employer costs,Tools and cover,Monthly quote,Annual extras", [48000, 8000, 5000, 2500, 3000], (a, b, c, d, e) => a + b + c - 12 * d - e, "", "Annual internal cost less external cost. Compare equal responsibilities first."],
  ["Close readiness", "Accounts reconciled count,Total accounts count", [4, 5], (a, b) => (a <= b && b ? (100 * a) / b : null), "%", "Coverage by account count. Check every material balance regardless of percentage."],
  ["Cash buffer", "Available cash,Required reserve", [25000, 30000], (a, b) => a - b, "", "Negative headroom means the chosen reserve has been breached."],
  ["Outsourcing capacity", "Required hours,Available hours", [130, 95], (a, b) => Math.max(0, a - b), "hours", "Uncovered hours in one month. Confirm review competence separately."],
];

export const calculators: Calculator[] = rows.map(([name, labels, defaults, compute, unit, note]) => ({
  id: slug(name),
  name,
  labels: labels.split(","),
  defaults,
  unit,
  note,
  compute,
}));

/** Alias matching the supplied calc.js export name. */
export const tools = calculators;

export function getCalculator(idOrName: string): Calculator | undefined {
  return calculators.find((c) => c.id === idOrName || c.name === idOrName);
}

/**
 * Validate and run a calculator, exactly as calc.js `run` did.
 * Returns null (show a contextual error / empty state, never a number) when:
 * the wrong number of values is given, a value is blank or not finite, a value
 * is negative (unless its label says "signed"), a "%" value is over 100, a
 * "count" value is not a whole number, or the formula itself has no answer
 * (e.g. break-even with no positive contribution, runway when receipts cover payments).
 */
export function run(calculator: number | string | Calculator, vals: readonly (number | string)[]): number | null {
  const tool =
    typeof calculator === "number" ? calculators[calculator]
    : typeof calculator === "string" ? getCalculator(calculator)
    : calculator;
  if (!tool) return null;
  const { labels, defaults, compute } = tool;
  const v = vals.map(Number);
  if (
    v.length !== defaults.length ||
    v.some(
      (x, k) =>
        !Number.isFinite(x) ||
        String(vals[k]).trim() === "" ||
        (x < 0 && !labels[k].includes("signed")) ||
        (labels[k].includes("%") && x > 100) ||
        (labels[k].includes("count") && !Number.isInteger(x)),
    )
  )
    return null;
  const y = compute(...v);
  return Number.isFinite(y as number) ? (y as number) : null;
}

export const runCalculator = run;
