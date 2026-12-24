/*! Open Historia — who stands on which page of People: tests © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// Run: node --test src/runtime/peoplePages.test.js
import test from "node:test";
import assert from "node:assert/strict";
import { hasRecord, leadsTo, looksOf, peoplePages } from "./peoplePages.js";

const date = "2016-05-01", card = (name, more = {}) => ({ id: name, name, status: "active", group: "people", ...more });
const world = {
  person: { name: "Rowan Marsh", home: "United Kingdom" },
  circle: { people: [
    card("Priya Nair", { stage: "girlfriend", born: "1990", role: "Barrister", wants: "one weekend away", lastSeen: "2016-04-20", met: "At a talk" }),
    card("Tom Ashby", { stage: "friend", group: "circle", role: "Runs your workshops", lastSeen: "2016-04-28", met: "At school" }),
    card("Marcus Hale", { group: "circle", role: "Head of money", lastSeen: "2016-04-01", met: "He answered an advert" }),
    card("Yusuf Demir", { stage: "met", standing: "hostile", role: "Owns Demir Automation", met: "In court" }),
    card("Jeremy Corbyn", { stage: "met", role: "Leader of the Labour Party", met: "At a rally" }),
    card("Lena Holt", { stage: "met", role: "Journalist", met: "She rang you" }),
    card("Ruth Marsh", { stage: "family", status: "dead" }),
    card("Sana Malik", { role: "Singer", born: "1987", notes: "Number one for six weeks" }),
    card("Ada Quill", { talent: "Sees how machines fail before they do" }),
  ] },
  household: {
    profiles: [{ name: "Priya Nair", attraction: 9, looks: "Dark hair" }, { name: "Sana Malik", attraction: 10 }, { name: "Lena Holt", attraction: 7 }],
    girlfriends: [{ name: "Priya Nair", since: "2016-03-04" }], contacts: [{ name: "Noor Aziz" }], brides: [{ name: "Isla Grant" }],
    cults: [{ name: "The Sun Choir", members: [{ name: "Priya Nair", rank: "First Voice" }] }],
  },
  character: { businesses: [{ id: "biz-1", name: "Northline", directors: [{ name: "Tom Ashby", role: "Chair" }, { name: "Viktor Lund", role: "Director" }, { name: "Rowan Marsh", role: "Owner" }] }] },
  socialFeed: [
    { id: "p1", date: "2016-04-02", kind: "voice", author: "Inès Morel", role: "Engineer", country: "France", text: "Fixed a tram with a hairpin.", reach: "famous" },
    { id: "p2", date: "2016-04-03", kind: "voice", author: "Some Neighbour", text: "Lovely day.", reach: "ordinary" },
    { id: "p3", date: "2016-04-04", kind: "voice", author: "Lena Holt", text: "I know him.", reach: "famous" },
  ],
};
const pages = peoplePages(world, { date, player: "United Kingdom" }), names = (people) => people.map((one) => one.name), part = (rows, key) => rows.find((one) => one.key === key)?.people || [];

test("everybody with a card is on one page, by what they are to him, whoever he saw last first", () => {
  assert.deepEqual(pages.circle.map((one) => [one.key, names(one.people)]), [["close", ["Tom Ashby", "Priya Nair", "Isla Grant"]], ["power", ["Jeremy Corbyn"]], ["work", ["Marcus Hale", "Yusuf Demir"]]]);
  assert.deepEqual(names(pages.know), ["Lena Holt", "Noor Aziz"]);
  assert.deepEqual(names(pages.gone), ["Ruth Marsh"]);
  const everywhere = [...pages.all, ...pages.unmet.flatMap((one) => one.people)].map((one) => one.name);
  assert.equal(new Set(everywhere).size, everywhere.length, "nobody twice");
  for (const { name } of world.circle.people) assert.ok(everywhere.includes(name), name);
});

test("those he hasn't met come from what the game has, never himself and never somebody he knows", () => {
  assert.deepEqual(names(part(pages.unmet, "heard")), ["Sana Malik"]);
  assert.deepEqual(names(part(pages.unmet, "gift")), ["Ada Quill"]);
  assert.deepEqual(part(pages.unmet, "work").map((one) => [one.name, one.what]), [["Viktor Lund", "Director, Northline"]]);
  assert.deepEqual(names(part(pages.unmet, "news")), ["Inès Morel"], "not a neighbour with a phone, nor one he knows");
  const power = part(pages.unmet, "power");
  assert.ok(power.length > 3 && power.every((one) => one.person && one.country === "United Kingdom") && !names(power).includes("Jeremy Corbyn"));
  assert.deepEqual(peoplePages({}, { date }).unmet, [], "an empty game makes nobody up");
});

test("how attractive he finds them is on their card, only for one known to be 18", () => {
  const looks = (name) => [...pages.all, ...pages.unmet.flatMap((one) => one.people)].find((one) => one.name === name).looks;
  assert.deepEqual([looks("Priya Nair"), looks("Sana Malik"), looks("Tom Ashby")], [9, 10, 0]);
  assert.equal(looks("Lena Holt"), 0, "her age isn't known");
  assert.equal(looksOf(world.household, "Priya Nair", 17), 0);
});

test("somebody leads to their company, their office, their followers and their next plan, by the records' own names", () => {
  assert.deepEqual(leadsTo(world, "Tom Ashby").map((one) => [one.say, one.name, one.to.kind]), [["Chair", "Northline", "company"]]);
  assert.deepEqual(leadsTo(world, "Priya Nair", { plans: [{ id: "w-1", say: "6 May" }] }).map((one) => [one.say, one.name, one.to.kind]), [["First Voice", "The Sun Choir", "followers"], ["Seeing them", "6 May", "week"]]);
  assert.deepEqual(leadsTo(world, "Jeremy Corbyn").map((one) => [one.to.kind, one.to.country]), [["office", "United Kingdom"]]);
  assert.deepEqual([hasRecord(world, "Priya Nair"), hasRecord(world, "Marcus Hale")], [true, false]);
});
