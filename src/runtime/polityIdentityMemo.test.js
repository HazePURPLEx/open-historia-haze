import assert from "node:assert/strict";
import test from "node:test";

import { buildPolityIdentityIndex, resolvePolityIdentity, resolveScriptedPolityIdentity, withSameMap } from "./polityIdentity.js";

// The name folds remember their answers (2026-10-24). A remembered answer must
// be the answer: the same resolution on a first and a later asking, for names
// that differ only in what the fold removes, and after the store is emptied.
const world = {
  polityOverrides: {
    "Kingdom of Spain": { name: "Kingdom of Spain", aliases: ["Spain"], status: "active" },
    "Carlist Spain": { name: "Carlist Spain", status: "active" },
    "Empire of Brazil": { name: "Empire of Brazil", aliases: ["Brasil"], status: "active" },
    "Ottoman Empire": { name: "Ottoman Empire", status: "active" },
  },
  regionOwnershipOverrides: { R1: "Kingdom of Spain", R2: "Carlist Spain", R3: "Empire of Brazil", R4: "Ottoman Empire" },
};

const ask = (token) => resolvePolityIdentity(token, world).resolved;

test("a name resolves the same on every asking", () => {
  const tokens = ["Spain", "kingdom of spain", "  Kingdom   of  Spain ", "Kingdom of Spain", "Brasil", "Empire of Brazil", "Brazil", "the Ottoman Empire", "Ottoman", "Carlist Spain", "Nowhere"];
  const first = tokens.map(ask);
  const again = tokens.map(ask);
  assert.deepEqual(again, first);
  assert.equal(ask("  Kingdom   of  Spain "), "Kingdom of Spain");
  assert.equal(ask("Brasil"), "Empire of Brazil");
});

test("a given index answers as a fresh one", () => {
  const index = buildPolityIdentityIndex(world);
  for (const token of ["Spain", "Brasil", "Ottoman", "Carlist Spain", "Nowhere", ""]) {
    assert.deepEqual(resolvePolityIdentity(token, world, { identityIndex: index }), resolvePolityIdentity(token, world));
  }
});

test("many distinct names, past what the store keeps, still resolve", () => {
  for (let i = 0; i < 25000; i += 1) ask(`Polity number ${i}`);
  assert.equal(ask("Spain"), "Kingdom of Spain");
  assert.equal(ask("Brasil"), "Empire of Brazil");
});

// The index counts every region's owner once, for its own counts and its polities' (whether one holds land is
// what keeps a lapsed name active: a polity with regions is current whatever its status says).
test("an index's polities are counted from the same regions as the index", () => {
  const held = {
    polityOverrides: {
      Aland: { name: "Aland", status: "active" },
      "Old Aland": { name: "Old Aland", status: "dissolved" },
      Borduria: { name: "Borduria", status: "dissolved" },
    },
    regionOwnershipOverrides: { R1: "Aland", R2: " Aland ", R3: "Borduria", R4: "", R5: "Syldavia" },
  };
  const index = buildPolityIdentityIndex(held);
  assert.deepEqual([...index.ownershipCounts], [["Aland", 2], ["Borduria", 1], ["Syldavia", 1]]);
  const declared = Object.fromEntries(index.declared.map((entry) => [entry.canonical, [entry.ownedRegions, entry.active]]));
  assert.deepEqual(declared, { Aland: [2, true], "Old Aland": [0, false], Borduria: [1, true] });
});

// A skip's days ask of thousands of worlds with one same map (2026-12-27: 66 s of a half year, down to 10).
test("while a skip's days go on, a map is counted once, and a changed one afresh", () => {
  let read = 0;
  const map = { get R1() { read += 1; return "Aland"; }, get R2() { read += 1; return "Borduria"; } }, polityOverrides = { Aland: { name: "Aland", status: "dissolved" }, Borduria: { name: "Borduria", aliases: ["The Bordurians"], status: "" } };
  const day = (n, more = {}) => ({ polityOverrides, regionOwnershipOverrides: map, day: n, ...more });
  withSameMap(() => {
    for (let n = 0; n < 50; n += 1) { assert.equal(resolveScriptedPolityIdentity(day(n), "The Bordurians"), "Borduria"); buildPolityIdentityIndex(day(n)); }
    assert.equal(read, 2);
    // Borduria falls: its land is another's in the record that takes the old one's place, and so it is no country any more.
    assert.equal(resolveScriptedPolityIdentity(day(51, { regionOwnershipOverrides: { R1: "Aland", R2: "Aland" } }), "The Bordurians"), "");
    assert.equal(resolveScriptedPolityIdentity(day(52, { polityOverrides: { ...polityOverrides, Borduria: { name: "Borduria" }, Bordurians: { name: "The Bordurians", status: "active" } } }), "The Bordurians"), "Bordurians");
    assert.equal(resolveScriptedPolityIdentity(day(53), "The Bordurians"), "Borduria");
  });
  // Outside it nothing is kept: a turn writes into a map in place.
  const own = { polityOverrides, regionOwnershipOverrides: { R1: "Borduria" } };
  assert.equal(resolveScriptedPolityIdentity(own, "Borduria"), "Borduria");
  own.regionOwnershipOverrides.R1 = "Aland";
  assert.equal(resolveScriptedPolityIdentity(own, "Borduria"), "");
  withSameMap(() => assert.equal(resolveScriptedPolityIdentity(own, "Borduria"), ""));
  own.regionOwnershipOverrides.R1 = "Borduria";
  withSameMap(() => assert.equal(resolveScriptedPolityIdentity(own, "Borduria"), "Borduria"));
});

test("a map of one's own is told apart from the world's", () => {
  const shared = { polityOverrides: { Aland: { name: "Aland", status: "active" } }, regionOwnershipOverrides: { R1: "Aland" } };
  withSameMap(() => {
    assert.equal(resolveScriptedPolityIdentity(shared, "France"), "France");
    assert.equal(resolveScriptedPolityIdentity({ ...shared, customRegions: true }, "France"), "");
    assert.equal(resolveScriptedPolityIdentity({ ...shared, customRegions: true, ownerCodes: ["France"] }, "France"), "France");
    assert.equal(resolveScriptedPolityIdentity(shared, "France"), "France");
  });
});
