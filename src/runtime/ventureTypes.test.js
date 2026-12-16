// Places and client work: businesses that do not grow as an app does (ventures.js VENTURE_KINDS type).
import test from "node:test";
import assert from "node:assert/strict";
import { VENTURE_KINDS, advisorVenturesBlock, applyVentureOps, businessTrade, churnOf, clientRoom, fileVentureReply, growthOf, kindOf, normalizeVentures, priceOver, reachOf, readVentureLines, settleVentures, staffNeeded, usualOf } from "./ventures.js";

const made = (kind, extra = {}) => normalizeVentures({ ventures: [{ name: "X", kind, stage: "launched", quality: 50, started: "2016-01-01", ...usualOf(kind), ...extra }] }).ventures[0];
const run = (venture, to = "2016-01-31", funds = 1e6) => { const s = settleVentures({ ventures: [venture] }, "2016-01-01", to, { funds: () => funds }); return { ...s, venture: s.ventures.ventures[0] }; };

test("kinds are read by their exact names, accents aside", () => {
  assert.deepEqual(["Café", "coffee shop", "Nightclub", "barber", "security company", "law firm", "a nice cafe"].map(kindOf), ["cafe", "cafe", "nightclub", "salon", "security", "practice", ""]);
});

test("the Advisor's line starts one with its usual prices, staff and wage, under what it says", () => {
  const [cafe] = fileVentureReply({}, "[VENTURE] add | name: Zed's | kind: café | stage: launched | price: 8", { date: "2016-01-01" }).world.ventures.ventures;
  assert.deepEqual([cafe.orders, cafe.price, cafe.unitCost, cafe.staff, cafe.sites, cafe.siteRent], [1.5, 8, 2, 6, 1, 3500]);
  assert.match(advisorVenturesBlock({ ventures: [cafe] }), /1 location, each with room for about 800/);
});

test("a place holds what its locations hold, pays their rent, and full grows no more", () => {
  const cafe = made("cafe", { audience: 800 });
  assert.equal(reachOf(cafe), 800);
  assert.equal(growthOf(cafe, 30).change, 0);
  assert.equal(staffNeeded(made("cafe", { sites: 3 })), 18);
  assert.equal(businessTrade(made("cafe", { sites: 2 }), 30).rent, 7000);
  assert.equal(run(made("cafe", { audience: 5000 })).venture.audience, 800);
});

test("another location opens at the skip, with its staff, and is paid for; one it cannot pay for waits", () => {
  const opened = run(made("cafe", { audience: 800, opening: 2 }), "2016-01-31", 70000);
  assert.deepEqual([opened.venture.sites, opened.venture.staff, opened.venture.opening, opened.venture.last.opened], [2, 12, 1, 60000]);
  assert.ok(opened.costs[0].amount > 60000);
  const poor = run(made("cafe", { audience: 800, opening: 1 }), "2016-01-31", 100).venture;
  assert.deepEqual([poor.sites, poor.opening], [1, 1]);
});

test("its manager opens more only when it is full, makes money, and half of what pays for it covers it", () => {
  const cafe = (extra) => made("cafe", { audience: 800, auto: true, started: "2015-01-01", ...extra });
  assert.equal(run(cafe(), "2016-01-31", 130000).venture.sites, 2);
  assert.equal(run(cafe(), "2016-01-31", 110000).venture.sites, 1);
  assert.equal(run(cafe({ audience: 300 })).venture.sites, 1);
  assert.equal(run(cafe({ siteRent: 90000 })).venture.sites, 1);
  assert.equal(run(cafe({ auto: false })).venture.sites, 1);
});

test("a client firm takes on what its people can handle, and its manager hires for more", () => {
  const firm = made("agency", { staff: 4, audience: 10 });
  assert.equal(clientRoom(firm), 10);
  assert.equal(run(firm).venture.audience, 10);
  const led = run(made("agency", { staff: 4, audience: 10, auto: true, quality: 90 })).venture;
  assert.ok(led.staff > 4 && led.audience > 10);
  // Its one client does not go in the rounding.
  assert.equal(run(made("security", { audience: 1 }), "2016-01-08").venture.audience, 1);
});

test("a better one can charge more; past that it wins fewer and loses more", () => {
  assert.equal(priceOver(made("gym", { subscription: 60, quality: 100 })), 1);
  const dear = made("gym", { subscription: 60, audience: 500 });
  assert.equal(priceOver(dear), 2);
  assert.ok(churnOf(dear) > churnOf(made("gym", { audience: 500 })));
  assert.ok(growthOf(dear, 30).change < growthOf(made("gym", { audience: 500 }), 30).change);
});

test("a skip may close a location but never opens one for him, and an app is as it was", () => {
  const ops = readVentureLines("venture update | name: X | locations: -1 | open: 3", { tagged: false });
  const after = applyVentureOps({ ventures: [made("cafe", { sites: 3 })] }, ops, { skip: true }).ventures.ventures[0];
  assert.deepEqual([after.sites, after.opening], [2, undefined]);
  const app = normalizeVentures({ ventures: [{ name: "Z", kind: "app", audience: 6000 }] }).ventures[0];
  assert.equal(app.sites, undefined);
  assert.equal(reachOf(app), VENTURE_KINDS.app.reach);
  assert.equal(businessTrade(app, 30).rent, 0);
});
