/*! Open Historia — who holds which office, by the record © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
import assert from "node:assert/strict";
import test from "node:test";
import { normalizeRostra } from "../rostraPeople.js";
import { peopleInPower } from "./known.js";

const UK = "United Kingdom";
const land = (type, government, parties = []) => ({ politicalSystem: { type, representation: "electoral" }, parties, government, leader: null });
const world = (byPolity, more = {}) => ({ politicalActors: { byPolity }, circle: { people: [] }, ...more });
const roles = (state, country, date = "2030-01-15") => Object.fromEntries(peopleInPower(state, country, { date }).filter((one) => one.real).map((one) => [one.name, [one.role, one.weight]]));

test("whoever led the country in this game and doesn't now says so, and not what they were before", () => {
  const left = [{ name: "Theresa May", title: "Prime Minister", country: UK }, { name: "Boris Johnson", title: "Prime Minister", country: UK }, { name: "Nicola Sturgeon", title: "President", country: "Atlantis" }];
  const now = roles(world({ [UK]: land("parliamentary_republic", { headOfGovernment: { name: "Keir Starmer", title: "Prime Minister" }, headOfState: "King Charles III" }) }, { rostra: { left } }), UK);
  assert.deepEqual(now["Theresa May"], ["Was Prime Minister", 3]); assert.deepEqual(now["Boris Johnson"], ["Was Prime Minister", 3]);
  assert.deepEqual(now["Nicola Sturgeon"], ["First Minister of Scotland", 4]); assert.deepEqual(now["Keir Starmer"], ["Prime Minister", 5]); assert.deepEqual(now["King Charles III"], ["Head of state", 2]);
  // (Written finer already.)
  const america = roles(world({ "United States": land("presidential_republic", { headOfState: "Joe Biden", headOfGovernment: "Joe Biden" }) }, { rostra: { left: [{ name: "Barack Obama", title: "President of the United States", country: "United States" }] } }), "United States");
  assert.equal(america["Barack Obama"][0], "President until 2017");
});

test("the government and the state are headed by whom the record has there", () => {
  const france = (head) => roles(world({ France: land("semi_presidential_republic", { headOfState: { name: "Emmanuel Macron", title: "President" }, headOfGovernment: head }) }), "France");
  assert.deepEqual(france("Manuel Valls")["Manuel Valls"], ["Prime Minister", 4]);
  const cazeneuve = france({ name: "Bernard Cazeneuve" }); assert.deepEqual(cazeneuve["Bernard Cazeneuve"], ["Prime Minister", 4]); assert.deepEqual(cazeneuve["Manuel Valls"], ["Was Prime Minister", 3]);
  const lecornu = france({ name: "Sébastien Lecornu" }); assert.deepEqual(lecornu["Sébastien Lecornu"], ["Prime Minister", 4]); assert.deepEqual(lecornu["Manuel Valls"], ["Was Prime Minister", 3]);
  assert.deepEqual(france(null)["Manuel Valls"], ["Prime Minister", 4], "nobody else is known to have it");
  const germany = roles(world({ Germany: land("parliamentary_republic", { headOfGovernment: "Angela Merkel", headOfState: { name: "Frank-Walter Steinmeier" } }) }), "Germany");
  assert.deepEqual(germany["Frank-Walter Steinmeier"], ["Head of state", 2]);
});

test("whoever led a party on the first day leads it until the record says somebody else does", () => {
  const labour = { id: "labour-party", name: "Labour Party" }, tories = { id: "conservative-party", name: "Conservative and Unionist Party" };
  const uk = (head, ruling, party = labour) => roles(world({ [UK]: land("parliamentary_republic", { headOfGovernment: head, rulingPartyIds: [ruling] }, [party, tories]) }), UK)["Jeremy Corbyn"];
  assert.deepEqual(uk("Theresa May", "conservative-party"), ["Leader of the Opposition", 4]);
  assert.deepEqual(uk("Keir Starmer", "labour-party"), ["Was Leader of the Opposition", 3]);
  assert.deepEqual(uk("Theresa May", "conservative-party", { ...labour, leader: { name: "Denise Okafor" } }), ["Was Leader of the Opposition", 3]);
  assert.equal(uk("Jeremy Corbyn", "labour-party")[1], 5);
});

test("all who have stopped leading a country are kept in the save, long years of them, and looked over once", () => {
  const left = Array.from({ length: 380 }, (_, at) => ({ name: `Leader ${at}`, title: "President", country: `Country ${at}` })), kept = normalizeRostra({ left }).left;
  assert.deepEqual(kept, left); assert.equal(normalizeRostra({ left: kept }).left, kept);
});
