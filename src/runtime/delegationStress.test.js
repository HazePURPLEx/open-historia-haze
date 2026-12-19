import test from "node:test";
import assert from "node:assert/strict";
import { checks, run } from "../../scripts/stress/delegationStress.mjs";

// 1, 3, 6 and 12 months of a delegated campaign, month by month and in one skip: no duplicates, sums to the penny,
// automation still working, nothing standing still that should move (scripts/stress/delegationStress.mjs).
for (const months of [1, 3, 6, 12]) {
  for (const monthly of [true, false]) {
    test(`${months} month(s), ${monthly ? "monthly skips" : "one skip"}`, () => {
      const started = Date.now();
      const result = run(months, { monthly });
      const failed = checks(result).filter((row) => !row.ok);
      assert.deepEqual(failed, []);
      assert.ok(Date.now() - started < 5000, "under five seconds");
    });
  }
}

test("a long skip keeps working as a run of short ones does", () => {
  const long = run(12, { monthly: false }).snapshots.at(-1);
  const short = run(12, { monthly: true }).snapshots.at(-1);
  assert.equal(long.discoveries.length, short.discoveries.length);
  assert.ok(long.cafe.audience >= short.cafe.audience * 0.6, `${long.cafe.audience} vs ${short.cafe.audience}`);
  for (const [i, mandate] of long.mandates.entries()) assert.ok(mandate.trades >= short.mandates[i].trades * 0.5, `${mandate.name}: ${mandate.trades} vs ${short.mandates[i].trades}`);
});
