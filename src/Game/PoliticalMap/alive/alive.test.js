/*! Open Historia — his people, his things and what happens on the living map: tests © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// Run: node --test src/Game/PoliticalMap/alive/alive.test.js
import test from "node:test";
import assert from "node:assert/strict";
import { placeOf } from "../geometry.js";
import { lifeAt } from "../lifeMarks.js";
import { calendarPlaces, storyNow } from "./calendar.js";
import { tagsOf } from "./happens.js";
import { groupOf, hiddenFrom, withHidden } from "./kinds.js";
import { whoIsWhere } from "./people.js";

const on = (kind, id, name, lng, lat, region, more = {}) => { const [x, y] = placeOf(lng, lat); return { kind, look: "", id, name, x, y, where: "", detail: "", count: 1, region, ...more }; };
const LONDON = { id: "london", holder: "United Kingdom", at: placeOf(-0.1, 51.5) }, MADRID = { id: "madrid", holder: "Spain", at: placeOf(-3.7, 40.4) };
const WORLD = {
  circle: { people: [
    { id: "a", name: "Clara Voss", group: "people", stage: "girlfriend", where: "London" }, { id: "b", name: "Marcus Bell", group: "friend", stage: "friend", where: "Madrid" }, { id: "c", name: "Viktor Hale", group: "people", stage: "known", where: "Madrid" },
    { id: "d", name: "Rowan Pike", group: "people", stage: "met", met: "2016-01-02" }, { id: "e", name: "Old Tom", group: "friend", stage: "friend", status: "dead" },
  ] },
  character: { rivals: [{ name: "viktor hale", status: "at war" }, { name: "Ines Roth", status: "crossed", who: "Sold you out" }, { name: "Marcus Bell", status: "ended" }] },
};
const LIFE = [on("people", "a", "Clara Voss", -0.1, 51.5, LONDON), on("friend", "b", "Marcus Bell", -3.7, 40.4, MADRID), on("people", "c", "Viktor Hale", -3.7, 40.4, MADRID), on("business", "f", "Bell Robotics", -3.7, 40.4, MADRID), on("people", "s", "Samira Benyaz", 9.1, 45.5, null, { look: "supplier" })];
const [hx, hy] = placeOf(-0.1, 51.5), him = { x: hx, y: hy, region: LONDON };

test("faces: what each is to him, a rival by his name alone, and a supplier keeps an icon", () => {
  const { faces } = whoIsWhere(WORLD, LIFE, him, "Sam Reed");
  assert.deepEqual(faces.map(({ name, kind }) => [name, kind]), [["Sam Reed", "you"], ["Clara Voss", "close"], ["Marcus Bell", "friend"], ["Viktor Hale", "enemy"]]);
});
test("nobody is guessed onto the map: whoever has no place is listed, the dead are not", () => {
  const { lost } = whoIsWhere(WORLD, LIFE, null);
  assert.deepEqual(lost.map(({ id, name, kind }) => [id, name, kind]), [["d", "Rowan Pike", "known"], ["", "Ines Roth", "enemy"]]);
});
const faces = whoIsWhere(WORLD, LIFE, him, "Sam Reed").faces, things = LIFE.filter((one) => one.kind === "business");
const event = (id, date, places) => ({ id, date, title: id, description: "", places }), city = (name, lng, lat) => ({ kind: "city", name, lng, lat });
test("an event is on the map only where its record says it is, near him or his, and not for ever", () => {
  const events = [event("strike", "2016-03-05", [city("Madrid", -3.7, 40.4)]), event("far", "2016-03-05", [city("Tokyo", 139.7, 35.7)]), event("no place", "2016-03-05", undefined), event("land", "2016-03-05", [{ kind: "country", name: "Spain", lng: -3.7, lat: 40.4 }]), event("old", "2016-01-01", [city("Madrid", -3.7, 40.4)]), event("to come", "2016-04-01", [city("Madrid", -3.7, 40.4)]), event("unread", "2016-03-05", [city("London", -0.1, 51.5)]), event("left", "2016-03-05", [city("London", -0.1, 51.5)]), event("region", "2016-03-04", [{ kind: "region", name: "Madrid", regionId: "77" }])];
  const tags = tagsOf({ events, date: "2016-03-08", faces, things, unseen: new Set(["unread"]), gone: new Set(["left"]), spotOfRegion: (id) => (id === "77" ? { x: 0, y: 0, region: "madrid" } : null) });
  assert.deepEqual(tags.map(({ id, days, town }) => [id, days, town]), [["strike", 3, true], ["region", 4, false]]);
  assert.ok(["Marcus Bell", "Viktor Hale"].includes(tags[0].about.name), "his people before his things");
});
test("a war is on the map where it is fought, once somebody or something of his is in a country that fights it", () => {
  const war = { id: "w", title: "France into Spain", day: 3, over: false, ours: [new Set(["France"]), new Set(["Spain"])], going: [{ province: "navarre" }] }, ask = (more) => tagsOf({ wars: [war], date: "2016-03-08", faces, things, spotOfWar: () => ({ x: 1, y: 2 }), ...more });
  assert.deepEqual(ask({}).map(({ id, mark, in: where }) => [id, mark, where]), [["war:w", "war", "Spain"]]);
  assert.equal(ask({ faces: faces.slice(0, 2), things: [] }).length, 0);
  assert.equal(ask({ gone: new Set(["war:w"]) }).length, 0);
});
test("each kind is hidden by itself, and shown again", () => {
  assert.deepEqual([groupOf("home"), groupOf("launch"), groupOf("plot"), groupOf("circle"), groupOf("you")], ["homes", "sites", "plots", "people", ""]);
  assert.equal(withHidden(withHidden("", "robots"), "vehicles"), "robots,vehicles");
  assert.equal(withHidden("robots,vehicles", "robots"), "vehicles");
  assert.deepEqual([...hiddenFrom("nonsense,robots")], ["robots"]);
});
test("from the whole world what he owns is one label for what is near each other, and each of it is in its list", () => {
  const [x, y] = placeOf(0, 48), view = { x, y, k: 0.05, width: 1400, height: 800, ratio: 1, named: [] }, own = [on("business", "1", "Bell Robotics", -0.1, 51.5, LONDON), on("home", "2", "Flat", -0.2, 51.5, LONDON), on("business", "3", "Lisbon office", -9.1, 38.7, null), on("people", "a", "Clara Voss", -0.1, 51.5, LONDON)];
  assert.equal(lifeAt(view, { life: own }).length, 0, "only on the living map");
  const marks = lifeAt(view, { life: own, far: true });
  assert.deepEqual(marks.map((one) => one.rows.map(({ name }) => name)), [["Bell Robotics", "Flat"], ["Lisbon office"]]);
});
test("what he owns stays on the map while another country is open", () => {
  const view = { x: 0, y: placeOf(0, 48)[1], k: 0.04, width: 1400, height: 800 }, life = [on("business", "b1", "Shop", -0.1, 51.5, LONDON)];
  assert.equal(lifeAt(view, { life, land: "Spain", far: true }).length, 1);
  assert.equal(lifeAt(view, { life, land: "Spain" }).length, 0);
});
// The scenario says where its events happen; the event in the save doesn't, and the map looks it up by the event's id.
const NICE = { id: "cal-nice", date: "2016-03-05", places: [city("Nice", 7.26, 43.7)] }, TEST = { id: "cal-test", date: "2016-03-06", places: [{ kind: "structure", name: "Punggye-ri test site", lng: 129.08, lat: 41.28 }] };
test("a real event of the calendar is on the map wherever it happens, by its id, with nobody of his near", () => {
  const events = [event("live-cal-nice", "2016-03-05"), event("live-cal-test", "2016-03-06"), event("live-cal-nowhere", "2016-03-06"), event("far", "2016-03-05", [city("Tokyo", 139.7, 35.7)])], calendar = calendarPlaces([NICE, TEST, { id: "cal-nowhere", date: "2016-03-06" }]);
  const tags = tagsOf({ events, calendar, date: "2016-03-08", faces, things });
  assert.deepEqual(tags.map(({ id, place, town, about }) => [id, place, town, about]), [["live-cal-test", "Punggye-ri test site", false, null], ["live-cal-nice", "Nice", true, null]]);
  assert.equal(tagsOf({ events, calendar, date: "2016-03-08", gone: new Set(["live-cal-nice", "live-cal-test"]) }).length, 0);
  const towned = (lng) => tagsOf({ events, calendar, date: "2016-03-08", find: () => ({ lng, lat: 43.7 }) }).find(({ place }) => place === "Nice").town;
  assert.deepEqual([towned(7.3), towned(-80)], [true, false], "one is sent there by name only where the map has that very town");
  assert.equal(tagsOf({ events, calendar, date: "2016-04-20" }).length, 0, "not for ever");
});
test("what the country voted on is where its vote was", () => {
  const places = [city("London", -0.13, 51.51)], calendar = calendarPlaces([{ id: "cal-2016-06-24-britain-votes-to-leave-the-eu", places }, { id: "brexit-article-50", vote: { name: "Start leaving the EU" }, places }]);
  assert.deepEqual([...calendar.keys()].sort(), ["live-cal-2016-06-24-britain-votes-to-leave-the-eu", "live-vote-brexit-article-50", "live-vote-eu-referendum-2016"]);
});
test("it is there on its day, before the days are written down, and only once after", () => {
  const told = [{ id: "live-cal-nice", date: "2016-03-05", title: "Nice", description: "Said" }], before = storyNow([event("old", "2016-03-01")], told, "2016-03-01");
  assert.deepEqual([before.date, before.events.map(({ id, unsaved }) => [id, unsaved])], ["2016-03-05", [["old", undefined], ["live-cal-nice", true]]]);
  const after = storyNow([event("live-cal-nice", "2016-03-05")], told, "2016-03-08");
  assert.deepEqual([after.date, after.events.length], ["2016-03-08", 1]);
  assert.equal(storyNow([], told, "2016-03-08").events.length, 0, "one that days worked out again no longer bring is gone");
});
