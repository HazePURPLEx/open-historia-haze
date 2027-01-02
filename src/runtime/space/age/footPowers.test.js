import assert from "node:assert/strict";
import { test } from "node:test";
import { footPowers, spacePower } from "../../powerSpace.js";
import { FOOT } from "../../../Game/Space/made/powers/onFoot.js";
import { footRules } from "./footPowers.js";

test("his powers on foot go by what they do, and one that is off does nothing", () => {
  const world = (setting) => ({ character: { powers: [{ name: "Thunderer", space: "leaps", settings: "Off, On", setting }, { name: "Feather", space: "floats" }, { name: "Lightning" }, { name: "Helm", space: "fly" }] } });
  assert.deepEqual(footPowers(world("On")), [{ does: "leaps", name: "Thunderer" }, { does: "floats", name: "Feather" }]); assert.deepEqual(footPowers(world("Off")), [{ does: "floats", name: "Feather" }]); assert.deepEqual(footPowers({}), []);
  // (The one that flies his ship isn't the one he flies with.)
  assert.equal(spacePower(world("On"), "fly").name, "Helm");
});
test("their limits are those of the Rules & AI page, and each can be changed or deleted", () => {
  assert.deepEqual({ ...footRules({}) }, { ...FOOT }); const said = (rules) => footRules({ builtInRules: rules });
  assert.equal(said({ "h-foot-leaps": "9" }).leaps, 9); assert.equal(said({ "h-foot-angry": "" }).angry, false); assert.equal(said({ "h-foot-flies": "" }).flies, 32); assert.equal(said({ "h-foot-flies": "", "h-foot-fast": "50" }).flies, 50); assert.ok(said({ "h-foot-high": "" }).roof > 9000); assert.ok(said({ "h-foot-slows": "0" }).slows >= 1);
});
