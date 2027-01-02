/*! Open Historia — the great works: tests © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
import assert from "node:assert/strict";
import test from "node:test";
import { spaceHolds } from "./credits.js";
import { addGameDays } from "../../gameDates.js";
import { settleSpace } from "../program.js";
import { WORK_DIALS as DIALS } from "./dials.js";
import { colonyBy, roomOf } from "./colony.js";
import { coverAt, flowOf } from "./economy.js";
import { farPiratesOn } from "./farPirates.js";
import { starsIn } from "./farStars.js";
import { greatIn, regionsOf } from "./galaxy.js";
import { withPost } from "./governed.js";
import { REGIONS } from "./galaxyShape.js";
import { ageOf, withAge } from "./record.js";
import { sheetOf } from "./galaxyAdvisor.js";
import { spaceLine } from "./spaceLine.js";
import { regionOfStar, starOf, worldsRound } from "./stars.js";
import { LINES, stepName } from "./techs.js";
import { closedTo } from "./theirSpace.js";
import { reachOf, workDone } from "./workDone.js";
import { bigFirst } from "./whatHappened.js";
import { readingOf, standsAt, withReading, WORKS, workPrice, worksAt, worksFor, worksOf, withWork, yearOfSpace } from "./works.js";

const DAY = "2060-01-01", HIM = "Zed Smith", HOME = regionOfStar("sun"), YEAR = 365;
const [ONE, TWO, ...OTHERS] = [...REGIONS].sort((a, b) => a.fromSun - b.fromSun).map(({ n }) => n).filter((n) => n !== HOME), begun = (n, at = 0) => [n, { begun: "2040-01-01", at }];
const SEVEN = [HOME, ONE, TWO, ...OTHERS.slice(0, 4)].map((n) => begun(n));
const HOUSE = { id: "colony-1", name: "Home", place: "moon", site: "", spot: { lng: 0, lat: 0 }, since: "2030-01-01", base: "", run: "", calling: "", own: true, people: 900, plots: ["homes", "farm", "power"].map((what, at) => ({ at, what, since: "2029-01-01", on: "2029-06-01" })), next: [] };
const world = ({ money = 1e13, regions = SEVEN, more = {} } = {}) => ({
  person: { home: "United Kingdom", stats: [{ key: "fortune", label: "Fortune", kind: "currency", decimals: 2, minimum: 0 }], values: { fortune: money } }, character: { settings: { fortuneStat: "fortune" } },
  science: { discoveries: ["Rocketry", "Reusable Rockets", "Life Support", "Nuclear Engine", "Fusion Engine"].map((name) => ({ name, date: "2020-01-01" })) },
  hisSpace: { on: DAY, site: { name: "Unst", lng: 0, lat: 60, own: true }, bases: [], age: { credits: money / 1000, on: DAY, colonies: [HOUSE], regions: Object.fromEntries(regions), galaxy: { grown: 9e6 }, tree: { found: ["Orbital Dock", "Cruisers", "Antimatter Engine", "Warp One", "First Wormhole", "The Far Door"].map((name) => ({ name, on: "2030-01-01" })) }, ...more } },
});
const run = (from, start, days, step = days) => { let next = from, at = start; for (let done = 0; done < days; done += step) { const to = addGameDays(at, Math.min(step, days - done)); next = JSON.parse(JSON.stringify(settleSpace(next, HIM, at, to).world)); at = to; } return next; };
const on = (now) => ageOf(now).on, told = (now, what) => ageOf(now).told.filter((row) => row.what === what), start = (now, key, where) => { const done = withWork(now, key, where, { date: on(now) }); assert.ok(!done.problem, done.problem); return done.world; };

test("each kind says all it has to, and its step is one there is", () => {
  assert.equal(new Set(WORKS.map(({ key }) => key)).size, WORKS.length);
  for (const one of WORKS) { assert.ok(DIALS.steps[one.step], one.key); for (const part of ["name", "says", "brings", "done"]) assert.ok(one[part], `${one.key}: ${part}`); assert.doesNotMatch(one.done, /\.$/); assert.ok(["region", "star", "centre"].includes(one.in)); }
});

test("the first opens with his seventh region, and is told of once", () => {
  assert.equal(worksOf(world({ regions: [begun(HOME), begun(ONE)] }))[0].status, "shut"); const now = run(world(), DAY, 3 * YEAR);
  assert.equal(told(now, "canwork").length, 1); assert.match(told(now, "canwork")[0].says, /the Lighthouse/); assert.equal(worksOf(now)[0].status, "open");
  assert.ok(withWork(world({ regions: [begun(HOME), begun(ONE)] }), "lighthouse", `r${ONE}`, { date: DAY }).problem);
});

test("it costs years of what space brings him on the day he begins it, and never changes after", () => {
  const at = world({ more: { galaxy: { grown: 12e6, brings: 5e10 } } }), one = worksOf(at)[0], price = workPrice(at, one, DAY); assert.ok(Math.abs(price - yearOfSpace(at, DAY)) < price * 0.06, price); assert.ok(yearOfSpace(at, DAY) >= 6e11);
  assert.equal(workPrice(world(), one, DAY), DIALS.least); const now = start(at, "lighthouse", `r${ONE}`); assert.equal(worksAt(now, `r${ONE}`)[0].price, price); assert.equal(worksAt(run(now, DAY, 200), `r${ONE}`)[0].price, price);
});

test("he pays a part each month, it is finished once, and in all he has paid its price to the pound", () => {
  const at = world(), now = start(at, "lighthouse", `r${ONE}`), { months, price } = worksAt(now, `r${ONE}`)[0]; assert.equal(months, DIALS.steps[0].months); assert.ok(withWork(now, "lighthouse", `r${TWO}`, { date: DAY }).problem);
  const built = run(now, DAY, 5 * YEAR), none = run(at, DAY, 5 * YEAR); assert.equal(told(built, "work").length, 1); assert.match(told(built, "work")[0].says, /^The Lighthouse is finished, at /); assert.equal(workDone(built, "lighthouse").on, "2064-01-01");
  // (What pirates took meanwhile is theirs, and the same in both till it shines.)
  assert.ok(Math.abs(spaceHolds(none, HIM) - spaceHolds(built, HIM) - price) < 5e9, spaceHolds(none, HIM) - spaceHolds(built, HIM));
});

test("with too little money it stands still, and goes on where it was once he has it", () => {
  const now = run(start(world({ money: 1e9 }), "lighthouse", `r${ONE}`), DAY, 2 * YEAR), row = worksAt(now, `r${ONE}`)[0]; assert.ok((row.paid || 0) < 24); assert.ok(spaceHolds(now, HIM) >= 0);
  const rich = withAge(now, () => ({ credits: 1e10 })), later = worksAt(run(rich, on(now), YEAR), `r${ONE}`)[0]; assert.equal(later.still, undefined); assert.equal(later.paid, (row.paid || 0) + 12);
});

test("no pirates where the Lighthouse shines, and those who were there are gone", () => {
  let now = run(world(), DAY, 2 * YEAR); const { region } = farPiratesOn(now, on(now)); now = run(start(now, "lighthouse", `r${region}`), on(now), 5 * YEAR); assert.ok(workDone(now, "lighthouse"));
  assert.equal(reachOf(region).size, 7); now = run(now, on(now), 15 * YEAR); assert.ok(!reachOf(region).has(ageOf(now).farPirates?.region)); assert.ok(SEVEN.every(([n]) => reachOf(region).has(n)) ? !farPiratesOn(now, on(now)) : true);
});

test("a long skip and a day at a time come to the same, and the AI is told nothing", () => {
  const at = start(world({ more: { galaxy: { grown: 9e6, brings: 3e9 } } }), "lighthouse", `r${ONE}`), late = withAge(at, ({ works }) => ({ works: { lighthouse: { ...works.lighthouse, paid: 36 } } })), whole = run(late, DAY, 500), daily = run(late, DAY, 500, 1);
  assert.deepEqual(daily.hisSpace, whole.hisSpace); assert.equal(spaceHolds(daily, HIM), spaceHolds(whole, HIM)); assert.ok(workDone(whole, "lighthouse")); assert.doesNotMatch(spaceLine(whole, HIM, { from: DAY, date: on(whole) }), /ighthouse/);
});

test("one that is finished is told before any city, and the galaxy's Advisor hears nothing of it", () => {
  const now = run(near(world(), "lighthouse", `r${ONE}`), DAY, 40), after = on(now); assert.equal(told(now, "work").length, 1);
  const city = withAge(now, (age) => ({ told: [...age.told, { on: after, what: "stage", id: "colony-1", place: "moon", stage: "world", says: "Home has become a world" }] }));
  // (The Hurn come in these days too, and a people he meets is told before either.)
  assert.equal(bigFirst(city, { from: DAY, to: after }).find(({ what }) => what !== "visit").what, "work");
  const sheet = sheetOf(now, HIM, after); assert.ok(sheet); for (const { name } of WORKS) assert.ok(!sheet.includes(name), name);
});

test("whoever governs a region begins them by themselves only when told to", () => {
  const run1 = (now) => withPost(now, `r${ONE}`, () => ({ run: "robots", since: DAY }), DAY), left = run(run1(world()), DAY, YEAR); assert.equal(worksOf(left)[0].status, "open");
  const now = run(withPost(run1(world()), `r${ONE}`, () => ({ works: 1 }), DAY), DAY, YEAR); assert.equal(worksOf(now)[0].status, "building"); assert.equal(worksOf(now)[0].region, ONE);
  // (Told, for it is his money, and what they began isn't told as something he could begin.)
  const says = told(now, "canwork").map((row) => row.says); assert.match(says[0], /^Your governors began the Lighthouse, at .+ in all$/); assert.ok(!says.some((one) => /can build the Lighthouse/.test(one))); assert.ok(worksFor(now, `r${TWO}`, on(now)).length === 0);
});

// --- What each does ---------------------------------------------------------------------------------------------------------------------------------------------
// With one of them one payment from its end, at a star or in a region of his: finished on the first of the next month.
const TAU = "tau-ceti", TOWN = { ...HOUSE, id: "colony-2", name: "Tau", people: 60000, plots: ["homes", "homes", "farm", "power", "lab"].map((what, at) => ({ at, what, since: "2029-01-01", on: "2029-06-01" })) };
const TOWN_AT = worldsRound(TAU)[0].key, near = (now, key, at) => withAge(now, (age) => ({ works: { ...age.works, [key]: { at, since: "2050-01-01", price: 6e10, months: 60, paid: 59 } } })), stood = (now, key, at, more = {}) => withAge(now, (age) => ({ works: { ...age.works, [key]: { at, since: "2050-01-01", price: 6e10, months: 60, paid: 60, on: "2055-01-01", ...more } } }));
const settled = (...args) => withAge(world(...args), ({ colonies }) => ({ colonies: [...colonies, { ...TOWN, place: TOWN_AT }] })), starIn = (n) => starsIn(n)[0].key, same = (from, days) => { const whole = run(from, DAY, days), daily = run(from, DAY, days, 1); assert.deepEqual(daily.hisSpace, whole.hisSpace); return whole; };
const tau = (now) => ageOf(now).colonies.find(({ id }) => id === "colony-2");

test("the Ring: ten times the room, all made and all needed, and its star can still go short", () => {
  const at = settled(), now = run(near(at, "ring", TAU), DAY, 40), none = run(at, DAY, 40); assert.equal(tau(now).ring, DIALS.ring); assert.equal(ageOf(now).colonies[0].ring, undefined);
  const [a, b] = [none, now].map((each) => colonyBy(each, "colony-2")), date = on(now); assert.ok(Math.abs(roomOf(now, b, date) / roomOf(none, a, date) - DIALS.ring) < 0.01);
  const [was, is] = [flowOf(none, a, date), flowOf(now, b, date)]; for (const key of Object.keys(was)) for (const part of ["made", "need"]) assert.ok(Math.abs(is[key][part] - DIALS.ring * was[key][part]) < 1e-6, `${key} ${part}`);
  // (Without farms or anything dug up it lacks ten times as much.)
  const bare = run(near(withAge(at, ({ colonies }) => ({ colonies: colonies.map((one) => (one.id === "colony-2" ? { ...one, plots: one.plots.slice(0, 2) } : one)) })), "ring", TAU), DAY, 200); assert.ok(coverAt(bare, TAU, "people", on(bare)) < 1 || coverAt(bare, TAU, "building", on(bare)) < 1); same(near(at, "ring", TAU), 70);
});

test("the Star Well and the Cage of Light serve the seven regions they reach, and no other", () => {
  const at = settled(), colony = colonyBy(at, "colony-2"), bare = { ...colony, plots: colony.plots.filter(({ what }) => what !== "power") }, home = regionOfStar(TAU), far = REGIONS.find(({ n }) => !reachOf(home).has(n)).n, flow = (now) => flowOf(now, bare, DAY);
  assert.ok(flow(at).energy.need > flow(at).energy.made); assert.ok(flow(at).ships.need > 0);
  for (const n of reachOf(home)) { assert.ok(flow(stood(at, "cage", starIn(n))).energy.made >= flow(at).energy.need); assert.equal(flow(stood(at, "well", starIn(n))).ships.need, 0); }
  assert.deepEqual(flow(stood(stood(at, "cage", starIn(far)), "well", starIn(far))), flow(at)); assert.deepEqual(flow(stood(at, "cage", starIn(home), { on: "2070-01-01" })), flow(at));
});

test("the Long Bridge begins every free region that touches its own, on one day and for nothing", () => {
  const at = near(world(), "bridge", starIn(TWO)), now = same(at, 40), all = Object.keys(ageOf(now).regions).map(Number); const theirs = closedTo(now, DAY); for (const n of reachOf(TWO)) assert.equal(all.includes(n), !theirs[n], n); assert.ok([...reachOf(TWO)].some((n) => theirs[n]) && [...reachOf(TWO)].some((n) => !theirs[n])); assert.equal(told(now, "work").length, 1); assert.equal(told(now, "region").length, 0);
});

test("the Great Library finishes one thing each New Year's Day: what he chose, or the furthest along, and a step past a line's end once in three years", () => {
  const going = [{ name: "Far Laboratories", since: "2059-01-01", done: 10 }, { name: "Turning Cities", since: "2059-01-01", done: 60 }], tree = (now, more) => withAge(now, (age) => ({ tree: { ...age.tree, funding: "none", going: more } }));
  const at = stood(tree(world(), going), "library", TAU), first = run(at, DAY, 1); assert.equal(told(first, "read").length, 0); assert.equal(readingOf(at, DAY)[0].name, "Turning Cities");
  const chose = withReading(at, "Far Laboratories", { date: DAY }).world; assert.equal(readingOf(chose, DAY)[0].name, "Far Laboratories"); const read = (now) => told(run(now, DAY, 366), "read").map(({ id }) => id); assert.deepEqual(read(at), ["Turning Cities"]); assert.deepEqual(read(chose), ["Far Laboratories"]);
  const line = LINES[0], step = stepName(line, 1), only = stood(tree(world(), [{ name: step, since: "2059-01-01", done: 1 }]), "library", TAU, { steps: 2059 }); assert.deepEqual(readingOf(only, "2061-01-01"), []); assert.equal(readingOf(only, "2062-01-01")[0].name, step);
});

test("what a work costs is paid in credits, month by month, and nothing of it out of his money at home", () => {
  const at = withWork(world(), "ring", "sun", { date: DAY, player: HIM }).world, ends = (now, to) => settleSpace(now, HIM, DAY, to).world, month = workPrice(at, WORKS.find(({ key }) => key === "ring"), DAY) / 48;
  for (const [to, months] of [["2061-01-01", 12], ["2061-03-02", 14]]) { const built = ends(at, to), plain = ends(world(), to); assert.ok(Math.abs(spaceHolds(plain, HIM) - spaceHolds(built, HIM) - months * month) < 1e6, to); assert.equal(built.person.values.fortune, plain.person.values.fortune); }
});

test("the Mother Yard begins a colony every other year, at a star of his regions where he had none, and it can live", () => {
  const at = stood(world(), "yard", starIn(ONE)), now = same(at, 400), more = run(now, on(now), 5 * YEAR), made = ageOf(more).colonies.slice(1); assert.equal(told(now, "colony").length, 1);
  assert.equal(made.length, 3); assert.equal(new Set(made.map(({ place }) => starOf(place))).size, 3); for (const one of made) { assert.ok(SEVEN.map(([n]) => n).includes(regionOfStar(starOf(one.place)))); assert.ok(one.people >= DIALS.yard.people * 0.9, `${one.name} ${one.people}`); }
});

test("the Cradle fills its region on the day, and all the others a quarter faster", () => {
  const at = near(world(), "cradle", starIn(ONE)), now = same(at, 40), row = regionsOf(now).find(({ n }) => n === ONE); assert.ok(row.full); assert.ok(Math.abs(ageOf(now).galaxy.pace / ageOf(run(world(), DAY, 40)).galaxy.pace - 1.25) < 0.01);
});

test("in reach of the Voice nobody stops work or leaves him, and elsewhere they do", () => {
  const cross = { factions: [{ id: "faction-1", kind: "stars", name: "Far", since: "2045-01-20", of: [`r${ONE}`], mood: 5, struck: "2058-01-20", no: ["council", "trade", "taxes"].map((what) => ({ what, on: "2059-06-20" })) }] }, at = world({ more: cross }), years = 5 * YEAR;
  const gone = (now) => told(now, "left").length + told(now, "strike").length + told(now, "warned").length; assert.ok(gone(run(at, DAY, years)) > 0); assert.equal(gone(run(stood(at, "voice", starIn(ONE)), DAY, years)), 0);
  const far = REGIONS.find(({ n }) => !reachOf(ONE).has(n)).n; assert.ok(gone(run(stood(at, "voice", starIn(far)), DAY, years)) > 0);
});

test("the Road of Lanterns opens a door each New Year's Day, and none while he has told his people to stop", () => {
  const at = stood(world(), "lanterns", starIn(ONE)), now = run(at, DAY, 3 * YEAR), by = (each) => Object.values(ageOf(each).regions).filter((row) => row.by === "lantern").length; assert.equal(by(now), 2);
  assert.equal(by(run(withAge(at, () => ({ towards: "stop" })), DAY, 3 * YEAR)), 0);
});

test("the House of All Worlds brings a quarter more, and the Crown sends one more from each region that fills up after it, at the middle alone", () => {
  const brings = (now) => ageOf(run(now, DAY, 40)).galaxy.brings; assert.ok(Math.abs(brings(stood(world(), "house", TAU)) / brings(world()) - 1.25) < 0.03);
  const old = withAge(stood(world(), "crown", "sun"), () => ({ galaxy: { grown: 11.9e6 } })), sent = (now) => Object.values(ageOf(now).regions).reduce((most, row) => Math.max(most, row.sent || 0), 0); assert.equal(sent(same(old, 400)), sent(run(withAge(old, () => ({ works: {} })), DAY, 400)) + 1); const full = (now) => withAge(now, () => ({ galaxy: { grown: 3e7 } })); assert.equal(sent(run(full(stood(world(), "crown", "sun")), DAY, 40)), sent(run(full(world()), DAY, 40)), "one that was full before sends no more"); const crown = WORKS.find(({ key }) => key === "crown");
  const middle = REGIONS.filter(({ n }) => standsAt(crown, `r${n}`)); assert.equal(middle.length, 1); assert.ok(greatIn(middle[0].n).some(({ key }) => key === "centre")); const many = { regions: REGIONS.filter(({ n }) => n !== middle[0].n).slice(0, 45).map(({ n }) => begun(n)), more: { works: Object.fromEntries(WORKS.slice(0, 11).map(({ key }) => [key, { at: TAU, since: DAY, price: 1, months: 1, paid: 1, on: DAY }])) } };
  assert.deepEqual(worksOf(world(many)).at(-1).lacks, { regions: 0, works: 0, centre: true }); assert.equal(worksOf(world({ ...many, regions: [...many.regions, begun(middle[0].n)] })).at(-1).status, "open");
});
