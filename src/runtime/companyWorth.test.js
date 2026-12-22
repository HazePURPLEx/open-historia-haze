// A company's worth follows what its ventures make (ventures.js companyWorth, character.js withCompanyWorths).
import test from "node:test";
import assert from "node:assert/strict";
import { netWorthOf, withCompanyWorths } from "./character.js";

const world = (audience, company = {}) => ({
  character: { businesses: [{ name: "Z-Corpo Ltd", value: 100, status: "running", account: true, ...company }] },
  ventures: { ventures: [{ name: "Z-Tally", kind: "app", stage: "growing", audience, subscription: 5, paying: 100, cut: 70, rate: 0, owner: "Z-Corpo", costs: 0, staff: 0 }] },
});
const worth = (w) => w.character.businesses[0].value;

test("a company is worth five years of its ventures' profit, up and down, after its directors' pay but not his", () => {
  let w = withCompanyWorths(world(10000)).world;
  assert.equal(worth(w), 2100000); // 10,000 x 5 x 70% x 12 x 5
  assert.equal(netWorthOf(w.character, 0).businesses, 2100000);
  w = withCompanyWorths({ ...w, ventures: world(5000).ventures }).world;
  assert.equal(worth(w), 1050000);
  assert.equal(withCompanyWorths(w).notes.length, 0);
  const paid = withCompanyWorths(world(10000, { directors: [{ name: "him", role: "Director", salary: 50000 }, { name: "Mia", role: "Director", salary: 20000 }] })).world;
  assert.equal(worth(paid), 2000000);
});

test("a higher figure he set stays, and a company with no ventures or none that pay is left alone", () => {
  assert.equal(worth(withCompanyWorths(world(10000, { value: 9000000 })).world), 9000000);
  assert.equal(worth(withCompanyWorths(world(0)).world), 100);
  const none = { character: { businesses: [{ name: "Shop", value: 500 }] }, ventures: world(10000).ventures };
  assert.equal(worth(withCompanyWorths(none).world), 500);
});

test("a new one is worth what it has proved: a week is not five years", () => {
  // Z-Call in HazePURPLEx's game (2026-12-17): a week out, about £4,160 a month, £374 in the account, "worth £250,000".
  const at = (ventures, date, value = 250000) => worth(withCompanyWorths({ character: { businesses: [{ name: "Z Corpo", value, worthAuto: value, status: "running", account: true }] }, ventures: { ventures } }, { date }).world);
  const call = { name: "Z-Call", kind: "app", stage: "launched", audience: 1189, subscription: 5, paying: 100, cut: 70, rate: 0, owner: "Z Corpo", costs: 0, staff: 0, started: "2015-12-20", releases: [{ what: "Launch", status: "out", date: "2016-01-01" }] };
  assert.equal(at([call], "2016-01-08"), 4790);
  assert.equal(at([call], "2016-07-01"), 125000);
  assert.equal(at([call], "2017-06-01"), 250000, "whole once it has traded a year");
  // A second app counts by its own time, not the first one's.
  const two = at([call, { ...call, name: "Z-Desk", releases: [{ what: "Launch", status: "out", date: "2017-06-01" }] }], "2017-06-08");
  assert.equal(two, 254000);
  assert.equal(at([{ ...call, releases: [], started: "" }], "2016-01-08"), 250000, "no date to go by: whole");
});

import { trailingDaily, businessTrade, normalizeVentures } from "./ventures.js";

test("marketing alone changes projected worth by five years of promotion", () => {
  const value = marketing => {
    const w = world(10000);
    w.ventures.ventures[0].marketing = marketing;
    return worth(withCompanyWorths(w).world);
  };
  const [app] = normalizeVentures(world(10000).ventures).ventures;
  const cost = businessTrade({...app,marketing:"heavy"},30).promo;
  assert.equal(cost, 6999.99);
  assert.equal(value("heavy"), Number(((value("none") - cost * 60)).toPrecision(3)));
});

test("daily earnings weight days and reject legacy or repeated periods", () => {
  const week = {from:"2016-01-01",date:"2016-01-08",days:7,operatingResult:700};
  const day = {from:week.date,date:"2016-01-09",days:1,operatingResult:-100};
  assert.equal(trailingDaily([week,day]),75);
  assert.equal(trailingDaily([week,week]),null);
  assert.equal(trailingDaily([{date:week.date,earned:50000}]),null);
});
