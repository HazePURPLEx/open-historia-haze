/*! Open Historia — what he tells the galaxy Advisor comes to what his buttons do © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
import assert from "node:assert/strict";
import test from "node:test";
import { undoRecordChange, withRecordChange } from "../../recordChanges.js";
import { normalizeSpace } from "../atWork.js";
import { spaceTechNamed } from "../places.js";
import { withBase } from "../program.js";
import { withAskAnswered } from "./asks.js";
import { withChoice } from "./choices.js";
import { withGovernor } from "./governors.js";
import { asColony, plotFor, colonyBy, withCalling, withColonyName, withDistrict, withSettlers } from "./colony.js";
import { GOODS_ORDERS } from "./goodsTold.js";
import { withFactionAnswer } from "./factions.js";
import { withFleet, withJoined, withOrder, withShips } from "./fleets.js";
import { greatIn, REGIONS, withDoor, withRegionName, withTowards } from "./galaxy.js";
import { withSeaName } from "./green.js";
import { withHim, withHimHome, withHisStay } from "./him.js";
import { ORDER_NAMES, readOrders, withOrders, withoutOrders } from "./orders.js";
import { withLissPresent, withLissTrade } from "./liss.js";
import { withKnown } from "./others.js";
import { withGiven } from "./programmes.js";
import { ageOf, withAge } from "./record.js";
import { SPACE_CLIMB } from "../../rules/numbers.js";
import { withSale } from "./sales.js";
import { withGate } from "./starMap.js";
import { TREE, withFunding, withResearch, withRest } from "./tree.js";

const HIM = "Zed Smith", DAY = "2034-03-02", when = { date: DAY, round: 3 }, LANDS = [["France", "France"], ["Japan", "Japan"], ["United Kingdom", "United Kingdom"]];
const GOODS = new Set(readOrders(GOODS_ORDERS).map(({ order }) => order)); // (goodsTold.test.js tries those.)
const LEFT = ["The Far Door", "Seed Ships", "A Thousand Doors", "Thinking Star", "Worldmaker"];
const his = (found = TREE.map(({ name }) => name).filter((name) => !LEFT.includes(name)), age = {}, money = 9e12) => ({
  person: { name: HIM, home: "United Kingdom", stats: [{ key: "fortune", label: "Fortune", kind: "currency", decimals: 2, minimum: 0 }], values: { fortune: money } },
  character: { settings: { fortuneStat: "fortune" } }, science: { discoveries: found.filter(spaceTechNamed).map((name) => ({ name, date: "2020-01-01" })) },
  circle: { people: [{ id: "person-1", name: "Amara Cole", born: "1996-04-01" }, { id: "person-2", name: "Mia Reed", born: "1995-04-01" }, { id: "person-3", name: "Mia Stone", born: "1994-04-01" }] },
  household: { contacts: ["Amara Cole", "Mia Reed", "Mia Stone"].map((name) => ({ name, adult: true })) },
  hisSpace: {
    on: DAY, site: { name: "Hackney Pad", lng: -0.05, lat: 51.55, own: true }, bases: [{ id: "moon-base", name: "Moon Base", place: "moon", site: "Shackleton Crater", left: "2025-06-01", since: "2025-06-04", people: 16, adds: [] }],
    age: { credits: money / 1000,
      tree: { found: found.filter((name) => !spaceTechNamed(name)).map((name) => ({ name, on: "2030-01-01" })) },
      colonies: [{ id: "colony-1", name: "Ares", place: "mars", since: "2028-01-01", people: 60000, plots: [{ at: 0, what: "shipyard", since: "2029-01-01", on: "2029-02-01" }] }, { id: "colony-2", name: "Haven", place: "p:tau-ceti:2", since: "2033-01-01", people: 60 }],
      fleets: [{ id: "fleet-1", name: "Red Sails", ships: { freighter: 12 }, at: "earth" }, { id: "fleet-2", name: "First Fleet", ships: { cruiser: 20, scout: 4, flagship: 1 }, at: "earth" }, { id: "fleet-3", name: "The Long Road", ships: { ark: 10 }, at: "earth" }, { id: "fleet-4", name: "The Seeders", ships: { builder: 12 }, at: "earth" }],
      worlds: { mars: { bars: [50, 60, 50, 10] } }, regions: { 1: { begun: "2033-01-01" } }, ...age,
    },
  },
});
// (Nothing has to be done out there first: each of those deleted on the Rules & AI page, deeds.js.)
const FREE = Object.fromEntries(SPACE_CLIMB.filter(({ id }) => !/-(least|days|works)-|door/.test(id)).map(({ id }) => [id, ""]));
const json = (value) => JSON.parse(JSON.stringify(value)), tell = (world, ...lines) => withOrders(world, HIM, lines.map((one) => `[SPACE] ${one}`).join("\n"), when, { countries: LANDS });
// Said comes to pressed: the same world, to the last figure.
const same = (world, line, press) => { const said = tell(world, line), pressed = press(world); assert.equal(pressed.problem, undefined, `${line}: ${pressed.problem}`); assert.equal(said.answers[0].done, true, `${line}: ${said.answers[0].says}`); assert.deepEqual(json(said.world), json(pressed.world), line); assert.notDeepEqual(json(said.world), json(world), `${line} did nothing`); return said.answers[0].says; };
const at = (world, id, change) => { const own = asColony(world, id, DAY); return change(own.world, own.id); };

test("every order said in chat comes to what its button does", () => {
  const world = { ...his(), builtInRules: FREE }, all = new Set(), one = (line, press, from = world) => { all.add(readOrders(`[SPACE] ${line}`)[0].order); return same(from, line, press); };
  assert.match(one("research | tech: The Far Door", (was) => withResearch(was, "The Far Door", when)), /The Far Door about \d+ \w+ \d{4}/);
  one("research | spend: full", (was) => withFunding(was, "crash")); one("research | tech: Seed Ships | spend: little", (was) => withResearch(withFunding(was, "low").world, "Seed Ships", when));
  const busy = withResearch(world, "Thinking Star", when).world; one("research | stop: Thinking Star", (was) => withRest(was, "Thinking Star"), busy);
  assert.match(one("build | what: Farm | where: Ares", (was) => at(was, "colony-1", (own, id) => withDistrict(own, HIM, { colony: id, at: plotFor(own, colonyBy(own, id), "farm", DAY), what: "farm" }, when))), /Ready on/);
  one("build | what: Homes | where: Moon Base", (was) => at(was, "moon-base", (own, id) => withDistrict(own, HIM, { colony: id, at: plotFor(own, colonyBy(own, id), "homes", DAY), what: "homes" }, when)));
  assert.match(one("build | what: Cruisers | count: 3 | where: Ares | for: First Fleet", (was) => withShips(was, HIM, { what: "cruiser", many: 3, at: "colony-1", fleet: "fleet-2" }, when)), /Finished on/);
  one("build | what: Freighter", (was) => withShips(was, HIM, { what: "freighter", many: 1 }, when)); one("build | what: gate | where: the Sun", (was) => withGate(was, HIM, "sun", when));
  const far = his(TREE.map(({ name }) => name).filter((name) => name !== "A Thousand Doors")); one("build | what: door | where: The Core 3", (was) => withDoor(was, HIM, 3, when), far);
  one("build | what: door | where: Crab Nebula", (was) => withDoor(was, HIM, REGIONS.findIndex(({ n }) => greatIn(n).some((each) => each.key === "crab")) + 1, when), far);
  one("settle | fleet: The Long Road | world: Proxima b", (was) => withOrder(was, HIM, "fleet-3", { do: "carry", from: "earth", to: "p:proxima-centauri:2" }, when));
  one("settle | world: Tau Ceti III | fleet: The Long Road", (was) => withOrder(was, HIM, "fleet-3", { do: "carry", from: "earth", to: "p:tau-ceti:3" }, when));
  one("settle | world: Venus", (was) => withBase(was, HIM, { place: "venus", land: "aphrodite", engine: "" }, when));
  one("people | to: Ares | count: 100", (was) => withSettlers(was, HIM, { colony: "colony-1", many: 100 }, when));
  one("calling | colony: Ares | for: factory", (was) => withCalling(was, "colony-1", "factory", when));
  one("run by | what: Ares | who: Amara", (was) => withGovernor(was, "mars", "person-1", when)); one("run by | what: First Fleet | who: Mia Reed", (was) => withFleet(was, HIM, { id: "fleet-2", lead: "person-2" }, when)); one("run by | what: The Core 1 | who: robots", (was) => withGovernor(was, "r1", "robots", when));
  one("green | world: Mars | fleet: The Seeders", (was) => withOrder(was, HIM, "fleet-4", { do: "green", to: "mars" }, when));
  one("fleet | name: Red Sails | do: trade | from: Ares | to: the Earth", (was) => withOrder(was, HIM, "fleet-1", { do: "trade", from: "colony-1", to: "earth" }, when)); one("fleet | name: First Fleet | do: guard | to: Japan", (was) => withOrder(was, HIM, "fleet-2", { do: "guard", to: "Japan" }, when));
  one("fleet | name: First Fleet | do: fight | to: France | war: yes", (was) => withOrder(was, HIM, "fleet-2", { do: "fight", to: "France", war: true }, when)); one("fleet | name: The Seeders | do: join | to: Red Sails", (was) => withJoined(was, HIM, { id: "fleet-4", into: "fleet-1" }, when));
  one("split | fleet: First Fleet | ships: 5 Cruisers, 1 Scout | call it: The Watch", (was) => withFleet(was, HIM, { from: "fleet-2", ships: { cruiser: 5, scout: 1 }, name: "The Watch" }, when));
  one("him | go: Ares | with: Amara and Mia Reed | stay: 30 days", (was) => withHim(was, { to: "colony-1", along: ["person-1", "person-2"], stay: 30 }, when)); one("him | go: the flagship | stay: live there", (was) => withHim(was, { to: "flagship", stay: "lives" }, when));
  const away = withAge(withHim(world, { to: "colony-1" }, when).world, (age) => ({ him: { ...age.him, left: "2034-02-01", due: "2034-02-02", there: true } })); one("him | go: home", (was) => withHimHome(was, when), away); one("him | go: Ares | stay: live there", (was) => withHisStay(was, { stay: "lives" }, when), away);
  one("spread | towards: the Eagle Nebula", (was) => withTowards(was, "eagle", when)); one("spread | towards: stop", (was) => withTowards(was, "stop", when)); one("spread | towards: The Core 12", (was) => withTowards(was, "r12", when)); one("spread | towards: everywhere", (was) => withTowards(was, "", when), withTowards(world, "stop", when).world);
  one("name | what: Ares | call it: New Hackney", (was) => withColonyName(was, "colony-1", "New Hackney", when)); one("name | what: Red Sails | call it: Blue Sails", (was) => withFleet(was, HIM, { id: "fleet-1", name: "Blue Sails" }, when)); one("name | what: the sea of Mars | call it: Amara's Sea", (was) => withSeaName(was, "mars", "Amara's Sea", when)); one("name | what: The Core 1 | call it: The Garden", (was) => withRegionName(was, 1, "The Garden", when));
  one("sell | what: power | to: Japan | count: 2", (was) => withSale(was, HIM, { country: "Japan", what: "power", many: 2 }, when)); one("give | tech: Orbital Dock | to: France", (was) => withGiven(was, "France", "Orbital Dock", when));
  const asked = withAge(world, () => ({ countries: { asks: [{ id: "ask:1", country: "Japan", kind: "ride", on: DAY }, { id: "ask:2", country: "France", kind: "power", on: DAY }] }, choices: { open: [{ id: "dig:1", kind: "dig", on: DAY, about: "colony-1", name: "Ares", finds: ["cave", "platinum"] }, { id: "sea:mars", kind: "sea", on: DAY, about: "mars", name: "Mars" }] } }));
  one("answer | to: Japan | say: for nothing", (was) => withAskAnswered(was, HIM, "ask:1", "give", when), asked); one("answer | to: France | say: yes", (was) => withAskAnswered(was, HIM, "ask:2", "sell", when), asked); one("answer | to: Ares | say: A seam of platinum", (was) => withChoice(was, HIM, "dig:1", "platinum", when), asked); one("name | what: the sea on Mars | call it: Amara's Sea", (was) => withChoice(was, HIM, "sea:mars", "Amara's Sea", when), asked);
  const asking = withAge(world, () => ({ factions: [{ id: "faction-1", kind: "city", name: "Ares", since: "2030-01-20", of: ["colony-1"], mood: 60, wants: "council", on: DAY }] })); one("faction | name: the people of Ares | do: refuse", (was) => withFactionAnswer(was, HIM, "faction-1", "no", when), asking);
  const met = withKnown(world, "liss", "met", DAY); one("liss | do: trade | want: building | give: people", (was) => withLissTrade(was, HIM, { want: "building", give: "people" }, when), met); one("liss | do: present", (was) => withLissPresent(was, HIM, when), met);
  assert.deepEqual([...all].sort(), ORDER_NAMES.filter((name) => !GOODS.has(name)).sort(), "every order there is was tried");
});

test("what can't be done is left, and says why in the game's own words", () => {
  const why = (line, says, world = his()) => { const { world: next, answers: [one] } = tell(world, line); assert.equal(one.done, false, line); assert.match(one.says, says); assert.equal(next, world, line); };
  why("research | tech: Time Travel", /no such technology/); why("research | tech: Ark Ships", /You have Ark Ships already/); why("build | what: Statue | where: Ares", /Statue is nothing that can be built/); why("build | what: door | where: The Core 3", /You need The Far Door first/);
  why("build | what: Cruiser | count: 5", /costs [\d,]+ cr/, his(undefined, {}, 1000)); why("settle | world: Nowhere", /no world called Nowhere/); why("settle | world: Nova Prime", /no world called Nova Prime/); why("calling | colony: Haven | for: factory", /town first/);
  why("run by | what: Ares | who: Mia", /More than one is called that: Mia Reed, Mia Stone/); why("run by | what: Ares | who: Zoe Kane", /no person who can called Zoe Kane/); why("fleet | name: First Fleet | do: fight | to: France", /You are at peace with France/); why("fleet | name: Red Sails | do: guard | to: Japan", /no Cruiser in it/);
  why("fleet | name: Blue Fleet | do: go | to: Mars", /no fleet called Blue Fleet/); why("spread | towards: Atlantis", /no region called Atlantis/); why("sell | what: power | to: Narnia", /no country called Narnia/); why("dance", /no such order/); why("name | what: the sea of the Moon | call it: X", /no sea there yet/); why("answer | to: Japan | say: yes", /Nothing from there/);
});

test("several lines are done one after another, each on what the last left, and one Undo takes all of it back", () => {
  const world = { ...his(), hisSpace: normalizeSpace(his().hisSpace) }, { world: next, answers } = tell(world, "build | what: Farm | where: Ares | count: 3", "fleet | name: Red Sails | do: trade | to: Ares", "fleet | name: Nobody's | do: go | to: Mars", "name | what: Red Sails | call it: Blue Sails", "fleet | name: Blue Sails | do: wait");
  assert.deepEqual(answers.map(({ done }) => done), [true, true, false, true, true]); assert.equal(ageOf(next).colonies[0].plots.length, 4); assert.equal(ageOf(next).fleets[0].name, "Blue Sails");
  const kept = withRecordChange(world, next, { id: "change-1", source: "Advisor (Galaxy)", date: DAY, round: 3, player: HIM }), back = undoRecordChange(kept, "change-1"); assert.equal(back.blocked || "", ""); assert.deepEqual(json(back.world.hisSpace), json(world.hisSpace)); assert.equal(back.world.person.values.fortune, world.person.values.fortune);
});

test("an Ark's colony has the name he gave it, and its world's without one", async () => {
  const { settleSpace } = await import("../program.js"), founded = (line) => { const { world } = tell(his(), line); return ageOf(settleSpace(world, HIM, DAY, "2036-01-01").world); };
  const own = founded("settle | world: Proxima b | call it: New Hackney"); assert.ok(own.colonies.some((one) => one.name === "New Hackney" && one.place === "p:proxima-centauri:2")); assert.ok(own.told.some(({ says }) => /people to Proxima Centauri b: New Hackney is a colony of yours now/.test(says)));
  assert.ok(founded("settle | world: Proxima b").colonies.some((one) => one.name === "Proxima Centauri b"));
});

test("only a line in its exact form is an order; the rest of a reply is left as it was written", () => {
  assert.deepEqual(readOrders("Send the Arks to Tau Ceti. [SPACE] him | go: Mars\nI would build a farm."), []); assert.deepEqual(readOrders("- [SPACE] Him | GO: <Mars>"), [{ line: "Him | GO: <Mars>", order: "him", said: { go: "Mars" } }]);
  assert.equal(withoutOrders("They leave today.\n[SPACE] him | go: Mars\n\nAnything else?"), "They leave today.\n\nAnything else?"); assert.equal(withoutOrders("They leave today.\n[SPA"), "They leave today.");
  assert.deepEqual(tell(his()).answers, []);
});
