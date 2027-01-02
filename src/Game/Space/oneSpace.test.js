/*! Open Historia — that there is one way to look at space: tests © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// Run: node --test src/Game/Space/oneSpace.test.js
//
// "it should replace the current space thing not be another system" (the owner, 2026-12-27): the flat Moon and Mars are gone, and whatever led to
// them opens Space there. Read from the source, as the parts are React's.
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import test from "node:test";
import { fileURLToPath } from "node:url";

const SRC = fileURLToPath(new URL("../../", import.meta.url)), read = (file) => fs.readFileSync(path.join(SRC, file), "utf8").replace(/\r\n/g, "\n");
const files = fs.readdirSync(SRC, { recursive: true }).map(String).filter((file) => /\.jsx?$/.test(file) && !file.endsWith(".test.js"));

test("the flat Moon and Mars are gone, with everything that switched the map to them", () => {
  for (const file of ["runtime/mapBody.js", "Game/Map/MoonLayer.jsx", "Game/Map/moonFeatures.js"]) assert.equal(fs.existsSync(path.join(SRC, file)), false, file);
  assert.deepEqual(files.filter((file) => /\b(setMapBody|getMapBody|useMapBody|onEarthThen|interceptBodyClick)\b/.test(read(file))), []);
});

test("the map's buttons have one for space, in every game, and none for the Moon or Mars", () => {
  const buttons = read("Game/GameUI/MapModeSelector.jsx");
  // (The other one is no button for space: Find me goes to the world he stands on, or to his ship on its way.)
  assert.equal(buttons.match(/openSpace\(/g).length, 2);
  assert.match(buttons, /const toHim = \(\) => \{ const at = whereUp\(getRuntimeValue\("world"\)\); if \(at\) openSpace\(\{ place: at \}\); else \{ shutSpace\(\); flyToHim\(\); \} \}/);
  assert.match(buttons, /\{player && <button\n\s*type="button"\n\s*onPointerEnter=\{warmSpace\}\n\s*onClick=\{\(\) => \{ if \(inSpace\) shutSpace\(\); else toSpace\(/);
  assert.doesNotMatch(buttons, /MoonIcon|MarsIcon/);
});

test("the Moon or Mars pressed in the Earth's sky opens Space there, and a place on the Earth asked for shuts Space", () => {
  assert.match(read("Game/Map/SpaceLayer.jsx"), /if \(hit\.body\) \{\s*openSpace\(\{ place: hit\.body \}\);/);
  const store = read("Game/PoliticalMap/store.js");
  for (const way of ["goToNet = (country = \"\") => { shutSpace();", "showOnFlat = (what) => { shutSpace();"]) assert.ok(store.includes(way), way);
  assert.match(read("Game/GameUI/search.jsx"), /shutSpace\(\);\n\s*const show = /);
  assert.match(read("Game/GameUI/time.jsx"), /if \(asked && bounds\) shutSpace\(\);/, "an event's own camera shuts nothing");
});

test("the Game Master puts a base on the Moon or Mars at one of its named places", () => {
  const master = read("Game/GameUI/cheats.jsx");
  assert.match(master, /SPACE_SITES\[baseBody\]\.map\(\(entry\) => <option/);
  assert.match(master, /\.\.\.\(site \? \{ surface: \{ lng: site\.lng, lat: site\.lat \} \} : \{\}\)/);
});

// Money of his own and what he has found are one person's (runtime/groups.js, playerIsPerson). Whoever runs a country looks, and sees who is where.
test("a country has all but the people with him; in a shared game it has a card to look at, and nothing on it is bought or written", () => {
  const map = read("Game/Space/SpaceMap.jsx"), card = read("Game/Space/Looking.jsx");
  assert.match(map, /country = !person && Boolean\(player\) && !inSharedGame\(\)/); assert.match(map, /!runs \? <Looking at=\{at\} world=\{world\} when=\{when\} go=\{go\} \/>/);
  assert.match(map, /pageFor = \(key, \{ person, runs \}\) => person \|\| \(runs && key !== "people"\) \|\| TO_LOOK\.has\(key\)/); assert.match(map, /TO_LOOK = new Set\(\["", "countries"\]\)/);
  assert.doesNotMatch(card, /\bsaid\b|mutateWorldState|fortuneOf|program\.js/); assert.match(card, /othersOn\(world, place, when\.date\)/);
});

test("in a game that looks and does nothing, a region pressed has its own card, not the whole galaxy's under its name", () => {
  const card = read("Game/Space/Looking.jsx");
  assert.match(card, /return at\.region \? sightOfRegion\(world, at\.region, when\.date\) === "dark" \? <DarkCard \/> : <Region n=\{at\.region\} \/> : <Galaxy \{\.\.\.\{ go, world, when \}\} \/>;/);
  assert.match(card, /function Region\(\{ n \}\) \{\n\s*const region = REGIONS\[n - 1\]/);
});
