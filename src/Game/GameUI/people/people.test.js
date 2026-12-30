// Run: node --test src/Game/GameUI/people/people.test.js
import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { spotOf } from "../window/spots.js";
import { TABS, everybody, leadsTo, midLine, narrowings, pastWith, tieOf } from "./model.js";
import { fits, strangersOf } from "./strangers.js";

const read = (file) => readFileSync(new URL(file, import.meta.url), "utf8");
const DATE = "2016-05-05";
const card = (name, more) => ({ id: `c-${name}`, name, group: "people", stage: "met", status: "active", ...more });
const world = {
  person: { home: "United Kingdom" }, groups: { "The Marsh Group": {} },
  politicalActors: { byPolity: { "United Kingdom": { polityKey: "United Kingdom", parties: [{ id: "lab", name: "Labour Party", color: "#DC241F" }] }, "The Marsh Group": { leader: { name: "Ada Quill" } }, JAX: { leader: "JAX" }, Spain: { leader: { name: "Mariano Rajoy", title: "Prime Minister" } } } },
  circle: { people: [
    card("Priya Nair", { stage: "girlfriend", stages: [{ stage: "girlfriend", date: "2016-03-04" }], standing: "close", role: "Barrister", wants: "One weekend", deeds: [{ date: "2016-05-02", text: "won her case" }] }),
    card("Tom Ashby", { group: "circle", stage: "friend", relationship: "Best friend", role: "Runs the workshops" }),
    card("Ada Quill", { group: "circle", stage: "met" }), card("JAX", { group: "secret", stage: "", role: "Quantum intelligence" }),
    card("Yusuf Demir", { stage: "known", standing: "hostile" }), card("Denise Okafor", { stage: "met" }), card("Mariano Rajoy", { stage: "met" }),
    card("Callum Reid", { relationship: "You say hello", partner: "Theo Banks, on-off boyfriend" }), card("Omar Haddad", { stage: "friend", standing: "cold" }), card("Nell Carter", { stage: "talking" }),
    card("Joan Adeyemi", { stage: "", notes: "Lives on your street", role: "Judge", born: "1958" }), card("Min-jun Park", { stage: "", talent: "One of the best minds in the country" }),
    card("Martin Marsh", { stage: "family", status: "dead" }),
  ] },
  household: {
    girlfriends: [{ id: "g", name: "Priya Nair", since: "2016-03-04" }], lovers: [{ id: "l", name: "Clara Voss", cheatingOn: "Peter Voss", partnerRole: "a shipping lawyer", status: "ongoing" }],
    contacts: [{ id: "k", name: "Priya Nair", card: true }, { id: "k2", name: "Elena Marsh-Reed" }], children: [{ id: "ch", name: "Leo", mother: "Clara Voss" }],
    chronicle: [{ id: "x", date: "2016-03-12", text: "Priya Nair: The night the lift stuck." }, { id: "x2", date: "2016-04-01", text: "Clara Voss: Lisbon again." }],
    personal: [{ id: "c-Priya Nair", name: "Priya Nair", memories: [{ date: "2016-04-30", text: "You both missed the last train." }] }],
    cults: [{ id: "cu", name: "New Dawn", members: [{ id: "m", name: "Tom Ashby" }] }],
  },
  character: { businesses: [{ id: "b", name: "Nova Ltd", directors: [{ name: "him", role: "Director" }, { name: "Tom Ashby", role: "cto" }, { name: "Greta Holm", role: "cfo" }] }], rivals: [{ id: "r", name: "Vince Tully", who: "a gang boss", status: "at war" }, { id: "r2", name: "Old Enemy", status: "ended" }] },
  schedule: { plans: [{ id: "pl", date: "2016-05-06", part: "evening", what: "Dinner", with: "Priya Nair", kind: "date", status: "planned" }] },
  deals: { deals: [{ id: "d", with: "Callum Reid", about: "The spare key", status: "talking" }] },
  socialFeed: [{ id: "p1", author: "Inès Morel", role: "Engineer", country: "France", text: "Fixed a tram with a hairpin.", kind: "voice", reach: "ordinary" }, { id: "p2", author: "Rowan Marsh", text: "Hello", kind: "player" }, { id: "p3", author: "Tom Ashby", text: "Hi", kind: "everyday" }],
};
const rows = everybody(world, DATE), at = (name) => rows.find((one) => one.name === name);

test("everybody is in one place, by what is kept of them, and nobody is lost or put on twice", () => {
  const where = Object.fromEntries(rows.map((one) => [one.name, `${one.place} ${one.group}`.trim()]));
  assert.deepEqual(where, {
    "Priya Nair": "circle close", "Tom Ashby": "circle close", "Clara Voss": "circle close",
    "Denise Okafor": "circle power", "Mariano Rajoy": "circle power",
    "Ada Quill": "circle work", JAX: "circle work", "Yusuf Demir": "circle work", "Vince Tully": "circle work",
    "Callum Reid": "know", "Omar Haddad": "know", "Nell Carter": "know", "Elena Marsh-Reed": "know", "Martin Marsh": "know gone",
    "Joan Adeyemi": "new near", "Min-jun Park": "new gift",
  }, "a group of his own holds no office, a child is no acquaintance, and an enemy it is over with is gone");
  assert.equal(rows.length, new Set(rows.map((one) => one.name)).size);
});

test("what they are to him is said in his own words where there are any", () => {
  assert.deepEqual(["Priya Nair", "Tom Ashby", "JAX", "Yusuf Demir", "Callum Reid", "Joan Adeyemi", "Martin Marsh", "Vince Tully", "Clara Voss"].map((name) => at(name).tie),
    ["Girlfriend", "Best friend · Works for you", "Secret agent", "You know them · Against you", "You say hello", "You haven't met", "Passed away", "At war with you", "Lover"]);
  assert.equal(tieOf({ stage: "girlfriend", hush: true, status: "active" }), "Secret girlfriend");
  assert.deepEqual(["A second oven", "Two more engineers", "Sunday lunch", "JAX back"].map(midLine), ["a second oven", "two more engineers", "Sunday lunch", "JAX back"]);
});

test("the old list's narrowings are all still there, each only while somebody is in it", () => {
  assert.deepEqual(Object.fromEntries(narrowings(rows, world.household).map(({ key, people }) => [key, people.map((one) => one.name).sort().join()])), { works: "Ada Quill,Tom Ashby", secret: "JAX", talking: "Nell Carter", girlfriend: "Priya Nair", friends: "Martin Marsh,Omar Haddad,Tom Ashby", black: "Priya Nair" });
});

test("what happened with somebody is every record of it, newest first, and nobody else's", () => {
  assert.deepEqual(pastWith(world, at("Priya Nair")).map(({ date }) => date), ["2016-05-02", "2016-04-30", "2016-03-12", "2016-03-04"]);
  assert.deepEqual(pastWith(world, at("Clara Voss")), [{ date: "2016-04-01", text: "Clara Voss: Lisbon again." }]);
});

test("they lead to what is kept of them, and every link opens", () => {
  const rowsOf = (name) => leadsTo(world, at(name), { date: DATE }), labels = (name) => rowsOf(name).map((row) => `${row.label}: ${row.text}`);
  assert.deepEqual(labels("Tom Ashby"), ["Works at: Nova Ltd", "Follows: New Dawn"]);
  assert.deepEqual(labels("Priya Nair"), ["Seeing them: Dinner"]);
  assert.deepEqual(labels("Callum Reid"), ["With: Theo Banks", "A deal with you: The spare key"]);
  assert.deepEqual(labels("Vince Tully"), ["On your Blood Roll: At war with you"]);
  assert.deepEqual(labels("Clara Voss"), ["Children with you: Leo"]);
  assert.equal(labels("Denise Okafor")[0], "In power in: United Kingdom");
  for (const one of rows) for (const row of leadsTo(world, one, { date: DATE })) if (row.to) assert.ok(spotOf(world, row.to, { date: DATE }), `${one.name}: ${row.label}`);
});

test("somebody who is up in space with him is shown there, not where they live on the Earth, and only for the days they are", () => {
  const up = { ...world, schedule: { ...world.schedule, there: [{ date: "2016-05-01", until: "2016-05-20", where: "Town 1, on Mars", with: ["Tom Ashby"] }] } };
  const isIn = (name, date) => leadsTo(up, at(name), { date, at: { where: "Hackney, London" } }).filter((row) => row.label === "Is in").map((row) => row.text);
  assert.deepEqual(isIn("Tom Ashby", DATE), ["Town 1, on Mars, with you"]);
  assert.deepEqual(isIn("Omar Haddad", DATE), ["Hackney, London"]); assert.deepEqual(isIn("Tom Ashby", "2016-05-21"), ["Hackney, London"]);
});

test("those he hasn't met come only from what is kept, once each, and nobody he knows is among them", () => {
  const all = strangersOf(world, rows, { date: DATE, player: "Rowan Marsh", near: new Set(["joan adeyemi"]) }), by = (group) => all.filter((one) => one.group === group).map((one) => one.name);
  assert.deepEqual([by("gift"), by("near"), by("news")], [["Min-jun Park"], ["Joan Adeyemi"], ["Inès Morel"]]);
  assert.deepEqual(by("heard"), ["Theo Banks", "Peter Voss", "Greta Holm"]);
  assert.ok(by("power").includes("Theresa May") && !by("power").includes("Denise Okafor"));
  assert.equal(all.length, new Set(all.map((one) => one.name)).size);
  assert.ok(!all.some((one) => one.name === "Rowan Marsh" || one.name === "him"));
  const theo = all.find((one) => one.name === "Theo Banks");
  assert.deepEqual([theo.heard, theo.knows], ["Callum Reid's on-off boyfriend", [{ name: "Callum Reid", how: "on-off boyfriend" }]]);
  assert.deepEqual(all.filter((one) => fits(one, "engineer")).map((one) => one.name), ["Inès Morel"]);
  assert.deepEqual(strangersOf({}, [], { date: DATE }), [], "a world that keeps nobody has nobody");
});

test("the Inner Circle and the Household are one screen, on the one window, on a phone too", () => {
  const screen = read("./PeopleScreen.jsx"), dock = read("../hudDock.js"), bar = read("../chat.jsx");
  assert.match(screen, /<OneWindow /);
  for (const [key] of TABS) assert.ok(screen.includes(`"${key}"`) || key === "settings", key);
  assert.match(dock, /if \(power\) return \{ launchers: \["advisor", "social", \.\.\.BAR_SCREENS\]/);
  assert.match(bar, /activePanel === "people" && <PeopleScreen /);
  assert.match(bar, /activePanel === "plan" && <PlanScreen /);
  for (const file of ["./people.css", "../window/window.css", "../window/kit.js"]) assert.doesNotMatch(read(file), /gradient\(/, file);
});

test("an affair makes somebody close to him, a name spelt two ways is one person, and who is missing says so", () => {
  const world = {
    circle: { people: [{ id: "a", name: "Lena Frost", group: "people", stage: "met", status: "active" }, { id: "b", name: "Zoë Brandt", stage: "known", status: "active" }, { id: "c", name: "Ada West", group: "circle", stage: "friend", status: "missing" }, { id: "d", name: "Una Reed", group: "people", stage: "met", status: "active" }] },
    household: { lovers: [{ id: "l1", name: "Lena Frost", status: "ongoing" }, { id: "l2", name: "Zoe Brandt", status: "ended" }, { id: "l3", name: "Una Reed", status: "ended" }], contacts: [{ id: "c1", name: "Zoe Brandt", number: true }] },
  };
  const rows = everybody(world, "2016-05-05"), of = (name) => rows.find((one) => one.name === name);
  assert.deepEqual([of("Lena Frost").place, of("Lena Frost").group, of("Lena Frost").tie], ["circle", "close", "Lover"]);
  assert.equal(of("Una Reed").place, "know", "one that is over");
  assert.equal(rows.filter((one) => /^Zo/.test(one.name)).length, 1);
  assert.match(of("Ada West").tie, /Missing$/);
});

test("haven't met has people only: no newspaper, country, company, build or words where a name goes", () => {
  const world = {
    circle: { people: [{ id: "a", name: "Ruth Marlow", stage: "family", status: "active", partner: "Divorced, two kids" }, { id: "b", name: "Hannah Cole", stage: "met", status: "active", partner: "Theo Banks, on and off" }] },
    household: { lovers: [{ id: "l1", name: "Clara Voss", status: "ongoing", cheatingOn: "her husband" }] },
    character: { identities: [{ id: "i", name: "The Emperor" }], businesses: [{ id: "x", name: "Nova Ltd", directors: [{ name: "Nova Ltd", role: "Director" }, { name: "Marcus Hale", role: "CFO" }] }], builds: [{ id: "build-1", name: "Bolt Mark Two" }] },
    politicalActors: { byPolity: { "United Kingdom": {} } },
    socialFeed: [["BBC News", ""], ["United Kingdom", "official"], ["The Emperor", "famous"], ["Bolt Mark Two", "famous"], ["Sana Malik", "famous"], ["Bryn Fowler", "ordinary"]].map(([author, reach], at) => ({ id: `p${at}`, author, text: "Hello.", kind: "voice", ...(reach ? { reach } : {}) })),
  };
  assert.deepEqual(strangersOf(world, everybody(world)).map((one) => one.name).sort(), ["Bryn Fowler", "Marcus Hale", "Sana Malik", "Theo Banks"]);
});

test("one man with and without his title is one person: his wife's card names him, and he isn't a stranger as well", () => {
  const world = { circle: { people: [{ name: "Sir Hugh Alder", group: "people", standing: "hostile" }, { name: "Celia Alder", group: "people", partner: "Hugh Alder, husband" }] } };
  assert.equal(strangersOf(world, everybody(world)).some((one) => one.name === "Hugh Alder"), false);
  const without = { circle: { people: world.circle.people.slice(1) } };
  assert.equal(strangersOf(without, everybody(without)).some((one) => one.name === "Hugh Alder"), true, "nobody has a card of him: he is heard of");
});

test("those who come after his children are no strangers, nor somebody he only knows", () => {
  const world = {
    household: { children: [{ id: "c", name: "Elin Reed", born: "1990-01-01" }], family: [{ id: "k", name: "Ada Hale", born: "2012-01-01", parents: ["Elin Reed", "Tom Hale"] }], contacts: [{ id: "n", name: "Ada Hale", number: true }] },
    socialFeed: ["Ada Hale", "Sana Malik"].map((author, at) => ({ id: `p${at}`, author, text: "Hello.", kind: "voice", reach: "famous" })),
  };
  assert.deepEqual(everybody(world, "2040-01-01"), []);
  assert.deepEqual(strangersOf(world, []).map((one) => one.name), ["Sana Malik"]);
});

test("nobody who has passed away works for him still", () => {
  const people = [card("Lorraine Lake", { group: "circle", stage: "family", status: "dead" }), card("Ada Quill", { group: "circle" })];
  assert.deepEqual(narrowings(everybody({ circle: { people } }, DATE), {}).find(({ key }) => key === "works").people.map((one) => one.name), ["Ada Quill"]);
});
