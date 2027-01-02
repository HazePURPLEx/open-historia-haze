/*! Open Historia — what the player's powers do in space: tests © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// Run: node --test src/runtime/space/age/hisPowers.test.js
import assert from "node:assert/strict";
import fs from "node:fs";
import test from "node:test";
import { normalizeCharacter, powerLine } from "../../character.js";
import { addGameDays } from "../../gameDates.js";
import { applyPowerUse, powersLastBlock, powersSkipText, readPowerUse } from "../../powersInPlay.js";
import { isFull, powerInSpace, POWER_SPACE, spacePower } from "../../powerSpace.js";
import { undoRecordChange, withRecordChange } from "../../recordChanges.js";
import { normalizeSchedule } from "../../schedule.js";
import { settleSpace } from "../program.js";
import { bySum, forceOf } from "./battles.js";
import { withBought } from "./buying.js";
import { canHeal, crewBy, crewOf, forHire, helpOf, himAboard, withCrewHealed, withHired } from "./crewed.js";
import { himOn, himPart, wayFor, withHim, withHimHome } from "./him.js";
import { holdOf, withLoaded } from "./hold.js";
import { homeOf } from "./homes.js";
import { moodOf } from "./others.js";
import { boundFor, fliesRound, flownShip, shipIsAt, withOwnTrip } from "./pilot.js";
import { policeAt, withSearched } from "./police.js";
import { ageOf, withAge } from "./record.js";
import { shipStays, shipWithHim } from "./shipStays.js";
import { letsIn } from "./stations.js";
import { starOf } from "./stars.js";
import { cantTeleport, teleportTo, usedInSpace, withTeleport } from "./teleport.js";
import { heIsOn } from "./whereHe.js";
import { pricesOn, withPriceSet } from "./wanted.js";

const DAY = "2060-01-01", ME = "Zed Smith", RING = "other:carriers", when = { date: DAY, round: 1 };
const station = (id, name, owner, place, more = {}) => ({ id, name, size: "wheel", owner, place, since: "2050-01-01", people: 900, ...more });
// (No power goes by a name the code could know.)
const POWERS = { go: { name: "Stride", act: "go" }, heal: { name: "Warm Hands", act: "heal" }, face: { name: "Mask", act: "face" }, fly: { name: "Quick", space: "fly" }, mend: { name: "Tinker", act: "build" }, lead: { name: "Old Soldier", space: "lead" }, luck: { name: "Clover", space: "luck" }, liked: { name: "Glow", space: "liked" } };
const world = ({ has = [], off = false, rules = {}, him = null, been = { moon: "2050-01-01", mars: "2050-01-01" }, wearing = "", pilot = { ships: [{ id: "own-1", kind: "kestrel", on: DAY }], flies: "own-1" }, setting = "", ...age } = {}) => ({
  person: { home: "United Kingdom", stats: [{ key: "fortune", label: "Fortune", kind: "currency", decimals: 2, minimum: 0 }], values: { fortune: 1e9 } }, circle: { people: [] },
  character: normalizeCharacter({ settings: { fortuneStat: "fortune" }, identities: [{ id: "id-1", name: "Sam Grey" }], wearing, powers: has.map((kind) => ({ id: kind, ...POWERS[kind], settings: "Off, Low, Full", setting: off ? "Off" : setting || "Full" })) }), builtInRules: { "j-adrift": "", "j-search": "1", ...rules },
  science: { discoveries: ["Rocketry", "Reusable Rockets", "Life Support", "Nuclear Engine", "Fusion Engine"].map((name) => ({ name, date: "2020-01-01" })) },
  hisSpace: { on: DAY, bases: [], age: { credits: 1e9 / 1000,
    on: DAY, tree: { found: ["Living off the Land", "Orbital Dock", "Lift Engine", "Fusion Engine"].map((name) => ({ name, on: "2050-01-01" })) }, others: { carriers: { kind: "firm", name: "The Ring Company" } }, laws: { [RING]: ["weed"] },
    stations: [station("s1", "Redwater", RING, "mars"), station("s4", "Low Harbour", "you", "mars")], been, him, pilot, ...age,
  } },
});
const at = (place, more = {}) => ({ at: place, since: DAY, left: DAY, due: DAY, there: true, ...more }), go = (now, to, more = {}) => withTeleport(now, { to, ...more }, when, ME);
const run = (from, start, days, step = days) => { let next = from, day = start; for (let done = 0; done < days; done += step) { const to = addGameDays(day, Math.min(step, days - done)); next = JSON.parse(JSON.stringify(settleSpace(next, ME, day, to).world)); day = to; } return next; };

test("what a power does up there is picked on it, or goes by what it does on the Earth, and never by its name", () => {
  assert.equal(powerInSpace({ name: "Teleportation" }), "none"); assert.equal(powerInSpace({ name: "x", act: "go" }), "go"); assert.equal(powerInSpace({ act: "go", space: "none" }), "none"); assert.equal(powerInSpace({ act: "build" }), "mend"); assert.equal(powerInSpace({ act: "back" }), "none"); assert.equal(powerInSpace({ space: "nonsense" }), "none");
  assert.equal(spacePower({}, "go"), null); assert.equal(spacePower(world({ has: ["go"] }), "go").name, "Stride"); assert.equal(spacePower(world({ has: ["go"], off: true }), "go"), null); assert.ok(isFull({})); assert.ok(isFull({ settings: "Off, On", setting: "On" })); assert.ok(!isFull({ settings: "Off, Low, Full", setting: "Low" }));
  const kept = normalizeCharacter({ powers: [{ name: "A", space: "fly" }, { name: "B", space: "nonsense" }, { name: "C", space: "" }] }).powers; assert.deepEqual(kept.map(({ space }) => space), ["fly", undefined, undefined]); for (const { name } of Object.values(POWER_SPACE)) assert.ok(name);
});
test("the AI is told the same, word for word, with it as without it", () => {
  const bare = [{ name: "Stride", act: "go", always: true, does: "Moves at once.", every: 3 }, { name: "Glow", always: true, does: "Shines.", settings: "Off, Low, Full", setting: "Low" }, { name: "Clover", does: "Luck." }], with_ = bare.map((one, n) => ({ ...one, space: ["go", "liked", "luck"][n] }));
  const a = { powers: bare }, b = { powers: with_ }; for (const say of [(c) => powersLastBlock(c, { date: DAY }), (c) => powersSkipText(c, { date: DAY }), (c) => normalizeCharacter(c).powers.map((one) => powerLine(one, { date: DAY })).join("\n")]) { assert.ok(say(a)); assert.equal(say(b), say(a)); }
});
test("he is there the same day, from the Earth and back, and the calendar goes with him", () => {
  const now = world({ has: ["go"] }), there = go(now, "mars"); assert.equal(there.problem, undefined); assert.equal(heIsOn(there.world, DAY), "mars"); assert.equal(himOn(there.world, DAY).state, "there"); assert.match(normalizeSchedule(there.world.schedule).there[0].where, /Mars/);
  const moon = go(there.world, "moon").world; assert.equal(heIsOn(moon, DAY), "moon"); const home = go(moon, "earth").world; assert.equal(himOn(home, DAY), null); assert.equal(heIsOn(home, DAY), "earth"); assert.ok(!normalizeSchedule(home.schedule).there?.some((one) => !one.until || one.until >= DAY));
  assert.match(go(home, "earth").problem, /on the Earth/); assert.match(go(moon, "moon").problem, /there already/); assert.match(go(now, "nowhere").problem, /any more/);
  assert.equal(heIsOn(go(now, "s4").world, DAY), "mars"); assert.equal(himOn(go(now, "s4").world, DAY).at, "s4");
});
test("without the power, or with it switched off, there is no such way", () => {
  for (const now of [world(), world({ has: ["go"], off: true })]) { assert.match(go(now, "mars").problem, /no power/); assert.equal(teleportTo(now, "mars", DAY), ""); assert.equal(teleportTo({ ...now, hisSpace: go(world({ has: ["go"] }), "mars").world.hisSpace }, "orbit", DAY), ""); }
  const now = world({ has: ["go"] }); assert.equal(teleportTo(now, "mars", DAY), "mars"); assert.equal(teleportTo(now, "orbit", DAY), ""); assert.equal(teleportTo(go(now, "mars").world, "orbit", DAY), "earth"); assert.equal(teleportTo(now, "mars", DAY, { to: "s4" }), "s4");
});
test("only where he has stood before, unless that rule is deleted", () => {
  const now = world({ has: ["go"] }); assert.match(cantTeleport(now, "venus", DAY), /haven't stood on Venus/); assert.equal(teleportTo(now, "venus", DAY), ""); const free = world({ has: ["go"], rules: { "h-been": "" } }), there = go(free, "venus"); assert.equal(there.problem, undefined); assert.equal(ageOf(there.world).been.venus, DAY);
  assert.match(cantTeleport(world({ has: ["go"], been: { mars: "2061-01-01" } }), "mars", DAY), /haven't stood/);
});
test("a station that wouldn't let him in doesn't by this way either", () => {
  const now = withPriceSet(world({ has: ["go"] }), RING, "found", DAY).world; assert.match(go(now, "s1").problem, /price on your head/); assert.equal(go(world({ has: ["go", "face"], wearing: "id-1" }), "s1").problem, undefined);
});
test("his own ship stays where it was, is his again as he comes back to it, and comes along if that rule is deleted", () => {
  const now = world({ has: ["go"], him: at("mars") }); assert.equal(fliesRound(now, DAY), "mars"); const moon = go(now, "moon").world;
  assert.ok(!shipWithHim(moon, DAY)); assert.equal(shipIsAt(moon, DAY), "mars"); assert.equal(fliesRound(moon, DAY), ""); assert.match(withOwnTrip(moon, "earth", when).problem, /ship isn't here/); assert.match(wayFor(moon, "mars", DAY).problem, /ship isn't here/);
  // On to a third world it stays where it is, and is there when he is back.
  const home = go(moon, "earth").world; assert.equal(shipIsAt(home, DAY), "mars"); assert.equal(shipStays(home).place, "mars"); const back = go(home, "mars").world; assert.ok(shipWithHim(back, DAY)); assert.equal(fliesRound(back, DAY), "mars");
  // He flies off in it: it is with him from then on.
  const off = withOwnTrip(back, "moon", when); assert.equal(off.problem, undefined); assert.equal(shipStays(off.world), null); assert.equal(ageOf(off.world).pilot.ships.length, 1);
  const homeward = withHimHome(back, when).world; assert.equal(shipStays(homeward), null); assert.equal(boundFor(homeward, DAY), "earth");
  const free = go(world({ has: ["go"], him: at("mars"), rules: { "h-ship": "" } }), "moon").world; assert.equal(shipStays(free), null); assert.equal(fliesRound(free, DAY), "moon");
  // The same world: it was there all along. And a home he never has to leave by ship is always there.
  assert.equal(shipStays(go(world({ has: ["go"], him: at("mars") }), "s4").world), null); assert.equal(himOn(withHimHome(moon, when).world, addGameDays(DAY, 4000)), null);
});
test("from a ship under way he is gone as well, and it flies on to where it was bound", () => {
  const flies = withOwnTrip(world({ has: ["go"] }), "mars", when), { due } = himOn(flies.world, DAY); assert.ok(due > DAY); const moon = go(flies.world, "moon").world; assert.deepEqual(shipStays(moon), { place: "mars", due }); assert.equal(shipIsAt(moon, DAY), ""); assert.equal(shipIsAt(moon, due), "mars");
  const early = go(moon, "mars").world; assert.ok(!shipWithHim(early, DAY)); assert.ok(shipWithHim(early, due)); assert.equal(fliesRound(early, due), "mars");
});
test("what he can't do without his ship he can't: buying loads; and nobody looks through one that isn't there", () => {
  const now = withLoaded(world({ has: ["go"], him: at("moon") }), { key: "weed", many: 3, from: "x" }).world, there = go(now, "s1").world; assert.equal(holdOf(there).length, 1); assert.equal(withSearched(there, "s1", DAY).found, null); assert.equal(policeAt(there, "s1", DAY).has, "");
  assert.match(withBought(there, { at: "s4", key: "food", many: 1 }, when).problem, /ship isn't here|sells that/); assert.ok(withSearched({ ...now, hisSpace: withHim(now, { to: "moon" }, when).world.hisSpace }, "s1", DAY).found);
});
test("whoever is with him comes, and nobody else unless he picks them", () => {
  const people = [{ id: "ann", name: "Ann Lee", status: "active", group: "circle", born: "2030-01-01" }], now = { ...world({ has: ["go"], him: at("mars", { with: ["ann"] }) }), circle: { people } }; assert.deepEqual(ageOf(go(now, "moon").world).him.with, ["ann"]); assert.equal(ageOf(go(now, "moon", { along: [] }).world).him.with, undefined);
  assert.match(go(now, "moon", { along: ["nobody"] }).problem, /chose can come/);
});
test("used in words it takes him to a world by its name, and says why where it can't; other words are as they were", () => {
  const now = world({ has: ["go", "heal"] }), used = (from, text) => { const use = readPowerUse(text, from.character); return usedInSpace(applyPowerUse(from, use, { date: DAY }).world, use, when, ME); };
  const mars = used(now, "POWER > Stride: to Mars").world; assert.equal(heIsOn(mars, DAY), "mars"); assert.deepEqual(normalizeSchedule(mars.schedule).away, []); assert.equal(himOn(used(now, "POWER > Stride: Low Harbour").world, DAY).at, "s4"); assert.equal(heIsOn(used(now, "POWER > Stride: to the Moon").world, DAY), "moon");
  assert.match(used(now, "POWER > Stride: to Venus").problem, /haven't stood/); assert.equal(used(now, "POWER > Stride: to the roof of the Shard"), null); assert.equal(used(now, "POWER > Stride: a bar called Mars, in Leeds"), null); assert.equal(used(now, "POWER > Stride: home"), null); assert.equal(himOn(used(mars, "POWER > Stride: home").world, DAY), null);
  assert.equal(used(now, "POWER > Warm Hands: Mars"), null);
});
const manned = (now) => forHire(now, "earth", DAY, { many: 4 }).reduce((next, one) => withHired(next, "own-1", one, when).world, now), hurt = (now, much) => withAge(now, ({ names }) => ({ names: names.map((one) => ({ ...one, crew: { ...one.crew, hurt: much } })) }));
test("somebody hurt in his crew is well again, pressed or in words", () => {
  const now = hurt(manned(world({ has: ["heal"] })), 60), [one] = crewOf(now, "own-1"); assert.ok(canHeal(now, one)); const well = withCrewHealed(now, one.id, when).world; assert.equal(crewBy(well, one.id).hurt, 0); assert.deepEqual(crewOf(well, "own-1").slice(1), crewOf(now, "own-1").slice(1)); assert.match(withCrewHealed(well, one.id, when).problem, /aren't hurt/);
  const use = readPowerUse(`POWER > Warm Hands: ${one.name}`, now.character); assert.equal(crewBy(usedInSpace(now, use, when, ME).world, one.id).hurt, 0);
  const off = { ...now, character: world({ has: ["heal"], off: true }).character }; assert.ok(!canHeal(off, one)); assert.ok(withCrewHealed(off, one.id, when).problem);
});
test("he counts as crew aboard the ship he flies, and on no other", () => {
  const two = { ships: [{ id: "own-1", kind: "kestrel", on: DAY }, { id: "own-2", kind: "bastion", on: DAY }], flies: "own-1" }, none = helpOf(world({ pilot: two }), "own-1"); assert.deepEqual(none, { turn: 1, aim: 1, mend: 1, heal: 1 });
  const now = world({ has: ["fly", "mend"], pilot: two }), adds = helpOf(now, "own-1"); assert.deepEqual([adds.turn, adds.aim, adds.mend, adds.heal], [1.2, 1.25, 2, 1]); assert.deepEqual(helpOf(now, "own-2"), none); assert.deepEqual(himAboard(now, "own-1").map(({ job }) => job), ["pilot", "gunner", "engineer"]);
  assert.deepEqual(helpOf(world({ has: ["fly", "mend"], off: true, pilot: two }), "own-1"), none); assert.deepEqual(helpOf(world({ has: ["fly", "mend"], pilot: two, rules: { "h-skill": "" } }), "own-1"), none); assert.equal(helpOf(world({ has: ["fly"], pilot: two, rules: { "h-skill": "50" } }), "own-1").turn, 1.1);
  const crew = manned(world({ pilot: two })); assert.ok(helpOf({ ...crew, character: now.character }, "own-1").turn > helpOf(crew, "own-1").turn);
});
test("fleets do more harm beside him, and no more than under an admiral who is better", () => {
  const fleet = { id: "f1", name: "First", ships: { cruiser: 4 } }, guns = (now, beside) => forceOf(now, [fleet], DAY, { beside }).guns, now = world({ has: ["lead"] }); assert.equal(guns(now, false), 1); assert.equal(guns(now, true), 1.15); assert.equal(guns(world(), true), 1); assert.equal(guns(world({ has: ["lead"], off: true }), true), 1);
  assert.equal(guns(world({ has: ["lead"], rules: { "h-lead": "" } }), true), 1); assert.equal(guns(world({ has: ["lead"], rules: { "h-lead": "40" } }), true), 1.4);
});
test("chance is never against him in a battle by sum, and is as it was for everybody else", () => {
  const side = (party, many) => ({ party, name: party, ships: { cruiser: many }, mends: true, lead: "cruiser" }), even = [side("you", 10), side("other:x", 10)], seeds = Array.from({ length: 200 }, (_, n) => `s${n}`), won = (now, sides) => seeds.filter((seed) => bySum(now, sides, seed).won === "you").length;
  assert.equal(won(world({ has: ["luck"] }), even), 200); assert.ok(won(world(), even) > 60 && won(world(), even) < 140); assert.equal(won(world({ has: ["luck"], off: true }), even), won(world(), even)); assert.equal(won(world({ has: ["luck"] }), [side("you", 1), side("other:x", 10)]), 0);
});
test("police look through his ship half as often with luck, and never if that is deleted", () => {
  const rules = { "j-search": "3" }, over = (now) => withLoaded({ ...now, hisSpace: withHim(now, { to: "s1" }, when).world.hisSpace }, { key: "weed", many: 3, from: "x" }).world; assert.equal(policeAt(over(world({ rules })), "s1", DAY).oneIn, 3); assert.equal(policeAt(over(world({ has: ["luck"], rules })), "s1", DAY).oneIn, 6);
  assert.equal(policeAt(over(world({ has: ["luck"], rules: { ...rules, "h-police": "" } })), "s1", DAY), null); assert.equal(policeAt(over(world({ has: ["luck"], rules: { ...rules, "h-police": "0" } })), "s1", DAY).oneIn, 3);
});
test("with another face he is let in anywhere and has no price on his head, but they still take the loads", () => {
  const priced = (now) => withPriceSet(now, RING, "found", DAY).world, own = priced(world({ has: ["face"] })), other = priced(world({ has: ["face"], wearing: "id-1" })); assert.equal(letsIn(own, "s1", DAY).in, false); assert.equal(letsIn(other, "s1", DAY).in, true); assert.equal(letsIn(priced(world({ wearing: "id-1" })), "s1", DAY).in, false); assert.equal(letsIn(priced(world({ has: ["face"], off: true, wearing: "id-1" })), "s1", DAY).in, false);
  const bring = (more) => withLoaded(world({ him: at("s1"), wearing: "id-1", has: ["face"], ...more }), { key: "weed", many: 3, from: "x" }).world, caught = withSearched(bring(), "s1", DAY); assert.equal(caught.found.length, 1); assert.equal(holdOf(caught.world).length, 0); assert.equal(pricesOn(caught.world, DAY).length, 0);
  assert.equal(pricesOn(withSearched(bring({ wearing: "" }), "s1", DAY).world, DAY).length, 1); const safe = bring({ rules: { "h-loads": "" } }); assert.equal(withSearched(safe, "s1", DAY).found, null); assert.equal(policeAt(safe, "s1", DAY).has, "");
});
test("a people thinks better of him once he comes himself, once at a time, by how high the power is set", () => {
  const home = homeOf("liss"), met = { liss: { kind: "power", knows: "met", seen: "2055-01-01", met: "2055-01-01", marks: [] } }, base = { been: { [home]: "2055-01-01", mars: "2050-01-01" }, others: met }, mood = (now, day = DAY) => moodOf(now, "liss", day).reasons.find(({ kind }) => kind === "liked")?.worth || 0; assert.ok(starOf(home));
  const come = (more) => go(world({ has: ["go", "liked"], ...base, ...more }), home).world, full = come(); assert.equal(mood(full), 5); assert.equal(mood(go(go(full, "mars").world, home).world), 5); assert.equal(mood(full, "2064-12-31"), 5); assert.equal(mood(full, "2065-01-02"), 0);
  assert.equal(mood(come({ setting: "Low" })), 2); assert.equal(mood(come({ has: ["go"] })), 0); assert.equal(mood(come({ rules: { "h-liked-years": "" } }), "2160-01-01"), 5); assert.equal(mood(come({ rules: { "h-liked": "" } })), 0); assert.equal(mood(go(world({ has: ["go", "liked"], ...base }), "mars").world), 0);
});
test("one skip is as many short ones, and Undo gives everything back", () => {
  const now = JSON.parse(JSON.stringify(go(world({ has: Object.keys(POWERS), him: at("mars") }), "moon").world)); assert.deepEqual(run(now, DAY, 400).hisSpace, run(now, DAY, 400, 1).hisSpace);
  const was = JSON.parse(JSON.stringify(world({ has: ["go"] }))), next = withRecordChange(was, go(was, "mars").world, { source: "You (Space)", date: DAY, round: 1, player: ME }), [{ id }] = next.recordChanges || next.changes || []; const back = undoRecordChange(next, id).world; assert.deepEqual(ageOf(back), ageOf(was)); assert.deepEqual(normalizeSchedule(back.schedule), normalizeSchedule(was.schedule)); assert.equal(himOn(back, DAY), null);
});
test("the game's own scenario says what its powers do up there", () => {
  const find = (one) => (!one || typeof one !== "object" ? null : Array.isArray(one.powers) && one.powers[0]?.does ? one.powers : Object.values(one).reduce((had, each) => had || find(each), null)), read = (name) => new Map(find(JSON.parse(fs.readFileSync(new URL(`../../../../server/seed/bundled/${name}/scenario.json`, import.meta.url), "utf8"))).map((one) => [one.name, powerInSpace(one)]));
  const his = read("rise-to-power"); assert.deepEqual(["Teleportation", "Mend", "New Face", "Kinetic Engine", "Master Roboticist", "Past Lives", "Fortune Thread", "Magnetism"].map((name) => his.get(name)), ["go", "heal", "face", "fly", "mend", "lead", "luck", "liked"]); assert.deepEqual(["Shield", "Lightning", "Slow Time", "Null-Gravity Aura"].map((name) => his.get(name)), ["bubble", "leaps", "slows", "floats"]); assert.equal([...his.values()].filter((kind) => kind !== "none").length, 12);
});

test("the change says where he is: home after a power took him there from his way out, and still on the Earth where a journey was only planned", () => {
  const now = world({ has: ["go"] }), off = withHim(now, { to: "mars", stay: "open" }, when), next = { date: addGameDays(DAY, 1), round: 2 }; assert.equal(off.problem, undefined); assert.equal(himOn(off.world, next.date).state, "going");
  const home = withTeleport(off.world, { to: "earth" }, next, ME); assert.equal(home.problem, undefined); assert.deepEqual(himPart.moved(ageOf(off.world), ageOf(home.world)), ["You are home on the Earth"]);
  assert.deepEqual(himPart.moved(ageOf(off.world), ageOf(withAge(off.world, () => ({ him: null })))), ["You stay on the Earth"]);
});
