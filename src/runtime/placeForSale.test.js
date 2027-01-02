/*! Open Historia — buying a place on the map © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
import test from "node:test";
import assert from "node:assert/strict";
import { fortuneOf } from "./character.js";
import { hisAt, partOf, placeForSale, restOf, withPlaceBought, withRestBought } from "./placeForSale.js";
import { busyOf, standingNear, streetAt } from "./streetTrade.js";
import { monthlyIncome, normalizeVentures, reachOf, settleVentures, shareOf, staffNeeded, VENTURE_KINDS } from "./ventures.js";

const ME = "Ash Vale", DAY = "2016-03-01", HOW = { place: "London", country: "United Kingdom", near: 20 };
const spot = (one = "Pub", more = {}) => ({ id: `x|${one}|1|2`, name: "The Lamb", kind: "bar", one, lng: -0.05, lat: 51.54, ...more });
const world = (fortune = 5e6, more = {}) => ({ person: { home: "London", stats: [{ key: "fortune", label: "Fortune", kind: "currency", prefix: "£" }], values: { fortune } }, character: { settings: { fortuneStat: "fortune" }, possessions: [] }, builtInRules: { "n-street-full": "60" }, ...more });
const first = (w) => normalizeVentures(w.ventures).ventures[0];

test("a street is as busy as what stands within a short walk, without the place itself", () => {
  const here = spot(), near = { id: "a", lng: -0.0505, lat: 51.5401 }, far = { id: "b", lng: -0.06, lat: 51.54 };
  assert.equal(standingNear(here, [here, near, far]), 1);
  assert.equal(busyOf(world(), 30), 0.5); assert.equal(busyOf(world(), 900), 1);
  assert.equal(streetAt(world(), 0), 0.5); assert.equal(streetAt(world(), 60), 2); assert.equal(streetAt(world(), 20), 1);
});
test("every trade there is for sale makes money on any street, and more on a busier one", () => {
  for (const one of ["Pub", "Bar", "Restaurant", "Fast food", "Café", "Shop", "Hotel", "Gym", "Sports centre", "Nightclub"]) {
    const [quiet, usual, busy] = [0, 20, 60].map((near) => placeForSale(world(), spot(one), { ...HOW, near, date: DAY }));
    assert.ok(quiet.makes > 0 && quiet.price > 0, `${one} ${quiet.makes}`);
    assert.ok(busy.makes > usual.makes && usual.makes > quiet.makes, one); assert.ok(busy.price > quiet.price, one);
    assert.equal(reachOf(busy.venture), VENTURE_KINDS[busy.venture.kind].holds * 2); assert.ok(busy.venture.staff >= staffNeeded(busy.venture));
  }
  for (const one of ["Bank", "Theatre", "Cinema", "Pool"]) assert.equal(placeForSale(world(), spot(one), HOW), null);
});
test("bought: his bank pays what was said, and it is a business of his where it stands", () => {
  const before = world(), sale = placeForSale(before, spot(), { ...HOW, date: DAY }), done = withPlaceBought(before, ME, spot(), { ...HOW, date: DAY });
  assert.equal(done.problem, undefined); assert.equal(fortuneOf(done.world, ME), 5e6 - sale.price);
  assert.equal(hisAt(done.world, spot()).name, "The Lamb"); assert.deepEqual([first(done.world).lng, first(done.world).lat], [-0.05, 51.54]); assert.equal(partOf(first(done.world)), 100);
  assert.equal(withPlaceBought(done.world, ME, spot(), { ...HOW, date: DAY }).problem, "It's yours already.");
  const two = withPlaceBought(done.world, ME, spot("Pub", { id: "other", lng: -0.1 }), { ...HOW, date: DAY });
  assert.deepEqual(normalizeVentures(two.world.ventures).ventures.map((one) => one.name), ["The Lamb", "The Lamb 2"]);
  assert.equal(hisAt(two.world, spot("Pub", { id: "other", lng: -0.1 })).name, "The Lamb 2");
  assert.equal(withPlaceBought(world(10), ME, spot(), { ...HOW, date: DAY }).problem, "You don't have that much.");
});
test("a part of it pays him that part, and the rest can be bought", () => {
  const all = first(withPlaceBought(world(), ME, spot(), { ...HOW, date: DAY }).world), half = withPlaceBought(world(), ME, spot(), { ...HOW, part: 50, date: DAY }), had = first(half.world);
  assert.equal(shareOf(had), 0.5); assert.equal(monthlyIncome(had), monthlyIncome(all));
  const paid = (one) => { const out = settleVentures({ ventures: [one] }, DAY, "2016-03-31"); return out.payments[0].amount - out.costs[0].amount; };
  assert.ok(Math.abs(paid(had) * 2 - paid(all)) < 1); assert.ok(paid(all) > 0);
  const rest = withRestBought(half.world, ME, had.id, { date: DAY });
  assert.equal(shareOf(first(rest.world)), 1); assert.equal(fortuneOf(half.world, ME) - fortuneOf(rest.world, ME), restOf(half.world, had).price);
});
test("a business with no street of its own is as it was", () => {
  const plain = { id: "p", name: "Old", kind: "bar", stage: "growing", sites: 2, staff: 18, audience: 2000 }, kept = normalizeVentures({ ventures: [plain] }).ventures[0];
  assert.equal(reachOf(kept), 2400); assert.equal("street" in kept, false); assert.equal(staffNeeded(kept), 18);
});
