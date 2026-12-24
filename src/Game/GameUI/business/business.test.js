/*! Open Historia — tests of the Business screen's list and links © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
import test from "node:test";
import assert from "node:assert/strict";
import { holdingOf, holdingsOf, leadsFrom } from "./model.js";
import { spotOf } from "../window/spots.js";

const world = () => ({
  person: { name: "Rowan Vale", home: "United Kingdom" },
  circle: { people: [{ id: "p1", name: "Tom Ashby", group: "circle" }] },
  character: {
    businesses: [
      { id: "b1", name: "Vale Group", kind: "Holding company", stake: 100, value: 0, status: "running", account: true, bank: 5000 },
      { id: "b2", name: "Northline Robotics", kind: "Robots", stake: 80, value: 900000, status: "running", account: true, bank: 41000, parent: "Vale Group", directors: [{ name: "him", role: "Director", salary: 0 }, { name: "Tom Ashby", role: "COO", salary: 40000 }] },
      { id: "b3", name: "Old Forge", stake: 100, value: 0, status: "sold" },
    ],
    possessions: [{ id: "o1", name: "Unit 4", kind: "property", category: "Property", location: "Speke", usedBy: "Northline Robotics", use: "factory" }],
  },
  ventures: { ventures: [
    { id: "v1", name: "Bean There", kind: "cafe", stage: "growing", audience: 300, staff: 0, sites: 1, owner: "Northline Robotics" },
    { id: "v2", name: "Wave", kind: "app", stage: "launched", audience: 10, builtOn: "Bean There" },
    { id: "v3", name: "Dead Game", kind: "game", stage: "closed" },
  ] },
  deals: { deals: [{ id: "d1", with: "Halden Freight", about: "Six loaders", venture: "Northline Robotics", status: "talking" }, { id: "d2", with: "Nobody", venture: "Northline Robotics", status: "off" }] },
});

test("everything he has that trades is one list, a company before those under it, and the finished ones apart", () => {
  const rows = holdingsOf(world(), "Rowan Vale");
  assert.deepEqual(rows.map((row) => [row.key, row.under, row.gone]), [["company:Vale Group", "", false], ["company:Northline Robotics", "Vale Group", false], ["company:Old Forge", "", true], ["venture:v1", "Northline Robotics", false], ["venture:v2", "", false], ["venture:v3", "", true]]);
  assert.match(holdingOf(rows, "venture:v1").needs.join(" "), /Short of staff/);
  // By its key, or by the name he has just given one.
  assert.equal(holdingOf(rows, "wave").key, "venture:v2");
  assert.equal(holdingOf(rows, "company:Nothing"), null);
  // Read, never written; and an empty game has an empty list.
  const kept = world(), before = JSON.stringify(kept);
  holdingsOf(kept, "Rowan Vale");
  assert.equal(JSON.stringify(kept), before);
  assert.deepEqual(holdingsOf({}, ""), []);
});

test("a company's page leads to who runs it, what owns it, what it owns and sells, its deals and where it is based", () => {
  const w = world(), rows = holdingsOf(w, "Rowan Vale"), leads = leadsFrom(w, holdingOf(rows, "company:Northline Robotics"), rows, { player: "Rowan Vale" });
  const said = leads.map((row) => `${row.label}: ${row.text}`);
  for (const each of ["COO: Tom Ashby", "Owned by: Vale Group", "Sells: Bean There", "Deal with: Halden Freight", "Factory: Unit 4"]) assert.ok(said.includes(each), `${each} in ${said.join("; ")}`);
  assert.ok(!said.some((each) => each.includes("Nobody") || each.includes("him")), "a deal that is off, and himself, are not there");
  // Each goes somewhere: Link asks spots.js the same.
  const opens = Object.fromEntries(leads.map((row) => [row.label, spotOf(w, row.to)]));
  assert.deepEqual(opens["Owned by"], { screen: "business", tab: "corporation", one: "company:Vale Group" });
  assert.deepEqual(opens.Sells, { screen: "business", tab: "corporation", one: "venture:v1" });
  assert.deepEqual(opens.Factory, { screen: "you", tab: "properties" });
  assert.equal(opens.COO.screen, "people");
  assert.deepEqual(leadsFrom(w, holdingOf(rows, "venture:v2"), rows).map((row) => row.text), ["Bean There"]);
});

test("two of one name both have a page, and a company's name leads to the company, not to what it sells", () => {
  const w = world();
  w.character.businesses.push({ id: "b4", name: "Old Forge", stake: 100, status: "running" }, { id: "b5", name: "Bean There", stake: 100, status: "running", account: true });
  w.ventures.ventures[0].owner = "Bean There";
  const rows = holdingsOf(w, "Rowan Vale"), forges = rows.filter((row) => row.name === "Old Forge");
  assert.equal(forges.length, 2);
  assert.deepEqual(new Set(forges.map((row) => holdingOf(rows, row.key).business.id)), new Set(["b3", "b4"]));
  const owner = leadsFrom(w, holdingOf(rows, "venture:v1"), rows, { player: "Rowan Vale" }).find((lead) => lead.label === "Owned by");
  assert.equal(spotOf(w, owner.to).one, "company:Bean There");
  assert.equal(spotOf(w, leadsFrom(w, holdingOf(rows, "company:Bean There"), rows, {}).find((lead) => lead.label === "Sells").to).one, "venture:v1");
});

test("a factory whose pilot has passed says it waits for him, till somebody runs it for him", () => {
  const w = world(), firm = { id: "b2", name: "Northline Robotics", capital: 0, stage: "pilot", project: {}, orders: [], invoices: [], events: [], entries: [], bills: [], executives: [], arrears: 0, reserve: 0, totals: { equipment: 0 }, period: {} };
  w.character.businesses[1].bank = 90000;
  w.ventures.enterprise = { version: 1, date: "2016-05-05", firms: [firm], receipts: [], market: [] };
  const needs = (world) => holdingOf(holdingsOf(world, "Rowan Vale"), "company:Northline Robotics").needs;
  assert.deepEqual(needs(w), ["Its pilot has passed: it's ready for you to launch."]);
  w.character.businesses[1].bank = 10;
  assert.match(needs(w)[0], /hasn't the money/);
  firm.stage = "building";
  assert.deepEqual(needs(w), []);
});
