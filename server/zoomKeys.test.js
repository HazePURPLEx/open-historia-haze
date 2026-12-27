/*! Open Historia — the page's zoom keys: tests © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// Run: node --test server/zoomKeys.test.js
//
// "Pressing ctrl + "-" in the main menu shrinks the text, but ctrl + "+" does
// not increase the size" (a player, 2026-10-27).

import assert from "node:assert/strict";
import { EventEmitter } from "node:events";
import fs from "node:fs";
import { createRequire } from "node:module";
import test from "node:test";

const require = createRequire(import.meta.url);
const { ZOOM_LEAST, ZOOM_MOST, ZOOM_SIZES, attachZoomKeys, nextZoomSize, zoomKeyOf } = require("../electron/zoomKeys.cjs");

const press = (fields) => ({ type: "keyDown", control: true, ...fields });

test("Ctrl with = or + zooms in, with - zooms out, with 0 puts it back, on the main row and the keypad", () => {
  for (const input of [press({ key: "=", code: "Equal" }), press({ key: "+", code: "Equal", shift: true }), press({ key: "+", code: "NumpadAdd" })]) {
    assert.equal(zoomKeyOf(input), "in", JSON.stringify(input));
  }
  for (const input of [press({ key: "-", code: "Minus" }), press({ key: "-", code: "NumpadSubtract" })]) assert.equal(zoomKeyOf(input), "out");
  assert.equal(zoomKeyOf(press({ key: "0", code: "Digit0" })), "reset");
  // Cmd on a Mac.
  assert.equal(zoomKeyOf({ type: "keyDown", meta: true, key: "=", code: "Equal" }), "in");
  // Nothing else: no modifier, Alt held, a key let go, another key.
  for (const input of [{ type: "keyDown", key: "=" }, press({ key: "=", alt: true }), { ...press({ key: "=" }), type: "keyUp" }, press({ key: "s", code: "KeyS" }), null]) {
    assert.equal(zoomKeyOf(input), "");
  }
});

test("each press is the next size, held between the smallest and the largest", () => {
  assert.equal(nextZoomSize(100, "in"), 110);
  assert.equal(nextZoomSize(100, "out"), 90);
  assert.equal(nextZoomSize(110, "in"), 125);
  assert.equal(nextZoomSize(60, "reset"), 100);
  assert.equal(nextZoomSize(ZOOM_MOST, "in"), ZOOM_MOST);
  assert.equal(nextZoomSize(ZOOM_LEAST, "out"), ZOOM_LEAST);
  assert.equal(nextZoomSize(undefined, "in"), 110);
  // A size an earlier version left (its steps were others) goes to the nearest one that way.
  assert.equal(nextZoomSize(83, "in"), 90);
  assert.equal(nextZoomSize(83, "out"), 80);
  // The four in Settings are steps of the keys, so the two never differ.
  for (const size of [80, 90, 100, 110]) assert.ok(ZOOM_SIZES.includes(size));
});

test("a page shrunk with Ctrl+- grows again with Ctrl+=, and the size is told for Settings", () => {
  const page = new EventEmitter(), told = [];
  let factor = 1;
  page.getZoomFactor = () => factor;
  page.setZoomFactor = (next) => { factor = next; };
  attachZoomKeys(page, (size) => told.push(size));
  const send = (input) => {
    let stopped = false;
    page.emit("before-input-event", { preventDefault: () => { stopped = true; } }, input);
    return stopped;
  };
  for (let times = 0; times < 2; times += 1) assert.equal(send(press({ key: "-", code: "Minus" })), true);
  assert.equal(factor, 0.8);
  for (let times = 0; times < 2; times += 1) send(press({ key: "=", code: "Equal" }));
  assert.equal(factor, 1);
  assert.equal(send(press({ key: "s", code: "KeyS" })), false, "other keys pass through");
  assert.deepEqual(told, [90, 80, 90, 100]);
  // The main window has them, with the size Settings shows.
  const main = fs.readFileSync(new URL("../electron/main.cjs", import.meta.url), "utf8");
  assert.match(main, /attachZoomKeys\(win\.webContents, saveInterfaceSize\);/);
  assert.match(main, /globalThis\.__ohInterfaceSize = \{/);
  const server = fs.readFileSync(new URL("./server.js", import.meta.url), "utf8");
  assert.match(server, /isLoopbackAddress\(req\.socket\?\.remoteAddress\) \? globalThis\.__ohInterfaceSize \|\| null : null/);
});
