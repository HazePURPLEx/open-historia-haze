/*! Open Historia — why a business earns or loses, and a rival to buy, on its page in Business: tests. AGPL-3.0-or-later. */
// Run: node --test src/Game/GameUI/ventureNext.test.js
import test from "node:test";
import assert from "node:assert/strict";
import { build } from "esbuild";
import { createRequire } from "node:module";
import React from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { usualOf } from "../../runtime/ventures.js";

const page = async () => {
  const output = await build({
    stdin: { contents: 'import React from "react"; import { VenturePage, useVentures } from "./src/Game/GameUI/ventures.jsx"; export const Page = ({ game, ...rest }) => { const desk = useVentures(game); return <VenturePage desk={desk} venture={desk.ventures[0]} {...rest} />; };', loader: "jsx", resolveDir: process.cwd() }, bundle: true, write: false, format: "cjs", platform: "node",
    external: ["react"], loader: { ".css": "empty", ".svg": "text", ".png": "dataurl", ".webp": "dataurl" }, logLevel: "silent",
    plugins: [{ name: "synthetic-document", setup(api) {
      api.onResolve({ filter: /\/(useRuntimeState|gameState|simulationStatus|recordChanges)\.js$/ }, (args) => ({ path: args.path, namespace: "synthetic" }));
      api.onLoad({ filter: /.*/, namespace: "synthetic" }, () => ({ contents: "export const useRuntimeState=(_,pick=(x)=>x)=>pick(fixture.world), mutateWorldState=()=>{}, assertNoTurnRunning=()=>{}, withRecordChange=()=>{}, readWorldState=()=>fixture.world;" }));
    } }],
  });
  const fixture = {}, loaded = { exports: {} };
  new Function("require", "module", "fixture", output.outputFiles[0].text)(createRequire(import.meta.url), loaded, fixture);
  const plain = (html) => html.replace(/<option[^>]*>.*?<\/option>/g, "").replace(/<[^>]+>/g, "").replace(/&#x27;/g, "'").replace(/&amp;/g, "&");
  return (world, props = {}) => { fixture.world = world; return plain(renderToStaticMarkup(React.createElement(loaded.exports.Page, { game: { country: "Rowan", gameDate: "2016-06-01" }, locked: false, fmt: (value) => `£${Math.round(value).toLocaleString("en-GB")}`, ...props }))); };
};
const world = (fortune, venture) => ({
  person: { home: "United Kingdom", stats: [{ key: "fortune", label: "Fortune", kind: "currency", prefix: "£" }], values: { fortune } }, character: { settings: { fortuneStat: "fortune" }, businesses: [] },
  ventures: { settings: { manager: "JAX" }, ventures: [{ id: "his", name: "Dock Street", kind: "cafe", stage: "growing", started: "2016-01-01", quality: 80, ...usualOf("cafe"), ...venture }] },
});

test("a business's page says why it loses, and names a rival he can buy", async () => {
  const show = await page();
  const early = show(world(4000, { audience: 200 }));
  assert.match(early, /It pays its way from about 4\d0 regulars, in about \d month/);
  assert.match(early, /What pays for it has £4,000, which lasts about 3 weeks/);
  assert.doesNotMatch(early, /A rival for sale/, "none he can pay for, and room to grow yet");
  const rich = show(world(3e7, { audience: 15800, sites: 20, staff: 120 }));
  assert.match(rich, /A rival for saleLiverpool Coffee/);
  assert.match(rich, /74 places, 444 people/);
  assert.match(rich, /You're known in the United Kingdom/);
  assert.match(rich, /Buy it out/);
  // Full with too little for one: what he is short of, and no button.
  const full = show(world(9000, { audience: 780 }));
  assert.match(full, /You are £[\d,]+ short of it/);
  assert.doesNotMatch(full, /Buy it out/);
  // In a shared game he can look, not buy.
  assert.doesNotMatch(show(world(3e7, { audience: 15800, sites: 20, staff: 120 }), { locked: true }), /Buy it out/);
});
