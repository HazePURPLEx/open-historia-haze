/*! Start a business and the company front page, rendered from a synthetic runtime document. */
import test from "node:test";
import assert from "node:assert/strict";
import { build } from "esbuild";
import { createRequire } from "node:module";
import React from "react";
import { renderToStaticMarkup } from "react-dom/server";

test("Start a business sits above the portfolio and a company shows its front page", async () => {
  const output = await build({
    entryPoints: ["src/Game/GameUI/companyDesk.jsx"], bundle: true, write: false, format: "cjs", platform: "node",
    external: ["react"], loader: { ".css": "empty" },
    plugins: [{ name: "synthetic-document", setup(api) {
      api.onResolve({ filter: /\/(useRuntimeState|gameState|simulationStatus|recordChanges)\.js$/ }, (args) => ({ path: args.path, namespace: "synthetic" }));
      api.onLoad({ filter: /.*/, namespace: "synthetic" }, () => ({ contents: "export const useRuntimeState=()=>fixture.world, mutateWorldState=()=>{}, assertNoTurnRunning=()=>{}, withRecordChange=()=>{};" }));
    } }],
  });
  const fixture = { world: {
    countryStats: { A: { customStats: { fortune: 50000 } } },
    character: { businesses: [{ id: "biz-a", name: "Aldwych Holdings", account: true, bank: 100000, stake: 100, status: "running" }] },
    ventures: { ventures: [{ id: "v", name: "Bean There", kind: "cafe", stage: "growing", audience: 300, staff: 1, sites: 1, owner: "Aldwych Holdings" }] },
    advisorOrders: { companyPolicies: [{ player: "A", company: "Aldwych Holdings", mode: "grow", reserve: 25000, committed: [{ id: "lease", sum: 10000 }], decisions: [{ id: "line", what: "A second line", cost: 60000, status: "approval", text: "A second line (£60,000) fits what Aldwych Holdings can spend, but needs your approval." }] }] },
  } };
  const loaded = { exports: {} };
  new Function("require", "module", "fixture", output.outputFiles[0].text)(createRequire(import.meta.url), loaded, fixture);
  const html = renderToStaticMarkup(React.createElement(loaded.exports.CompanyDesk, { game: { country: "A", gameDate: "2016-01-15" }, locked: false, fmt: (value) => String(Math.round(value)) }));
  assert.match(html, /\+ Start a business/);
  for (const text of ["Aldwych Holdings", "Free to spend", "65000", "Bottleneck", "Staff", "Hire for Bean There", "needs your approval", "Approve"]) assert.match(html, new RegExp(text.replace(/[+]/g, "\\+")), text);
  assert.match(html, /Listed companies/);
  assert.match(html, /Trading mandates/);
  assert.match(html, /Give the mandate/);
  const locked = renderToStaticMarkup(React.createElement(loaded.exports.CompanyDesk, { game: { country: "A", gameDate: "2016-01-15" }, locked: true, fmt: String }));
  assert.doesNotMatch(locked, /Start a business|>Approve</);
});
