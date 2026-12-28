// Plays a hundred years of space from the first day of Fate: Rise to Power, with the players of play-money.mjs and no AI, and says what lasts: when he comes
// to each thing for the first time, how much he holds after 10, 25, 50 and 100 years, in which years each line runs short, what comes in and goes out,
// raids and surprises, the longest stretches with nothing new, how big the save is and how long a skip of a month, a year and ten years takes by then.
// Not part of the game: a tool for whoever changes a number in dials.js (docs/integration/space-age/next/long-game.md).
//
//   node scripts/space-age/long-game.mjs [--who=steady] [--years=100] [--json=file] [--keep=folder]
import fs from "node:fs";
import { act, begun, taxed, FIRST_DAY, holds, ME, people, PLAYERS, pounds } from "./play-money.mjs";
import { withMoneyIn } from "../../src/runtime/character.js";
import { addGameDays, diffGameDays } from "../../src/runtime/gameDates.js";
import { normalizeSpace } from "../../src/runtime/space/atWork.js";
import { monthOn, settleSpace } from "../../src/runtime/space/program.js";
import { coloniesOf, stageOf } from "../../src/runtime/space/age/colony.js";
import { coverAt, flowOf, flowsAt, fromEarth, lineStage, powerOf, routesOf, starAt, storeKey } from "../../src/runtime/space/age/economy.js";
import { doorPrice, galaxySum } from "../../src/runtime/space/age/galaxy.js";
import { fleetsOf } from "../../src/runtime/space/age/fleets.js";
import { barsOf, stageOfWorld } from "../../src/runtime/space/age/green.js";
import { LINES } from "../../src/runtime/space/age/lines.js";
import { nextUp } from "../../src/runtime/space/age/nextUp.js";
import { ageOf } from "../../src/runtime/space/age/record.js";
import { starOf } from "../../src/runtime/space/age/stars.js";
import { worksOf } from "../../src/runtime/space/age/works.js";
import { foundBy, treeOf } from "../../src/runtime/space/age/tree.js";

const asked = (name, usual) => process.argv.find((one) => one.startsWith(`--${name}=`))?.split("=")[1] || usual;
const WHO = asked("who", "steady"), YEARS = Number(asked("years", 100)), KEEP = asked("keep", ""), LOOKS = [10, 25, 50, 75, 100], who = PLAYERS[WHO];
// What he sees for the first time, or what is another great thing: not the month's news, a ship built or a load brought home.
const NEW = new Set(["found", "vault", "colony", "stage", "world", "star", "region", "great", "galaxy", "full", "country", "work"]), SIZES = ["town", "city", "world", "homeworld"];
const kb = (one) => Math.round(JSON.stringify(one ?? 0).length / 1024), size = (world) => ({ space: kb(world.hisSpace), all: kb(world), parts: Object.entries(ageOf(world)).map(([key, one]) => [key, kb(one)]).sort((a, b) => b[1] - a[1]).slice(0, 4) });
const timed = (world, at, days) => { const from = performance.now(); settleSpace(world, ME, at, addGameDays(at, days)); return Math.round(performance.now() - from); };

let world = begun(who), at = FIRST_DAY; const firsts = {}, first = (key, on) => { if (on && !(firsts[key] <= on)) firsts[key] = on; }, years = [], events = [], looks = [], counts = {}, began = Date.now();
for (let year = 0; year < YEARS; year += 1) {
  const steps = year < 6 ? 12 : year < 30 ? 4 : 2, end = `${2017 + year}-01-01`, row = { year: 2016 + year, in: 0, out: 0, built: 0, short: {}, buys: {}, next: {}, had: holds(world), new: 0 };
  for (let n = 0; n < steps; n += 1) {
    const next = n === steps - 1 ? end : `${2016 + year}-${String(1 + (12 / steps) * (n + 1)).padStart(2, "0")}-01`, before = holds(world);
    world = act(world, who, at); row.built += before - holds(world);
    for (const { amount } of monthOn(world, at)) row[amount > 0 ? "in" : "out"] += Math.abs(amount) * (12 / steps);
    const done = settleSpace(world, ME, at, next); world = withMoneyIn(done.world, ME, { amount: who.earns * (12 / steps), text: "From what he has on Earth", date: next, taxable: true }).world; world = taxed(world, next); at = next;
    for (const one of done.ofAge) { const what = one.what === "choice" ? `choice (${one.id.split(":")[0]})` : one.what === "pirates" && /^Pirates (took|stopped)/.test(one.says) ? "raid" : one.what; counts[what] = (counts[what] || 0) + 1; (row.told ??= {})[one.what] = (row.told[one.what] || 0) + 1; if (NEW.has(one.what)) { row.new += 1; events.push({ on: one.on, what: one.what, stage: one.stage, says: one.says }); } }
    const homes = coloniesOf(world, at);
    // Which line runs short, and round how many of his stars; and what "What you need next" tells him.
    for (const star of new Set(homes.map((one) => starAt(one.place)))) for (const { key, stays } of LINES) if (!stays && coverAt(world, star, key, at) < 0.95) row.short[key] = (row.short[key] || 0) + 12 / steps;
    if (homes.some((one) => powerOf(world, one, at) < 0.9)) row.short.energy = (row.short.energy || 0) + 12 / steps;
    // And how many in a hundred of his people live where it runs short: one small place in sixty is no trouble of his.
    const all = homes.reduce((sum, one) => sum + one.people, 0); for (const { key, stays } of LINES) if (all) { const hit = homes.filter((one) => (stays ? powerOf(world, one, at) < 0.9 : coverAt(world, starAt(one.place), key, at) < 0.95)).reduce((sum, one) => sum + one.people, 0); (row.hit ??= {})[key] = (row.hit[key] || 0) + (100 * hit) / all / steps; }
    // The same where less is made than is needed, whether or not what is in store still covers it: that is when somebody has to build.
    if (all) { const by = new Map(); for (const one of homes) { const store = storeKey(world, starAt(one.place), at), had = by.get(store) || { people: 0, flows: {} }; had.people += one.people; for (const [key, { made, need }] of Object.entries(flowOf(world, one, at))) { had.flows[key] ??= [0, 0]; had.flows[key][0] += made; had.flows[key][1] += need; } by.set(store, had); } for (const { people: some, flows } of by.values()) for (const [key, [made, need]] of Object.entries(flows)) if (made < need) (row.less ??= {})[key] = (row.less[key] || 0) + (100 * some) / all / steps; }
    for (const key of Object.keys(fromEarth(world, at))) row.buys[key] = (row.buys[key] || 0) + 12 / steps;
    if (n === 0) for (const one of nextUp(world, ME, at)) row.next[one.key.split(":")[0]] = 1;
    first("base", normalizeSpace(world.hisSpace).bases.filter((one) => one.place !== "orbit" && one.since <= at).map((one) => one.since).sort()[0]);
    first("colony", homes.map((one) => one.since).sort()[0]);
    for (const stage of SIZES) if (homes.some((one) => stageOf(one.people).key === stage)) first(stage, at);
    for (const place of Object.keys(ageOf(world).worlds)) { const { key } = stageOfWorld(barsOf(world, place, at)); if (key === "green" || key === "earth") first("green world", at); }
    first("another star", homes.filter((one) => starOf(one.place)).map((one) => one.since).sort()[0]);
    first("region", Object.values(ageOf(world).regions).map((one) => one.begun).sort()[0]); if (galaxySum(world).begun > 1) first("second region", at); if (galaxySum(world).full) first("full region", at);
    for (const line of LINES) for (let stage = 1; stage <= lineStage(world, line, at); stage += 1) first(`${line.goods[stage]}`, at);
  }
  const homes = coloniesOf(world, at), sum = galaxySum(world), flows = {}; for (const star of new Set(homes.map((one) => starAt(one.place)))) for (const [key, { made, need }] of Object.entries(flowsAt(world, star, at) || {})) { flows[key] ??= [0, 0]; flows[key][0] += made; flows[key][1] += need; }
  Object.assign(row, { has: holds(world), found: foundBy(world, at).size, steps: treeOf(world).found.length, colonies: homes.length, stars: new Set(homes.map((one) => starOf(one.place)).filter(Boolean)).size, people: homes.reduce((all, one) => all + one.people, 0), regions: sum.begun, full: sum.full, door: doorPrice(world, 0, at), routes: routesOf(world).length, fleets: fleetsOf(world).length, flows: Object.fromEntries(Object.entries(flows).map(([key, [made, need]]) => [key, need ? Number((made / need).toFixed(2)) : 0])) });
  years.push(row);
  if (LOOKS.includes(year + 1)) { looks.push({ after: year + 1, size: size(world), month: timed(world, at, 30), year: timed(world, at, 365), ten: timed(world, at, 3652) }); if (KEEP) fs.writeFileSync(`${KEEP}/${WHO}-${year + 1}.json`, JSON.stringify(world)); console.error(`${at}: ${JSON.stringify(looks.at(-1))} ${homes.length} colonies, ${row.stars} stars, ${row.regions} regions, ${Math.round((Date.now() - began) / 1000)} s`); }
}
const waits = [FIRST_DAY, ...new Set(events.map((one) => one.on)), at].sort(), gaps = waits.slice(1).map((day, n) => ({ from: waits[n], days: diffGameDays(waits[n], day) })).sort((a, b) => b.days - a.days).slice(0, 6);
const runs = (list) => list.reduce((all, one) => { if (all.at(-1)?.[1] === one - 1) all.at(-1)[1] = one; else all.push([one, one]); return all; }, []).map(([a, b]) => (a === b ? `${a}` : `${a} to ${b}`)).join(", ") || "never";
const out = [`### ${WHO}`, "", "| First | When |", "| --- | --- |", ...Object.entries(firsts).sort((a, b) => (a[1] < b[1] ? -1 : 1)).map(([what, on]) => `| ${what} | ${on.slice(0, 7)} |`), "",
  "| After | Colonies, stars | People | Regions, full | Found | Comes in a year | Goes out | Spent on building | He holds | A door costs | Made for each needed: people, building, ships, energy | Save: space, all | Month, year, ten years |", `|${" --- |".repeat(13)}`,
  ...looks.map((look) => { const row = years[look.after - 1]; return `| ${look.after} | ${row.colonies}, ${row.stars} | ${people(row.people)} | ${row.regions}, ${row.full} | ${row.found} | ${pounds(row.in)} | ${pounds(row.out)} | ${pounds(row.built)} | ${pounds(row.has)} | ${pounds(row.door)} | ${["people", "building", "ships", "energy"].map((key) => row.flows[key] ?? "-").join(", ")} | ${look.size.space}, ${look.size.all} KB | ${look.month}, ${look.year}, ${look.ten} ms |`; }), "",
  ...LINES.map(({ key, name }) => `- ${name} short: ${runs(years.filter((row) => row.short[key] >= 3).map((row) => row.year))}. From the Earth: ${runs(years.filter((row) => row.buys[key]).map((row) => row.year))}`),
  `- Great works: ${worksOf(world, at).filter((one) => one.at).map((one) => `${one.name} (${one.since.slice(0, 4)} to ${one.on ? one.on.slice(0, 4) : `…, ${one.paid || 0} of ${one.months}`}, ${pounds(one.price)})`).join("; ") || "none"}`,
  ...LINES.map(({ key, name }) => `- ${name} pinches, where a tenth of his people or more live short of it: ${runs(years.filter((row) => row.hit?.[key] >= 10).map((row) => row.year))}`),
  ...LINES.map(({ key, name }) => `- ${name} made is less than is needed, for a tenth of his people or more: ${runs(years.filter((row) => row.less?.[key] >= 10).map((row) => row.year))}`),
  `- Told: ${Object.entries(counts).sort((a, b) => b[1] - a[1]).map(([what, many]) => `${what} ${many}`).join(", ")}`,
  `- Longest with nothing new: ${gaps.map((one) => `${(one.days / 365).toFixed(1)} years from ${one.from.slice(0, 7)}`).join("; ")}`,
  `- New things a ten years: ${Array.from({ length: Math.ceil(years.length / 10) }, (_, n) => years.slice(n * 10, n * 10 + 10).reduce((sum, row) => sum + row.new, 0)).join(", ")}`].join("\n");
console.log(out); if (asked("json", "")) fs.writeFileSync(asked("json", ""), JSON.stringify({ firsts, years, looks, events, gaps, counts }));
