/*! Open Historia — the businesses he owns himself, in every sum of his: tests © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// Run: node --test src/runtime/ownBusinesses.test.js (BUGS.md B-64, B-65, B-68, B-70)
import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { advisorCharacterBlock, netWorthOf, worthOf } from "./character.js";
import { empireOf } from "./corporation.js";
import { businessesOf, calendarOf, moneyAYear, placesOf } from "./phoneLife.js";
import { normalizeSchedule, settleSchedule } from "./schedule.js";
import { hisOwnBusinesses, ventureWorth, normalizeVentures } from "./ventures.js";

const ME = "Rowan Marsh", DAY = "2017-05-28";
const app = (more = {}) => ({ id: "v-app", name: "Dock Notes", kind: "app", stage: "growing", quality: 85, audience: 200000, staff: 2, price: 3, started: "2016-01-10", ...more });
const world = ({ ventures = [app()], businesses = [], ...more } = {}) => ({
  person: { home: "United Kingdom", stats: [{ key: "fortune", label: "Fortune", kind: "currency", prefix: "£" }], values: { fortune: 100000 } },
  character: { settings: { fortuneStat: "fortune", taxPersonal: 30 }, businesses, identities: [{ name: "Daniel Reeve", status: "active" }] },
  ventures: { ventures }, schedule: {}, ...more,
});
const month = (w) => businessesOf(w, ME).reduce((sum, row) => sum + row.month, 0);

test("a business he owns himself is in what he makes, by the figure its own page has, and taxed as his earnings are", () => {
  const w = world(), year = moneyAYear(w, ME, { date: DAY });
  assert.ok(month(w) > 0);
  assert.ok(Math.abs(year.in - month(w) * 12) < 0.1);
  assert.ok(Math.abs(year.tax - year.in * 0.3) < 0.1 && year.out === year.tax);
  assert.deepEqual(moneyAYear(world({ ventures: [] }), ME, { date: DAY }), { in: 0, out: 0, tax: 0, own: { in: 0, out: 0, worth: 0 }, streets: 0, research: 0 });
});

test("one that loses money goes out, and is no reason to pay less on the rest", () => {
  const losing = app({ id: "v-lose", name: "Empty Notes", audience: 0, costs: 5000 }), w = world({ ventures: [losing] }), year = moneyAYear(w, ME, { date: DAY });
  assert.ok(month(w) < 0 && year.in === 0 && Math.abs(year.out + month(w) * 12) < 0.1 && year.tax === 0);
});

test("one a company of his owns is the company's, and one a man he goes by owns is that man's", () => {
  const firm = { name: "Marsh Holdings Ltd", stake: 60, status: "running", account: true, value: 0 };
  assert.deepEqual(hisOwnBusinesses(world({ ventures: [app({ owner: "Marsh Holdings" })], businesses: [firm] }), ME, { date: DAY }), { in: 0, out: 0, worth: 0 });
  assert.deepEqual(hisOwnBusinesses(world({ ventures: [app({ owner: "Daniel Reeve" })] }), ME, { date: DAY }), { in: 0, out: 0, worth: 0 });
  // Under a company with no account of its own, the money is his and the worth is on the company's card.
  const loose = hisOwnBusinesses(world({ ventures: [app({ owner: "Marsh Holdings" })], businesses: [{ ...firm, account: false }] }), ME, { date: DAY });
  assert.ok(loose.in > 0 && loose.worth === 0);
});

test("what he is worth counts it once, by the figure he could sell it for, and his Advisor is told the same", () => {
  const w = world(), worth = ventureWorth(normalizeVentures(w.ventures).ventures[0], DAY);
  assert.ok(worth > 0);
  assert.equal(worthOf(w, ME, { date: DAY }).total, netWorthOf(w.character, 100000).total + worth);
  assert.equal(empireOf(w, ME, { date: DAY }).worth, worth);
  const told = (own) => /Worth in all: ([^ ]+) /.exec(advisorCharacterBlock(w.character, { fortune: 100000, player: ME, date: DAY, own }))?.[1];
  assert.notEqual(told(worth), told(0));
});

test("the phone's Maps has one that trades somewhere, in the province the map has it in", () => {
  const abroad = app({ id: "v-far", name: "Isar Notes", country: "Germany", place: "Bavaria" }), places = placesOf(world({ ventures: [app(), abroad, { ...abroad, id: "v-shut", name: "Shut", stage: "closed" }] }), { home: "London", today: DAY });
  assert.deepEqual(places.filter((place) => place.kind === "business"), [{ kind: "business", name: "Bavaria", what: "Isar Notes", near: "Germany", province: "Germany|Bavaria" }]);
});

test("a vote is on its day in the calendar, and one past the fortnight is told after it", () => {
  const votes = [{ id: "a", name: "Mayor of London", date: "2017-06-03" }, { id: "b", name: "General election", date: "2017-07-20" }], shown = calendarOf(world(), DAY, undefined, votes);
  assert.deepEqual(shown.days.filter((day) => day.votes.length).map((day) => [day.date, day.votes[0].name]), [["2017-06-03", "Mayor of London"]]);
  assert.deepEqual(shown.later.map((vote) => vote.name), ["General election"]);
});

test("a plan written down after its day had gone is over at the next skip, and one still to come waits", () => {
  const plan = (id, date) => ({ id, date, what: id, status: "planned" }), w = world({ schedule: { plans: [plan("gone", "2017-05-20"), plan("long gone", "2016-03-17"), plan("to come", "2017-07-01")] } });
  const plans = normalizeSchedule(settleSchedule(w, DAY, "2017-06-04").world.schedule).plans;
  assert.deepEqual(plans.map((one) => [one.what, one.status]), [["gone", "done"], ["to come", "planned"]]);
});

test("on a small screen the phone is put away before the map opens the province, or it came straight back over it", () => {
  const app = readFileSync(new URL("../Game/GameUI/phoneApps.jsx", import.meta.url), "utf8");
  assert.match(app, /const show = [^\n]*onShow\?\.\(\); showPlaceOnMap\(/);
});
