/*! Open Historia © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
import test from "node:test";
import assert from "node:assert/strict";
import { fittableBuilds, suitsOf, suitsText, suitWorn, withFitted, withNewSuit, withSuitOn, withSuitRemoved, withSuitRenamed } from "./suits.js";

const him = () => ({ name: "Zandar", builds: [
  { name: "Repulsor gauntlets", does: "Blasts of force from the palms", status: "ready" },
  { name: "Flight thrusters", does: "Lets him fly", status: "ready" },
  { name: "Half-made visor", does: "A HUD", status: "building" },
] });

test("suits are made as Mark 1, Mark 2…, renamed, and removed with whatever he wore taken off", () => {
  let c = withNewSuit(withNewSuit(him(), ""), "");
  assert.deepEqual(suitsOf(c).map((suit) => suit.name), ["Mark 1", "Mark 2"]);
  c = withSuitRenamed(c, "suit-2", "Mark II");
  assert.equal(suitsOf(c)[1].name, "Mark II");
  c = withSuitOn(c, "suit-2");
  assert.equal(suitWorn(c).name, "Mark II");
  c = withSuitRemoved(c, "suit-2");
  assert.equal(suitWorn(c), null);
  assert.equal(suitsOf(c).length, 1);
});

test("a slot takes only a finished build not already fitted elsewhere, and can be emptied", () => {
  let c = withNewSuit(withNewSuit(him(), "Mark I"), "Mark II");
  c = withFitted(c, "suit-1", "hands", "Repulsor gauntlets");
  assert.equal(suitsOf(c)[0].slots.hands, "Repulsor gauntlets");
  assert.deepEqual(fittableBuilds(c).map((build) => build.name), ["Flight thrusters"]);
  assert.deepEqual(suitsOf(withFitted(c, "suit-2", "hands", "Repulsor gauntlets"))[1].slots, {});
  assert.deepEqual(suitsOf(withFitted(c, "suit-1", "helmet", "Half-made visor"))[0].slots, { hands: "Repulsor gauntlets" });
  assert.deepEqual(suitsOf(withFitted(c, "suit-1", "hands", ""))[0].slots, {});
});

test("the story is told each suit, what its upgrades do, and which he is wearing", () => {
  let c = withFitted(withFitted(withNewSuit(him(), "Mark I"), "suit-1", "hands", "Repulsor gauntlets"), "suit-1", "back", "Flight thrusters");
  assert.match(suitsText(c), /Mark I: Hands: Repulsor gauntlets \(Blasts of force from the palms\); Back: Flight thrusters \(Lets him fly\)/);
  assert.match(suitsText(c), /He is not wearing a suit now/);
  c = withSuitOn(c, "suit-1");
  assert.match(suitsText(c), /Mark I \(HE IS WEARING IT NOW\)/);
  assert.equal(suitsText(him()), "");
});
