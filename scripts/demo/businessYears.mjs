// Local stress check after overlaying the growth and management branches.
// Run from the repository root with node scripts/demo/businessYears.mjs.
// Only operating receipts and costs are posted. No director pay, tax, deals,
// story changes, discretionary marketing, or model calls in this fixture.
import assert from "node:assert/strict";
import { withPolicy, settleCompanyPolicies } from "../../src/runtime/companyDesk.js";
import { booksSteps } from "../../src/runtime/businessDays.js";
import { withMoneyIn, withMoneyOut, companyAccountOf } from "../../src/runtime/character.js";
import { venturesOwners, settleVentures } from "../../src/runtime/ventures.js";
import { normalizeWorldState } from "../../src/runtime/gameState.js";
import { addWindowResults } from "../../src/runtime/businessPeriod.js";
import { buildRecap } from "../../src/runtime/recap.js";

const player = "P", company = "Nova Ltd", from = "2016-01-01", to = "2019-01-01";
const opening = 500000;
const seed = auto => normalizeWorldState(withPolicy({
  countryStats: { P: { customStats: { fortune: 500 } } },
  character: { businesses: [{ id: "co", name: company, status: "running", account: true, bank: opening, stake: 90 }] },
  ventures: { ventures: [{
    id: "wave", name: "Wave", owner: company, kind: "app", stage: "growing", quality: 70,
    staff: 40, wage: 36500, audience: 205000, subscription: 5, rate: 0, paying: 100, marketing: "none", auto,
  }] },
}, player, company, { mode: "delegate", manager: { name: "Lou", kind: "ceo", style: "ambitious" } }));

const reopen = world => normalizeWorldState(JSON.parse(JSON.stringify(world)));
const pennies = value => Math.round(value * 100);
const bank = world => companyAccountOf(world.character, company).bank;

function run(reload, auto) {
  const before = seed(auto);
  let world = structuredClone(before);
  let periods = 0, balance = pennies(opening);
  const ventureTotals = new Map();
  const steps = booksSteps(world.ventures, from, to);
  for (const [start, end] of steps) {
    const { world: managed, controls } = settleCompanyPolicies(world, player, start, end);
    const opts = { owners: venturesOwners(managed, player), controls, funds: () => bank(managed) };
    const settled = settleVentures(managed.ventures, start, end, opts);
    world = { ...managed, ventures: settled.ventures };
    const retry = settleVentures(reopen(world).ventures, start, end, opts);
    assert.equal(retry.payments.length + retry.costs.length, 0, "same-window retry produced more postings");
    assert.equal(settled.ventures.ventures[0].marketing, "none");
    addWindowResults(ventureTotals, settled.ventures);
    for (const [writer, entries, sign] of [[withMoneyIn, settled.payments, 1], [withMoneyOut, settled.costs, -1]]) {
      for (const entry of entries) {
        assert.equal(entry.ventureId, "wave");
        const posted = writer(world, player, { ...entry, text: "Wave", date: end, taxable: true });
        assert.equal(posted.paid, entry.amount);
        world = posted.world;
        balance += sign * pennies(entry.amount);
      }
    }
    assert.equal(pennies(bank(world)), balance);
    periods++;
    if (periods === Math.floor(steps.length / 2) && reload) world = reopen(world);
  }
  const recap = buildRecap({ before, after: world, from, to, ventureTotals });
  const product = world.ventures.ventures[0];
  const operatingResult = recap.business.ventures[0].earned;
  assert.equal(periods, 3 * 12 * 4);
  assert.equal(pennies(operatingResult), balance - pennies(opening));
  return { auto, periods, bank: bank(world), staff: product.staff, users: product.audience,
    quality: product.quality, releasesKept: product.releases.length,
    retainedMonths: product.history.length, operatingResult };
}

// Hold the CEO, opening product, subscription and marketing constant.
for (const auto of [true, false]) {
  const uninterrupted = run(false, auto);
  assert.deepEqual(run(true, auto), uninterrupted, "reopening halfway changed the closing figures");
  console.log(uninterrupted);
}
