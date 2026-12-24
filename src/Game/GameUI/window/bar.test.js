/*! Open Historia — tests of the bar of six © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
import test from "node:test";
import assert from "node:assert/strict";
import { createRequire } from "node:module";
import { readFile } from "node:fs/promises";
import { build } from "esbuild";
import { BAR_SCREENS, BAR_SMALL_REM, BAR_WIDTH_REM, dockGeometry } from "../hudDock.js";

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
  for (const name of ["Advisor", "Phone", ...BAR_SCREENS.map((key) => key[0].toUpperCase() + key.slice(1))]) assert.match(await render({ name }), /<svg[^>]*><(path|rect|circle)/, `${name} has a picture`);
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
