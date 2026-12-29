/*! Open Historia — tests for a refusal beside the button that was pressed © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
import assert from "node:assert/strict";
import { createRequire } from "node:module";
import { test } from "node:test";
import { build } from "esbuild";
import React from "react";
import { renderToStaticMarkup } from "react-dom/server";

test("a refusal stands under what was pressed, and under nothing else on the card", async () => {
  const output = await build({ entryPoints: ["src/Game/Space/ownSaid.jsx"], bundle: true, write: false, format: "cjs", platform: "node", external: ["react"] }), loaded = { exports: {} };
  new Function("require", "module", output.outputFiles[0].text)(createRequire(import.meta.url), loaded);
  const { Own, Refused, useOwn } = loaded.exports, h = React.createElement, seen = {}, card = { busy: false, error: "", write: () => {}, back: () => {} };
  const Part = ({ name, said, children }) => { seen[name] = said; return h("section", null, name, h(Refused, { said }), children); };
  // (A part with one of its own in it, as the satellites have the launch sites.)
  const Sites = ({ said }) => h(Part, { name: "sites", said: useOwn(said) }), Satellites = ({ said }) => { const own = useOwn(said); return h(Part, { name: "satellites", said: own }, h(Sites, { said: own })); };
  const drawn = () => renderToStaticMarkup(h("div", null, h(Satellites, { said: card }), h(Own, { of: Part, name: "ship", said: card }), h(Own, { of: Part, name: "last order", said: card })));
  const under = (press) => { card.error = ""; drawn(); press(); card.error = "That costs too much."; return [...drawn().matchAll(/<section>([a-z ]+)<p role="alert"/g)].map(([, name]) => name); };
  assert.deepEqual(under(() => seen.sites.write()), ["sites"]); assert.deepEqual(under(() => seen.satellites.write()), ["satellites"]); assert.deepEqual(under(() => seen.ship.write()), ["ship"]); assert.deepEqual(under(() => seen["last order"].back()), ["last order"]);
});
