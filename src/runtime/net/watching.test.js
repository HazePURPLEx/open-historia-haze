/*! Open Historia — what he sees and hears of a country on the Net © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
import assert from "node:assert/strict";
import test from "node:test";
import { headOf } from "../countryParts.js";
import { sumsOf } from "../countrySums.js";
import { runDays } from "../countryDays.js";
import { addGameDays } from "../gameDates.js";
import { peopleSeen } from "./cameras.js";
import { LOWERS, SYSTEMS } from "./numbers.js";
import { heardOf, ITS_DOING } from "./phones.js";
import { withUse } from "./program.js";
import { netCountries } from "./works.js";
import { withLaterYears } from "../laterYears.js";

const DAY = "2016-05-01", UK = "United Kingdom", FR = "France";
const beats = [{ id: "cal-2016-06-10-euro-2016-opens-in-france", date: "2016-06-10", title: "Euro 2016 Opens in France", text: "" }, { id: "cal-2016-06-24-britain-votes-to-leave-the-eu", date: "2016-06-24", title: "Britain Votes to Leave the EU", text: "" }, { id: "cal-2016-07-14-lorry-attack-in-nice", date: "2016-07-14", title: "Lorry Attack in Nice", text: "" }];
const card = (id, name, where, more = {}) => ({ id, name, where, group: "people", role: "Writer", status: "active", ...more });
const start = (more = {}) => ({
  person: { home: UK, name: "Zed Smith" }, character: { ais: [{ id: "c", name: "Atlas", tier: "core", count: 1 }] },
  circle: { people: [card("a", "Ann Lee", "Paris"), card("b", "Bo Hart", "London"), card("d", "Cy Dunn", "Paris", { status: "dead" }), card("m", "Manuel Valls", "Lille")] },
  politicalActors: { schemaVersion: 1, byPolity: Object.fromEntries([UK, FR, "Spain"].map((name) => [name, { polityName: name, goals: ["More work", "Less debt"], ambitions: ["A bigger say", "Another"], fears: ["A long winter"], government: { approval: 42, stability: 80, headOfGovernment: name === FR ? "Manuel Valls" : "David Cameron", rulingPartyIds: [] }, parties: [] }])) },
  net: { on: DAY, ais: ["c"], sites: [{ id: "site-1", town: "London", country: UK, lng: 0, lat: 51.5, since: DAY }], countries: [UK, FR, "Spain"].map((name) => ({ name, held: Object.fromEntries(SYSTEMS.map((one) => [one, ""])), coming: [], notice: 0, caught: null })) }, ...more,
});
const use = (world, country, system, to) => { const done = withUse(world, { country, systems: [system], use: to }, { date: DAY }); assert.equal(done.problem, undefined); return done.world; };
const SPOTS = { Paris: { lng: 2.35, lat: 48.85 }, Lille: { lng: 3.06, lat: 50.63 }, London: { lng: -0.12, lat: 51.5 } }, find = (name) => (SPOTS[name] ? { ...SPOTS[name], name, spot: false } : null), landAt = (lng) => (lng > 2 ? FR : UK);
const seen = (world) => peopleSeen(world, { date: DAY, beats, find, landAt });

test("the cameras he controls show who is there, his own first and then those in power, and no others", () => {
  assert.deepEqual(seen(start()), [], "held and not used, they show nobody"); assert.deepEqual(seen(use(start(), FR, "cameras", "siphon")), []);
  const france = seen(use(start(), FR, "cameras", "control"));
  assert.deepEqual(france.filter((one) => one.his).map((one) => [one.name, one.where]), [["Ann Lee", "Paris"], ["Manuel Valls", "Lille"]]);
  assert.ok(france.every((one) => one.country === FR)); assert.equal(france.filter((one) => one.name === "Manuel Valls").length, 1, "nobody twice");
  const hollande = france.find((one) => one.name === "François Hollande"); assert.equal(hollande.his, false); assert.equal(hollande.at.length, 2);
  assert.ok(seen(use(start(), UK, "cameras", "control")).some((one) => one.name === "Bo Hart"));
  assert.ok(peopleSeen(use(start(), FR, "cameras", "control"), { date: DAY }).length > 0, "before the map is ready, by name alone");
});

const heard = (world, country, date = DAY) => Object.fromEntries(heardOf(world, country, { date, beats }).map(({ key, lines }) => [key, lines]));
test("its phones say what its government will do: its own days, its votes and what it wants, and never an attack nobody saw coming", () => {
  const france = heard(start(), FR), britain = heard(start(), UK);
  assert.deepEqual(france.coming.slice(0, 1), ["Euro 2016 Opens in France, on 10 June."]); assert.ok(!JSON.stringify(heard(start(), FR, "2016-07-01")).includes("Lorry"));
  assert.ok(!heard(start(), FR, "2016-03-01").coming?.some((line) => line.includes("Euro")), "no further ahead than sixty days");
  assert.ok(britain.coming.some((line) => /^EU referendum on 23 June, as it stands: Leave 51\.9%, Remain 48\.1%\.$/.test(line)));
  assert.deepEqual([france.wants, france.fears], [["More work", "Less debt", "A bigger say"], ["A long winter"]]);
});
test("a war it is in says what its army means to do", () => {
  const war = (aim) => ({ wars: [{ id: "w", title: "A war", status: "active", startedDate: "2016-01-01", sideA: [FR], sideB: ["Spain"], fight: { on: DAY, aims: [{ do: aim, size: "large" }, { do: "hold", size: "medium" }] } }] });
  assert.deepEqual(["attack", "hold", "leave"].map((aim) => heard(start(war(aim)), FR).wars), [["They mean to attack Spain."], ["They mean to hold what they have against Spain."], ["They mean to pull out of the war with Spain."]]);
  assert.deepEqual(heard(start(war("attack")), "Spain").wars, ["They mean to hold what they have against France."]);
});
test("every event of the calendar that is a government's doing is one the calendar has", () => {
  const later = withLaterYears({ scriptedEvents: beats }, { life: true }).scriptedEvents.map((one) => one.id);
  for (const id of Object.keys(ITS_DOING)) if (!id.startsWith("cal-2016-")) assert.ok(later.includes(id), id);
});

test("every camera dark and every phone dead lower what they should while they last, and come back", () => {
  const skip = (world, from, days) => JSON.parse(JSON.stringify(runDays(world, { from, to: addGameDays(from, days), wars: false }).world)), to = addGameDays(DAY, 30);
  for (const [system, heads] of [["cameras", ["stability"]], ["phones", ["economy", "living", "stability"]]]) {
    const world = use(start(), "Spain", system, "chaos"), month = skip(world, DAY, 30), sums = sumsOf(month, "Spain");
    for (const head of heads) assert.ok(headOf(sums.now, head) < headOf(sums.start, head) - 0.5, `${system} ${head}`);
    assert.deepEqual([10, 10, 10].reduce(({ world: next, at }, days) => ({ world: skip(next, at, days), at: addGameDays(at, days) }), { world, at: DAY }).world.countrySums, month.countrySums);
    const ended = withUse(month, { country: "Spain", systems: [system], use: "" }, { date: to }).world, after = sumsOf(skip(ended, to, 60), "Spain"); assert.deepEqual(netCountries(ended), []);
    for (const part of Object.keys(LOWERS[system].chaos)) assert.ok(after.now[part] > sums.now[part], `${system} ${part} comes back`);
  }
});
