/*! Open Historia — research in the space tree © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
import assert from "node:assert/strict";
import fs from "node:fs";
import test from "node:test";
import { SPACE_CLIMB } from "../../rules/numbers.js";
import { addGameDays, diffGameDays } from "../../gameDates.js";
import { lifeGrown } from "../../growingLife.js";
import { applyScienceOps, hisPace, normalizeScience, paceOf, scienceSheetText, withKnownTechs } from "../../science.js";
import { techAtWork } from "../../techAtWork.js";
import { enginesOf, wayOf } from "../program.js";
import { SPACE_TECHS } from "../places.js";
import { normalizeTree } from "./knows.js";
import { COSTS, daysOf, EARTH_LINES, FIRST, FIRST_LINES, leastOf, sideOf, techNamed, techsOf } from "./techs.js";
import { ageOf, withAge } from "./record.js";
import { ageTechs, costOf, daysLeft, foundBy, knows, LINES, paceOfLine, TREE, treeOf, nextOf, soonest, standsStill, treePart, withAllLines, withFound, withFunding, withGoal, withHeldUp, withResearch, withRest } from "./tree.js";

const HIM = "Zed Smith", DAY = "2017-07-15", when = { date: DAY, round: 19 };
// (Nothing has to be done out there first: each of those deleted on the Rules & AI page, deeds.js.)
const FREE = Object.fromEntries(SPACE_CLIMB.filter(({ id }) => !/-(least|days|works)-|door/.test(id)).map(({ id }) => [id, ""]));
const game = ({ found = [], labs = [], hisSpace, tree = [], learning = 1 } = {}) => ({
  person: { home: "United Kingdom", stats: [], values: {} }, character: learning > 1 ? { powers: [{ name: "A quick mind", effects: `learning ×${learning}`, setting: "On" }] } : {},
  science: { settings: { fields: [{ name: "Craft", stat: "" }, { name: "Mind", stat: "" }], costScale: 0.001, grantedFrom: 6 }, tree: [{ name: "Engineering", field: "Craft", tier: 2 }, ...tree], discoveries: found.map((name) => ({ name, field: "Craft", tier: 3, date: "2017-01-01" })), labs },
  ...(hisSpace ? { hisSpace } : {}),
});
const ok = (done) => { assert.equal(done.problem, undefined, done.problem); return done.world; };
// A stretch of days worked out as settle.js does: from one day on which something happens to the next, and the last.
const over = (world, from, to) => {
  let at = from, next = world; const rows = [];
  while (diffGameDays(at, to) > 0) {
    const kept = treePart.begin(next, HIM, at), day = treePart.nextDay(next.hisSpace.age, at, kept), on = day && diffGameDays(day, to) > 0 ? day : to, done = treePart.onDay(next, on, { from: at, player: HIM, kept });
    next = done.world; rows.push(...done.happened); at = on;
  }
  return { world: next, rows };
};
const cut = (world, days, step) => { let at = DAY, next = world; const rows = [], end = addGameDays(DAY, days); while (at < end) { const to = addGameDays(at, Math.min(step, diffGameDays(at, end))), part = over(next, at, to); next = part.world; rows.push(...part.rows); at = to; } return { world: next, rows }; };
const status = (world, name) => ageTechs(world).find((one) => one.name === name).status;
const going = (world) => treeOf(world).going.filter((one) => !one.rests).map((one) => one.name);

test("the 65 are the plan's own, and hold together", () => {
  const plan = JSON.parse(fs.readFileSync(new URL("../../../../docs/integration/space-age/tree.json", import.meta.url)));
  assert.equal(FIRST.length, 65);
  assert.deepEqual(FIRST.map(({ name, line, level, needs, gives, moves }) => ({ name, branch: line, level, needs: [...needs], gives, moves })), plan);
  assert.deepEqual([...new Set(FIRST.map((one) => one.line))].sort(), [...FIRST_LINES].sort());
  for (const one of TREE) for (const need of one.needs) assert.ok(TREE.find((each) => each.name === need).level <= one.level, `${one.name} needs ${need}`);
  for (const { name } of SPACE_TECHS) assert.ok(TREE.some((one) => one.name === name), name);
});

test("the one he is after takes up what it needs, one in each line, lowest level first", () => {
  const start = ok(withGoal(game(), "Lift Engine", when)); assert.deepEqual(going(start), ["Rocketry"]); assert.equal(status(start, "Reusable Rockets"), "next"); assert.equal(status(start, "Life Support"), "open");
  const days = daysLeft(start, HIM, "Rocketry", DAY); assert.equal(days, Math.ceil(daysOf(techNamed("Rocketry"))));
  const { world, rows } = over(start, DAY, addGameDays(DAY, 20000)); assert.deepEqual(rows.map((row) => row.id), ["Rocketry", "Reusable Rockets", "Nuclear Engine", "Lift Engine"]);
  assert.deepEqual([rows[0].on, rows[0].what, rows[0].says], [addGameDays(DAY, days), "found", "You found Rocketry"]); assert.equal(treeOf(world).goal, ""); assert.deepEqual(going(world), []);
  // Seven at once (the eighth of space's lines needs somebody to be there), and never two in a line.
  const all = ok(withAllLines(game(), true, when)); assert.equal(going(all).length, 4, "two lines have nothing without a need at first");
  let next = all, most = 0; for (let at = DAY, n = 0; n < 40; n += 1) { const to = addGameDays(at, 60); next = over(next, at, to).world; at = to; const lines = going(next).map((name) => TREE.find((one) => one.name === name).line); assert.equal(new Set(lines).size, lines.length); most = Math.max(most, lines.length); }
  assert.equal(most, 7);
});

test("a year in one go, in weeks and in 365 comes to the same, a laboratory opening off the Earth among it", () => {
  const lab = { on: DAY, bases: [{ id: "m", name: "Mars Base", place: "mars", since: DAY, left: DAY, people: 6, adds: [{ what: "lab", count: 1, left: DAY, on: "2017-09-20" }] }] };
  const start = ok(withAllLines(ok(withGoal(ok(withFound(game({ learning: 4, hisSpace: lab }), ["Star Map", "Domes", "Far Laboratories"], DAY)), "Torch Engine", when)), true, when));
  const whole = cut(start, 365, 365);
  for (const step of [1, 7, 30]) { const other = cut(start, 365, step); assert.deepEqual(treeOf(other.world), treeOf(whole.world)); assert.deepEqual(other.rows, whole.rows); }
  assert.ok(whole.rows.length > 4); assert.ok(paceOfLine(start, HIM, "Engines", "2017-10-01") > paceOfLine(start, HIM, "Engines", DAY) * 1.1);
});

test("how long it takes is the plan's sum, at his own pace", () => {
  // The plan's own sum (check_tree.py), with his pace going up as he finds more, day by day whole.
  const plan = (want) => {
    const left = new Set(want), done = new Map(), free = {}; let days = 0;
    while (left.size) {
      const pace = Math.min(2, 1 + 0.05 * done.size) * (done.has("Thinking Star") ? 3 : 1);
      for (const line of LINES) if (!free[line]) { const next = TREE.filter((one) => one.line === line && left.has(one.name) && one.needs.every((need) => done.has(need))).sort((a, b) => a.level - b.level)[0]; if (next) free[line] = { next, part: 0 }; }
      const wait = Math.min(...Object.values(free).filter(Boolean).map((one) => (daysOf(one.next) * (1 - one.part)) / (pace * (["Engines", "Industry"].includes(one.next.line) && done.has("Particle Ring") ? 1.25 : 1))));
      days += wait;
      for (const line of LINES) if (free[line]) { free[line].part += (wait * pace * (["Engines", "Industry"].includes(line) && done.has("Particle Ring") ? 1.25 : 1)) / daysOf(free[line].next); if (free[line].part > 1 - 1e-9) { done.set(free[line].next.name, days); left.delete(free[line].next.name); free[line] = null; } }
    }
    return done;
  };
  const all = TREE.filter((one) => one.side === "space" && !one.place), found = (world) => over(world, DAY, addGameDays(DAY, 1500000)).rows.filter((row) => !techNamed(row.id).step), sums = plan(all.map((one) => one.name)), rows = found(ok(withAllLines({ ...game(), builtInRules: FREE }, true, when))); assert.equal(rows.length, 75);
  // (Far Schools and the steps past a line's end make the rest a little quicker than that sum.)
  for (const row of rows) assert.ok(Math.abs(diffGameDays(DAY, row.on) / sums.get(row.id) - 1) < 0.05, `${row.id}: ${diffGameDays(DAY, row.on)} and ${sums.get(row.id)}`);
  // As he really is, his mind four times as quick and with a good laboratory, the whole of it is some two hundred years, and some hundred and fifty at full funding: the last ones come no sooner than their level says (dials.js).
  const him = { ...game({ learning: 4, labs: [{ name: "The Lab", field: "Craft", quality: 50 }] }), builtInRules: FREE }, years = (world) => diffGameDays(DAY, found(world).at(-1).on) / 365.25, plain = years(ok(withAllLines(him, true, when)));
  assert.ok(plain > 180 && plain < 300, plain); const quick = years(ok(withAllLines(ok(withFunding(him, "crash")), true, when))); assert.ok(quick > plain / 2 && quick < plain * 0.8, quick);
});

test("none comes sooner than its level says, however quick he is and whatever he spends", () => {
  const him = game({ learning: 1000, fortune: 1e15 }), every = ok(withAllLines(ok(withAllLines(ok(withFunding(him, "crash")), true, when)), true, when, "earth"));
  for (const { name } of treeOf(every).going) assert.equal(daysLeft(every, HIM, name, DAY), Math.ceil(leastOf(techNamed(name))), name);
  const { rows } = over(every, DAY, addGameDays(DAY, 3000)), on = (name) => rows.find((row) => row.id === name).on;
  for (const one of TREE.filter((each) => each.needs.length === 1 && rows.some((row) => row.id === each.name))) assert.ok(diffGameDays(on(one.needs[0]), on(one.name)) >= Math.floor(leastOf(one)), one.name);
  // He is told so: with all the money there is, and by a plain mind with the usual never.
  assert.ok(soonest(every, HIM, "Rocketry", DAY) && soonest(every, HIM, "Rocketry", DAY, "standard") && !soonest(game(), HIM, "Rocketry", DAY, "crash"));
  // And the lines don't all find something on one day.
  const first = EARTH_LINES.map((line) => on(techsOf(line)[0].name)); assert.equal(new Set(first).size, first.length);
});

test("what he could begin next is one in each line that stands idle, the lowest first, and none that waits for anything", () => {
  const next = (world) => nextOf(ageTechs(world), LINES.filter((line) => sideOf(line) === "space")).map((one) => one.name);
  assert.deepEqual(next(game()), ["Rocketry", "Life Support", "Small Satellites", "Great Telescope"]);
  const on = ok(withResearch(game(), "Rocketry", when)); assert.deepEqual(next(on), ["Life Support", "Small Satellites", "Great Telescope"]);
  assert.ok(next(withRest(on, "Rocketry").world).includes("Rocketry"), "one put aside comes first"); assert.ok(!next(ok(withFound(game(), ["Life Support"], DAY))).includes("Moon Bricks"), "nobody is on the Moon");
});

test("each of its own that makes research quicker does as it says", () => {
  const pace = (names, line = "Stars", world = game()) => paceOfLine(ok(withFound(world, names, DAY)), HIM, line, DAY), finds = (n) => Math.min(2, 1 + 0.05 * n);
  assert.equal(pace([]), 1); assert.equal(pace(["Thinking Star"]) / finds(1), 3); assert.equal(pace(["Particle Ring"], "Engines") / finds(1), 1.25); assert.equal(pace(["Particle Ring"], "Living") / finds(1), 1);
  const lab = (n) => game({ hisSpace: { on: DAY, bases: Array.from({ length: n }, (_, at) => ({ id: `b${at}`, name: `B${at}`, place: "moon", since: DAY, left: DAY, people: 6, adds: [{ what: "lab", count: 1, left: DAY, on: DAY }] })) } });
  assert.ok(Math.abs(pace(["Far Laboratories"], "Stars", lab(3)) / pace([], "Stars", lab(3)) - 1.05 * 1.3) < 1e-9); assert.ok(Math.abs(pace(["Far Laboratories"], "Stars", lab(14)) / pace([], "Stars", lab(14)) - 1.05 * 2) < 1e-9, "ten of them at the most");
});

test("his pace is the one Science gives him, in his best free laboratory", () => {
  const labs = [{ name: "Garage", field: "Craft", quality: 10 }, { name: "The Works", field: "Craft", quality: 40 }], him = game({ labs, learning: 4, tree: [{ name: "Steel", field: "Craft", tier: 1 }] });
  const science = paceOf(him.science, { tech: "Steel", lab: "The Works", funding: "standard" }, { world: him, player: HIM }), plain = 100 / normalizeScience(him.science).settings.baseDays[0];
  assert.ok(Math.abs(science.perDay / plain - hisPace(him, HIM)) < 0.01);
  const busy = { ...him, science: { ...him.science, research: [{ tech: "Steel", lab: "The Works", funding: "standard" }] } }; assert.ok(Math.abs(hisPace(busy, HIM) - (hisPace(him, HIM) * 1.1) / 1.4) < 1e-9);
});

test("one put aside keeps what is done, and money stopped stops nothing but the days", () => {
  let now = over(ok(withResearch(game(), "Small Satellites", when)), DAY, addGameDays(DAY, 90)).world; const done = treeOf(now).going[0].done; const share = 9000 / daysOf(techNamed("Small Satellites")); assert.ok(done > share - 2 && done < share + 2);
  const later = { date: addGameDays(DAY, 90) }; now = ok(withFound(now, ["Rocketry"], later.date)); now = ok(withResearch(now, "Orbital Works", later)); assert.equal(treeOf(now).goal, "Orbital Works", "it needs the other first"); assert.deepEqual(going(now), ["Small Satellites"]);
  const stopped = withRest(now, "Small Satellites").world; assert.deepEqual([going(stopped), treeOf(stopped).going[0].done, treeOf(stopped).goal], [[], done, ""]); assert.deepEqual(treePart.month(stopped), []);
  assert.equal(treeOf(ok(withResearch(stopped, "Small Satellites", later))).going[0].done, done);
  const none = ok(withFunding(now, "paused")); assert.deepEqual(treeOf(over(none, later.date, addGameDays(later.date, 400)).world).going, treeOf(none).going); assert.equal(daysLeft(none, HIM, "Small Satellites"), null); assert.ok(withFunding(now, "plenty").problem);
});

test("each costs what its level does, whatever his Science asks, and three times that at full speed", () => {
  const year = (name, funding) => Math.round(costOf(game(), name, funding) * 12);
  assert.deepEqual([year("Rocketry", "standard"), year("Domes", "crash"), year("The Far Door", "standard")], [COSTS[0], COSTS[2] * 3, COSTS[9]]);
  assert.deepEqual(treePart.month(ok(withResearch(game(), "Rocketry", when))), [{ key: "tree", name: "Space research", amount: -costOf(game(), "Rocketry"), waits: true }]);
});

test("the nine of today stay where they were found, and count as they did wherever he finds them", () => {
  const was = game({ found: ["Rocketry", "Small Satellites"] }), now = ok(withFound(game(), ["Rocketry", "Small Satellites"], "2017-01-01"));
  for (const world of [was, now]) { assert.equal(wayOf(world), "own"); assert.deepEqual([...foundBy(world)], ["Rocketry", "Small Satellites"]); assert.equal(status(world, "Reusable Rockets"), "open"); }
  const plain = techAtWork(game()).points.craft; assert.ok(techAtWork(now).points.craft > plain); const three = techAtWork(game({ found: ["Rocketry"] })).points.craft; assert.equal(techAtWork(ok(withFound(game(), ["Rocketry"], DAY))).points.craft, three);
  assert.deepEqual(techAtWork(ok(withFound(game(), ["Domes", "Star Map"], DAY))).points, techAtWork(game()).points, "the new ones do what they say, and no more");
  assert.equal(knows(now, "Rocketry", "2016-12-31"), false); assert.deepEqual(enginesOf(ok(withFound(game(), ["Ion Engine"], DAY))), ["rocket", "ion"]);
  assert.deepEqual(lifeGrown(game(), now).map((one) => one.why), ["Rocketry, found", "Small Satellites, found"]);
  // One his Science has under way goes on there, and is not begun twice.
  const under = { ...game(), science: applyScienceOps(game().science, [{ kind: "research", op: "start", fields: { tech: "Rocketry" } }], { date: DAY }).science }; assert.equal(status(under, "Rocketry"), "going"); assert.match(withResearch(under, "Rocketry", when).problem, /Science screen/); assert.deepEqual(going(ok(withGoal(under, "Reusable Rockets", when))), []);
  // And what his Advisor begins next on his own tree knows what he found here.
  const next = { ...now, science: applyScienceOps(now.science, [{ kind: "research", op: "start", fields: { tech: "Reusable Rockets" } }], { date: DAY }).science }, view = withKnownTechs(next.science, { world: next, player: HIM }); assert.ok(view.discoveries.some((one) => one.name === "Rocketry" && one.known)); assert.equal(normalizeScience(next.science).discoveries.length, 0);
});

test("the others are found here and nowhere else, and nobody is told of them", () => {
  const { science, notes } = applyScienceOps(game().science, [{ kind: "discovery", op: "add", fields: { name: "warp one", field: "Craft", tier: "7" } }, { kind: "manifest", op: "add", fields: { name: "The Far Door" } }, { kind: "steal", op: "add", fields: { name: "Domes" } }, { kind: "discovery", op: "add", fields: { name: "Rocketry", field: "Craft", tier: "3" } }], { date: DAY });
  assert.deepEqual(science.discoveries.map((one) => one.name), ["Rocketry"]); assert.equal(notes.filter((note) => note.startsWith("refused")).length, 3);
  // One of the same name that is on his own tree is a thing of its own, and is not this one.
  const shields = game({ tree: [{ name: "Shields", field: "Craft", tier: 2 }] }), his = { ...shields, science: applyScienceOps(shields.science, [{ kind: "discovery", op: "add", fields: { name: "Shields" } }], { date: DAY }).science }; assert.equal(his.science.discoveries.length, 1); assert.equal(knows(his, "Shields"), false);
  const far = ok(withGoal(ok(withFound(game(), ["Rocketry", "Domes", "Warp One"], DAY)), "The Far Door", when)); assert.equal(scienceSheetText(far.science, { secrets: true, world: far, player: HIM }), scienceSheetText(game().science, { secrets: true, world: game(), player: HIM }));
});

test("what is kept is put right as it is read, and a game without it has none", () => {
  assert.deepEqual(normalizeTree({ found: [{ name: "domes", on: DAY }, { name: "Domes", on: DAY }, { name: "Nonsense", on: DAY }], going: [{ name: "Domes", done: 5 }, { name: "Rocketry", since: DAY, done: 400 }, { name: "Ion Engine", since: DAY, done: 3 }], goal: "Domes", funding: "all of it" }),
    { found: [{ name: "Domes", on: DAY }], going: [{ name: "Rocketry", since: DAY, done: 100 }, { name: "Ion Engine", since: DAY, done: 3, rests: true }], goal: "", funding: "standard" });
  const old = game(); assert.equal(treePart.onDay(old, "2018-01-01", { from: DAY, player: HIM }).world, old); assert.equal(treePart.nextDay(undefined, DAY, treePart.begin(old, HIM, DAY)), "");
  assert.deepEqual(treePart.moved({}, ok(withGoal(game(), "Domes", when)).hisSpace.age), ["Space research: Domes is what you are after; Life Support begun"]);
});

test("worked out with all else he has in space, a year in one skip and in 365 costs the same to the penny", async () => {
  const { settleSpace, spaceMoved } = await import("../program.js"), { foundChanged } = await import("./whatHappened.js"), { spaceHolds } = await import("./credits.js");
  const world = { ...game({ learning: 4, hisSpace: { on: DAY, craft: [{ id: "a", name: "A", kind: "satellites", job: "internet", count: 5, to: "orbit", left: DAY, due: DAY }], age: { credits: 5e7 } } }), person: { home: "United Kingdom", stats: [{ key: "fortune", label: "Fortune", kind: "currency", decimals: 2, minimum: 0 }], values: { fortune: 5e10 } }, character: { settings: { fortuneStat: "fortune" }, powers: [{ name: "A quick mind", effects: "learning ×4", setting: "On" }] } };
  const start = ok(withAllLines(ok(withGoal(world, "Warp One", when)), true, when)), end = addGameDays(DAY, 365);
  const run = (step) => { let at = DAY, next = start; while (at < end) { const to = addGameDays(at, Math.min(step, diffGameDays(at, end))); next = settleSpace(next, HIM, at, to).world; at = to; } return next; };
  const [whole, days, weeks] = [365, 1, 9].map(run);
  for (const other of [days, weeks]) { assert.deepEqual(other.hisSpace.age, whole.hisSpace.age); assert.equal(spaceHolds(other, HIM), spaceHolds(whole, HIM)); }
  assert.ok(treeOf(whole).found.length > 5); assert.equal(ageOf(whole).unpaid, ""); assert.ok(foundChanged(start, whole, { from: DAY, to: end }).some((row) => row.startsWith("Rocketry: Your own rockets"))); assert.ok(spaceMoved(world.hisSpace, start.hisSpace).some((row) => row.startsWith("Space research: Warp One is what you are after; ")));
  const { hisSpace: _his, ...bare } = world; assert.equal(JSON.stringify(settleSpace(bare, HIM, DAY, end).world), JSON.stringify(bare));
});

test("with too little money research goes on for the days that are paid, and comes to the same in one skip as in 365", async () => {
  const { settleSpace } = await import("../program.js"), { spaceHolds } = await import("./credits.js");
  const craft = [{ id: "a", name: "A", kind: "satellites", job: "weather", count: 8, to: "orbit", left: DAY, due: DAY }], end = addGameDays(DAY, 730);
  const him = (fortune, up) => ({ ...game({ hisSpace: { on: DAY, craft: up, age: { credits: fortune / 1000 } } }), person: { home: "United Kingdom", stats: [{ key: "fortune", label: "Fortune", kind: "currency", decimals: 2, minimum: 0 }], values: { fortune } }, character: { settings: { fortuneStat: "fortune" } } });
  const run = (start, step) => { let at = DAY, next = start, unpaid = 0; while (at < end) { const to = addGameDays(at, Math.min(step, diffGameDays(at, end))), done = settleSpace(next, HIM, at, to); next = done.world; unpaid += done.unpaid; at = to; } return { next, unpaid }; };
  const part = (world) => treeOf(world).found.length * 100 + treeOf(world).going.reduce((sum, one) => sum + one.done, 0);
  const all = [[1e6, []], [5e6, craft], [1e10, craft]].map(([fortune, up]) => {
    const start = ok(withAllLines(ok(withGoal(him(fortune, up), "Warp One", when)), true, when)), [whole, days, weeks] = [730, 1, 9].map((step) => run(start, step));
    for (const other of [days, weeks]) { assert.deepEqual(other.next.hisSpace.age, whole.next.hisSpace.age); assert.equal(spaceHolds(other.next, HIM), spaceHolds(whole.next, HIM)); }
    assert.ok(spaceHolds(whole.next, HIM) >= 0); assert.equal(whole.unpaid, 0, "research nobody paid for is not owed"); return whole.next;
  });
  // It stands still when his credits have gone, however much his satellites earn him at home; and only with enough it goes on all the time.
  assert.ok(ageOf(all[0]).unpaid > DAY && spaceHolds(all[0], HIM) < standsStill(all[0], HIM).day); assert.ok(part(all[0]) > 0 && part(all[0]) < part(all[1]) && part(all[1]) < part(all[2])); assert.equal(ageOf(all[2]).unpaid, ""); assert.equal(standsStill(all[2], HIM), null);
  // It goes on from where it was the day he has money again.
  const paid = settleSpace(withAge(all[0], () => ({ credits: 1e6 })), HIM, end, addGameDays(end, 60)).world; assert.ok(part(paid) > part(all[0])); assert.equal(ageOf(paid).unpaid, "");
});
test("research he takes up without the money for a day of it stands still from that day on, and goes on once he has it", async () => {
  const { settleSpace } = await import("../program.js"), { spaceHolds } = await import("./credits.js");
  const him = (fortune) => ({ ...game({ hisSpace: { on: DAY, craft: [], age: { credits: fortune / 1000 } } }), person: { home: "United Kingdom", stats: [{ key: "fortune", label: "Fortune", kind: "currency", decimals: 2, minimum: 0 }], values: { fortune } }, character: { settings: { fortuneStat: "fortune" } } });
  const take = (world) => withHeldUp(world, ok(withResearch(world, "Rocketry", when)), HIM, DAY), done = (world) => treeOf(world).going[0].done, week = addGameDays(DAY, 7), after = (world) => settleSpace(world, HIM, DAY, week).world, rich = (world) => withAge(world, () => ({ credits: 1e5 }));
  const poor = take(him(2100)), late = after(poor); assert.equal(ageOf(poor).unpaid, DAY); assert.ok(standsStill(poor, HIM)); assert.equal(done(late), 0); assert.equal(spaceHolds(late, HIM), 2100);
  // Money the same day: it goes on as if he had had it when he pressed, and every day of it is paid.
  const had = after(take(him(1e8))), got = after(rich(poor)); assert.equal(standsStill(rich(poor), HIM), null); assert.equal(done(got), done(had)); assert.ok(done(had) > 0); assert.ok(spaceHolds(got, HIM) < spaceHolds(had, HIM));
  // Nothing else he does touches it, and one who has the money isn't held up.
  assert.equal(ageOf(take(him(1e8))).unpaid, ""); assert.equal(withHeldUp(poor, poor, HIM, DAY), poor);
});
test("research in space is paid in credits and research on the Earth at home, and neither stands still for want of the other's money", async () => {
  const { settleSpace } = await import("../program.js"), { creditsOf } = await import("./credits.js"), { fortuneOf } = await import("../purse.js"), week = addGameDays(DAY, 7);
  const him = (fortune, credits) => { const world = { ...game({ hisSpace: { on: DAY, craft: [], age: { credits } } }), person: { home: "United Kingdom", stats: [{ key: "fortune", label: "Fortune", kind: "currency", decimals: 2, minimum: 0 }], values: { fortune } }, character: { settings: { fortuneStat: "fortune" } } }; return withHeldUp(world, ok(withResearch(ok(withResearch(world, "Rocketry", when)), "Better Seeds", when)), HIM, DAY); };
  const done = (world) => Object.fromEntries(treeOf(world).going.map((one) => [one.name, one.done > 0])), after = (world) => settleSpace(world, HIM, DAY, week).world;
  const both = after(him(1e8, 1e5)), home = after(him(1e8, 0)), away = after(him(0, 1e5));
  assert.deepEqual([both, home, away].map(done), [{ Rocketry: true, "Better Seeds": true }, { Rocketry: false, "Better Seeds": true }, { Rocketry: true, "Better Seeds": false }]);
  assert.ok(fortuneOf(both, HIM) < 1e8 && creditsOf(both) < 1e5); assert.equal(creditsOf(home), 0); assert.equal(fortuneOf(away, HIM), 0); assert.equal(fortuneOf(home, HIM), fortuneOf(both, HIM));
  assert.ok(standsStill(home, HIM, "Rocketry") && !standsStill(home, HIM, "Better Seeds") && standsStill(away, HIM, "Better Seeds") && !standsStill(away, HIM, "Rocketry"));
  assert.deepEqual(treePart.month(both, DAY).map(({ name, home: its = false }) => [name, its]), [["Space research", false], ["Research on Earth", true]]);
});
