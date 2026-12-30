/*! Open Historia — keys that must not end the game: tests © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// Run: node --test server/strayKeys.test.js

import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { createRequire } from "node:module";
import test from "node:test";

const { attachStrayKeys, isStrayKey } = createRequire(import.meta.url)("../electron/strayKeys.cjs");
const press = (key, more = {}) => ({ type: "keyDown", key, code: `Key${key.toUpperCase()}`, control: true, ...more });

test("Ctrl with a key of flying doesn't reach the menu", () => {
  for (const key of ["w", "W", "q", "r", "m"]) assert.equal(isStrayKey(press(key), "win32"), true, key);
  assert.equal(isStrayKey({ type: "keyDown", key: "ц", code: "KeyW", control: true }, "win32"), true, "a Russian keyboard: the menu goes by the place");
});

test("everything else is left alone", () => {
  for (const key of ["c", "v", "x", "z", "a"]) assert.equal(isStrayKey(press(key), "win32"), false, key);
  assert.equal(isStrayKey(press("z", { code: "KeyW" }), "win32"), false, "undo on a French keyboard, where Z lies in W's place");
  assert.equal(isStrayKey(press("w", { control: false }), "win32"), false, "W alone flies");
  assert.equal(isStrayKey(press("w", { control: false, shift: true }), "win32"), false);
  assert.equal(isStrayKey(press("r", { shift: true }), "win32"), false, "Ctrl+Shift+R still loads the page again");
  assert.equal(isStrayKey(press("w", { type: "keyUp" }), "win32"), false, "letting go is always heard");
  assert.equal(isStrayKey(press("w", { control: false, meta: true }), "darwin"), false, "Cmd+W on a Mac");
  assert.equal(isStrayKey(undefined, "win32"), false);
});

test("only the stray ones are stopped, on the game's window", () => {
  let hear; attachStrayKeys({ on: (name, f) => { assert.equal(name, "before-input-event"); hear = f; } }, "win32");
  const stopped = (input) => { let was = false; hear({ preventDefault: () => { was = true; } }, input); return was; };
  assert.equal(stopped(press("w")), true); assert.equal(stopped(press("c")), false);
  const main = readFileSync(new URL("../electron/main.cjs", import.meta.url), "utf8");
  assert.match(main.slice(main.indexOf("const createMainWindow")), /attachStrayKeys\(win\.webContents\)/);
});
