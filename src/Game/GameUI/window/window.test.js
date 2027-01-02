/*! Open Historia — the one window, its links and the way back: tests © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// Run: node --test src/Game/GameUI/window/window.test.js
import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { LATER_YEARS } from "../../../runtime/laterYears.js";
import { LINK_KINDS, spotOf } from "./spots.js";
import { afresh, goBack, goTo, panelIs, setDoors, standAt, whereHeIs } from "./trail.js";

const read = (file) => readFileSync(new URL(file, import.meta.url), "utf8");
const world = {
  person: { name: "Rowan Marsh", home: "United Kingdom" },
  circle: { people: [{ id: "p-1", name: "Maya Osei" }, { id: "p-2", name: "Emmanuel Macron" }] }, household: { people: [{ name: "Sophie Lane" }] },
  ventures: { ventures: [{ id: "v-1", name: "Marsh Cafés" }] }, character: { businesses: [{ id: "b-1", name: "Marsh Holdings" }] },
  laws: [{ id: "law-1", country: "France", title: "Free buses", summary: "Buses are free.", status: "in force" }],
  politicalActors: { byPolity: { France: { polityKey: "France" }, "United Kingdom": { polityKey: "United Kingdom" }, Belgium: { polityKey: "Belgium" } } },
  polityOverrides: { "United Kingdom": { name: "British Republic" } }, regionOwnershipOverrides: { a: "France", b: "United Kingdom" },
};

test("a name leads to what the game keeps of it, by its id or by its name as it is kept, and to nothing where it keeps nothing", () => {
  const to = (link) => spotOf(world, link, { date: "2016-05-01", beats: LATER_YEARS, events: [{ id: "e-9" }] });
  assert.deepEqual(to({ kind: "person", name: "maya  osei" }), { screen: "people", name: "Maya Osei" });
  assert.deepEqual(to({ kind: "person", id: "p-1", name: "What she is called now" }), { screen: "people", name: "Maya Osei" });
  assert.deepEqual(to({ kind: "person", name: "Sophie Lane" }), { screen: "people", name: "Sophie Lane" });
  assert.equal(to({ kind: "person", name: "Maya" }), null, "part of a name is not that name");
  assert.deepEqual([to({ kind: "person", name: "Marine Le Pen" }).place, to({ kind: "person", name: "Somebody Else" })], ["France", null], "somebody in power is found by the whole of their name alone");
  const { person, ...lepen } = to({ kind: "person", name: "Marine Le Pen", country: "France" });
  assert.deepEqual([lepen, Boolean(person)], [{ screen: "power", place: "France", tab: "politicians" }, true]);
  assert.equal(to({ kind: "person", name: "Emmanuel Macron", country: "France" }).screen, "people", "one he knows has a page of their own first");
  assert.deepEqual([to({ kind: "company", id: "v-1" }).one, to({ kind: "company", name: "Marsh Holdings" }).one, to({ kind: "company", name: "Marsh" })], ["venture:v-1", "company:Marsh Holdings", null]);
  assert.deepEqual(to({ kind: "place", id: "France|Corsica" }), { screen: "map", province: "France|Corsica" });
  assert.deepEqual([to({ kind: "place", name: "france" }), to({ kind: "place", lng: 1, lat: 2 }), to({ kind: "place", name: "Narnia" })], [{ screen: "map", country: "France" }, { screen: "map", lng: 1, lat: 2 }, null]);
  assert.deepEqual(to({ kind: "place", country: "France", name: "Corsica" }), { screen: "map", province: "France|Corsica" }, "a province by its name isn't its country");
  assert.deepEqual([to({ kind: "place", name: "British Republic" }), to({ kind: "place", name: "Belgium" }), to({ kind: "place", lng: 500, lat: 2 })], [{ screen: "map", country: "United Kingdom" }, null, null], "by the name it has now; not one without land, nor a spot off the globe");
  assert.equal(to({ kind: "law", country: "france", id: "law-1" }).place, "France", "the country as the game writes it");
  assert.deepEqual(to({ kind: "law", country: "France", id: "law-1" }), { screen: "power", place: "France", tab: "votes" });
  assert.equal(to({ kind: "law", country: "Germany", id: "law-1" }), null);
  const trump = [{ id: "cal-2016-11-08-donald-trump-wins-the-us-election", date: "2016-11-08", title: "Donald Trump Wins the US Election", text: "x" }];
  assert.deepEqual(spotOf(world, { kind: "vote", id: "us-president-2016" }, { date: "2016-05-01", beats: trump }), { screen: "power", place: "United States", tab: "votes" });
  assert.equal(to({ kind: "vote", id: "us-president-2016" }), null, "a game without that vote");
  assert.deepEqual([to({ kind: "event", id: "e-9" }), to({ kind: "event", id: "e-1" }), to({ kind: "event", name: "A storm" })], [{ screen: "events", event: "e-9" }, null, null]);
  assert.deepEqual([to({ kind: "robot", name: "JAX" }), to(null)], [null, null]);
  assert.deepEqual([to({ kind: "office", id: lepen && person, country: "France" }).person, to({ kind: "office", name: "Emmanuel Macron", country: "France" }).screen], [person, "power"], "an office, whoever he knows them as");
  assert.deepEqual([to({ kind: "plan", id: "pl-1" }), to({ kind: "cult", id: "c-9" }), to({ kind: "mirror", id: "paragon" }), to({ kind: "enemy", id: "r" })], [null, null, null, null]);
  assert.deepEqual(LINK_KINDS, ["person", "company", "place", "law", "vote", "office", "plan", "research", "build", "deal", "cult", "mirror", "enemy", "identity", "property", "family", "event"]);
});

test("Back goes where he pressed the name, as far back as he came, and what he opens himself begins afresh", () => {
  const went = [], door = (screen) => (spot) => { went.push(spot); if (screen !== "map") standAt(spot); };
  setDoors({ power: door("power"), circle: door("circle"), map: door("map"), week: () => {} });
  assert.equal(goTo({ screen: "nowhere" }), false);
  assert.equal(goBack(), false);
  // From the map to a politician, to somebody he knows, to a place.
  const france = { screen: "power", place: "France", tab: "politicians", person: "fr-1", said: "Power" }, maya = { screen: "circle", name: "Maya Osei", said: "Maya Osei" }, corsica = { screen: "map", province: "France|Corsica" };
  goTo(france); goTo(maya); goTo(corsica); panelIs(null);
  assert.deepEqual([whereHeIs().now, whereHeIs().behind], [corsica, [{ screen: "map", said: "The map" }, france, maya]]);
  goBack(); assert.deepEqual([went.at(-1), whereHeIs().behind.length], [maya, 2]);
  goBack(); assert.deepEqual(went.at(-1), france);
  // Moving about in the window is where he comes back to.
  standAt({ ...france, tab: "wars" }); goTo(maya); goBack();
  assert.equal(went.at(-1).tab, "wars");
  // The same place again is no step.
  const steps = whereHeIs().behind.length; goTo({ ...france, tab: "wars" });
  assert.equal(whereHeIs().behind.length, steps);
  // From a list to somebody in it, and then another page of the menu: Back is where he was before that window.
  goTo({ screen: "circle", tab: "all", said: "People" }); goTo(maya); assert.equal(whereHeIs().behind.at(-1).said, "People");
  afresh("circle"); assert.equal(whereHeIs().behind.at(-1).screen, "power"); goBack();
  // Shut by himself, or another opened from the bar.
  panelIs(null); assert.deepEqual([whereHeIs().now, whereHeIs().behind], [null, []]);
  goTo(maya); standAt(france); assert.deepEqual(whereHeIs().behind, []);
  // A name to a screen that isn't on the window, and then one he opens himself.
  panelIs(null); goTo(maya); goTo({ screen: "week" }); panelIs("circle"); standAt(maya); assert.deepEqual(whereHeIs().behind, []);
  for (let n = 0; n < 60; n += 1) goTo({ screen: "circle", name: `P${n}` });
  assert.ok(whereHeIs().behind.length <= 20);
});

test("a screen that doesn't stand on the window keeps his way back, and shutting it ends that", () => {
  const went = [], had = { province: "France|Corsica" };
  setDoors({ power: (spot) => { went.push(spot); standAt({ ...spot, said: "Power" }); }, circle: (spot) => went.push(spot), map: (spot) => went.push(spot) }, () => had);
  const lepen = { screen: "power", place: "France", tab: "politicians", person: "fr-1" };
  panelIs(null); standAt({ screen: "power", place: "France", tab: "leadership", person: "", said: "Power" });
  goTo(lepen); panelIs("power");
  assert.equal(whereHeIs().behind.length, 1);
  goTo(lepen); assert.equal(whereHeIs().behind.length, 1, "where he is already, whatever it is called there");
  goTo({ screen: "circle", name: "Maya Osei" }); panelIs("circle"); goTo({ screen: "power", place: "France", tab: "wars" }); panelIs("power");
  goBack(); assert.deepEqual(went.at(-1), { screen: "circle", name: "Maya Osei" }, "back to a screen that says nothing of itself");
  panelIs("circle"); assert.equal(whereHeIs().behind.length, 2);
  panelIs(null); assert.deepEqual([whereHeIs().now, whereHeIs().behind], [null, []], "shut by himself");
  // The map as he had it is where Back there leads.
  goTo(lepen); panelIs("power"); goTo({ screen: "map", country: "Germany" }); panelIs(null);
  assert.equal(whereHeIs().now.country, "Germany");
  goBack(); panelIs("power"); goBack(); panelIs(null);
  assert.deepEqual(went.at(-1), { screen: "map", said: "The map", province: "France|Corsica" });
});

test("the events stand on the window's look, which comes before theirs, and what they lead to is his own country's", () => {
  for (const file of ["../time.jsx", "../YourWeek.jsx"]) { const source = read(file); assert.ok(source.indexOf('window/Link.jsx"') < source.indexOf('"./eventsWorkspace.css"'), file); }
  assert.ok(read("./Link.jsx").indexOf("politics.css") < read("./Link.jsx").indexOf("window.css"));
  const events = read("../eventsWorkspace.css"), own = read("./window.css"), changed = read("../whatChanged.jsx");
  assert.doesNotMatch(events, /font:\s*\d+ [\d.]+rem inherit/, "that is no font: the browser drops the whole of it");
  assert.match(own, /\.oh-map-back/);
  assert.match(changed, /place: home/);
  // A page of the Character screen that is on Power now would be sent there, and his way back lost.
  assert.doesNotMatch(changed, /screen: "character", tab: "(politics|country|wars)"/);
});

test("a page that waits for the latest events has a way to them", () => {
  assert.match(read("../power/PowerScreen.jsx"), /\{unread \? <ReadFirst onClose=\{onClose\} \/>/);
  assert.match(read("ReadFirst.jsx"), /Finish reading the latest events first[\s\S]*showEventOnTimeline\("", \{ open: true \}\); \}\}>Read them</);
  // (On the map of space they are read where he is: it stays open under them.)
  for (const [file, press] of [["../../Space/SpaceMap.jsx", /onClick=\{\(\) => showEventOnTimeline\("", \{ open: true \}\)\}>Read them</], ["../../Space/send/ShipsPanel.jsx", /showEventOnTimeline\("", \{ open: true \}\);? \}\}>Read them</]]) { assert.match(read(file), /\{unread \?[^:]*?Finish reading the latest events first/, file); assert.match(read(file), press, file); }
});

test("Power and the unit designer stand on the one window, and its look is written once", () => {
  for (const file of ["../power/PowerScreen.jsx", "../power/UnitDesigner.jsx"]) { const source = read(file); assert.match(source, /<OneWindow /, file); assert.doesNotMatch(source, /ohc-screen|ohc-close/, file); }
  const power = read("../power/power.css"), own = read("./window.css");
  for (const part of ["win-nav", "win-body", "win-top", "win-close"]) { assert.ok(own.includes(`.oh-${part}`), part); assert.ok(!power.includes(`.oh-${part}`), part); }
  assert.doesNotMatch(own, /gradient/);
});
