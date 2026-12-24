/*! One page for each of the three Mirrors (the Mirrors plan, HazePURPLEx, 2026-12-20), rendered from a synthetic world. */
import test from "node:test";
import assert from "node:assert/strict";
import { build } from "esbuild";
import { createRequire } from "node:module";
import React from "react";
import { renderToStaticMarkup } from "react-dom/server";

const load = async () => {
  const output = await build({
    entryPoints: ["src/Game/GameUI/sophieTab.jsx"], bundle: true, write: false, format: "cjs", platform: "node",
    external: ["react"], loader: { ".css": "empty" },
    plugins: [{ name: "synthetic-world", setup(api) {
      api.onResolve({ filter: /\/(useRuntimeState|quickCommands)\.js$/ }, (args) => ({ path: args.path, namespace: "synthetic" }));
      api.onLoad({ filter: /.*/, namespace: "synthetic" }, () => ({ contents: "export const useRuntimeState=(_key,select)=>select(fixture.world), askAdvisor=()=>{};", loader: "js" }));
    } }],
  });
  const loaded = { exports: {} };
  const fixture = { world: {} };
  new Function("require", "module", "fixture", output.outputFiles[0].text)(createRequire(import.meta.url), loaded, fixture);
  return { MirrorTab: loaded.exports.MirrorTab, fixture };
};
const code = (n) => Array.from({ length: n }, (_, i) => ({ says: `Line ${i + 1}?`, means: `Meaning ${i + 1}` }));
const mirrors = (knows) => [
  { name: "Seraphina Gaskell", form: "warlord", job: "Gaskell Group", key: "rough", knows, craves: "it rough", feeds: "Rough", fed: "2016-01-01", secret: "The Warlord's end.", code: code(5), asks: ["Off the range too long."], offers: "Gaskell Group men and protection", doings: [] },
  { name: "Valeria Thorne", form: "architect", job: "MI5", key: "orders", knows, craves: "being ordered", feeds: "Ordered", fed: "2016-01-01", secret: "JAX's mother.", code: code(6), asks: ["Awaiting instructions."], offers: "What MI5 can quietly find out", doings: [] },
  { name: "Sophie Sterling", form: "paragon", job: "UN", key: "hers", knows, craves: "what she cannot do without", feeds: "Eating Her Ass", fed: "2016-01-01", secret: "The kingdom was a front.", code: code(7), asks: ["Communion."], husband: { name: "Edmund Harcastle", about: "62" }, hidden: 0, monthly: 30000, doings: [] },
];

test("each of the three has her own page in her own colours: every section her record has, none it has not", async () => {
  const { MirrorTab, fixture } = await load();
  const page = (form, knows) => {
    fixture.world = { household: { mirrors: mirrors(knows) } };
    return renderToStaticMarkup(React.createElement(MirrorTab, { form, date: "2016-01-03", fmt: (value) => `£${value}` }));
  };
  for (const [form, name, colour, lines] of [["warlord", "Seraphina Gaskell", "#e5484d", 5], ["architect", "Valeria Thorne", "#2bb5a0", 6], ["paragon", "Sophie Sterling", "#f2b84b", 7]]) {
    const known = page(form, "yes");
    assert.match(known, new RegExp(`data-oh-mirror-page="${form}"`));
    assert.match(known, new RegExp(name));
    assert.ok(known.includes(colour), `${form} in her own colour`);
    assert.equal((known.match(/Meaning \d/g) || []).length, lines, "every one of her private lines");
    assert.match(known, /Your secret/);
    assert.match(known, /See to her/);
    assert.match(known, /Tease her/);
    // Cards as tall as they need: the secret no longer stretched beside the code.
    assert.match(known, /align-items:start/);
    const stranger = page(form, "no");
    assert.match(stranger, /She has no idea you are back/);
    assert.match(stranger, /Cross her path/);
    assert.doesNotMatch(stranger, /See to her|At your disposal|Ask who she has found/);
  }
  const seraphina = page("warlord", "yes");
  assert.match(seraphina, /At your disposal[\s\S]*Gaskell Group men and protection/);
  assert.doesNotMatch(seraphina, /The women she picks|Her husband/, "no picks and no husband on a record that has none");
  const sophie = page("paragon", "yes");
  assert.match(sophie, /The women she picks/);
  assert.match(sophie, /Her husband/);
  assert.doesNotMatch(sophie, /At your disposal/, "her record offers nothing");
});

test("each Mirror with a page has a page of her own on the You screen, by her first name", async () => {
  const { readFileSync } = await import("node:fs");
  const { TABS, WINDOWS, mirrorFormOf, placeOfTab, takeWantedTab, openCharacterTab } = await import("./characterTabs.js");
  assert.deepEqual(placeOfTab("hers-warlord"), { screen: "you", page: "mirrors", tabs: ["mirrors", "hers-warlord", "hers-architect", "hers-paragon"] });
  // Every page the Character screen had is on one of the two windows, and on one only.
  const placed = Object.values(WINDOWS).flatMap(([, pages]) => pages.flatMap(([, , tabs]) => tabs));
  assert.deepEqual([...placed].sort(), TABS.map(([key]) => key).sort());
  assert.equal(mirrorFormOf("hers-architect"), "architect");
  assert.equal(mirrorFormOf("mirrors"), "");
  // A page asked for by its old name opens Sophie's.
  globalThis.window ||= { dispatchEvent: () => {} };
  globalThis.CustomEvent ||= class { constructor(type, init) { this.type = type; this.detail = init?.detail; } };
  globalThis.Event ||= class { constructor(type) { this.type = type; } };
  openCharacterTab("hers");
  assert.equal(takeWantedTab("business"), null, "it waits for the window it is on");
  assert.deepEqual(takeWantedTab("you"), { tab: "hers-paragon", one: "" });
  openCharacterTab("corporation", "company:Wave Ltd");
  assert.deepEqual([takeWantedTab("you"), takeWantedTab("business"), takeWantedTab("business")], [null, { tab: "corporation", one: "company:Wave Ltd" }, null]);
  const screen = readFileSync(new URL("./character.jsx", import.meta.url), "utf8");
  assert.match(screen, /<MirrorTab key=\{tab\} form=\{mirrorFormOf\(tab\)\}/);
  assert.match(screen, /\.filter\(\(mirror\) => mirror\?\.craves && mirror\?\.form && mirror\?\.name\)/);
});
