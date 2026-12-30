/*! Open Historia — the date in the game menu and in Settings: tests © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// Run: node --test src/Game/GameUI/menuDate.test.js
import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import { formatGameDateReadable } from "../../runtime/gameDates.js";

test("the menu is given the plain date and puts it in words once: words put in words again are nothing", () => {
  assert.equal(formatGameDateReadable("2020-11-03"), "3 November 2020");
  assert.equal(formatGameDateReadable(formatGameDateReadable("2020-11-03")), "");
  assert.match(fs.readFileSync(new URL("./main.jsx", import.meta.url), "utf8"), /date: liveGameDate \|\| activeGame\?\.currentDate \|\| "",/);
  assert.match(fs.readFileSync(new URL("./settings.jsx", import.meta.url), "utf8"), /label: "Date", value: context\?\.date \? formatGameDateReadable\(context\.date\)/);
});
