/*! Open Historia — tests: governors, and what they do by themselves © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
import assert from "node:assert/strict";
import test from "node:test";
import { addGameDays, diffGameDays } from "../../gameDates.js";
import { spaceTechNamed } from "../places.js";
import { settleSpace } from "../program.js";
import { spaceHolds } from "./credits.js";
import { choicesOf, withChoice } from "./choices.js";
import { chooses, colonyBy, roomOf } from "./colony.js";
import { GOVERNOR_DIALS } from "./dials.js";
import { flowOf, routesOf } from "./economy.js";
import { governorAt, holderOfPost, postOf, ruleAt } from "./governed.js";
import { governedReport, GOVERNORS, heldUp, nextLand, whoCanGovern, withGovernor, withRule } from "./governors.js";
import { localsAt } from "./locals.js";
import { ageOf, withAge } from "./record.js";
import { coloniesOf } from "./standing.js";
import { STARS, worldsRound } from "./stars.js";
import { TREE } from "./techs.js";

const HIM = "Zed Smith", DAY = "2040-01-02", when = { date: DAY };
const colony = (n, place, people, land = "", ...what) => ({ id: `colony-${n}`, name: `Home ${n}`, place, land, site: "", spot: { lng: 0, lat: 0 }, since: "2030-01-01", base: "", calling: "", people, got: 1, plots: what.map((one, at) => ({ at, what: one, since: "2030-01-01", on: "2030-06-01" })), next: [] });
const world = (colonies, { money = 4e12, finds = ["Domes"], ...age } = {}) => ({
  person: { home: "United Kingdom", stats: [{ key: "fortune", label: "Fortune", kind: "currency", decimals: 2, minimum: 0 }], values: { fortune: money } }, character: { settings: { fortuneStat: "fortune" } },
  circle: { people: [{ id: "p1", name: "Mia Reed", group: "circle" }, { id: "p2", name: "Amara Cole", group: "circle" }] }, science: { discoveries: ["Rocketry", "Life Support", "Living off the Land", "Fusion Engine", ...finds.filter((name) => spaceTechNamed(name))].map((name) => ({ name, date: "2020-01-01" })) },
  hisSpace: { on: DAY, site: { name: "Unst", lng: 0, lat: 60, own: true }, bases: [], age: { credits: money / 1000, on: DAY, colonies, tree: { found: finds.filter((name) => !spaceTechNamed(name)).map((name) => ({ name, on: "2021-01-01" })) }, ...age } },
});
const run = (from, end, step = 366, start = from.hisSpace.on) => { let next = from, at = start; while (at < end) { const day = addGameDays(at, Math.min(step, diffGameDays(at, end))); next = JSON.parse(JSON.stringify(settleSpace(next, HIM, at, day).world)); at = day; } return next; };
const ok = (done) => { assert.equal(done.problem, undefined); return done.world; };
const MARS = colony(1, "mars", 6e4, "", "homes", "farm", "power", "mine", "water", "homes"), MOON = colony(2, "moon", 5000, "", "homes", "farm", "power");

test("a world has one governor, a star and a sector one over it, and the nearest one counts", () => {
  const now = world([MARS, MOON]), one = ok(withGovernor(now, "mars", "p1", when)), two = ok(withGovernor(one, "s:sun", "robots", when));
  assert.equal(governorAt(two, "mars").name, "Mia Reed"); assert.ok(governorAt(two, "moon").ai); assert.equal(governorAt(one, "moon"), null); assert.equal(ruleAt(one, "moon").mode, "hand"); assert.equal(ruleAt(two, "moon").mode, "help");
  // A switch, a goal and a limit are the star's where the world has none of its own.
  const told = ok(withRule(two, "s:sun", { mode: "auto", goal: "money", spend: 5e6 }, when)); assert.deepEqual([ruleAt(told, "mars").mode, ruleAt(told, "mars").goal, ruleAt(told, "mars").spend, ruleAt(told, "mars").at.spend], ["auto", "money", 5e6, "s:sun"]);
  const own = ok(withRule(told, "mars", { mode: "hand" }, when)); assert.equal(ruleAt(own, "mars").mode, "hand"); assert.equal(ruleAt(own, "moon").mode, "auto"); assert.equal(ruleAt(ok(withRule(own, "mars", { mode: null }, when)), "mars").mode, "auto");
  assert.ok(withRule(now, "venus", { mode: "auto" }, when).problem); assert.ok(withRule(now, "mars", { mode: "wild" }, when).problem); assert.ok(withGovernor(now, "s:tau-ceti", "robots", when).problem);
});
test("somebody holds one post at a time; promoted after a year, they leave the old one empty and are the more loyal for it", () => {
  const start = ok(withGovernor(world([MARS, MOON]), "mars", "p1", when)), moved = ok(withGovernor(start, "moon", "p1", when)); assert.equal(postOf(moved, "mars").run, undefined); assert.equal(postOf(moved, "moon").run, "p1");
  const local = localsAt("mars", DAY)[0], theirs = ok(withGovernor(start, "mars", local.id, when)); assert.equal(governorAt(theirs, "mars").name, local.who.name);
  assert.ok(withGovernor(theirs, "s:sun", local.id, when).problem, "not before a year"); const later = { date: "2041-02-01" }, year = run(theirs, later.date);
  assert.equal(whoCanGovern(year, "s:sun", later.date)[0].id, local.id); const up = ok(withGovernor(year, "s:sun", local.id, later)); assert.equal(postOf(up, "mars").run, undefined); assert.equal(holderOfPost(up, "s:sun").name, local.who.name); assert.equal(postOf(up, "s:sun").loyal, Math.min(100, postOf(year, "mars").loyal + GOVERNOR_DIALS.raised));
  assert.ok(whoCanGovern(up, `r${1}`, later.date).every((one) => one.id !== "nobody"));
});
test("locals are the same whenever they are looked at, all grown up, and only where enough people live", () => {
  assert.deepEqual(localsAt("mars", "2040-01-02"), localsAt("mars", "2044-12-31")); assert.notDeepEqual(localsAt("mars", "2045-01-01"), localsAt("mars", DAY));
  for (const place of ["moon", "mars", ...STARS.slice(1, 20).map(({ key }) => worldsRound(key)[0].key)]) for (const { who } of localsAt(place, DAY)) { const age = 2040 - Number(who.born.slice(0, 4)); assert.ok(age >= 30 && age <= 56, who.born); }
  assert.ok(!whoCanGovern(world([colony(1, "mars", 40)]), "mars", DAY).some(({ from }) => from === "local")); assert.equal(whoCanGovern(world([MARS]), "mars", DAY).filter(({ from }) => from === "local").length, 3);
});
test("by hand nothing is done; help me does small things and asks; automatic keeps to its limits", () => {
  const start = ok(withGovernor(world([MARS], { money: 1.2e10 }), "mars", "robots", when)), after = (mode, more = {}) => run(ok(withRule(start, "mars", { mode, ...more }, when)), "2041-01-01"), many = (one) => colonyBy(one, "colony-1").plots.length;
  assert.equal(many(after("hand")), 6); assert.ok(many(after("auto")) > 8, String(many(after("auto")))); assert.equal(many(after("auto", { spend: 0 })), 6);
  const dear = ok(withRule(start, "mars", { mode: "help" }, when)), asked = run(dear, "2040-02-20"), wish = choicesOf(asked).open.find(({ what }) => what === "build"); assert.ok(wish, JSON.stringify(choicesOf(asked).open)); assert.match(wish.says, /^Your AI wants to build .+ in Home 1, for [\d.,]+m? cr$/);
  const yes = ok(withChoice(asked, HIM, wish.id, "yes", { date: "2040-02-20" })), no = ok(withChoice(asked, HIM, wish.id, "no", { date: "2040-02-20" })); assert.ok(postOf(yes, "mars").may > 0); assert.ok(many(run(yes, "2040-08-01")) > many(run(no, "2040-08-01")));
  assert.ok(!choicesOf(run(no, "2041-12-01", 60)).open.some(({ what }) => what === "build"), "a no stands for two years");
});
test("what is a large part of his money is asked each time and begun on a yes; what he can't pay is said on their card", () => {
  const few = (money, more = {}) => ok(withRule(ok(withGovernor(world([MARS], { money }), "mars", "robots", when)), "mars", { mode: "help", ...more }, when)), wishes = (one) => choicesOf(one).open.filter(({ what }) => what === "build"), many = (one) => colonyBy(one, "colony-1").plots.length;
  const rich = few(1.2e10), { cost } = wishes(run(rich, "2040-02-20"))[0], start = few(cost * 4), asked = run(start, "2040-02-20"), [wish] = wishes(asked); assert.ok(wish, "asked, though it is more than a tenth of what he holds"); assert.ok(wish.cost > spaceHolds(asked, HIM) / 10); assert.match(wish.more, /they ask you each time/);
  assert.match(heldUp(asked, HIM, "mars", "2040-02-20"), /^Next they want to build .+ in Home 1, for [\d.,]+m? cr\. They wait for your answer\.$/); assert.equal(many(asked), 6);
  const yes = ok(withChoice(asked, HIM, wish.id, "yes", { date: "2040-02-20" })); assert.equal(many(yes), 7); assert.ok(spaceHolds(yes, HIM) <= spaceHolds(asked, HIM) - wish.cost * 0.9); assert.equal(postOf(yes, "mars").may, undefined, "it is only that one");
  assert.ok(wishes(run(yes, "2040-04-20")).length, "and they come with the next"); const no = ok(withChoice(asked, HIM, wish.id, "no", { date: "2040-02-20" })); assert.equal(wishes(run(no, "2041-02-20")).length, 0); assert.match(heldUp(no, HIM, "mars", "2040-02-21"), /You said no when they asked\.$/);
  const poor = few(cost / 4), later = run(poor, "2040-02-20"); assert.equal(wishes(later).length, 0); assert.match(heldUp(later, HIM, "mars", "2040-02-20"), /You haven't the money for it now\.$/);
  const kept = few(cost * 4, { spend: 1000 }); assert.equal(wishes(run(kept, "2040-02-20")).length, 0); assert.match(heldUp(kept, HIM, "mars", DAY), /You let them spend 1 cr a month at most\.$/);
  assert.match(heldUp(ok(withRule(start, "mars", { mode: "auto" }, when)), HIM, "mars", DAY), /10% of your money at most on Automatic\.$/); assert.equal(heldUp(few(4e12), HIM, "mars", DAY), ""); assert.equal(heldUp(ok(withRule(start, "mars", { mode: "hand" }, when)), HIM, "mars", DAY), "");
});
test("with every plot built on, what runs short takes the place of what there is too much of, and nothing goes round in circles", () => {
  const full = (...what) => colony(1, "mars", 1010, "", ...what), pick = (one) => chooses(world([one]), one, DAY), plots = ["homes", "homes", "power", "power", "mine", "mine", "mine", "mine", "mine", "water"], hungry = pick(full(...plots));
  assert.deepEqual([hungry.what, hungry.why, hungry.instead], ["farm", "swap", "mine"]); assert.equal(plots[hungry.at], "mine");
  // Its last homes, power or anything else it lives by is never given up.
  assert.equal(pick(full("homes", "homes", "homes", "homes", "homes", "homes", "homes", "homes", "power", "water")), null);
  const later = run(ok(withRule(ok(withGovernor(world([full(...plots)], { money: 1e12 }), "mars", "robots", when)), "mars", { mode: "auto", more: 0 }, when)), "2043-01-01"), { people } = flowOf(later, colonyBy(later, "colony-1"), "2043-01-01"); assert.ok(people.made >= people.need, JSON.stringify(people));
});
test("a world is made green only by his own word", () => {
  const finds = ["Domes", "Air Makers", "Sky Mirrors", "Ice Steering", "First Green"], start = ok(withRule(ok(withGovernor(world([{ ...MARS, people: 9000 }], { finds }), "mars", "robots", when)), "mars", { mode: "auto", more: 0 }, when)), asked = run(start, "2042-01-01"), wish = choicesOf(asked).open.find(({ what }) => what === "green");
  assert.ok(!colonyBy(asked, "colony-1").plots.some(({ what }) => what === "air")); assert.equal(ageOf(asked).worlds.mars, undefined); assert.ok(wish);
  const yes = run(ok(withChoice(asked, HIM, wish.id, "yes", { date: "2042-01-01" })), "2044-01-01"); assert.ok(colonyBy(yes, "colony-1").plots.some(({ what }) => what === "air")); assert.ok(ageOf(yes).worlds.mars?.bars); assert.ok(!choicesOf(yes).open.some(({ what }) => what === "green"));
});
test("once enough people live there they go on to another land: by themselves on automatic, after a yes on help me", () => {
  const start = ok(withGovernor(world([{ ...MARS, people: 9e4 }], {}), "mars", "p1", when)), auto = run(ok(withRule(start, "mars", { mode: "auto", more: 1 }, when)), "2040-05-01"), all = coloniesOf(auto, "2040-05-01"); assert.equal(all.length, 2); assert.equal(postOf(auto, "mars").more, 0);
  assert.ok(all[1].people >= GOVERNOR_DIALS.go && all[1].land && all[1].name !== all[0].name); assert.ok(ageOf(auto).told.some((row) => row.what === "colony" && /Mia Reed began a colony on Mars/.test(row.says)));
  assert.equal(coloniesOf(run(auto, "2042-01-01"), "2042-01-01").length, 2, "no more than he allows"); assert.equal(nextLand(auto, "mars", "2040-05-01"), null);
  const asked = run(start, "2040-03-01"), wish = choicesOf(asked).open.find(({ what }) => what === "spread"); assert.ok(wish); assert.equal(coloniesOf(asked, "2040-03-01").length, 1); const yes = ok(withChoice(asked, HIM, wish.id, "yes", { date: "2040-03-01" })); assert.equal(coloniesOf(yes, "2040-03-01").length, 2);
  assert.equal(coloniesOf(yes, "2040-03-01").reduce((sum, one) => sum + one.people, 0), coloniesOf(asked, "2040-03-01").reduce((sum, one) => sum + one.people, 0), "nobody is made of nothing");
});
test("round another star a colony that goes on to another land stays one, with more room and more made", () => {
  const [near] = worldsRound("proxima-centauri"), finds = TREE.map(({ name }) => name).filter((name) => !["First Wormhole", "The Far Door"].includes(name)), start = ok(withRule(ok(withGovernor(world([colony(1, near.key, 9e4, "", "homes", "farm", "power")], { finds }), near.key, "robots", when)), near.key, { mode: "auto", more: 1 }, when)), done = run(start, "2041-06-01"), one = coloniesOf(done, "2041-06-01");
  assert.equal(one.length, 1); assert.equal(one[0].lands.length, 1); const bare = withAge(done, ({ colonies }) => ({ colonies: colonies.map(({ lands: _lands, ...all }) => all) })); assert.equal(roomOf(done, one[0], "2041-06-01"), 2 * roomOf(bare, colonyBy(bare, "colony-1"), "2041-06-01"));
  assert.ok(flowOf(done, one[0], "2041-06-01").people.made > flowOf(bare, colonyBy(bare, "colony-1"), "2041-06-01").people.made * 1.9); assert.equal(postOf(done, near.key).more, 0);
});
test("a star that runs short gets a route by itself, and none where he does it by hand", () => {
  const [near] = worldsRound("proxima-centauri"), finds = TREE.map(({ name }) => name).filter((name) => !["First Wormhole", "The Far Door"].includes(name)), farm = colony(2, "mars", 2e5, "", ...Array(12).fill("farm"), "power", "power", "homes"), dry = { ...colony(1, near.key, 3e5, "", "power", "homes", "homes"), since: "2039-06-01" };
  const start = world([dry, farm], { finds }), go = (mode) => run(ok(withRule(ok(withGovernor(start, near.key, "robots", when)), near.key, { mode, spend: 0 }, when)), "2041-01-01"); assert.ok(routesOf(go("auto")).some(({ from, to, line }) => from === "sun" && to === "proxima-centauri" && line === "people")); assert.equal(routesOf(go("hand")).length, 0);
});
test("a person makes more of what they are good at; an AI takes more power", () => {
  const now = world([MARS]), all = localsAt("mars", DAY).filter(({ who }) => who.good !== "money"), { id, who } = all[0], theirs = ok(withGovernor(now, "mars", id, when)), ai = ok(withGovernor(now, "mars", "robots", when)), of = (one) => flowOf(one, colonyBy(one, "colony-1"), DAY);
  assert.ok(of(theirs)[who.good].made > of(now)[who.good].made); assert.ok(of(ai).energy.need > of(now).energy.need);
});
test("a goal turns what they build", () => {
  const start = ok(withGovernor(world([{ ...MARS, people: 3e5 }]), "mars", "robots", when)), many = (goal, what) => colonyBy(run(ok(withRule(start, "mars", { mode: "auto", more: 0, goal }, when)), "2041-06-01"), "colony-1").plots.filter((one) => one.what === what).length;
  assert.ok(many("research", "lab") > many("money", "lab")); assert.ok(many("money", "works") > many("research", "works")); assert.ok(chooses(start, colonyBy(start, "colony-1"), DAY));
});
test("one who dies or grows old is followed by somebody else, and he is told", () => {
  const start = ok(withGovernor(world([MARS]), "mars", "p1", when)), dead = { ...start, circle: { people: start.circle.people.map((one) => (one.id === "p1" ? { ...one, status: "dead" } : one)) } }, next = run(dead, "2040-02-02"), now = governorAt(next, "mars"); assert.ok(now && now.run.startsWith("local:") && now.name); assert.ok(ageOf(next).told.some(({ what }) => what === "governor"));
  const old = withAge(start, () => ({ posts: { mars: { run: "local:mars:1990:1", since: "2020-01-01", who: { name: "Olga Bauer", good: "people", born: "1965-03-01" }, loyal: 60 } } })); assert.equal(governorAt(run(old, "2040-03-02"), "mars").name === "Olga Bauer", false);
});
test("loyalty grows by itself, falls with a no and with hunger, and he can still do as he likes", () => {
  const start = ok(withGovernor(world([MARS]), "mars", "p1", when)), was = postOf(start, "mars").loyal; assert.ok(postOf(run(start, "2040-12-02"), "mars").loyal > was);
  const left = withAge(ok(withRule(start, "mars", { mode: "hand" }, when)), () => ({ choices: { open: [{ id: "wish:build:mars:2039-01-01", kind: "wish", what: "build", on: "2039-01-01", about: "mars", name: "Mars", says: "x", cost: 1 }] } })); assert.equal(postOf(ok(withChoice(left, HIM, "wish:build:mars:2039-01-01", "no", when)), "mars").loyal, was - GOVERNOR_DIALS.refused); assert.ok(postOf(run(withAge(start, ({ colonies }) => ({ colonies: colonies.map((one) => ({ ...one, place: "p:tau-ceti:3", plots: [] })), posts: { "p:tau-ceti:3": { ...ageOf(start).posts.mars, mode: "hand" } } })), "2042-12-02"), "p:tau-ceti:3").loyal < was);
  assert.ok(ok(withGovernor(withAge(start, ({ posts }) => ({ posts: { mars: { ...posts.mars, loyal: 0 } } })), "mars", "robots", when)));
});
test("somebody who wants nothing for themselves never wants to rise, and is wholly his whatever happens", () => {
  const plain = world([{ ...MARS, hungry: "2039-06-01" }]), his = { ...plain, circle: { people: plain.circle.people.map((one) => ({ ...one, noWants: true })) } }, start = ok(withGovernor(his, "mars", "p1", when));
  assert.ok(whoCanGovern(his, "mars", DAY).filter(({ from }) => from === "known").every(({ keen }) => !keen)); assert.equal(holderOfPost(start, "mars").loyal, 100); assert.equal(holderOfPost(run(start, "2050-01-02"), "mars").loyal, 100);
});
test("two years in one skip and in many are the same, with everything automatic, and what changed is said", () => {
  const [near] = worldsRound("proxima-centauri"), finds = TREE.map(({ name }) => name).filter((name) => !["First Wormhole", "The Far Door", "Seed Ships"].includes(name)), start0 = world([{ ...MARS, people: 9e4 }, MOON, { ...colony(3, near.key, 7e4, "", "power", "homes"), since: "2039-06-01" }], { finds, money: 5e11 }), start = ok(withRule(ok(withGovernor(ok(withGovernor(start0, "s:sun", "p1", when)), near.key, "p2", when)), "s:sun", { mode: "auto", spend: 4e9 }, when)), end = "2042-01-20";
  const once = run(start, end, 1000), weeks = run(start, end, 7), odd = run(start, end, 41); assert.deepEqual(weeks.hisSpace, once.hisSpace); assert.deepEqual(odd.hisSpace, once.hisSpace);
  const said = GOVERNORS.moved(ageOf(start0), ageOf(start)); assert.ok(said.includes("Somebody new governs the Sun's worlds") && said.some((line) => /automatic/.test(line)) && said.some((line) => /4m cr a month/.test(line)), said.join(" | ")); assert.ok(governedReport(start, once, "mars").some((line) => /districts built/.test(line)));
});
