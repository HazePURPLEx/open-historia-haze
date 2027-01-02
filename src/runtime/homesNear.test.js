import test from "node:test";
import assert from "node:assert/strict";
import { fortuneOf, livingHomeOf, normalizeCharacter, settleCharacterPeriod } from "./character.js";
import { homeKindOf, nextHome } from "./homeRise.js";
import { homesNear, looksForHome, MORTGAGE, withHomeTaken } from "./homesNear.js";

const P = "Alex Carter", D = "2016-05-05";
const world = (fortune = 2000, home = "United Kingdom", more = []) => ({
  person: { home, moves: [], stats: [{ key: "fortune", label: "Fortune", kind: "money" }], values: { fortune } }, schedule: { settings: { home: "London" }, plans: [], entries: [] },
  character: normalizeCharacter({ possessions: [{ id: "room", name: "Rented room", category: "Properties", location: "London", value: 0, upkeep: 6600, home: true, residents: "Mum" }, { id: "bench", name: "Workbench", category: "Gear", location: "Rented room", value: 200 }, ...more] }),
});
const homes = (w) => w.character.possessions.filter((item) => item.category === "Properties");

test("renting a flat: he lives there, whoever lived with him too, and the rented room is given up", () => {
  const { world: next, gone } = withHomeTaken(world(), P, "one", D), home = livingHomeOf(next.character);
  assert.equal(gone, "Rented room");
  assert.deepEqual([homes(next).length, home.name, home.location, home.upkeep, home.residents, home.homeKind, home.value], [1, "One-bedroom flat", "London", 15000, "Mum", "flat", 0]);
  assert.equal(next.character.possessions.find((item) => item.id === "bench").location, "", "what stood in the room comes along");
  assert.equal(fortuneOf(next, P), 2000, "moving costs nothing on the day");
  assert.deepEqual([next.schedule.settings.home, next.person.home], ["London", "United Kingdom"], "he moved to no other town");
  assert.ok(!homesNear(next, P, D).some((one) => one.key === "one"), "the one he rents isn't offered again");
  const later = withHomeTaken(next, P, "house", D).world;
  assert.deepEqual([homes(later).length, homeKindOf(later.character)], [1, "house"]);
});

test("buying one: a tenth down out of the bank, the rest a mortgage, and the home is his to keep", () => {
  assert.equal(withHomeTaken(world(2000), P, "own-one", D).problem, "You don't have the deposit.");
  const { world: next } = withHomeTaken(world(30000), P, "own-one", D), home = livingHomeOf(next.character);
  assert.deepEqual([fortuneOf(next, P), home.value, home.owed, home.years, home.rate], [6000, 240000, 216000, MORTGAGE.years, MORTGAGE.rate]);
  assert.ok(Math.abs(home.payment - 1140) < 1, String(home.payment));
  const on = withHomeTaken(next, P, "studio", D).world;
  assert.deepEqual([homes(on).length, livingHomeOf(on.character).name], [2, "Studio flat"], "he keeps what he owns when he moves out");
});

test("what is said to be left over is what a month then leaves", () => {
  const w = world(20000), one = homesNear(w, P, D).find(({ key }) => key === "one"), next = withHomeTaken(w, P, "one", D).world;
  const after = settleCharacterPeriod(next, P, "2016-05-02", "2016-06-01").world;
  assert.ok(one.left < 0 && Math.abs(fortuneOf(after, P) - 20000 - (one.left * 12 * 30) / 365) < 1, `${fortuneOf(after, P)} ${one.left}`);
});

test("prices go by the country, and the greater homes follow the house", () => {
  const rent = (home) => homesNear(world(2000, home), P, D).find(({ key }) => key === "one").month;
  assert.equal(rent("United Kingdom"), 1250);
  assert.ok(rent("India") < 400 && rent("United States") > 1250);
  assert.deepEqual(["room", "studio", "flat", "house", "warehouse", "island"].map(nextHome), ["warehouse", "warehouse", "warehouse", "warehouse", "tower", ""]);
  assert.equal(looksForHome(world()), true);
  assert.equal(looksForHome({ character: normalizeCharacter({ possessions: [{ name: "Tower", category: "Properties", home: true, homeKind: "tower" }] }) }), false);
});
