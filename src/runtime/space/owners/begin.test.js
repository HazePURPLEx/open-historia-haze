import assert from "node:assert/strict";
import fs from "node:fs";
import test from "node:test";
import { SPACE_RIVALS } from "../../rules/numbers.js";
import { withRule } from "../../rules/builtIn.js";
import { settleSpace } from "../program.js";
import { withKnown } from "../age/others.js";
import { ownersOf } from "./books.js";
import { withRivalsBegun } from "./begin.js";
import { canBorrow } from "./loans.js";
import { OWNER_ROWS } from "./rows.js";

const HIM = "Rowan Vale", made = (more = {}) => ({ person: { home: "Ireland", stats: [{ key: "fortune", label: "Fortune", kind: "currency", decimals: 2, minimum: 0 }], values: { fortune: 1e6 } }, character: { settings: { fortuneStat: "fortune" } }, nature: { seed: "one" }, spaceRivals: true, ...more }), run = (world, from, to, player = HIM) => settleSpace(world, player, from, to).world;

test("a new game has the others from its first days, and a game from before never gets them", () => {
  const world = run(made(), "2016-01-01", "2016-01-08"); assert.equal(ownersOf(world).length, OWNER_ROWS.length); assert.equal(world.spaceShared.seed, "one"); assert.equal(world.spaceShared.rivals, true);
  assert.equal(run(made({ spaceRivals: undefined }), "2016-01-01", "2018-01-08").spaceOwners, undefined);
  assert.equal(run(made(), "2016-01-01", "2016-01-08", "China").spaceOwners["country:China"], undefined, "the country that is played isn't its own rival");
});
test("both stores make new games with them", () => { for (const file of ["../../../../server/libraryStore.js", "../../web/libraryStore.js"]) assert.match(fs.readFileSync(new URL(file, import.meta.url), "utf8"), /seed: (crypto\.)?randomUUID\(\) \}, spaceRivals: true \}/, file); });
test("only whoever is on the scenario's map", () => {
  assert.deepEqual(Object.keys(withRivalsBegun(made({ ownerCodes: ["CHN", "Atlantis", "X1"], polityOverrides: { X1: { name: "France" } } }), HIM, "2016-01-01").spaceOwners).sort(), ["country:China", "country:France", "other:2"]);
  const none = made({ ownerCodes: ["Atlantis"] }); assert.equal(withRivalsBegun(none, HIM, "2016-01-01"), none);
});
test("in a game that begins long ago they wait until 2016", () => {
  const early = run(made(), "1936-01-01", "1990-01-01"); for (const { space } of ownersOf(early)) assert.ok(!space.age && !space.bases?.length); assert.equal(early.spaceShared.on, "2016-01-01");
  const whole = run(early, "1990-01-01", "2017-02-01"), late = run(made(), "2016-01-01", "2017-02-01"); assert.deepEqual(Object.values(whole.spaceOwners).map(({ space }) => space.age?.tree), Object.values(late.spaceOwners).map(({ space }) => space.age?.tree));
});
test("what a scenario had of the sky stays, for everybody", () => {
  const world = withRivalsBegun(made({ hisSpace: { on: "2016-01-01", age: { on: "2016-01-01", craters: { moon: { tycho: "2015-01-01" } } } } }), HIM, "2016-01-01"); assert.deepEqual(world.spaceShared.craters, { moon: { tycho: "2015-01-01" } });
});
test("the nineteen rules, and one deleted", () => {
  assert.equal(SPACE_RIVALS.length, 19); const met = withKnown(run(made(), "2016-01-01", "2016-02-01"), "kessari", "met", "2016-01-20"); assert.ok(canBorrow(met, "2016-02-01") > 0); assert.equal(canBorrow({ ...met, builtInRules: withRule(met, "k-lends", "") }, "2016-02-01"), 0);
});
