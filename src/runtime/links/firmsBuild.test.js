import test from "node:test"; import assert from "node:assert/strict";
import { normalizeCharacter } from "../character.js"; import { elsewhereOf } from "../elsewhere.js"; import { normalizeVentures } from "../ventures.js"; import { priceOf, satellitesUp, withBase, withSatellites } from "../space/program.js";
import { buildersDo, builtFor, payBuilders } from "./firmsBuild.js";
const day = "2016-06-01", when = { date: day, round: 1 }, me = "Ada Vale";
const firm = (id, kind, more = {}) => ({ id, name: id, kind, stage: "launched", audience: 20, staff: 100, owner: "Vale Holdings", ...more });
const game = (firms, more = {}) => ({ person: { name: me, home: "United Kingdom" }, character: normalizeCharacter({ businesses: [{ id: "b", name: "Vale Holdings", account: true, bank: 1000, stake: 100, status: "running" }] }), ventures: normalizeVentures({ ventures: firms }), science: { discoveries: [{ name: "Rocketry", date: "2016-01-01" }, { name: "Life Support", date: "2016-01-01" }] }, hisSpace: { on: "2016-01-01" }, ...more });
const bank = (world) => world.character.businesses[0].bank;
const build = firm("Build", "construction"), soft = firm("Soft", "studio"), aero = firm("Aero", "business", { platform: "Aerospace" });
test("each firm of his that fits takes a tenth off, a quarter at most, and is paid for it", () => {
  assert.deepEqual([[], [build], [build, soft], [build, soft, aero]].map((firms) => buildersDo(game(firms))), [{ off: 0, paid: 0 }, { off: 10, paid: 10 }, { off: 20, paid: 10 }, { off: 25, paid: 25 / 3 }]);
  const bare = game([]), one = game([build]); assert.equal(priceOf.probe(one, "mars", {}, day), Number((priceOf.probe(bare, "mars", {}, day) * 0.9).toPrecision(3)));
  const up = withSatellites(one, me, { job: "internet", many: 1 }, when); assert.equal(up.cost, satellitesUp(one, 1, day).price); assert.equal(bank(up.world), 1000 + up.cost / 10);
  assert.equal(bank(withSatellites(bare, me, { job: "internet", many: 1 }, when).world), 1000);
});
test("what doesn't fit, isn't out, is somebody else's or is the same firm abroad counts for nothing", () => {
  for (const other of [firm("Cafe", "cafe"), firm("App", "app", { platform: "Aerospace" }), firm("Bank", "business", { platform: "Banking" }), firm("Plan", "construction", { stage: "building" }), firm("Gone", "construction", { stage: "closed" }), firm("Hers", "construction", { owner: "Mara Lind" })]) assert.equal(builtFor(game([other])), 1, other.id);
  assert.equal(buildersDo(game([build, firm("Build France", "construction", { branchOf: "Build", country: "France" })])).off, 10);
});
test("the numbers on the Rules & AI page are the ones it goes by", () => {
  const ruled = (rules) => buildersDo(game([build, soft, aero], { builtInRules: JSON.stringify(rules) }));
  assert.deepEqual(ruled({ "l-firm": "5" }), { off: 15, paid: 25 / 3 }); assert.deepEqual(ruled({ "l-firm-most": "60", "l-firm-paid": "2" }), { off: 30, paid: 2 }); assert.deepEqual(ruled({ "l-firm": "", "l-firm-paid": "" }), { off: 0, paid: 0 });
});
test("credits are worth what the rules say as they come to a firm, and nothing is paid for what couldn't be", () => {
  const rich = { person: { name: me, home: "United Kingdom", stats: [{ key: "fortune", label: "Fortune", kind: "currency", decimals: 2, minimum: 0 }], values: { fortune: 5e6 } } }, one = game([build], { ...rich, hisSpace: { on: day, age: { credits: 100000 } } }), world = { ...one, character: { ...one.character, settings: { ...one.character.settings, fortuneStat: "fortune" } } }, done = payBuilders(world, me, 2e6, "A ship", day);
  assert.ok(!done.problem); assert.equal(bank(done.world), 1000 + 2e5); assert.equal(Number(done.world.person.values.fortune), 5e6); assert.ok(payBuilders(world, me, 1e15, "A ship", day).problem);
});
test("his companies lead to space and back", () => {
  const world = game([build]), there = elsewhereOf(world, "companies", { date: day, player: me }).find(({ to }) => to.screen === "space"); assert.equal(there.does, "10% off");
  assert.equal(elsewhereOf(world, "space", { date: day, player: me }).find(({ to }) => to.screen === "business").does, "Build: 10% of what you pay");
});
test("a base is paid for the same way", () => { const world = game([build]), done = withBase(world, me, { place: "moon" }, when); if (!done.problem) assert.equal(bank(done.world), 1000 + done.cost / 10); });
