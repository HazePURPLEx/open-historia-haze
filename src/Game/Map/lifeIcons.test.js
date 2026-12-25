import assert from "node:assert/strict";
import test from "node:test";
import { LIFE_ICONS, LIFE_ICON_IDS, lifeIconId } from "./lifeIcons.js";
import { LIFE_KINDS } from "../../runtime/lifeOnMap.js";

test("every kind of thing on the one map has an icon, and no two but the car and the vehicle look the same", () => {
  const his = ["home", "warehouse", "tower", "island", "car", "boat", "plane", "office", "cafe", "shop", "lab", "base", "robots"];
  for (const kind of [...his, ...LIFE_KINDS]) { assert.ok(LIFE_ICONS[kind]?.paths.length, kind); assert.match(LIFE_ICONS[kind].colour, /^#[0-9a-f]{6}$/); assert.ok(LIFE_ICON_IDS.includes(lifeIconId(kind))); }
  const drawn = Object.keys(LIFE_ICONS).filter((kind) => kind !== "vehicle").map((kind) => LIFE_ICONS[kind].paths.join());
  assert.equal(new Set(drawn).size, drawn.length);
});
