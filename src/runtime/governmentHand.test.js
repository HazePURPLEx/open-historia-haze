// The bodies of state of a game played as one person (27 December 2026): his to found and change in a country he leads, and nowhere else.
import test from "node:test";
import assert from "node:assert/strict";
import { advisorGovernmentBlock, applyGovernmentOps, bodiesOf, fileGovernmentReply, governmentHand, governmentInHand, settleGovernment, skipGovernmentBlock, withInstitution } from "./government.js";

const world = (leads, government = {}) => ({
  groups: { Zandar: { name: "Zandar", kind: "person" } }, person: { home: "Northland" }, government,
  politicalActors: { byPolity: Object.fromEntries(["Northland", "Southland"].map((country) => [country,
    { government: { headOfGovernment: leads.includes(country) ? "Zandar" : "Jo Lee", rulingPartyIds: [] }, parties: [] }])) },
});
const line = (rest) => `Done.\n[GOVERNMENT] ${rest}`;
const file = (at, rest) => fileGovernmentReply(at, line(rest), { date: "2016-05-01", polity: "Zandar" });
const names = (at) => at.government.institutions.map((entry) => `${entry.name}: ${entry.country || ""}`);

test("leading a country he founds its bodies; leading none, nothing is founded and he is told how", () => {
  const refused = file(world([]), "add | name: The Privy Council | kind: council");
  assert.equal(refused.changed, false);
  assert.match(refused.reply, /once you lead it/);
  const made = file(world(["Northland"]), "add | name: The Privy Council | kind: council | status: active");
  assert.deepEqual(names(made.world), ["The Privy Council: Northland"]);
  assert.equal(made.reply, "Done.");
});

test("one who leads two says which country; its name may be the same as the other's", () => {
  let at = file(world(["Northland", "Southland"]), "add | name: The Cabinet | kind: council").world;
  at = file(at, "add | name: The Cabinet | kind: council | country: the Southland").world;
  assert.deepEqual(names(at), ["The Cabinet: Northland", "The Cabinet of Southland: Southland"]);
  assert.deepEqual(bodiesOf(at, "Zandar", "Southland").institutions.map((entry) => entry.name), ["The Cabinet of Southland"]);
  const far = file(world(["Northland"]), "add | name: The Senate | kind: legislature | country: Southland");
  assert.equal(far.changed, false);
  assert.match(far.reply, /The Senate was not set up: you don't lead Southland\./);
});

test("out of office they stand as they were: neither changed, nor told to the time skip, nor marked quiet", () => {
  const { government } = file(world(["Northland"]), "add | name: The Privy Council | kind: council | status: active").world;
  const out = world([], government);
  assert.equal(file(out, "update | name: The Privy Council | head: Sam Reed").changed, false);
  assert.equal(skipGovernmentBlock(governmentInHand(out, "Zandar")), "");
  const told = advisorGovernmentBlock(government, { player: "Zandar", hand: governmentHand(out, "Zandar") });
  assert.match(told, /The Privy Council/);
  assert.doesNotMatch(told, /\[GOVERNMENT\]/);
  // Leading another country instead: the old one's stand beside the new one's.
  const south = world(["Southland"], government), hand = governmentHand(south, "Zandar");
  assert.match(file(south, "update | name: The Privy Council | head: Sam Reed").reply, /was not changed: you don't lead Northland/);
  assert.deepEqual(names(file(south, "add | name: The Privy Council | kind: council").world), ["The Privy Council: Northland", "The Privy Council of Southland: Southland"]);
  const settled = settleGovernment(south, { before: government, lines: [], events: [], date: "2016-06-01", polity: "Southland", player: "Zandar", hand });
  assert.equal(settled.world.government.institutions[0].quiet, "");
});

test("the time skip works those of the country he leads, and may found one there", () => {
  const at = file(world(["Northland"]), "add | name: The Privy Council | kind: council | status: active").world, hand = governmentHand(at, "Zandar");
  assert.match(skipGovernmentBlock(governmentInHand(at, "Zandar", hand), { player: "Zandar", hand }), /ONE event of Northland's news/);
  // None yet: told only when an Action of his could found the first.
  const none = governmentHand(world(["Northland"]), "Zandar");
  assert.equal(skipGovernmentBlock({}, { player: "Zandar", hand: none }), "");
  assert.match(skipGovernmentBlock({}, { player: "Zandar", hand: none, orders: true }), /government add \| name/);
  assert.equal(skipGovernmentBlock({}, { player: "Zandar", hand: governmentHand(world([]), "Zandar"), orders: true }), "");
  const next = applyGovernmentOps(at.government, [{ op: "add", fields: { name: "The Treasury", kind: "treasury" } }], { date: "2016-06-01", skip: true, hand });
  assert.equal(next.government.institutions[1].country, "Northland");
});

test("the Advisor is told only the way to found the first, then all of it; a country's own game as before", () => {
  const at = world(["Northland"]), first = advisorGovernmentBlock({}, { player: "Zandar", hand: governmentHand(at, "Zandar") });
  assert.match(first, /\[GOVERNMENT\] add \| name/);
  assert.ok(first.length < 1200, String(first.length));
  const both = governmentHand(world(["Northland", "Southland"]), "Zandar");
  assert.match(advisorGovernmentBlock({}, { player: "Zandar", hand: both }), /country: <its full name>/);
  const made = file(at, "add | name: The Privy Council | kind: council").world;
  assert.match(advisorGovernmentBlock(made.government, { player: "Zandar", hand: governmentHand(made, "Zandar") }), /\[GOVERNMENT\] <add\|update\|remove>/);
  assert.equal(governmentHand({ groups: {} }, "Northland"), null);
  assert.equal(applyGovernmentOps({}, [{ op: "add", fields: { name: "The Senate" } }]).government.institutions[0].country, undefined);
});

test("set up on the Power page it is that country's, beside another's of the same name", () => {
  const one = withInstitution({}, { name: "The Cabinet", country: "Northland" });
  assert.deepEqual(names({ government: withInstitution(one, { name: "The Cabinet", country: "Southland" }) }), ["The Cabinet: Northland", "The Cabinet of Southland: Southland"]);
});
