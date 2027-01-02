// While the Liss wait (runtime/space/madeSwitch.js) a player who has met them finds nothing of what is new; opened, all of it is there. `on` is given by hand here, for the tests run without a build.
import assert from "node:assert/strict";
import { test } from "node:test";
import { placeAt } from "../../../../runtime/space/places.js";
import { withKnown } from "../../../../runtime/space/age/others.js";
import { NOTICE_UPDATES } from "../../../GameUI/updates/notes.js";
import { LISS_UPDATES } from "../../../GameUI/updates/notesLiss.js";
import { travelHere } from "../../fly/traffic/here.js";
import { hungAt, settledLook, withSettled, WORLDS } from "../system/stands.js";
import { SPECIAL } from "../special/index.js";
import { citiesAt, lissThere, townOn } from "./cities.js";
import { madeOn, madeWorlds } from "./which.js";

const DAY = "2190-03-04", world = ["liss", "hurn"].reduce((all, id) => withKnown(all, id, "met", "2190-01-01"), {}), homes = { [WORLDS.portal]: "liss" };
test("closed, nothing of theirs is there", () => {
  assert.equal(lissThere(), false); assert.equal(madeWorlds(), false); assert.equal(madeOn("moon", { air: 0, life: 0 }), null);
  for (const place of Object.values(WORLDS)) { assert.equal(hungAt(place), false); assert.equal(settledLook(place, "liss"), ""); assert.equal(townOn(world, place, DAY), null); assert.deepEqual(citiesAt(world, place, DAY), []); assert.equal(travelHere(world, place, DAY), null); }
  assert.equal(withSettled(homes), homes); for (const { id } of LISS_UPDATES) assert.ok(!NOTICE_UPDATES.some((one) => one.id === id), id);
});
test("opened, it is", () => {
  for (const place of Object.values(WORLDS)) assert.ok(hungAt(place, true)); assert.equal(settledLook(WORLDS.towns, "liss", true), "ismere"); assert.equal(withSettled(homes, true)[WORLDS.towns], "ismere"); assert.equal(townOn(world, WORLDS.towns, DAY, true).name, "Ismere");
});
test("closed, no planet or moon is drawn from a description, and nothing tells of it; opened, they are", () => {
  for (const place of ["mars", "venus", "ceres", "p:trappist-1:3", ...Object.keys(SPECIAL)]) { const bars = Object.fromEntries(["air", "warmth", "water", "life"].map((name, n) => [name, (placeAt(place).bars?.[n] ?? 0) / 100])); assert.equal(madeOn(place, bars), null, place); assert.ok(madeOn(place, bars, true), place); }
  for (const list of [NOTICE_UPDATES, LISS_UPDATES]) assert.ok(!list.some(({ banners }) => banners?.some(({ title }) => title === "Ground worth landing on")));
});
