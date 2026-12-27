/*! Open Historia — a lighter picture of space for slower computers: tests © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// Run: node --test src/Game/Space/lighter.test.js
import assert from "node:assert/strict";
import fs from "node:fs";
import test from "node:test";
import { MAP_SETTING_KEYS, setMapSettingValue } from "../../runtime/mapSettings.js";
import { createPace, forgetPace, foundSlow, lookFor, lookNow, LOOKS, onLook, PACE } from "./lighter.js";

globalThis.window ??= new EventTarget();
globalThis.localStorage ??= (() => { const kept = new Map(); return { getItem: (key) => kept.get(key) ?? null, setItem: (key, value) => kept.set(key, String(value)), removeItem: (key) => kept.delete(key) }; })();
const choose = (choice) => setMapSettingValue(MAP_SETTING_KEYS.spaceLighter, choice);
// `seconds` of pictures, each `gap` ms after the last.
const run = (pace, gap, seconds, busy = false) => { for (let t = 0; t < seconds * 1000; t += gap) pace(gap, busy); };
const fresh = (choice = "auto") => { choose(choice); forgetPace(); return createPace(); };

test("each look is lighter than the one before: coarser, fewer stars, and no turning by itself", () => {
  LOOKS.slice(1).forEach((look, n) => { assert.ok(look.sharp < LOOKS[n].sharp && look.stars < LOOKS[n].stars); assert.equal(look.turns, false); });
  assert.equal(lookFor("off", 2, true), 0); assert.equal(lookFor("on", 0), 1); assert.equal(lookFor("on", 2), 2); assert.equal(lookFor("auto", 0), 0); assert.equal(lookFor("auto", 0, true), 1); assert.equal(lookFor("auto", 9), LOOKS.length - 1);
});

test("a computer that keeps up is left alone, on a screen of 30 a second as well, and one long wait is nothing", () => {
  for (const gap of [7, 16.7, 33.4]) { const pace = fresh(); run(pace, gap, 60); pace(9000); run(pace, gap, 20); assert.equal(lookNow(), LOOKS[0], `${gap} ms`); }
});

test("a slow one is given the lighter picture within ten seconds, the lightest if that is slow too, and it stays for the sitting", () => {
  const pace = fresh(), said = [], stop = onLook((look) => said.push(look));
  run(pace, 70, PACE.stretch / 1000); assert.equal(lookNow(), LOOKS[0], "not while it opens");
  run(pace, 70, 7); assert.equal(lookNow(), LOOKS[1]); assert.ok(foundSlow());
  run(pace, 16, 60); assert.equal(lookNow(), LOOKS[1], "smooth now, and not put back");
  run(createPace(), 600, 14); assert.equal(lookNow(), LOOKS[2], "opened again, and still slow");
  run(createPace(), 600, 60); assert.equal(lookNow(), LOOKS[2]);
  assert.deepEqual(said, [LOOKS[1], LOOKS[2]]); stop(); forgetPace(); assert.equal(said.length, 2);
});

test("slow for a moment, or while a world is being made, is not slow", () => {
  const pace = fresh();
  for (let n = 0; n < 8; n += 1) { run(pace, 70, 2.5); run(pace, 16, 5.1); }
  run(pace, 200, 30, true); assert.equal(lookNow(), LOOKS[0]);
});

test("always and never are kept to, and a change is told", () => {
  const never = fresh("off"); run(never, 200, 60); assert.equal(lookNow(), LOOKS[0]); assert.equal(foundSlow(), false);
  let told = null; const stop = onLook((look) => { told = look; });
  choose("on"); assert.equal(told, LOOKS[1]); assert.equal(lookNow(), LOOKS[1]); assert.equal(foundSlow(), false, "asked for, not found");
  choose("auto"); assert.equal(told, LOOKS[0]); stop();
});

test("it stands beside Reduce motion in the settings", () => {
  const settings = fs.readFileSync(new URL("../GameUI/settings.jsx", import.meta.url), "utf8"), part = settings.slice(settings.indexOf('title="Accessibility"'));
  assert.match(part.slice(0, part.indexOf("</SettingsSection>")), /label="Reduce motion"[\s\S]*<LighterSpaceSetting \/>/);
});
