/*! Open Historia — his women in money, business and crime, level by level © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
import assert from "node:assert/strict";
import { test } from "node:test";
import { settleCharacterPeriod } from "./character.js";
import { withRecord } from "./household.js";
import { offersComing } from "./investors.js";
import { BLACK_MARKET, goodsPrice, SHOP } from "./shop.js";
import { LOCAL, NATIONAL, putOnWeb, REGIONAL, withJob, WORLD } from "./theWeb.js";
import { cityGangs } from "./turf/ground.js";
import { buyGround, priceOf } from "./turf/ground.js";
import { areaById, CITIES } from "./turf/areas.js";
import { dealerBrings, tradeMonth } from "./turf/trade.js";
import { boostOf, monthlyIncome, normalizeVentures, venturesOwners } from "./ventures.js";

const player = "Rowan Marsh", GB = "United Kingdom", date = "2016-05-05", NAMES = ["Dana Holt", "Tessa Reeve"], near = (a, b, by = 1e-6) => assert.ok(Math.abs(a - b) <= by, `${a} ${b}`);
const start = (more = {}) => ({
  household: {}, circle: { people: NAMES.map((name) => ({ id: name.toLowerCase().replace(" ", "-"), name, group: "people", born: "1984-05-02" })) },
  person: { name: player, home: GB, at: GB, stats: [], values: {} }, schedule: { settings: { home: "Hackney, London" } }, ...more, character: { born: "1990-01-01", ...more.character },
});
const must = (done) => { assert.equal(done.problem, ""); return done.world; };
const inside = (world, door, level, place, name = NAMES[0]) => { const on = must(putOnWeb(world, name, { class: door, level, place }, { date })); return must(withJob({ ...on, household: withRecord(on.household, "lovers", { name, status: "ongoing", firstNight: date }) }, name, "open", { date })); };
const LEVELS = [[LOCAL, "Hackney"], [REGIONAL, "London"], [NATIONAL, GB], [WORLD, ""]], ELSEWHERE = [[LOCAL, "Leeds"], [REGIONAL, "Leeds"], [NATIONAL, "France"]];

test("money: a mortgage costs a tenth less in interest where she is, and its payment stays", () => {
  const houses = (item = {}) => start({ character: { settings: { fortuneStat: "fortune" }, possessions: [{ id: "h", name: "Flat", category: "Properties", value: 300000, owed: 200000, rate: 5, years: 25, ...item }] } });
  const month = (world) => { const done = settleCharacterPeriod({ ...world, stats: { [player]: { fortune: 100000 } } }, player, "2016-01-01", "2016-01-31"), flat = done.world.character.possessions[0]; return { paid: done.mortgages, interest: flat.owed - 200000 + (done.mortgages || 0) }; };
  const was = month(houses()); assert.ok(was.interest > 700, `${was.interest}`);
  for (const [level, place] of LEVELS) { const now = month(inside(houses(), "money", level, place)); near(now.interest / was.interest, 0.9, 0.001); assert.equal(now.paid, was.paid); }
  for (const [level, place] of ELSEWHERE) assert.deepEqual(month(inside(houses(), "money", level, place)), was);
  near(month(inside(houses({ location: "Leeds" }), "money", LOCAL, "Leeds")).interest / was.interest, 0.9, 0.001); assert.deepEqual(month(inside(houses({ location: "Leeds" }), "money", LOCAL, "Hackney")), was);
  near(month(inside(inside(houses(), "money", NATIONAL, GB), "money", LOCAL, "Hackney", NAMES[1])).interest / was.interest, 0.85, 0.001);
});
const firm = (more = {}) => ({ id: "v1", name: "Regring", kind: "business", stage: "launched", quality: 70, audience: 400, orders: 1, price: 20, cut: 100, started: "2015-01-01", ...more });
const firms = (...all) => start({ ventures: normalizeVentures({ ventures: all }) }), sells = (world, id = "v1") => { const owners = venturesOwners(world, player); return boostOf(world.ventures.ventures.find((one) => one.id === id), owners).sells || 1; };
test("business: his companies sell 10, 20 and 30% more where she is, and those abroad 20% from the level of the world", () => {
  const world = firms(firm(), firm({ id: "v2", name: "Regring France", country: "France", place: "Ile-de-France", branchOf: "v1" }), firm({ id: "v3", name: "Hers", owner: "Tessa Reeve" })), at = (level, place, id) => sells(inside(world, "business", level, place), id);
  LEVELS.forEach(([level, place], n) => near(at(level, place), [1.1, 1.2, 1.3, 1.3][n])); for (const [level, place] of ELSEWHERE) assert.equal(at(level, place), 1);
  assert.equal(at(NATIONAL, GB, "v2"), 1); near(at(NATIONAL, "France", "v2"), 1.3); near(at(WORLD, "", "v2"), 1.2); assert.equal(at(WORLD, "", "v3"), 1, "somebody else's company is hers");
  near(sells(inside(inside(world, "business", WORLD, ""), "business", NATIONAL, "France", NAMES[1]), "v2"), 1.45);
  const takes = (w) => { const owners = venturesOwners(w, player), venture = w.ventures.ventures[0]; return monthlyIncome(venture, boostOf(venture, owners)); }; near(takes(inside(world, "business", NATIONAL, GB)) / takes(world), 1.3, 0.001); assert.equal(Object.hasOwn(venturesOwners(world, player), "sells"), false);
});
test("money: investors pay 10 and 30% more, and 10 more again from the level of the world", () => {
  const world = firms(firm({ audience: 9000 }), firm({ id: "v2", name: "Regring France", country: "France", place: "Ile-de-France", audience: 9000 })), offers = (w) => Object.fromEntries(Array.from({ length: 30 }, (_, n) => offersComing(w, `2016-0${1 + (n % 9)}-0${1 + Math.floor(n / 9)}`, "2017-06-01", { leader: player })).flat().filter((one) => one.kind === "whole").map((one) => [one.id, one]));
  const was = offers(world), ratio = (w, name) => { const now = offers(w), rows = Object.values(was).filter((one) => one.what === name && now[one.id]); assert.ok(rows.length > 0, name); return rows.reduce((sum, one) => sum + now[one.id].money / one.money, 0) / rows.length; };
  [1, 1.1, 1.3, 1.4].forEach((more, n) => near(ratio(inside(world, "money", ...LEVELS[n]), "Regring"), more, 0.02)); near(ratio(inside(world, "money", NATIONAL, GB), "Regring France"), 1); near(ratio(inside(world, "money", NATIONAL, "France"), "Regring France"), 1.3, 0.02); near(ratio(inside(world, "money", WORLD, ""), "Regring France"), 1.4, 0.02);
});
test("crime: a borough is cheaper and its dealers sell more where she is, and the black market from the national level", () => {
  const dealer = { gangs: { dealers: [{ id: "d", name: "Sid Kane", area: "hackney", drug: "cocaine", since: date }] }, character: { turf: [{ name: "Hackney", kind: "streets", area: "hackney", where: "London", status: "held", pays: 15000 }] } }, world = start(dealer), hackney = areaById("hackney"), camden = areaById("camden"), was = priceOf(world, [hackney]), sold = dealerBrings(world, "cocaine", "hackney");
  LEVELS.forEach((row, n) => { const w = inside(world, "crime", ...row), part = [0.1, 0.2, 0.3, 0.3][n]; near(priceOf(w, [hackney]) / was, 1 - part, 1e-4); near(dealerBrings(w, "cocaine", "hackney") / sold, 1 + part, 0.01); near(tradeMonth(w, "hackney") / tradeMonth(world, "hackney"), 1 + part, 0.01); near(priceOf(w, [camden]) / priceOf(world, [camden]), n ? 1 - part : 1, 1e-4); });
  for (const row of ELSEWHERE) assert.equal(priceOf(inside(world, "crime", ...row), [hackney]), was);
  // What is asked is what is paid, for one borough and for all a gang has.
  const [gang] = cityGangs(world, CITIES[0]), w = inside(world, "crime", REGIONAL, "London"), now = cityGangs(w, CITIES[0]).find((one) => one.id === gang.id); near(now.price / gang.price, 0.8, 1e-4);
  const rich = (one) => ({ ...one, stats: { [player]: { fortune: 1e9 } }, character: { ...one.character, settings: { fortuneStat: "fortune" }, cash: 1e9 } }), bought = buyGround(rich(w), player, { area: "camden", date }); assert.equal(bought.problem, ""); assert.equal(1e9 - bought.world.character.cash, priceOf(w, [camden]));
  const goods = BLACK_MARKET[0], asks = (one) => goodsPrice(one, goods) / goodsPrice(world, goods); assert.equal(asks(w), 1); near(asks(inside(world, "crime", NATIONAL, GB)), 0.7, 0.01); assert.equal(asks(inside(world, "crime", NATIONAL, "France")), 1); near(asks(inside(world, "crime", WORLD, "")), 0.7, 0.01);
  const abroad = { ...world, person: { ...world.person, at: "France" } }; near(goodsPrice(inside(abroad, "crime", NATIONAL, "France"), goods) / goodsPrice(abroad, goods), 0.7, 0.01); assert.equal(goodsPrice(inside(world, "crime", WORLD, ""), SHOP[0]), SHOP[0].price, "the shop asks what it asks");
});
