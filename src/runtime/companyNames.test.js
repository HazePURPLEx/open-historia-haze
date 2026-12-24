/*! Open Historia — tests of a business under a new name © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
import test from "node:test";
import assert from "node:assert/strict";
import { fileCharacterReply, normalizeCharacter, withCharacterRecord } from "./character.js";
import { nameTaken, withNameFollowed, withNamesFollowed } from "./companyNames.js";
import { companyTree } from "./corporation.js";
import { floatOf, giftsOf } from "./investors.js";
import { fileVentureReply, normalizeVentures } from "./ventures.js";

const world = () => ({
  person: { name: "Rowan Vale", home: "United Kingdom" },
  character: {
    businesses: [
      { id: "b1", name: "Nova Ltd", stake: 100, status: "running", account: true, bank: 5000, directors: [{ name: "Mia Lane", role: "Social media manager", salary: 30000, posts: ["him", "Nova Ltd"] }] },
      { id: "b2", name: "Northline Robotics", stake: 80, status: "running", account: true, bank: 41000, parent: "Nova Ltd" },
    ],
    possessions: [{ id: "o1", name: "Unit 4", category: "Property", usedBy: "Nova Ltd", paidBy: "Nova Ltd", use: "Office", notes: "Nova Ltd moved in in May." }, { id: "o2", name: "Van", category: "Vehicles", heldBy: "Nova Ltd" }],
    ais: [{ id: "a1", name: "Ledger", job: { kind: "company", company: "Nova Ltd" } }],
    ledger: [{ date: "2016-05-01", text: "Paid by Nova Ltd", amount: 100 }],
  },
  ventures: { ventures: [
    { id: "v1", name: "Wave", kind: "app", stage: "launched", audience: 900, owner: "Nova Ltd" },
    { id: "v2", name: "Ripple", kind: "app", stage: "launched", audience: 90, owner: "Rowan Vale", builtOn: "Wave" },
  ], enterprise: { firms: [{ id: "b2", name: "Northline Robotics" }] } },
  deals: { deals: [{ id: "d1", with: "Halden", venture: "Wave", into: "Nova Ltd", status: "talking" }], press: [{ id: "p1", kind: "review", outlet: "The Dial", venture: "Wave" }],
    offers: [{ id: "f1", who: "Cobalt", what: "Nova Ltd", money: 9000, percent: 5 }], floats: [{ company: "Nova Ltd", price: 2, base: 2 }], gifts: [{ company: "Nova Ltd", who: "Mia Lane", percent: 2 }], seeking: ["Nova Ltd", "Wave"] },
  advisorOrders: { companyPolicies: [{ player: "Rowan Vale", company: "Nova Ltd", mode: "grow" }], commitments: [{ id: "c1", kind: "watch", company: "Nova Ltd", companyId: "b1" }], payroll: [{ firm: "b1", company: "Nova Ltd", previous: { company: "Nova Ltd" } }], operations: [{ id: "x", type: "pay" }] },
  rostra: { accounts: [{ key: "", followers: 10 }, { key: "co:nova ltd", followers: 4100 }] },
  socialFeed: [{ id: "s1", author: "Nova Ltd", co: "Nova Ltd", text: "Nova Ltd is hiring." }, { id: "s2", author: "Wave", ven: "v1", text: "Out now." }],
});
const renamed = (w, id, name) => withNamesFollowed(w, { ...w, character: withCharacterRecord(w.character, "businesses", { id, name }) });

test("a renamed company goes on owning, running and being owed all it did", () => {
  const before = world(), text = JSON.stringify(before), after = renamed(before, "b1", "Novum");
  assert.equal(JSON.stringify(before), text);
  assert.equal(normalizeVentures(after.ventures).ventures.find((one) => one.id === "v1").owner, "Novum");
  assert.deepEqual(companyTree(after, "Rowan Vale").roots.map((row) => [row.name, row.children.map((one) => one.name), row.products.map((one) => one.name)]), [["Novum", ["Northline Robotics"], ["Wave"]]]);
  const c = normalizeCharacter(after.character);
  assert.deepEqual([c.possessions[0].usedBy, c.possessions[0].paidBy, c.possessions[1].heldBy, c.businesses[0].directors[0].posts, after.character.ais[0].job.company], ["Novum", "Novum", "Novum", ["him", "Novum"], "Novum"]);
  assert.deepEqual([after.deals.deals[0].into, after.deals.offers[0].what, after.deals.seeking, floatOf(after, "Novum").price, giftsOf(after, "Novum").length], ["Novum", "Novum", ["Novum", "Wave"], 2, 1]);
  assert.deepEqual([after.advisorOrders.companyPolicies[0].company, after.advisorOrders.commitments[0].company, after.advisorOrders.payroll[0].company, after.advisorOrders.payroll[0].previous.company, after.advisorOrders.operations], ["Novum", "Novum", "Novum", "Novum", before.advisorOrders.operations]);
  assert.deepEqual([after.rostra.accounts[1], after.socialFeed[0].author, after.socialFeed[0].co], [{ key: "co:novum", followers: 4100 }, "Novum", "Novum"]);
  // What was written stays as it was written.
  assert.deepEqual([c.possessions[0].notes, after.socialFeed[0].text, after.character.ledger[0].text], ["Nova Ltd moved in in May.", "Nova Ltd is hiring.", "Paid by Nova Ltd"]);
  assert.equal(renamed(before, "b2", "Northline").ventures.enterprise.firms[0].name, "Northline");
});

test("a renamed venture keeps its deals, its press and what is built on it", () => {
  const before = world(), now = (rows) => rows.map((one) => (one.id === "v1" ? { ...one, name: "Tide" } : one));
  const after = withNamesFollowed(before, { ...before, ventures: { ...before.ventures, ventures: now(before.ventures.ventures) } });
  assert.deepEqual([after.ventures.ventures[1].builtOn, after.deals.deals[0].venture, after.deals.press[0].venture, after.deals.seeking, after.socialFeed[1].author], ["Tide", "Tide", "Tide", ["Nova Ltd", "Tide"], "Tide"]);
  assert.equal(after.ventures.ventures[0].owner, "Nova Ltd");
});

test("the Advisor's own line with a new name does the same", () => {
  const venture = fileVentureReply(world(), "[VENTURE] update | name: Wave | new name: Tide", { date: "2016-05-02" }).world;
  assert.equal(venture.deals.deals[0].venture, "Tide");
  const company = fileCharacterReply(world(), "[CHARACTER] business update | name: Nova Ltd | new name: Novum", { player: "Rowan Vale", date: "2016-05-02" }).world;
  assert.deepEqual([company.character.businesses.map((one) => one.name).sort(), company.ventures.ventures[0].owner], [["Northline Robotics", "Novum"], "Novum"]);
});

test("two of one name: each keeps its own, and what could mean either stays with the one it was", () => {
  const twins = world();
  twins.character.businesses.push({ id: "b3", name: "Nova Ltd", stake: 100, status: "running" });
  assert.equal(renamed(twins, "b3", "Other").ventures.ventures[0].owner, "Nova Ltd");
  assert.deepEqual([nameTaken(world(), "company", " nova  LTD", "b2"), nameTaken(world(), "company", "Nova Ltd", "b1"), nameTaken(world(), "company", "New"), nameTaken(world(), "venture", "wave")], [true, false, false, true]);
  // A café called what its company is called: the company's new name is its owner's, and the café and its deal keep their own.
  const same = world();
  same.ventures.ventures.push({ id: "v3", name: "Nova Ltd", kind: "cafe", stage: "launched", owner: "Nova Ltd" });
  same.deals.deals.push({ id: "d2", with: "Beans", venture: "Nova Ltd", status: "talking" });
  const after = renamed(same, "b1", "Novum");
  assert.deepEqual([after.ventures.ventures[2].name, after.ventures.ventures[2].owner, after.deals.deals[1].venture], ["Nova Ltd", "Novum", "Nova Ltd"]);
  // Nothing there, nothing done.
  assert.equal(withNameFollowed(null, { kind: "company", from: "A", to: "B" }), null);
  const empty = {};
  assert.deepEqual(withNamesFollowed(empty, {}), {});
});
