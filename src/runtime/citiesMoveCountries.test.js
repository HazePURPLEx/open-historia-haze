/*! Open Historia — a country's people follow its cities © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// Fork: "make the population number actually add to the population stat and change based on war and people leaving"
// (a player, 2026-12-10). A city an event changes moves its country's people by the same number.
import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import { countriesFollowingCities } from "./cityPopulation.js";

const sheets = () => ({ "Royal Commonwealth": { population: { total: 60_000_000 } }, "New Republica": { population: { total: 4_000_000 } } });

test("those who died come off their country; those born or arrived go on", () => {
  const out = countriesFollowingCities({ cities: [{ name: "Spokane", from: 200_000, to: 150_000, holder: "Royal Commonwealth" }], countryStats: sheets(), basis: { "Royal Commonwealth": 60_000_000 } });
  assert.equal(out.countryStats["Royal Commonwealth"].population.total, 59_950_000);
  assert.equal(out.basis["Royal Commonwealth"], 59_950_000, "its cities do not follow the change again");
  assert.deepEqual(out.moves, [{ city: "Spokane", holder: "Royal Commonwealth", change: -50_000 }]);
});

test("those who fled abroad move from one country to the other; a move within one moves nobody", () => {
  const fled = countriesFollowingCities({ cities: [{ name: "Spokane", from: 200_000, to: 150_000, holder: "Royal Commonwealth", elsewhere: "New Republica" }], countryStats: sheets() });
  assert.equal(fled.countryStats["Royal Commonwealth"].population.total, 59_950_000);
  assert.equal(fled.countryStats["New Republica"].population.total, 4_050_000);
  const within = countriesFollowingCities({ cities: [{ name: "Spokane", from: 200_000, to: 150_000, holder: "Royal Commonwealth", elsewhere: "royal commonwealth" }], countryStats: sheets() });
  assert.equal(within.countryStats["Royal Commonwealth"].population.total, 60_000_000);
  assert.equal(within.moves[0].within, true);
});

test("nothing moves for an unknown holder, a city with no figure before, or no change", () => {
  const base = sheets();
  for (const city of [{ name: "X", from: 100, to: 50, holder: "Atlantis" }, { name: "Y", from: 0, to: 500, holder: "New Republica" }, { name: "Z", from: 500, to: 500, holder: "New Republica" }]) {
    assert.equal(countriesFollowingCities({ cities: [city], countryStats: base }).countryStats, base);
  }
});

test("the turn runs it before the cities follow their countries, writing through the game's own patch", () => {
  const gameplay = fs.readFileSync(new URL("../Game/AI/gameplay.js", import.meta.url), "utf8");
  const at = gameplay.indexOf("await countriesFollowCities(");
  assert.ok(at > 0 && at < gameplay.indexOf("nextWorld = await citiesFollowCountries("));
  assert.match(gameplay, /patch: applyCountryStatPatchToWorld \}\);/);
  const schemas = fs.readFileSync(new URL("../Game/AI/gameplaySchemas.js", import.meta.url), "utf8");
  assert.match(schemas, /moved: textSchema\("Country the people who left went to, or newcomers came from; blank if died or born\."\)/);
});
