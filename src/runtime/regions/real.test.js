// The countries whose provinces are real ones: china.js, russia.js, saudi.js and the rest, against the table and the facts of each.
import assert from "node:assert/strict";
import test from "node:test";
import { COUNTRY_FACTS } from "./countryFacts.js";
import { placeNamed, provinceTable } from "./provinces.js";
import { realCountries, realCountry } from "./real.js";

test("each real country's provinces are the table's, one for one, with figures for every one", () => {
  for (const country of realCountries()) {
    const { provinces, capital } = realCountry(country), names = provinceTable().filter((one) => one.from === country).map((one) => one.name);
    // (Britain's islands go by the rule.)
    if (country !== "United Kingdom") assert.deepEqual([...names].sort(), Object.keys(provinces).sort(), country);
    assert.ok(provinces[capital], `${country}: ${capital}`);
    for (const [name, one] of Object.entries(provinces)) assert.ok(one.people > 1e5 && one.out > 0 && one.out < 40 && one.made > 500 && one.towns, `${country}, ${name}`);
  }
});

test("all of a country's provinces come to about what the country itself has", () => {
  for (const country of realCountries()) {
    const all = Object.values(realCountry(country).provinces), people = all.reduce((sum, one) => sum + one.people, 0), facts = COUNTRY_FACTS[country];
    const mean = (key) => all.reduce((sum, one) => sum + one[key] * one.people, 0) / people;
    assert.ok(Math.abs(mean("out") - facts.out) < 1, `${country}: out of work ${mean("out")} and ${facts.out}`);
    if (country !== "United Kingdom") assert.ok(Math.abs(mean("made") / (facts.made * 0.7406) - 1) < 0.05, `${country}: made ${mean("made")}`);
  }
});

test("a story's names for places find their province", () => {
  const found = (name, country) => placeNamed(name, country)?.id;
  assert.deepEqual(["Grozny", "Chechnya", "Norilsk", "Volgograd", "Kazan", "Yakutsk", "Sevastopol", "Moscow"].map((name) => found(name)),
    ["North Caucasus", "North Caucasus", "Siberia", "Southern Russia", "Volga", "Far East", "Crimea", "Moscow"].map((name) => `Russia|${name}`));
  assert.deepEqual(["Shenzhen", "Lhasa", "Urumqi", "Harbin", "Hong Kong", "Wuhan"].map((name) => found(name)), ["Guangdong", "Tibet", "Xinjiang", "Heilongjiang", "Hong Kong", "Hubei"].map((name) => `China|${name}`));
  assert.deepEqual(["Jeddah", "Dhahran", "Taif", "Hail"].map((name) => found(name)), ["Mecca", "Eastern Province", "Mecca", "Ha'il"].map((name) => `Saudi Arabia|${name}`));
  // (Britain's North West is still Britain's.)
  assert.equal(found("North West", "United Kingdom"), "United Kingdom|North West");
});
