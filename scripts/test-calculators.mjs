// Equivalent of the supplied 10-RESOURCES-AND-TOOLS/Calculators/test.cjs,
// run against the TypeScript port in lib/calculators.ts (Node >= 22 strips types).
// Usage: node scripts/test-calculators.mjs
import assert from "node:assert";
import { calculators, run, getCalculator } from "../lib/calculators.ts";

// Supplied expected results for each tool's supplied defaults, in order.
const expected = [18000 / 850, 168, 8000, 12, 10000, 25000, 400, 250, 3000, 5700, 4400 / 28, 28000, 80, -5000, 35];

assert.equal(calculators.length, 15, "15 supplied calculators");
assert.equal(expected.length, calculators.length);

calculators.forEach((t, i) => {
  assert.equal(t.labels.length, t.defaults.length, `${t.name}: labels/defaults`);
  const y = run(i, t.defaults);
  assert.ok(y !== null && Math.abs(y - expected[i]) < 1e-6, `${t.name}: expected ${expected[i]}, got ${y}`);
  assert.equal(run(t.id, t.defaults), y, `${t.name}: id lookup`);
  for (const x of ["", -1, NaN])
    assert.strictEqual(run(i, [x, ...t.defaults.slice(1)]), null, `${t.name}: rejects ${String(x)}`);
  assert.strictEqual(run(i, t.defaults.slice(1)), null, `${t.name}: rejects missing value`);
});

// Tools with no answer at all-zero inputs (supplied assertion).
for (const i of [0, 1, 3, 7, 8, 10, 12])
  assert.strictEqual(run(i, calculators[i].defaults.map(() => 0)), null, `${calculators[i].name}: null at zero`);

assert.equal(run(0, [50, 80, 20]), -100); // negative operating margin is a real answer

// Validation rules carried over from calc.js.
assert.strictEqual(run("simple-lifetime-contribution", [150, 101, 3]), null, "% over 100 rejected");
assert.strictEqual(run("acquisition-cost", [3000, 2.5]), null, "fractional count rejected");
assert.equal(run("closing-cash", [10000, 4000, 6500, -500]), 7000, "signed financing may be negative");
assert.strictEqual(run("cash-runway", [120000, 45000, 55000]), null, "no finite runway when receipts cover payments");
assert.strictEqual(run("break-even", [35, 35, 4200]), null, "no positive contribution");
assert.strictEqual(run("no-such-calculator", [1]), null);
assert.equal(getCalculator("reward-estimator"), undefined, "no reward estimator is published");

console.log(`Public assertions passed (${calculators.length} calculators: ${calculators.map((c) => c.name).join(", ")})`);
