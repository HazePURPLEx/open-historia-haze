/*! Open Historia — tests: a ship's crew as the game keeps it © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
import assert from "node:assert/strict";
import test from "node:test";
import { spaceHolds } from "./credits.js";
import { normalizeCircle } from "../../circle.js";
import { addGameDays, diffGameDays } from "../../gameDates.js";
import { settleSpace, spaceMoved } from "../program.js";
import { crewBy, crewGone, crewLine, crewOf, forHire, helpOf, hisCrew, shipCalled, wagesOf, withCrewLetGo, withCrewMet, withCrewMoved, withCrewUpToDate, withHired } from "./crewed.js";
import { withBattle } from "./battles.js";
import { everNamed, namesNow } from "./named.js";
import { asksOfNames, noRoom } from "./names.js";
import { withShipBought } from "./pilot.js";
import { ageOf, withAge } from "./record.js";
import { spaceLine } from "./spaceLine.js";

const HIM = "Zed Smith", DAY = "2036-01-02", when = (date) => ({ date, round: 1 });
const game = (rules = {}, fortune = 4e8) => ({
  person: { home: "United Kingdom", stats: [{ key: "fortune", label: "Fortune", kind: "currency", decimals: 2, minimum: 0 }], values: { fortune } },
  character: { settings: { fortuneStat: "fortune" }, born: "1990-01-01" }, builtInRules: rules, circle: { people: [] },
  hisSpace: { on: DAY, site: { name: "Unst", lng: 0, lat: 60, own: true }, bases: [], age: { credits: fortune / 1000, on: DAY, pilot: { ships: [{ id: "own-1", kind: "bastion", on: DAY }, { id: "own-2", kind: "kestrel", on: DAY }], flies: "own-1" } } },
});
const run = (from, start, end, step = 9999) => { let next = from, at = start; while (at < end) { const day = addGameDays(at, Math.min(step, diffGameDays(at, end))); next = settleSpace(next, HIM, at, day).world; at = day; } return next; };
const manned = (world = game(), many = 4, ship = "own-1") => forHire(world, "earth", DAY, { many }).reduce((next, one) => withHired(next, ship, one, when(DAY)).world, world);
const think = (world, loyal, more = {}) => withAge(world, (age) => ({ names: age.names.map((one) => ({ ...one, loyal, crew: { ...one.crew, ...more } })) }));
const fight = (world, row) => withAge(world, (age) => ({ battles: [...age.battles, { id: `battle-${age.battles.length + 1}`, on: DAY, sides: [{ party: "you", vessels: ["own-1"] }, { party: "other:band" }], won: "you", how: "won", flew: true, hit: { hard: 0, where: [] }, ...row }] }));

test("anybody can be hired, as many as he likes, for nothing but their wages, and they aren't offered twice", () => {
  const world = manned(game(), 12); assert.equal(crewOf(world, "own-1").length, 12); assert.equal(spaceHolds(world, HIM), 4e8); assert.equal(crewOf(world, "own-1").filter(({ job }) => job === "pilot").length, 3); assert.ok(helpOf(world, "own-1").turn > 1); assert.deepEqual(helpOf(world, "own-2"), { turn: 1, aim: 1, mend: 1, heal: 1 });
  assert.equal(forHire(world, "earth", DAY, { many: 12 }).length, 0); assert.ok(forHire(world, "earth", DAY, { from: 12 }).length >= 3); assert.ok(withHired(world, "own-9", forHire(world, "earth", DAY, { from: 12 })[0], when(DAY)).problem); assert.ok(forHire(world, "earth", DAY, { from: 12 }).every(({ drawn, born, from }) => ["her", "him"].includes(drawn) && born && from));
});
test("they are no admirals: they take none of their room, ask for nothing, and the AI's line of facts hasn't them", () => { const world = manned(game(), 12); assert.equal(everNamed(world).length, 0); assert.equal(noRoom(world, DAY), ""); assert.equal(asksOfNames(world, HIM, "2046-02-10").length, 0); assert.equal(namesNow(world).length, 0); const later = run(think(world, 100), DAY, "2036-06-01"); for (const { name } of hisCrew(later)) assert.ok(!spaceLine(later, later, { from: DAY, to: "2036-06-01" })?.includes?.(name)); });
test("wages are paid on the 1st, and who can't be paid thinks the worse of him", () => {
  const world = think(manned(), 60), later = run(world, DAY, "2036-02-01"); assert.equal(spaceHolds(world, HIM) - spaceHolds(later, HIM), wagesOf(world)); assert.ok(hisCrew(later).every(({ loyal }) => loyal === 60));
  const poor = run(think(manned(game({}, 100)), 100), DAY, "2036-02-01"); assert.ok(hisCrew(poor).every(({ loyal, why }) => loyal === 85 && why.at(-1).key === "unpaid")); assert.equal(spaceHolds(poor, HIM), 100);
});
test("two years are the same in one skip and in many", () => { const world = manned(game({}, 9e5), 8), a = run(world, DAY, "2038-01-02"), b = run(world, DAY, "2038-01-02", 7), c = run(world, DAY, "2038-01-02", 1); for (const other of [b, c]) { assert.deepEqual(ageOf(other).names, ageOf(a).names); assert.deepEqual(ageOf(other).pilot, ageOf(a).pilot); assert.equal(spaceHolds(other, HIM), spaceHolds(a, HIM)); } });
test("a fight is gone through once, by those who were there", () => {
  const world = fight(withCrewMoved(manned(), hisCrew(manned())[0].id, "own-2", when(DAY)).world, {}), now = withCrewUpToDate(world, DAY).world; assert.equal(crewOf(now, "own-1").length, 3); assert.ok(crewOf(now, "own-1").every(({ why }) => why[0].key === "wins")); assert.equal(crewOf(now, "own-2")[0].why.length, 0);
  assert.deepEqual(ageOf(withCrewUpToDate(now, DAY).world).names, ageOf(now).names); assert.deepEqual(ageOf(run(world, DAY, "2036-01-05")).names, ageOf(run(now, DAY, "2036-01-05")).names); assert.equal(hisCrew(withHired(now, "own-1", forHire(now, "mars", DAY)[0], when(DAY)).world).at(-1).why.length, 0);
});
test("a battle he flew in himself, as battles.js writes it down, is gone through by those in the ship he flew", () => {
  const world = manned(), side = (party) => ({ party, name: "Them", ships: {}, downed: {} }), fought = (won, how, hard) => withBattle(world, HIM, { fight: { what: "raid", id: "raid-1", star: "sol", place: "mars", at: "Mars", fleets: [] }, result: { sides: [side("you"), side("other:band")], won, how, hit: { hard, where: hard ? ["bridge", "guns"] : [] } }, ship: "own-1" }, DAY).world;
  assert.ok(crewOf(withCrewUpToDate(fought("you", "won", 0), DAY).world, "own-1").every(({ why }) => why[0].key === "wins"));
  const { world: hit, rows } = withCrewUpToDate(fought("other:band", "beaten", 100), DAY); assert.ok(hisCrew(hit).some(({ hurt }) => hurt > 0)); assert.ok(rows.some(({ says }) => / was hurt when your ship was hit$/.test(says)));
});
test("whoever is hurt can die when the ship is hit again, for good, and their card says so", () => {
  let world = think(manned(), 60, { hurt: 100 }); world = withCrewMet(world, hisCrew(world)[1].id, DAY).world; const met = hisCrew(world).find(({ circle }) => circle); assert.ok(met); let n = 0;
  while (hisCrew(world).some(({ id }) => id === met.id) && n < 40) { world = withCrewUpToDate(fight(world, { hit: { hard: 90, where: ["bridge"] } }), DAY).world; n += 1; } assert.equal(crewGone(world).find(({ id }) => id === met.id).end, "died"); assert.equal(normalizeCircle(world.circle).people.find(({ id }) => id === met.circle).status, "dead"); assert.equal(crewBy(world, met.id), null);
});
test("a finished job is known to those aboard, once", () => { const world = withAge(manned(), () => ({ jobs: [{ id: "job:a", on: DAY, state: "done", by: "you", marks: ["bounty"] }, { id: "job:b", on: DAY, state: "taken", by: "you", marks: [] }] })), now = withCrewUpToDate(world, DAY).world; assert.ok(hisCrew(now).every(({ skill, id }) => skill > hisCrew(world).find((one) => one.id === id).skill)); assert.deepEqual(ageOf(withCrewUpToDate(now, DAY).world).names, ageOf(now).names); });
test("a mutiny takes the ship and those who rose, and a ship he buys afterwards is another one", () => {
  let found = null; for (let n = 0; n < 60 && !found; n += 1) { const world = think(manned(game({ "s-turns": "100" }), 4 + n), 1), later = run(world, DAY, "2036-02-01"); if (ageOf(later).vessels.length) found = later; }
  assert.ok(found); const [ship] = ageOf(found).vessels; assert.equal(ship.name, "Bastion"); assert.match(ship.party, /^person:/); assert.ok(crewOf(found, ship.id).length >= 2); assert.ok(helpOf(found, ship.id)); assert.equal(shipCalled(found, ship.id), "Bastion"); assert.deepEqual(ageOf(found).pilot.ships.map(({ id }) => id), ["own-2"]); assert.equal(ageOf(found).pilot.flies, "own-2");
  const bought = withShipBought(found, HIM, "bastion", when("2036-02-02")); assert.ok(!["own-1", "own-2"].includes(bought.id), bought.problem); assert.ok(hisCrew(found).every((one) => one.ship === ""));
});
test("he can let them go, and the history of changes says who came and went", () => { const world = game(), next = manned(world, 1), [one] = hisCrew(next), gone = withCrewLetGo(next, one.id, when(DAY)).world; assert.equal(hisCrew(gone).length, 0); assert.ok(spaceMoved(world.hisSpace, next.hisSpace).some((line) => line.includes(`${one.name} comes aboard`))); assert.ok(spaceMoved(next.hisSpace, gone.hisSpace).some((line) => line.includes("no longer in your crew"))); assert.equal(crewLine(gone, one.name, HIM), ""); assert.match(crewLine(next, one.name, HIM), /aboard Zed Smith's ship, the Bastion, since January 2036/); });
