// Reproduces B-1, B-2 and B-3 of BUGS.md. No AI calls, no save touched.
//   node repro/business.mjs <path to a checkout of the game>
import { resolve } from "node:path";
import { pathToFileURL } from "node:url";
const load = (file) => import(pathToFileURL(resolve(process.argv[2] || ".", "src/runtime", file)));
const V = await load("ventures.js");
const D = await load("gameDates.js");
const C = await load("companyDesk.js");
const app = (over) => V.normalizeVentures({ settings: { manager: "JAX" }, ventures: [{ id: "z", name: "Z-ed", kind: "app", stage: "growing",
  started: "2015-06-01", audience: 5000, quality: 70, subscription: 5, paying: 100, staff: 2, history: [{ date: "2016-01-02", audience: 5000, earned: 1 }], ...over }] });

console.log("B-1  auto-managed app, 26 weekly skips");
let record = app({ auto: true });
let day = "2016-01-02";
for (let week = 1; week <= 26; week += 1) {
  const to = D.addGameDays(day, 7);
  record = V.settleVentures(record, day, to, {}).ventures;
  day = to;
  if ([4, 13, 26].includes(week)) console.log(`     week ${week}: ${record.ventures[0].audience} users, quality ${record.ventures[0].quality}`);
}

console.log("B-2  40 staff, a CEO, and a skip line from his Action: staff +20, marketing heavy, audience +25000");
const world = { countryStats: { P: { customStats: { fortune: 500 } } },
  character: { businesses: [{ id: "b", name: "Arc", status: "running", stake: 100, account: true, bank: 5000000 }] },
  ventures: app({ owner: "Arc", staff: 40, wage: 36500, audience: 205000, quality: 80, auto: true, marketing: "" }) };
const run = C.withPolicy(world, "P", "Arc", { mode: "delegate", manager: { kind: "ceo", name: "Lou", style: "ambitious" } });
const managed = C.settleCompanyPolicies(run, "P", "2016-01-02", "2016-01-09");
const after = V.settleVentures(managed.world.ventures, "2016-01-02", "2016-01-09", { owners: V.venturesOwners(run, "P"), controls: managed.controls,
  lines: ["venture update | name: Z-ed | staff: +20 | marketing: heavy | audience: +25000"] }).ventures.ventures[0];
console.log(`     staff ${after.staff} (his Action says 60)`);

console.log("B-3  50,000 users, quality 90, a month's growth");
for (const [label, staff, work] of [["10 staff, ordinary work", 10, 1], ["run by JAX: work 5, staff let go", 0, 5], ["the same with its staffing counted as covered", 10, 5]]) {
  const one = app({ audience: 50000, quality: 90, staff }).ventures[0];
  console.log(`     ${label}: ${Math.round(V.growthOf(one, 30, { work }).monthly)}`);
}
