/*! Open Historia — tests of friends, enemies and people in power © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
import assert from "node:assert/strict";
import test from "node:test";
import { leaningsOf, peopleInPower } from "../inPower/known.js";
import { friendsOf, tiesOf } from "./friends.js";
import { countryView2, mapLayers } from "./index.js";
import { provinceTable } from "./provinces.js";

const UK = "United Kingdom", DAY = "2016-03-01", BEATS = [{ id: "cal-2016-06-24-britain-votes-to-leave-the-eu" }];
const OWNERS = Object.fromEntries(provinceTable().flatMap((one) => one.areas.map((area) => [area, one.from])));
const sees = (name, threat, opportunity) => ({ perceptions: { [name]: { threat, opportunity } }, government: { approval: 50, stability: 50 } });
const member = (polity) => ({ polity, status: "member" });
const world = (more = {}) => ({
  person: { home: UK }, regionOwnershipOverrides: OWNERS, wars: [], agreements: [{ id: "t", title: "A Trade Deal", type: "trade_economic", status: "active", parties: ["Iran", "Iraq"] }],
  institutions: { byId: { nato: { id: "nato", name: "NATO", kind: "security_alliance", status: "active", members: [UK, "France", "Norway"].map(member) }, sco: { id: "sco", name: "SCO", kind: "security_alliance", status: "active", members: ["Russia", "China"].map(member) } } },
  politicalActors: { byPolity: {
    [UK]: { government: { approval: 42, stability: 80, headOfGovernment: "David Cameron", headOfState: "Queen Elizabeth II" }, leader: { name: "David Cameron", title: "Prime Minister" }, parties: [{ id: "con", name: "Conservative and Unionist Party", shortName: "Conservatives", color: "#0087DC", ruling: true, support: { percent: 37 } }] },
    Russia: sees("nato", 90, 10), Ukraine: sees("russia", 99, 10), Iran: sees("iraq", 90, 10), Norway: { government: { approval: 60, stability: 90, headOfState: "King Harald V" }, leader: { name: "Erna Solberg", title: "Prime Minister" }, goals: ["Keep the oil fund whole"], domesticPressures: ["Oil is cheap"], parties: [] },
  } },
  ...more,
});

test("friends and enemies are read from the strongest tie on record, and nobody is guessed at", () => {
  const ties = tiesOf(world(), UK);
  assert.deepEqual([ties.get("France"), ties.get("Russia").lean, ties.get("Brazil")], [{ lean: 90, word: "Allies", why: "NATO" }, -56, undefined]);
  assert.equal(tiesOf(world(), "Russia").get("China").word, "Friends", "an alliance that promises nobody a fight");
  assert.ok(tiesOf(world(), "Iran").get("Iraq").lean < 0, "trade does not hide what they see in each other");
  assert.deepEqual(friendsOf(world(), "Ukraine").enemies.map((one) => one.name), ["Russia"]);
  const war = world({ wars: [{ id: "w", title: "The War", status: "active", sideA: ["France"], sideB: [UK] }] });
  assert.deepEqual(tiesOf(war, UK).get("France"), { lean: -100, word: "At war", why: "The War" });
});

test("the button colours everybody as they stand with his country, or with the one he picked", () => {
  const layer = (about) => mapLayers(world(), { date: DAY, about }).find((one) => one.key === "friends");
  assert.deepEqual([layer().about, layer().value("France|Paris Region"), layer().say(90), layer().value(`${UK}|London`), layer().value("Brazil|Brasilia")], [UK, 90, "Allies", null, null]);
  assert.equal(layer("Ukraine").value("Russia|Moscow") < -50, true);
  const row = (country, key) => countryView2(world(), country, { date: DAY }).rows.find((one) => one.key === key);
  assert.deepEqual([row("France", "withHome").name, row("France", "withHome").say, row(UK, "withHome"), row("Russia", "friends").say], [UK, "Allies: NATO", undefined, "China"]);
});

test("people in power are who the record says they are, and as he stands with them", () => {
  const people = peopleInPower(world(), UK, { date: DAY, beats: BEATS }), denise = people.find((one) => one.name === "Denise Okafor");
  assert.equal(people[0].weight, 5);
  assert.deepEqual([denise.met, denise.stands, denise.asks.map((ask) => ask.open), denise.lately.length], [false, "", [true, true, false, false], 3]);
  assert.deepEqual(people.find((one) => one.name === "David Cameron").leans, [{ vote: "EU referendum", side: "Remain" }]);
  assert.ok(leaningsOf(people, "EU referendum").Remain > 5);
  const card = (more) => world({ circle: { people: [{ name: "Denise Okafor", group: "people", standing: "warm", ...more }] } }), met = (more) => peopleInPower(card(more), UK, { date: DAY }).find((one) => one.name === "Denise Okafor");
  assert.deepEqual([met().stands, met().opening, met({ owes: "The youth centre" }).asks.map((ask) => ask.open), met({ owes: "The youth centre" }).stands], ["Likes you", "", [true, true, true, true], "Owes you"]);
  assert.deepEqual([met({ group: "circle" }).his, met({ group: "circle" }).stands, met({ status: "dead" })], [true, "Yours", undefined]);
  assert.equal(met({ wants: "To be Mayor of London", soFar: "On the list" }).wants, "To be Mayor of London");
});

test("whoever takes over is there, and whoever they took over from is not in office any more", () => {
  const now = world(); now.politicalActors.byPolity[UK] = { ...now.politicalActors.byPolity[UK], leader: { name: "George Osborne", title: "Prime Minister" }, government: { ...now.politicalActors.byPolity[UK].government, headOfGovernment: "George Osborne" } };
  const role = (name) => peopleInPower(now, UK, { date: DAY }).find((one) => one.name === name).role;
  assert.deepEqual([role("George Osborne"), role("David Cameron")], ["Prime Minister", "Was Prime Minister"]);
  const norway = peopleInPower(world(), "Norway", { date: DAY });
  assert.deepEqual(norway.map(({ name, wants }) => [name, wants]), [["Erna Solberg", "Keep the oil fund whole"], ["King Harald V", ""]]);
});
