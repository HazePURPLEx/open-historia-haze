/*! Open Historia — tests of the map's numbers © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
import assert from "node:assert/strict";
import test from "node:test";
import { figuresOf, provincesFrom } from "./figures.js";
import { changedSince, countryView2, mapKnown, mapLayers, placeNamed, provinceAt, provincesOf, provinceView } from "./index.js";
import { normalizeRegions } from "./kept.js";
import { forgetProvinces, provinceTable, tableProvince } from "./provinces.js";
import { realProvince } from "./real.js";
import { REGION_STATS } from "./stats.js";

const UK = "United Kingdom", YORKSHIRE = `${UK}|Yorkshire`, LONDON = `${UK}|London`, START = "2016-01-01";
const BEATS = [{ id: "cal-2016-06-24-britain-votes-to-leave-the-eu" }, { id: "cal-2016-05-07-sadiq-khan-elected-mayor-of-london" }];
const OWNERS = Object.fromEntries(provinceTable().flatMap((one) => one.areas.map((area) => [area, one.from])));
const party = (name, shortName, percent, ruling = false) => ({ id: shortName.toLowerCase(), name, shortName, color: "#123456", support: { percent }, ...(ruling ? { ruling: true } : {}) });
const PARTIES = [party("Conservative and Unionist Party", "Conservatives", 37, true), party("Labour Party", "Labour", 30), party("Liberal Democrats", "Lib Dems", 8), party("Scottish National Party", "SNP", 5), party("UK Independence Party", "UKIP", 13)];
const world = (more = {}) => ({
  person: { home: UK }, regionOwnershipOverrides: OWNERS, countrySums: [],
  politicalActors: { byPolity: { [UK]: { government: { approval: 42, stability: 80, form: "parliamentary monarchy", headOfGovernment: "David Cameron", headOfState: "Queen Elizabeth II" }, leader: { name: "David Cameron", title: "Prime Minister" }, parties: PARTIES }, Norway: { government: { approval: 60, stability: 90 }, leader: { name: "Erna Solberg" }, parties: [] } } },
  ...more,
});
const holding = (changes) => ({ ...OWNERS, ...changes });
const at = (day, more) => ({ date: day, beats: BEATS, ...more });
const row = (view, key) => view.rows.find((one) => one.key === key)?.say;

test("every area of the map is in one province, and every province next to those next to it", () => {
  const all = provinceTable(), areas = all.flatMap((one) => one.areas);
  assert.equal(all.length, 1923);
  assert.equal(new Set(areas).size, areas.length);
  for (const one of all) for (const next of one.near) assert.ok(tableProvince(next).near.includes(one.id), `${one.id} and ${next}`);
  assert.equal(provincesFrom(UK).filter((one) => realProvince(one.id)).length, 12);
});

test("who holds a province is read from the world, and the list is the same one until it changes", () => {
  forgetProvinces();
  const first = provincesOf(world());
  assert.equal(provincesOf(world({ regionOwnershipOverrides: { ...OWNERS } })), first);
  const [area, ...others] = tableProvince(YORKSHIRE).areas;
  const taken = provincesOf(world({ regionOwnershipOverrides: holding({ [area]: "France" }), regionSovereigntyOverrides: { [area]: UK } })), one = taken.find(({ id }) => id === YORKSHIRE);
  assert.notEqual(taken, first);
  assert.deepEqual([one.country, one.parts.length, one.parts.find((part) => part.holder === "France").areas], [UK, 2, [area]]);
  assert.equal(taken.find(({ id }) => id === LONDON), first.find(({ id }) => id === LONDON), "the rest are the same provinces");
  const all = provincesOf(world({ regionOwnershipOverrides: holding(Object.fromEntries([area, ...others].map((id) => [id, "France"]))) })).find(({ id }) => id === YORKSHIRE);
  assert.deepEqual([all.country, all.holder, all.parts], ["France", "France", undefined]);
});

test("another scenario's own map has no provinces", () => {
  const other = { regionOwnershipOverrides: { a: "Rome", b: "Carthage" } };
  assert.equal(mapKnown(other), false);
  assert.deepEqual(provincesOf(other), []);
  assert.equal(provinceView(other, YORKSHIRE), null);
  assert.equal(countryView2(other, UK), null);
});

test("a place is found by its whole name, a province before a city", () => {
  assert.deepEqual(["Yorkshire", "leeds", "Kent", "Newcastle", "Hackney"].map((name) => placeNamed(name)?.id), [YORKSHIRE, YORKSHIRE, `${UK}|South East`, `${UK}|North East`, LONDON]);
  assert.equal(placeNamed("Leeds", "France"), null);
  assert.equal(placeNamed("the road to Leeds"), null);
  assert.equal(provinceAt(placeNamed("Leeds").area), YORKSHIRE);
});

test("a province has its English name, and a place of the news is found though the map spells it another way", () => {
  for (const [said, id] of [["Dublin", "Ireland|Dublin"], ["Áth Cliath", "Ireland|Dublin"], ["Kyiv", "Ukraine|Kyiv"], ["Kiev", "Ukraine|Kyiv"], ["Rome", "Italy|Rome"], ["Vancouver", "Canada|Vancouver"],
    ["Raqqa", "Syria|Ar-Raqqa"], ["Palmyra", "Syria|Homs"], ["Catalonia", "Spain|Barcelona"], ["Kashmir", "India|Srinagar"], ["Java", "Indonesia|Jakarta"], ["Sinai", "Egypt|El Arish"]]) assert.equal(placeNamed(said)?.id, id, said);
  // (No mark of the map's own left in a name.)
  assert.deepEqual(provinceTable().filter((one) => /\(| (CA|AR|AU|UK)$|[^\u0000-\u024f]/.test(one.name)).map((one) => one.id), []);
});

test("Britain's regions begin at their real figures, and add up", () => {
  const all = figuresOf(world(), UK, START);
  for (const { id } of provincesFrom(UK).filter((one) => realProvince(one.id))) {
    const { people, out, made } = realProvince(id), now = all.at.get(id);
    assert.ok(Math.abs(now.people - people) < 1 && Math.abs(now.out - out) < 0.01 && Math.abs(now.made - made) < 1, id);
  }
  assert.ok(Math.abs([...all.at.values()].reduce((sum, one) => sum + one.people, 0) - all.people) < 1);
  const mean = (of) => { const rows = [...all.at.values()].filter((one) => one.out !== null); return rows.reduce((sum, one) => sum + of(one) * one.people, 0) / rows.reduce((sum, one) => sum + one.people, 0); };
  assert.ok(Math.abs(mean((one) => one.happy) - 42) < 0.01, "as happy as the country is");
});

test("ten years of nobody doing anything: people at the real rate, and the better off places a little faster", () => {
  const then = figuresOf(world(), UK, START), now = figuresOf(world(), UK, "2024-07-01");
  // 2016 to 2024 the World Bank has 65.606 and 69.281 million.
  assert.ok(Math.abs(now.people / then.people - (69.281 / 65.606) ** (8.5 / 8)) < 0.002);
  const grew = (id) => now.at.get(id).people / then.at.get(id).people;
  assert.ok(grew(LONDON) > grew(YORKSHIRE) && grew(YORKSHIRE) > grew(`${UK}|Wales`));
});

test("the country moves, and its provinces with it", () => {
  const now = (jobs, leader) => ({ growth: 55, jobs, prices: 91, money: 55, pay: 58, services: 73, safety: 80, leader, trust: 52, order: 80, unity: 68, loyalty: 92, trade: 70, friends: 80, name: 76 });
  const sums = (jobs, leader) => [{ country: UK, on: START, start: now(68, 38), now: now(jobs, leader), lasting: {}, scar: {}, yours: {}, trends: [], log: [] }];
  const before = figuresOf(world({ countrySums: sums(68, 38) }), UK, START).at.get(YORKSHIRE), after = figuresOf(world({ countrySums: sums(62, 28) }), UK, START).at.get(YORKSHIRE);
  assert.ok(Math.abs(after.out - before.out - 1) < 0.01, "six points of Jobs are one of a hundred out of work");
  assert.ok(Math.abs(after.happy - before.happy + 7) < 0.01, "and ten of the leader's are seven of Support");
});

test("every stat is a row that says what he notices, and has a value on the map or none", () => {
  const layers = mapLayers(world(), at(START));
  for (const stat of REGION_STATS) {
    assert.ok(stat.key && stat.name && stat.notice.length > 10 && stat.step > 0, stat.key);
    if (stat.colour) { const layer = layers.find((one) => one.key === stat.key), value = layer.value(YORKSHIRE); assert.ok(value === null || (Number.isFinite(value) && layer.say(value) && layer.short(value)), stat.key); }
  }
  assert.equal(new Set(layers.map((one) => one.key)).size, layers.length);
});

test("the question now is there while there is one, and adds up to the country's", () => {
  const layer = mapLayers(world(), at("2016-03-01")).find((one) => one.key === "vote:eu-referendum-2016");
  assert.deepEqual([layer.kind, layer.countries, layer.say(layer.value(YORKSHIRE)), layer.say(layer.value(LONDON)), layer.value("France|Paris Region")], ["two sides", [UK], "Leave 57.7%", "Remain 59.9%", null]);
  const card = provinceView(world(), YORKSHIRE, at("2016-03-01"));
  assert.equal(row(card, "vote:eu-referendum-2016"), "Leave 57.7%");
  assert.equal(row(card, "vote:london-mayor-2016"), undefined, "London's own vote is London's");
  assert.equal(row(provinceView(world(), LONDON, at("2016-03-01")), "vote:london-mayor-2016"), "Sadiq Khan 56.8%");
  const over = provinceView(world({ votes: [{ id: "eu-referendum-2016", pushes: [], result: { date: "2016-06-23", side: "Remain", shares: { Remain: 50.3, Leave: 49.7 } } }] }), YORKSHIRE, at("2016-07-01"));
  assert.equal(row(over, "vote:eu-referendum-2016"), "Leave 55.5%", "Remain wins, and Yorkshire is on the losing side");
  assert.equal(mapLayers(world(), at("2017-01-01")).some((one) => one.key.startsWith("vote:")), false);
});

test("who they back goes by their own votes and by how each party has done since", () => {
  const backs = (parties) => figuresOf(world({ politicalActors: { byPolity: { [UK]: { ...world().politicalActors.byPolity[UK], parties } } } }), UK, START).at.get(YORKSHIRE).backs[0];
  assert.deepEqual([backs(PARTIES).name, Math.round(backs(PARTIES).share)], ["Labour Party", 39]);
  assert.equal(backs(PARTIES.map((one) => (one.shortName === "Conservatives" ? { ...one, support: { percent: 47 } } : one))).name, "Conservative and Unionist Party");
});

test("a card says what is known and leaves out the rest", () => {
  const card = provinceView(world(), YORKSHIRE, at(START));
  assert.deepEqual([card.name, card.note, row(card, "people"), row(card, "out"), row(card, "made"), card.damage, card.war], ["Yorkshire", "Leeds, Sheffield, Hull, York", "5.39 million", "6.1%", "£20,351", null, null]);
  const other = provinceView(world(), "Norway|Oslo", at(START));
  assert.deepEqual(other.rows.map((one) => one.key), ["people"]);
  const norway = countryView2(world(), "Norway", at(START));
  assert.deepEqual([norway.rows.filter((one) => one.bar).map((one) => one.key), row(norway, "leader"), row(norway, "headOfState")], [["support", "stability"], "Erna Solberg", undefined]);
  assert.ok(![card, other, norway].some((one) => /undefined|NaN|null|unknown/i.test(one.rows.map((each) => `${each.name} ${each.say}`).join())));
  assert.equal(countryView2(world(), UK, at(START)).provinces.length, 36);
});

test("a war on it, and land that is held by others", () => {
  const [area, other] = tableProvince("Estonia|Tartu").areas.length > 1 ? tableProvince("Estonia|Tartu").areas : [tableProvince("Estonia|Tartu").areas[0], tableProvince("Estonia|Polva").areas[0]];
  const war = { id: "w", title: "The War", status: "active", sideA: ["Russia"], sideB: ["Estonia"], startedDate: START, fight: { on: "2016-01-10", aims: [{ do: "attack", size: "large" }, { do: "hold", size: "medium" }], going: { [area]: { by: 0, km: 12 } }, news: [] } };
  const now = world({ wars: [war], regionOwnershipOverrides: holding({ [other]: "Russia" }), regionSovereigntyOverrides: { [other]: "Estonia" } });
  assert.deepEqual(provinceView(now, "Estonia|Tartu", at("2016-01-10")).war, { id: "w", title: "The War", by: "Russia", against: "Estonia", held: 0 });
  const estonia = countryView2(now, "Estonia", at("2016-01-10"));
  assert.deepEqual([estonia.warzones, row(estonia, "lost"), row(countryView2(now, "Russia", at("2016-01-10")), "holds")], [["Tartu"], "Polva (Russia)", "Polva"]);
  const layer = mapLayers(now, at("2016-01-10")).find((one) => one.key === "wars");
  assert.deepEqual([layer.say(layer.value("Estonia|Tartu")), layer.value(YORKSHIRE)], ["Warzone", null]);
});

test("nothing is saved of a world where nothing has happened, and nothing but numbers is kept", () => {
  assert.equal(normalizeRegions(undefined), undefined);
  assert.deepEqual(changedSince(world()), []);
  const kept = normalizeRegions({ on: START, kept: { [YORKSHIRE]: { people: 5, out: "x", damage: 140, cities: [{ name: "" }] }, "Atlantis|Reef": { people: 5 } } });
  assert.deepEqual(kept, { on: START, kept: { [YORKSHIRE]: { people: 5, damage: 100 } } });
});

test("a country his army has taken says whose it is, whoever its record still names", () => {
  const land = provinceTable().filter((one) => one.from === "Libya").flatMap((one) => one.areas);
  const war = { id: "own-libya", own: true, title: "The Titans in Libya", status: "ended", sideA: ["The Titans"], sideB: ["Libya"], startedDate: START, endedDate: "2016-01-20", outcome: { lost: ["Libya"] } };
  const libya = { polityKey: "Libya", leader: { name: "Khalifa Haftar" }, government: { form: "republic", headOfState: "Aguila Saleh Issa", headOfGovernment: "Khalifa Haftar" }, parties: [] }, actors = { byPolity: { ...world().politicalActors.byPolity, Libya: libya } };
  const now = world({ wars: [war], politicalActors: actors, regionOwnershipOverrides: holding(Object.fromEntries(land.map((area) => [area, "The Titans"]))), regionSovereigntyOverrides: Object.fromEntries(land.map((area) => [area, "Libya"])) });
  const said = (value, name, more = {}) => { const card = countryView2(value, name, { ...at("2016-02-01"), ...more }); return [card.note, row(card, "leader"), row(card, "headOfState")]; };
  assert.deepEqual(said(world({ politicalActors: actors }), "Libya"), ["Republic", "Khalifa Haftar", "Aguila Saleh Issa"], "before he came");
  assert.deepEqual(said(now, "Libya", { player: "Zed Smith" }), ["Held by The Titans, your army", "You", undefined]);
  assert.equal(said(now, "The Titans")[0], "Your army");
  const his = { ...now, politicalActors: { byPolity: { ...actors.byPolity, Libya: { ...libya, leader: { name: "Zed Smith" }, government: { ...libya.government, headOfState: "Zed Smith", headOfGovernment: "Zed Smith" } } } } };
  assert.equal(said(his, "Libya", { player: "Zed Smith" })[1], "Zed Smith", "one he leads by name says his name");
});
