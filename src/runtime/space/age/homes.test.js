// The homes of the other peoples: whose, from when on, and that each has a look of its own on the map.
import assert from "node:assert/strict";
import test from "node:test";
import { HOME_LOOKS } from "../../../Game/Space/world/exotic.js";
import { homeBars, typeOf } from "../../../Game/Space/world/worldTypes.js";
import { withAge } from "./record.js";
import { exoticKey } from "./exotic.js";
import { GREAT_HOMES, homesSeen, homeWorldOf, homeWorlds, YOUNG_HOMES } from "./homes.js";
import { POWERS, withKnown } from "./others.js";
import { peopleNamed, peoples, youngId } from "./peoples.js";
import { starWorld } from "./stars.js";

const DAY = "2080-05-01", fresh = { gameDate: DAY }, LISS = "p:r165-3:3", first = peoples()[0];

test("every people's home is a world there is, with a look and a line of its own, and is no exotic world besides", () => {
  const all = homeWorlds(); assert.equal(all.length, 41); assert.equal(new Set(all).size, 41);
  for (const place of all) { const it = starWorld(place); assert.ok(it, place); assert.notEqual(it.kind, "giant", place); assert.equal(exoticKey(it), "", place); }
  const looks = [...Object.values(GREAT_HOMES).map(({ look }) => look), ...peoples().map(({ n }) => `y${n}`), /* (No home: a world the Liss settled beside theirs, made/system/stands.js.) */ "ismere"]; assert.deepEqual([...looks].sort(), Object.keys(HOME_LOOKS).sort());
  const says = [...Object.values(GREAT_HOMES).map((one) => one.says), ...YOUNG_HOMES]; assert.equal(new Set(says).size, 41);
  for (const look of looks) { const it = typeOf({ ...starWorld(LISS), home: look }); assert.equal(it, HOME_LOOKS[look]); assert.equal(it.paint.length, 4); assert.ok(it.paint.every((one) => /^#[0-9a-f]{6}$/.test(one)), look); const { near, far } = homeBars(look); assert.ok([near, far].every((bars) => Object.values(bars).every((v) => v >= 0 && v <= 1)), look); }
});

test("a home shows from the day he meets its people, and nothing is kept for it", () => {
  assert.deepEqual(homesSeen(fresh, DAY), {}); for (const place of homeWorlds()) assert.equal(homeWorldOf(fresh, place, DAY), null);
  const seen = withKnown(fresh, "liss", "seen", "2070-01-01"); assert.equal(homeWorldOf(seen, LISS, DAY), null);
  const met = withKnown(seen, "liss", "met", "2075-03-01"), before = JSON.stringify(met);
  assert.equal(homeWorldOf(met, LISS, "2075-02-28"), null); assert.deepEqual(homeWorldOf(met, LISS, "2075-03-01"), { name: POWERS.liss.name.replace(/^The /, ""), look: "liss", says: GREAT_HOMES[LISS].says });
  assert.deepEqual(homesSeen(met, DAY), { [LISS]: "liss" }); assert.equal(JSON.stringify(met), before);
  const young = withKnown(met, youngId(first), "met", "2076-01-01", "young"); assert.ok(peopleNamed(youngId(first)));
  assert.deepEqual(homesSeen(young, DAY), { [LISS]: "liss", [first.world]: `y${first.n}` }); assert.equal(homeWorldOf(young, first.world, DAY).name, first.name);
});

test("where people of his live round the same star, or on the world itself, it is still their home", () => {
  const met = withKnown(fresh, "liss", "met", "2075-03-01"), lived = (place) => withAge(met, () => ({ colonies: [{ id: "c1", name: "New", place, since: "2076-01-01", people: 100, plots: [] }] }));
  for (const now of [met, lived("p:r165-3:2"), lived(LISS)]) assert.equal(homeWorldOf(now, LISS, DAY).look, "liss");
});

test("the machines have three worlds, and one house of the Hurn is enough", () => {
  const ordin = withKnown(fresh, "ordin", "met", "2079-01-01"); assert.deepEqual(Object.values(homesSeen(ordin, DAY)).sort(), ["forge", "kept", "mind"]);
  assert.deepEqual(Object.values(homesSeen(withKnown(fresh, "hurn-3", "met", "2079-01-01"), DAY)), ["hurn"]);
});
