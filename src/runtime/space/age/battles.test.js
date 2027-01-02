/*! Open Historia — battles in space, and what comes of them: tests © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
import assert from "node:assert/strict";
import test from "node:test";
import { spaceHolds } from "./credits.js";
import { addGameDays } from "../../gameDates.js";
import { settleSpace } from "../program.js";
import { withAlways } from "./always.js";
import { fightsHere, foeOf, oddsSaid, strengthOf, whoCouldGo, withFought, withPiratesAt } from "./bands.js";
import { bandOf, battlesOf, broughtBy, bySum, drawnSides, forceOf, forceSaid, hisAt, lastFoughtAt, realResult, withBattle, worthOf } from "./battles.js";
import { choicesOf, withChoice } from "./choices.js";
import { fleetsOf, withOrder } from "./fleets.js";
import { galaxyPrompt } from "./galaxyAdvisor.js";
import { himOn } from "./him.js";
import { legendOf } from "./legendKept.js";
import { fliesRound, withOwnTrip, withShipBought } from "./pilot.js";
import { haulOf } from "./pirates.js";
import { ageOf } from "./record.js";
import { worldsRound } from "./stars.js";

const DAY = "2060-01-01", HIM = "Zed Smith", FAR = worldsRound("tau-ceti")[0].key, LAIR = worldsRound("yz-ceti")[0].key;
const plots = (...what) => what.map((one, at) => ({ at, what: one, since: "2029-01-01", on: "2029-06-01" }));
const colony = (n, place, people, ...what) => ({ id: `colony-${n}`, name: `Home ${n}`, place, site: "", spot: { lng: 0, lat: 0 }, since: "2050-01-01", base: "", run: "", calling: "", own: true, people, plots: plots(...what), next: [], got: 1 });
const fleet = (n, ships, order = null, at = "earth") => ({ id: `fleet-${n}`, name: `Fleet ${n}`, ships, at, ...(order ? { order } : {}) });
const world = ({ money = 1e13, finds = [], rules, ...age } = {}) => ({
  person: { name: HIM, home: "United Kingdom", stats: [{ key: "fortune", label: "Fortune", kind: "currency", decimals: 2, minimum: 0 }], values: { fortune: money } }, character: { settings: { fortuneStat: "fortune" }, builds: [], identities: [], businesses: [], movements: [] }, ventures: { ventures: [] }, schedule: { entries: [], plans: [] },
  science: { discoveries: ["Rocketry", "Reusable Rockets", "Life Support", "Living off the Land", "Nuclear Engine", "Fusion Engine"].map((name) => ({ name, date: "2020-01-01" })) }, ...(rules ? { builtInRules: rules } : {}),
  hisSpace: { on: DAY, site: { name: "Unst", lng: 0, lat: 60, own: true }, bases: [], age: { credits: money / 1000, on: DAY, colonies: [colony(1, "moon", 6e4, "mine", "mine", "mine", "power", "farm"), colony(2, FAR, 2000, "homes")], tree: { found: ["Life Support", "Living off the Land", "Orbital Dock", "Lift Engine", "Fusion Engine", "Cruisers", "Antimatter Engine", "Warp Three", ...finds].map((name) => ({ name, on: "2050-01-01" })) }, ...age } },
});
const run = (from, start, days, step = days) => { let next = from, at = start; for (let done = 0; done < days; done += step) { const to = addGameDays(at, Math.min(step, days - done)); next = JSON.parse(JSON.stringify(settleSpace(next, HIM, at, to).world)); at = to; } return next; };
const trading = fleet(1, { freighter: 4 }, { do: "trade", from: "earth", to: "colony-2" }), told = (now, what) => ageOf(now).told.filter((row) => row.what === what), when = (date) => ({ date, round: 1, player: HIM });
const lair = (more) => ({ since: "2059-01-01", warned: DAY, found: DAY, base: "yz-ceti", ...more });
// The first day on which he is asked about a raid.
const asked = (from) => { let now = from, on = DAY; for (let n = 0; n < 60; n += 1) { const to = addGameDays(on, 32).replace(/\d\d$/, "01"); now = JSON.parse(JSON.stringify(settleSpace(now, HIM, on, to).world)); on = to; const one = choicesOf(now).open.find(({ kind }) => kind === "raid"); if (one) return { now, on, one }; } return assert.fail("no raid"); };

test("a band is made up to its strength, and the stronger of two sides wins", () => {
  for (const strength of [4, 8, 14, 27, 60, 110, 400]) { const { ships, lead } = bandOf(strength); assert.ok(Math.abs(worthOf({ ships }) - strength) < 1, `${strength}`); assert.ok(ships[lead] > 0); }
  assert.equal(forceSaid({ raider: 8, gunboat: 1 }), "1 gunboat and 8 raiders"); assert.equal(forceSaid({ cruiser: 2, fighter: 6 }), "2 Cruisers and 6 fighters");
  const now = world(), one = { party: "you", name: "A", mends: true, ...forceOf(now, [fleet(2, { cruiser: 1 })], DAY) }, few = { party: "other:pirates", name: "Pirates", ...bandOf(8) }, many = { ...few, ...bandOf(60) }; assert.deepEqual(one.ships, { cruiser: 1, fighter: 3 });
  assert.equal(bySum(now, [one, few], "a").won, "you"); assert.equal(bySum(now, [one, many], "a").won, "other:pirates"); assert.deepEqual(bySum(now, [one, many], "a").sides[0].downed, { cruiser: 1, fighter: 3 }); assert.deepEqual(bySum(now, [one, few], "a"), bySum(now, [one, few], "a"));
  assert.equal(oddsSaid(one, few), "Far stronger than they are"); assert.equal(oddsSaid(one, many), "Far weaker than they are"); assert.ok(worthOf(forceOf(world({ finds: ["Star Lances"] }), [fleet(2, { cruiser: 1 })], DAY)) > worthOf(one));
});

test("a battle too large to draw is drawn with fewer ships, and what came of it is for all of them", () => {
  const sides = [{ party: "you", ships: { cruiser: 40, fighter: 120 } }, { party: "other:pirates", ships: { raider: 30, warship: 2 }, lead: "warship" }], { sides: drawn, each } = drawnSides(sides); assert.ok(each > 1); assert.ok(drawn[0].ships.cruiser <= 14 && drawn[1].ships.warship === 1);
  const real = realResult({ won: "you", how: "won", sides: [{ ships: drawn[0].ships, downed: { cruiser: 2 }, fled: 0 }, { ships: drawn[1].ships, downed: drawn[1].ships, fled: 0 }] }, sides, each); assert.deepEqual(real.sides[1].downed, { raider: 30, warship: 2 }); assert.ok(real.sides[0].downed.cruiser >= 5 && real.sides[0].downed.cruiser <= 7);
  const small = sides.map((one) => ({ ...one, ships: { cruiser: 1 } })); assert.equal(drawnSides(small).sides, small);
});

test("his warships that are beaten are back in their fleet once they are mended, and try again", () => {
  const at = world({ fleets: [trading, fleet(2, { cruiser: 1 }, null, LAIR)], pirates: lair({ since: "2000-01-01" }) }), now = run(at, DAY, 3), [battle] = battlesOf(now); assert.equal(battle.won, "other:pirates"); assert.equal(battle.flew, false); assert.ok(ageOf(now).pirates.base);
  assert.match(told(now, "battle")[0].says, /^Fleet 2 lost to the pirates at their base, at YZ Ceti\. They try again once their ships are mended$/); const beaten = fleetsOf(now).find(({ id }) => id === "fleet-2"); assert.equal(beaten.ships.cruiser || 0, 0);
  assert.equal(battlesOf(run(now, ageOf(now).on, 27)).length, 1); const later = run(now, ageOf(now).on, 40); assert.equal(battlesOf(later).length, 2); assert.ok(strengthOf(later, "pirates", "base", ageOf(later).on) < strengthOf(at, "pirates", "base", DAY));
  assert.deepEqual(run(at, DAY, 60, 1).hisSpace, run(at, DAY, 60).hisSpace);
  // Enough of them take it.
  const enough = run(world({ fleets: [trading, fleet(2, { cruiser: 9 }, null, LAIR)], pirates: lair({ since: "2000-01-01" }) }), DAY, 3); assert.equal(battlesOf(enough)[0].won, "you"); assert.ok(battlesOf(enough)[0].money > 0); assert.match(told(enough, "pirates").at(-1).says, /^Fleet 2 took the pirates' base/); assert.equal(ageOf(enough).pirates.base, undefined);
});

test("a month before they come for a road that nobody guards he is asked, and time stops for it", () => {
  const { now, on, one } = asked(world({ fleets: [trading, fleet(2, { cruiser: 1 })], pirates: lair() })); assert.equal(one.stops, true); assert.equal(one.by, addGameDays(on, 32).replace(/\d\d$/, "01")); assert.match(one.says, /^Pirates are making for the road from the Sun to Tau Ceti$/);
  const could = whoCouldGo(now, HIM, one.about, one.by, on); assert.deepEqual(could.fleets.map(({ id }) => id), ["fleet-2"]); assert.equal(could.him, null);
  const sent = withChoice(now, HIM, one.id, "send:fleet-2", when(on)); assert.equal(sent.problem, undefined); assert.equal(choicesOf(sent.world).open.some(({ kind }) => kind === "raid"), false);
  const after = run(sent.world, on, 40), [battle] = battlesOf(after); assert.equal(battle.won, "you"); assert.equal(battle.on, one.by); assert.equal(battle.for.what, "raid"); assert.ok(!told(after, "pirates").some((row) => row.on === one.by && row.says.includes("took its load"))); assert.equal(ageOf(after).pirates.meet, undefined);
  assert.deepEqual(run(sent.world, on, 40, 1).hisSpace, after.hisSpace);
  // Left alone it goes as it always did.
  const left = run(withChoice(now, HIM, one.id, "leave", when(on)).world, on, 40); assert.ok(told(left, "pirates").some((row) => row.on === one.by && row.says.includes("took its load"))); assert.equal(battlesOf(left).length, 0);
  assert.ok(withChoice(now, HIM, one.id, "lead:fleet-2", when(on)).problem);
});

test("what he always answers is done without asking, nothing is asked where nobody could be there, and the warning can be deleted", () => {
  const fleets = [trading, fleet(2, { cruiser: 1 }), fleet(3, { cruiser: 4 })], base = world({ fleets, pirates: lair() }), sends = run(withAlways(base, "raid", "send", when(DAY)).world, DAY, 2000); assert.ok(battlesOf(sends).length > 0); assert.equal(choicesOf(sends).open.some(({ kind }) => kind === "raid"), false); assert.ok(battlesOf(sends).every(({ won }) => won === "you"));
  const quiet = (one) => { const now = run(one, DAY, 2000); assert.equal(choicesOf(now).open.filter(({ kind }) => kind === "raid").length + told(now, "battle").length, 0); assert.ok(told(now, "pirates").some(({ says }) => says.includes("took its load"))); };
  quiet(world({ fleets: [trading], pirates: lair() })); quiet({ ...base, builtInRules: { "b-alarm": "" } });
});

test("he goes there himself, they wait for him, and what he flies is written down once", () => {
  const bought = withShipBought(world({ fleets: [trading, fleet(2, { cruiser: 1 }, null, LAIR)], pirates: lair() }), HIM, "kestrel", when(DAY)).world, gone = withOwnTrip(bought, LAIR, when(DAY)); assert.equal(gone.problem, undefined);
  assert.ok(hisAt(gone.world, "yz-ceti", DAY)); const there = run(gone.world, DAY, 60), on = ageOf(there).on; assert.equal(battlesOf(there).length, 0); assert.equal(fliesRound(there, on), LAIR);
  const [fight] = fightsHere(there, on); assert.equal(fight.kind, "base"); assert.deepEqual(fight.fleets, ["fleet-2"]); assert.deepEqual(fight.sides[1].ships, foeOf(there, "pirates", "base", on).ships);
  const ends = (won, how, down = {}) => ({ won, how, seconds: 60, his: 3, hit: { hard: how === "beaten" ? 100 : 20, where: ["guns"] }, sides: [{ party: "you", name: "", ships: fight.sides[0].ships, downed: down, fled: 0 }, { party: "other:pirates", name: "Pirates", ships: fight.sides[1].ships, downed: won === "you" ? fight.sides[1].ships : {}, fled: 0 }] });
  const win = withFought(there, HIM, { fight, result: ends("you", "won"), ship: "own-1" }, on); assert.ok(win.won); assert.match(win.row.says, /^You and Fleet 2 took the pirates' base/); assert.equal(win.battle.flew, true); assert.ok(spaceHolds(win.world, HIM) > spaceHolds(there, HIM)); assert.equal(ageOf(win.world).battles.length, 1); assert.deepEqual(fightsHere(win.world, on), []);
  // With his own ship down his fleet fights on by itself; he wakes at the nearest place that lets him in, and nothing else of his is gone.
  const down = ends("you", "beaten"); assert.equal(down.how, "beaten"); assert.equal(down.won, "you"); const lost = withFought(there, HIM, { fight, result: down, ship: "own-1" }, on); assert.equal(lost.wakes.key, "colony-2"); assert.equal(himOn(lost.world, on).state, "there"); assert.equal(ageOf(lost.world).him.at, "colony-2"); assert.equal(ageOf(lost.world).pilot.ships.length, 1);
  const alone = ends("", "beaten", fight.sides[0].ships); assert.match(withFought(there, HIM, { fight, result: alone, ship: "own-1" }, on).row.says, /lost to the pirates at their base/);
});

test("he leads a fleet against a raid: they are there together, and in time", () => {
  const bought = withShipBought(world({ fleets: [trading, fleet(2, { cruiser: 1 })], pirates: lair() }), HIM, "kestrel", when(DAY)).world, { now, on, one } = asked(bought); assert.ok(whoCouldGo(now, HIM, one.about, one.by, on).him);
  const led = withChoice(now, HIM, one.id, "lead:fleet-2", when(on)); assert.equal(led.problem, undefined); const { due } = ageOf(led.world).him; assert.ok(due < one.by); let there = led.world, day = on; while (day < due) { const to = addGameDays(day, 1); there = settleSpace(there, HIM, day, to).world; day = to; }
  const [fight] = fightsHere(there, day); assert.equal(fight.kind, "raid"); assert.deepEqual(fight.fleets, ["fleet-2"]); assert.equal(strengthOf(there, "pirates", "raid", day), worthOf(fight.sides[1]));
});

test("pirates are weaker for what they lost, stronger the longer they are left, and Dev mode puts them at a star", () => {
  const now = world({ pirates: lair() }), hurt = world({ pirates: lair({ hurt: { on: DAY, worth: 4 } }) }); assert.equal(strengthOf(now, "pirates", "raid", DAY) - strengthOf(hurt, "pirates", "raid", DAY), 4); assert.ok(strengthOf(now, "pirates", "raid", "2070-01-01") > strengthOf(now, "pirates", "raid", DAY));
  const put = withPiratesAt(world(), "yz-ceti", DAY).world; assert.equal(ageOf(put).pirates.base, "yz-ceti"); assert.ok(withPiratesAt(world(), "sun", DAY).problem); assert.ok(withOrder(put, HIM, "fleet-9", { do: "home" }, when(DAY)).problem);
});

test("the Advisor is told nothing of a battle, nor of pirates on their way", () => {
  const { now, on } = asked(world({ fleets: [trading, fleet(2, { cruiser: 3 })], pirates: lair() })), age = now.hisSpace.age, plain = { ...now, hisSpace: { ...now.hisSpace, age: { ...age, told: age.told.filter(({ what }) => what !== "battle"), choices: { ...age.choices, open: age.choices.open.filter(({ kind }) => kind !== "raid") } } } };
  assert.ok(told(now, "battle").length); assert.equal(JSON.stringify(galaxyPrompt(now, HIM, on, "What is new?")), JSON.stringify(galaxyPrompt(plain, HIM, on, "What is new?")));
});

test("whoever ended the pirates is told at their star, by all their names, with all it brought", () => {
  const fleets = [trading, fleet(2, { cruiser: 4 }, null, LAIR), fleet(3, { cruiser: 4 }, null, LAIR), fleet(4, { cruiser: 4 }, null, LAIR)], start = world({ fleets, pirates: lair({ took: { money: 4e8 } }) }), had = spaceHolds(start, HIM), now = run(start, DAY, 3), { on } = ageOf(now), [battle] = battlesOf(now), one = lastFoughtAt(now, "yz-ceti", on);
  assert.equal(battle.stores, haulOf({ money: 4e8 })); assert.ok(battle.money > 0); assert.equal(one.brought, battle.money + battle.stores); assert.equal(broughtBy(battle), one.brought); assert.ok(had);
  assert.match(one.says, /^Fleet 2, Fleet 3 and Fleet 4 took the pirates' base at YZ Ceti, and [\d,]+ cr /); assert.equal(lastFoughtAt(now, "tau-ceti", on), null); assert.equal(lastFoughtAt(start, "yz-ceti", DAY), null);
  assert.equal(legendOf(now).find(({ what }) => what === "saved").says, "Fleet 2, Fleet 3 and Fleet 4 took the pirates' base at YZ Ceti");
  // One they lost is told there too, and brought nothing.
  const lost = run(world({ fleets: [trading, fleet(2, { cruiser: 1 }, null, LAIR)], pirates: lair({ since: "2000-01-01" }) }), DAY, 3), told_ = lastFoughtAt(lost, "yz-ceti", ageOf(lost).on); assert.match(told_.says, /^Fleet 2 lost to the pirates/); assert.equal(told_.brought, 0);
});
test("he leaves it to his fleet: nobody wakes anywhere, and they bring home some of what fell once he was gone", () => {
  const sides = [{ party: "you", name: "Fleet 2", ships: { cruiser: 1 }, mends: true }, { party: "other:pirates", name: "Pirates", ships: { gunboat: 4 }, lead: "gunboat" }], start = world({ fleets: [fleet(2, { cruiser: 1 }, null, LAIR)], pirates: lair() }), fight = { what: "war", id: "x", star: "yz-ceti", place: LAIR, at: "YZ Ceti", sides, fleets: ["fleet-2"] };
  const left = (alone) => withBattle(start, HIM, { fight, ship: "own-1", result: { won: "you", how: "won", seconds: 60, his: 1, left: true, alone: [{}, alone], hit: { hard: 10, where: ["guns"] }, sides: [{ party: "you", name: "Fleet 2", ships: { cruiser: 1 }, downed: {}, fled: 0 }, { party: "other:pirates", name: "Pirates", ships: { gunboat: 4 }, downed: { gunboat: 4 }, fled: 0 }] } }, DAY);
  const all = left({ gunboat: 4 }); assert.equal(all.wakes, null); assert.equal(all.row.won, "you"); assert.equal(all.row.flew, true); assert.ok(all.row.share); assert.equal(left({}).row.share, undefined);
});
