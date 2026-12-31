/*! Open Historia — the start for somebody new © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
import assert from "node:assert/strict";
import fs from "node:fs";
import test from "node:test";

import { placeOfCover } from "./coverPlace.js";

const read = (name) => fs.readFileSync(new URL(name, import.meta.url), "utf8");

test("a cover as tall as it is wide keeps its upper part, a wide one its middle", () => {
  assert.equal(placeOfCover(571, 580), "22% 5%");
  assert.equal(placeOfCover(600, 900), "22% 5%");
  assert.equal(placeOfCover(1920, 1049), "center");
  assert.equal(placeOfCover(0, 0), "center");
});

test("Set up the AI stands in both red boxes and on top of Settings, AI, and opens the first window", () => {
  for (const name of ["./advisor.jsx", "./time.jsx", "./settings.jsx"]) assert.match(read(name), /<SetUpAiButton /, name);
  assert.match(read("./main.jsx"), /window\.addEventListener\(SET_UP_AI_EVENT, ask\)/);
  assert.match(read("./setUpAi.jsx"), /useAiMissing\(\) \? \(/, "only while nothing in the list is set up");
});

test("asked for in the main menu, that window stands over the menu and not behind it", () => {
  const menu = Number(/zIndex: (10046),/.exec(read("./libraryBar.jsx"))?.[1]), over = Number(/zIndex: overMenu \? (\d+) :/.exec(read("./apiSetupPrompt.jsx"))?.[1]);
  assert.ok(menu && over > menu, `${over} over ${menu}`);
  assert.match(read("./main.jsx"), /overMenu=\{mainMenuOpen\}/);
});
