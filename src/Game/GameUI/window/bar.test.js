/*! Open Historia — tests of the bar of six © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
import test from "node:test";
import assert from "node:assert/strict";
import { createRequire } from "node:module";
import { readFile } from "node:fs/promises";
import { build } from "esbuild";
import { BAR_SCREENS, BAR_SMALL_REM, BAR_WIDTH_REM, barRoomRem, dockGeometry, namesFit, noteRightDrawer } from "../hudDock.js";

const render = async (props) => {
  const output = await build({ stdin: { contents: 'export { BarButton } from "./BarButton.jsx"; export { renderToStaticMarkup } from "react-dom/server"; export { createElement } from "react";', resolveDir: new URL(".", import.meta.url).pathname, loader: "jsx" }, bundle: true, write: false, format: "cjs", platform: "node", loader: { ".css": "empty" }, external: ["react", "react-dom"] });
  const loaded = { exports: {} };
  new Function("require", "module", "exports", output.outputFiles[0].text)(createRequire(import.meta.url), loaded, loaded.exports);
  return loaded.exports.renderToStaticMarkup(loaded.exports.createElement(loaded.exports.BarButton, props));
};

test("a button has its name to read, says it is open, and how many are new", async () => {
  const people = await render({ name: "People", open: true, onPress: () => {} });
  assert.match(people, /aria-label="People" aria-pressed="true"/);
  assert.match(people, /class="oh-bar-name" aria-hidden="true">People</);
  const phone = await render({ name: "Phone", open: false, count: 12, onPress: () => {} });
  assert.match(phone, /aria-label="Phone, 12 new" aria-pressed="false"/);
  assert.match(phone, />9\+</);
  for (const name of ["Advisor", "Phone", ...BAR_SCREENS.map((key) => key === "plan" ? "Actions" : key[0].toUpperCase() + key.slice(1))]) assert.match(await render({ name }), /<svg[^>]*><(path|rect|circle)/, `${name} has a picture`);
});

test("what stands beside it begins where it ends, and every screen on it opens", async () => {
  assert.deepEqual(BAR_SCREENS, ["you", "people", "business", "power", "science", "plan"]);
  assert.equal(dockGeometry(8, 0, BAR_WIDTH_REM).besideDockLeft, "45rem");
  assert.equal(dockGeometry(8, 0, BAR_SMALL_REM).width, "30rem");
  const toolbar = await readFile(new URL("../chat.jsx", import.meta.url), "utf8"), main = await readFile(new URL("../main.jsx", import.meta.url), "utf8");
  for (const panel of BAR_SCREENS) assert.ok(toolbar.includes(`"${panel}"]`), `${panel} is on the bar`);
  // The Advisor is on it, so his own button at the bottom right isn't there as well; and Projects are Science's.
  assert.match(main, /!joined && <AdvisorButton/);
  assert.match(main, /if \(joined\) openScience\("projects"\)/);
});

test("the bar gives up its names for the Advisor's window, which stops short of the rest of it", async () => {
  const kept = globalThis.window, at = (width) => { globalThis.window = { innerWidth: width, matchMedia: (query) => ({ matches: width >= Number(/(\d+)px/.exec(query)[1]) }) }; return namesFit(); };
  try {
    assert.deepEqual([1366, 1100, 900].map(at), [true, true, false], "nothing beside it: as it was");
    noteRightDrawer(400);
    assert.deepEqual([1366, 1180, 1150, 1100].map(at), [true, true, false, false], "his Advisor at the width it opens at");
    noteRightDrawer(700);
    assert.equal(at(1366), false, "dragged wide");
    noteRightDrawer(0);
    assert.equal(at(1100), true, "put away: the names are back");
  } finally { noteRightDrawer(0); globalThis.window = kept; }
  // Where the bar and Search end, and the drawer may begin.
  assert.ok(barRoomRem() >= 0.5 + BAR_SMALL_REM + 3 && barRoomRem(true) - barRoomRem() === BAR_WIDTH_REM - BAR_SMALL_REM);
  const main = await readFile(new URL("../main.jsx", import.meta.url), "utf8");
  assert.match(main, /viewport - \(bar \? barRoomRem\(\) : ADVISOR_LEFT_CLEARANCE_REM\) \* rem/);
  assert.match(main, /const w = clampAdvisorWidth\(px, joined\);/);
  assert.match(main, /setAdvisorWidth\(readAdvisorWidth\(joined\)\)/, "by the width he gave it, so a window made wide again has it back");
});
