import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { sentTo } from "./tabInside.js";

const read = (path) => readFileSync(new URL(path, import.meta.url), "utf8");

test("from the last button Tab goes to the first, and back; in between it finds its own way (report 347)", () => {
  const all = ["back", "music", "privacy"];
  assert.equal(sentTo(all, "privacy"), "back"); assert.equal(sentTo(all, "back", true), "privacy");
  assert.equal(sentTo(all, "music"), null); assert.equal(sentTo(all, "music", true), null); assert.equal(sentTo(all, "back"), null);
  assert.equal(sentTo(all, "a button of the game"), "back"); assert.equal(sentTo(all, null, true), "privacy"); assert.equal(sentTo([], null), null);
});

test("Settings keeps the focus, and the game's menu leaves Tab alone under a window", () => {
  assert.match(read("./settings.jsx"), /useTabInside\(cardRef\)/);
  assert.match(read("./menu/Menu.jsx"), /event\.key !== "Tab"[^;]*underWindow\(\)/);
});

test("a switch in Settings says whether it is on (report 346)", () => {
  assert.match(read("./settings.jsx").split("const Toggle = ")[1].split("</button>")[0], /role="switch"\s+aria-checked=\{Boolean\(enabled\)\}/);
});
