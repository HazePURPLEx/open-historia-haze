import test from "node:test";
import assert from "node:assert/strict";

import {
  expandWholeCountryTransfer,
  namesWholeCountry,
  wholeCountrySourceToken,
} from "./territoryTransferScope.js";

const catalog = [
  { id: "fra-mainland", name: "France" },
  { id: "fra-overseas", name: "Guangzhouwan" },
  { id: "ger-mainland", name: "Germany" },
];

const ownerById = {
  "fra-mainland": "french republic",
  "fra-overseas": "french republic",
  "ger-mainland": "german empire",
};

const options = {
  catalog,
  resolveOwnerName: (value) => String(value ?? "").trim(),
  canonicalOwnerKey: (value) => String(value ?? "").trim().toLowerCase(),
  ownerKeyOf: (regionId) => ownerById[regionId] || "",
};

test("whole-country scope is owned by fromCode, not a stray regionId", () => {
  const transfer = {
    fromCode: "French Republic",
    toCode: "German Empire",
    regionId: "Guangzhouwan",
    regionName: "Guangzhouwan",
    wholeCountry: true,
  };

  assert.equal(wholeCountrySourceToken(transfer), "French Republic");
  assert.deepEqual(
    expandWholeCountryTransfer(transfer, options).map((entry) => entry.regionId),
    ["fra-mainland", "fra-overseas"],
  );
});

test("legacy whole-country payloads may still use the polity name in regionId when fromCode is absent", () => {
  const expanded = expandWholeCountryTransfer({
    toCode: "German Empire",
    regionId: "French Republic",
    wholeCountry: true,
  }, options);

  assert.deepEqual(expanded.map((entry) => entry.regionId), ["fra-mainland", "fra-overseas"]);
  assert.ok(expanded.every((entry) => entry.wholeCountry === undefined));
});

test("whole-country expansion excludes regions already controlled by the destination", () => {
  const expanded = expandWholeCountryTransfer({
    fromCode: "French Republic",
    toCode: "French Republic",
    regionId: "French Republic",
    wholeCountry: true,
  }, options);

  assert.deepEqual(expanded, []);
});

test("an unknown losing polity does not fall back to one coincidentally named province", () => {
  const expanded = expandWholeCountryTransfer({
    fromCode: "Unknown Polity",
    toCode: "German Empire",
    regionId: "Guangzhouwan",
    wholeCountry: true,
  }, options);

  assert.deepEqual(expanded, []);
});

// B-50 (Claude C, 2026-12-22): "Iraq took Al Jahrah", a town the map does not have, handed over all of Kuwait.
test("a place the map does not have is not the whole country; the country's own name, or no place at all, is", () => {
  const known = new Set(["kuwait", "iraq"]);
  const names = { resolveOwnerName: (value) => (known.has(String(value ?? "").trim().toLowerCase()) ? String(value).trim() : ""), canonicalOwnerKey: (value) => String(value ?? "").trim().toLowerCase() };
  const from = { fromCode: "Kuwait", toCode: "Iraq" };
  assert.equal(namesWholeCountry({ ...from, regionId: "Al Jahrah" }, names), false);
  assert.equal(namesWholeCountry({ ...from, regionId: "Al Jahrah", regionName: "Al Jahrah" }, names), false);
  assert.equal(namesWholeCountry({ ...from, regionId: "Iraq" }, names), false, "nor another country's name");
  assert.equal(namesWholeCountry({ ...from, regionId: "Kuwait" }, names), true);
  assert.equal(namesWholeCountry({ ...from, regionId: "KW", regionName: "kuwait" }, names), true);
  assert.equal(namesWholeCountry(from, names), true);
  assert.equal(namesWholeCountry({ toCode: "Iraq", regionId: "Kuwait" }, names), true, "with no losing side named, the name is it");
});
