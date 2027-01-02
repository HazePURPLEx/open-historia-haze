/*! Open Historia — the cards of a life without the AI: tests © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// Run: node --test src/runtime/lifeCards/lifeCards.test.js
import assert from "node:assert/strict";
import { test } from "node:test";
import { readFileSync } from "node:fs";
import { ageOn } from "../ages.js";
import { fortuneOf, normalizeCharacter, settleCharacterPeriod } from "../character.js";
import { fileCircleReply, normalizeCircle } from "../circle.js";
import { addGameDays, diffGameDays } from "../gameDates.js";
import { orderOf, settleFreight, withOrderMade, withOrderSent } from "../freight.js";
import { jobsGoing, withJobLeft, withJobTaken } from "../workAndStudy.js";
import { undoRecordChange } from "../recordChanges.js";
import { ageSaid } from "../sceneGate.js";
import { barValue, withYourStatsBegun, yourStatRows } from "../yourStats.js";
import { cardOf, CARDS, WITHOUT_AI } from "./cards.js";
import { AGAIN, APART, chooseLifeCard, KEEPS, KEEPS_LONG, landLifeCards, lifeCardsOf, lifeCardsShown, OPEN_MOST, soonDay } from "./deal.js";
import { nextStretch } from "../live/liveDays.js";
import { lifeOf } from "./life.js";
import { LIFE_CARD_NOTE_TEXTS, LIFE_CARD_TEXTS } from "./texts.js";

const HIM = "Sam Reed", ROOM = { id: "home-1", name: "Rented room in a shared house in Hackney", category: "Properties", home: true, upkeep: 6600, location: "Hackney, London" };
const person = (name, more = {}) => ({ id: `p-${name.toLowerCase().replace(/ /g, "-")}`, name, group: "people", born: "1988-04-02", since: "2015-06-01", met: "At a bus stop", where: "London", ...more });
const job = (more = {}) => ({ id: "job-1", role: "Office assistant", name: "Dunmore Freight", status: "working", started: "2015-11-02", pay: 24000, ...more });
const game = ({ character = {}, people = [], stats = {}, money = 5000, ...more } = {}) => withYourStatsBegun({
  groups: { [HIM]: { name: HIM, kind: "person" } }, schedule: { settings: { home: "London" }, plans: more.plans || [] }, circle: { people },
  person: { home: "United Kingdom", stats: [{ key: "fortune", label: "Fortune", kind: "number", min: 0, max: 1e12, prefix: "£" }, ...yourStatRows()], values: { fortune: money, ...stats } },
  character: { born: "1990-03-19", possessions: [ROOM], jobs: [], ...character }, ...(more.world || {}) });
// Rise to Power's own: Sir Julian's firm, and he among those who wronged him.
const rise = ({ character = {}, world = {}, people = [], ...more } = {}) => game({ ...more, people: [person("Harriet Penrose", { since: "", met: "", born: "1995-05-05" }), ...people], character: { rivals: [{ id: "rival-1", name: "Sir Julian Marchbank", who: "Chief executive of Haverstock Pryce", status: "crossed" }], ...character }, world: { scenarioFirms: [{ name: "Haverstock Pryce", sector: "pharma", price: 6.4, shares: 60000000 }], ...world } });
const firm = (more = {}) => ({ id: "v-1", name: "Reed Repairs", kind: "company", stage: "launched", staff: 4, wage: 28000, history: [], ...more });
const dates = (name, days) => days.map((date, index) => ({ id: `d-${index}`, date, part: "evening", what: "Dinner", kind: "date", with: name, status: "done" }));
const power = (name) => [{ name, setting: "On" }];
const SHARES = { ventures: { ventures: [], enterprise: { version: 1, firms: [], receipts: [], registry: { version: 1, seed: "s", created: "2016-01-01", issuers: [{ id: "hp", name: "Haverstock Pryce" }], shocks: [] }, market: [{ id: "hp", units: 10 }] } } };
const press = (kind, date) => ({ deals: { press: [{ id: "press-1", kind, outlet: "The Echo", build: "Bolt", status: "out", date }] } });
const ON = "2016-03-15";
// Work taken from the page Work and study, and a delivery of it.
const worked = (key, name, more = {}) => ({ character: { jobs: [job({ id: `going-${key}-2016-02-15`, role: key, name, started: "2016-02-15", pay: 17000 })] }, ...more }), AT = { job: "going-warehouse-2016-02-15", firm: "Longline Logistics" }, PACKS = { job: "going-parts-2016-02-15", firm: "Tern Space Systems" };
const wheel = (on, how = "") => { const made = withOrderMade({}, { id: `wheel-${on}`, job: PACKS.job, owner: PACKS.firm, what: "A wheel", date: on }); return (how ? withOrderSent(made, `wheel-${on}`, how, { date: on }) : made).freight; };

// A life each card fits, and the day it does: [world, date, facts given]. Every card has one.
const LIVES_FOR = {
  boiler: [game(), "2016-01-12"], bench: [game({ character: { jobs: [job({ role: "Workshop assistant", started: "2016-02-20" })] } }), ON], mended: [game({ character: { jobs: [job()] } }), ON, { job: "job-1" }],
  courier: [game(), ON], remote: [game(), ON], tie: [game({ stats: { connections: 30 }, world: { ventures: { ventures: [firm()] } } }), ON], reference: [game({ character: { jobs: [job({ status: "left" })] } }), ON],
  envelope: [game({ character: { jobs: [job()] } }), ON], robot: [game({ character: { builds: [{ id: "b-1", name: "Bolt", size: "human", status: "building", started: "2016-01-10", done: "2016-06-10" }] } }), ON], stapler: [game({ stats: { leadership: 50 }, world: { ventures: { ventures: [firm()] } } }), ON],
  drill: [game({ character: { possessions: [{ ...ROOM, homeKind: "flat" }] } }), "2016-03-13"], parcel: [game(), ON], cat: [game(), ON], twoYears: [game(), ON], first: [game(), ON], firstCame: [game(), ON, {}], firstWent: [game(), ON, {}],
  printerMum: [game({ people: [person("Lorna Reed", { title: "His mother", born: "1962-01-01", standing: "warm" })] }), ON], printerDad: [game({ people: [person("Derek Reed", { title: "His father", born: "1960-01-01", standing: "warm" })] }), ON], yearEight: [game(), ON],
  piano: [game({ people: [person("Marcus Hill", { stage: "friend" })] }), ON], wallet: [game(), ON], rowC: [game(), ON], cheese: [game(), ON], volvo: [game(), ON], volvoEnds: [game(), ON, {}], terry: [game(), ON], oneStar: [game({ world: { ventures: { ventures: [firm()] } } }), ON],
  jumper: [game({ people: [person("Anna Bell", { stage: "dating", standing: "warm", stages: [{ stage: "dating", date: "2016-02-01" }] })], plans: dates("Anna Bell", ["2016-02-02", "2016-02-10", "2016-02-20"]) }), ON], chapter: [game(), ON],
  busy: [game({ people: [person("Anna Bell", { stage: "girlfriend", stages: [{ stage: "girlfriend", date: "2015-12-01" }] })] }), ON], rye: [game({ people: [person("Anna Bell", { stage: "ex", stages: [{ stage: "ex", date: "2016-02-01" }] })] }), ON],
  radios: [game({ character: { possessions: [ROOM, { id: "wb", name: "Workbench and tools", category: "Gear" }] } }), "2016-03-12"], pauline: [game({ character: { jobs: [job()] } }), ON], profit: [game({ world: { ventures: { ventures: [firm({ history: [{ date: "2016-03-01", earned: 900, operatingResult: 900 }] })] } } }), ON],
  polling: [game(), "2016-06-23"], birdcage: [game({ world: { wars: [{ id: "w-1", name: "The war", status: "active", startedDate: "2015-01-01", sideA: ["Syria"], sideB: ["Rebels"] }] } }), ON], photo: [game({ world: press("interview", "2016-03-01") }), ON],
  virus: [game({ people: [person("JAX", { group: "secret", title: "Quantum intelligence" })] }), ON],
  ...Object.fromEntries(["firstFloor", "firstCounter", "firstDesk", "firstBench", "double", "till", "nought", "opening"].map((key) => [key, [game(worked("warehouse", AT.firm)), ON, AT]])), firstSpace: [game(worked("parts", PACKS.firm)), ON, PACKS],
  oneDrink: [game({ ...worked("warehouse", AT.firm), people: [person("Priya Shah", { title: "From work", standing: "warm" })] }), ON, { ...AT, who: "p-priya-shah", name: "Priya" }], window: [game(), ON],
  crate: [game(worked("parts", PACKS.firm, { world: { freight: wheel(ON) } })), ON, PACKS], flew: [game(worked("parts", PACKS.firm, { world: { freight: wheel("2016-03-01", "express") } })), ON, { ...PACKS, order: "wheel-2016-03-01" }], stayed: [game(worked("parts", PACKS.firm, { world: { freight: wheel("2016-03-01", "ordinary") } })), ON, { ...PACKS, order: "wheel-2016-03-01" }],
  yearToday: [rise(), "2016-02-19"], chemist: [rise(), ON], brother: [rise(), ON, {}], rowing: [rise({ stats: { fitness: 20 } }), ON], genius: [rise({ stats: { publicProfile: 20 } }), ON], dark: [rise({ character: { powers: power("Lightning") } }), ON],
  watch: [rise({ character: { possessions: [ROOM, { id: "watch", name: "Dad's watch", category: "Other" }] } }), "2016-10-02"], fridge: [rise({ character: { builds: [{ id: "b-1", name: "Bolt", size: "human", status: "ready", started: "2016-01-01", ready: "2016-03-01" }] } }), ON], onTime: [rise({ world: press("show", "2016-03-01") }), ON],
  jar: [rise({ character: { powers: power("Kinetic Engine") } }), ON], shareholder: [rise({ world: SHARES }), ON], meeting: [rise({ world: SHARES }), ON, {}], outside: [rise({ stats: { publicProfile: 20 } }), ON], breakfast: [rise(), ON],
  barber: [rise({ character: { turf: [{ id: "t-1", name: "Hackney", area: "Hackney", status: "held" }] } }), ON], colander: [rise({ character: { identities: [{ id: "i-1", name: "The Kestrel", fame: 12, status: "active" }] } }), ON], rupert: [rise({ stats: { connections: 40 } }), "2016-03-19"],
};
// (He has been to the gym six times, by his own record of what built him.)
LIVES_FOR.rowing[0].person.yours.log = Array.from({ length: 6 }, (_, n) => ({ stat: "fitness", times: 1, by: 1, on: `2016-02-0${n + 1}`, why: "A session at the gym" }));
// The scenario's own calendar, with the two votes of 2016.
const beats = [{ id: "cal-2016-05-07-sadiq-khan-elected-mayor-of-london" }, { id: "cal-2016-06-24-britain-votes-to-leave-the-eu" }];
const since = { "home:home-1": "2015-10-01" };
const factsOf = (key, world = LIVES_FOR[key][0]) => cardOf(key).when(lifeOf(world, HIM, beats).on(LIVES_FOR[key][1]), LIVES_FOR[key][2], since);
// Dealt to him by hand: that card, waiting on that day.
const dealt = (key) => { const [world, date] = structuredClone(LIVES_FOR[key].slice(0, 2)), id = `${key}-${date}`; return { id, date, world: { ...world, lifeCards: { seed: "7", last: date, given: [{ card: key, on: date }], open: [{ id, card: key, on: date, facts: { ...factsOf(key), seed: "7" } }], done: [], later: [], pays: [], since } } }; };
// (With as much of a bar as the choice asks for.)
const choose = (key, option) => { const { id, date, world } = dealt(key), needs = cardOf(key).options.find(([one]) => one === option)[1].needs; if (needs) world.person.values[needs[0]] = Math.max(needs[1], world.person.values[needs[0]] || 0); return { before: world, date, id, ...chooseLifeCard(world, { id, option }, { player: HIM, date, round: 3 }) }; };
const bars = (world) => Object.fromEntries(yourStatRows().map((row) => [row.key, barValue(world, row.key)]).filter(([, value]) => value));

test("there are fifty-one, and what follows from them, each with its words and none without a row", () => {
  assert.deepEqual(CARDS.map((card) => card.key).sort(), Object.keys(LIFE_CARD_TEXTS).sort());
  // (The printer is one card in two sets of words. Of what follows, "Who mended bench four?" and "The tie" are among the fifty.)
  assert.equal(CARDS.filter((card) => !card.follows || ["mended", "tie"].includes(card.key)).length - 1, 51);
  for (const card of CARDS) {
    const words = Object.keys(LIFE_CARD_TEXTS[card.key].options), better = card.options.map(([, more]) => more.else?.[2]).filter(Boolean);
    assert.deepEqual([...card.options.map(([key]) => key), ...better].sort(), words.sort(), card.key);
    assert.ok(card.options.length >= 2, card.key);
  }
});

test("each comes in the life it is for, and not in an empty one or on another's Earth", () => {
  assert.deepEqual(Object.keys(LIVES_FOR).sort(), CARDS.map((card) => card.key).sort());
  const nobody = game({ character: { possessions: [], born: "" }, money: 0 });
  for (const { key } of CARDS) assert.ok(factsOf(key), `${key} should fit`);
  const fits = CARDS.filter((card) => !card.follows && card.when(lifeOf(nobody, HIM, beats).on("2016-03-15"), {}, {})).map((card) => card.key);
  assert.deepEqual(fits, ["courier", "yearEight", "wallet", "rowC", "cheese", "terry", "window"]);
  // Rise to Power's come in no other scenario.
  for (const key of ["yearToday", "chemist", "rowing", "genius", "dark", "watch", "fridge", "onTime", "jar", "shareholder", "outside", "breakfast", "barber", "colander", "rupert"]) assert.equal(factsOf(key, { ...LIVES_FOR[key][0], scenarioFirms: [] }), null, key);
});

test("every choice can be made, says what came of it, and is taken back whole by Undo", () => {
  for (const card of CARDS) for (const [option] of card.options) {
    const name = `${card.key}: ${option}`, { before, date, id, world, problem } = choose(card.key, option);
    assert.equal(problem, undefined, name);
    const shown = lifeCardsShown(world, { player: HIM, date }).find((one) => one.occurrenceId === id);
    assert.equal(shown.status, "resolved", name);
    assert.doesNotMatch(JSON.stringify([shown.title.english, shown.body.english, shown.chosen.label.english, shown.chosen.outcome.english]), /\{\{|undefined|NaN/, name);
    // Costs are what the card said, and nothing else is ever taken from him.
    const { costs = 0 } = Object.fromEntries(card.options)[option], got = shown.chosen.gains.find((gain) => /^\+/.test(gain.key));
    assert.ok(fortuneOf(world, HIM) >= fortuneOf(before, HIM) - costs, name);
    if (got) assert.ok(fortuneOf(world, HIM) - fortuneOf(before, HIM) <= 600, name);
    for (const [key, value] of Object.entries(bars(before))) assert.ok(barValue(world, key) >= value, `${name} takes ${key}`);
    const entry = (world.recordChanges || []).at(-1);
    assert.ok(entry?.undoable !== false && entry.id, name);
    const { world: back, blocked } = undoRecordChange(world, entry.id, { at: date });
    assert.ok(!blocked, name);
    assert.deepEqual(bars(back), bars(before), name);
    assert.equal(fortuneOf(back, HIM), fortuneOf(before, HIM), name);
    assert.deepEqual(normalizeCircle(back.circle).people.map((one) => [one.name, one.owes || "", one.standing || ""]), normalizeCircle(before.circle).people.map((one) => [one.name, one.owes || "", one.standing || ""]), name);
    const { possessions, jobs } = normalizeCharacter(back.character); assert.deepEqual({ possessions, jobs }, (({ possessions: was, jobs: had }) => ({ possessions: was, jobs: had }))(normalizeCharacter(before.character)), name);
    assert.deepEqual([lifeCardsOf(back).open.map((one) => one.id), lifeCardsOf(back).done, lifeCardsOf(back).later, lifeCardsOf(back).pays], [[id], [], [], []], name);
  }
});

test("love is for adults alone: everybody on such a card, by what a record says of their age, and he himself", () => {
  const love = CARDS.filter((card) => card.love).map((card) => card.key);
  assert.deepEqual(love, ["jumper", "chapter", "busy", "rye"]);
  for (const key of ["jumper", "busy", "rye"]) {
    const [world] = LIVES_FOR[key], with_ = (change) => ({ ...world, circle: { people: world.circle.people.map((one) => ({ ...one, ...change })) } });
    assert.equal(factsOf(key, with_({ born: "1999-05-01" })), null, `${key}: sixteen`);
    assert.equal(factsOf(key, with_({ born: "1998-03-16" })), null, `${key}: eighteen tomorrow`);
    assert.ok(factsOf(key, with_({ born: "1998-03-15" })), `${key}: eighteen today`);
    assert.equal(factsOf(key, with_({ born: "" })), null, `${key}: nobody knows`);
    assert.equal(factsOf(key, with_({ human: false, ageless: true })), null, `${key}: not a person`);
  }
  for (const key of love) for (const born of ["1998-03-16", ""]) assert.equal(factsOf(key, { ...LIVES_FOR[key][0], character: { ...LIVES_FOR[key][0].character, born } }), null, `${key}: he is ${born ? "seventeen" : "of no age said"}`);
});

test("nobody a card brings is under 18, and nobody is called what somebody is already", () => {
  let met = 0;
  for (const card of CARDS) for (const [option] of card.options) for (const seed of ["1", "2", "3", "4", "5", "6"]) {
    const { id, date, world } = dealt(card.key); world.lifeCards.open[0].facts.seed = seed;
    const after = chooseLifeCard(world, { id, option }, { player: HIM, date }).world, had = new Set(normalizeCircle(world.circle).people.map((one) => one.name));
    for (const one of normalizeCircle(after.circle).people.filter((each) => !had.has(each.name))) {
      met += 1;
      assert.ok(ageOn(one.born, date) >= 18 && ageSaid(after, one.name, { date }) === "adult", `${card.key}: ${one.name}, born ${one.born}`);
      assert.ok(one.met && one.title && one.since === date && one.name !== HIM, one.name);
    }
    assert.equal(new Set(normalizeCircle(after.circle).people.map((one) => one.name)).size, normalizeCircle(after.circle).people.length);
  }
  assert.ok(met > 60);
});

test("no parent who has died ever rings: only one whose card has them alive, with nothing on it that speaks of a death", () => {
  const calls = (people) => ["printerMum", "printerDad"].filter((key) => cardOf(key).when(lifeOf(game({ people }), HIM).on(ON), {}, {}));
  const mum = (more) => person("Lorna Reed", { title: "His mother", born: "1962-01-01", ...more }), dad = (more) => person("Derek Reed", { title: "His father", born: "1960-01-01", ...more });
  assert.deepEqual([calls([mum()]), calls([dad()]), calls([mum({ status: "dead", died: "2015-02-19" }), dad()]), calls([mum(), dad({ status: "dead" })])], [["printerMum"], ["printerDad"], ["printerDad"], ["printerMum"]]);
  for (const one of [{ status: "dead" }, { status: "missing" }, { notes: "Died in October." }, { where: "Buried in Coventry" }, { role: "His late father, a supervisor" }]) assert.deepEqual([calls([mum(one)]), calls([dad(one)])], [[], []], JSON.stringify(one));
  // One card has her dead and another, under what he calls her, forgot it.
  assert.deepEqual(calls([mum({ status: "dead" }), person("Mum", { title: "His mother" })]), []);
  assert.deepEqual([calls([]), calls([person("Aunt Vera", { title: "His aunt" }), person("Tom Reed", { title: "His brother", status: "dead" })])], [[], []]);
});

test("Rise to Power as it is shipped: his parents are dead in it, and in eight years nobody dead rings, writes or stands at his door", () => {
  const { world: shipped } = JSON.parse(readFileSync(new URL("../../../server/seed/bundled/rise-to-power/scenario.json", import.meta.url), "utf8")).data, form = shipped.startForm;
  const told = form.fields.flatMap((field) => [field.lines, ...(field.options || []).map((option) => option.lines)]).filter((lines) => lines?.some((line) => /title: His (?:mother|father)/.test(line)));
  assert.ok(told.length > 0);
  for (const lines of told) {
    const filed = fileCircleReply(shipped, lines.join("\n").replaceAll("{surname}", "Reed").replaceAll("{player}", HIM), { date: "2016-01-01" }).world, people = normalizeCircle(filed.circle).people;
    const parents = people.filter((one) => /^His (?:mother|father)$/.test(one.title)); assert.deepEqual(parents.map((one) => one.status), ["dead", "dead"]);
    const start = rise({ people: people.filter((one) => one.name !== "Harriet Penrose"), character: long().character, stats: { publicProfile: 20, connections: 40, fitness: 30, leadership: 50 } }), dead = new Set(people.filter((one) => one.status === "dead").map((one) => one.id));
    for (const seed of ["a", "b", "c"]) {
      const { came, world } = run(start, "2016-01-01", "2024-01-01", 30, { answer: true, seed });
      assert.ok(came.length > 150); assert.ok(!came.some((one) => /^printer/.test(one)), `${seed}: a parent rang`);
      for (const one of [...lifeCardsOf(world).open, ...lifeCardsOf(world).done]) assert.ok(!dead.has(one.facts.who));
    }
  }
  // Nor Sir Julian, his brother or Harriet, once they are.
  for (const [name, keys] of [["Sir Julian Marchbank", ["chemist", "brother", "shareholder", "meeting", "breakfast"]], ["Graham Marchbank", ["chemist", "brother"]], ["Harriet Penrose", ["rowing"]]]) for (const key of keys) {
    const world = structuredClone(LIVES_FOR[key][0]); world.circle.people = [...world.circle.people.filter((one) => one.name !== name), person(name, { status: "dead" })];
    assert.equal(factsOf(key, world), null, `${key}: ${name} is dead`);
  }
});

// A life with most in it, for years.
const long = () => rise({ people: [person("Lorna Reed", { title: "His mother", born: "1962-01-01" }), person("Marcus Hill", { stage: "friend" }), person("Anna Bell", { stage: "girlfriend", stages: [{ stage: "girlfriend", date: "2015-12-01" }] })], stats: { publicProfile: 20, connections: 40, fitness: 30, leadership: 50 },
  character: { jobs: [job()], powers: [...power("Lightning"), ...power("Kinetic Engine")], possessions: [ROOM, { id: "watch", name: "Dad's watch", category: "Other" }, { id: "wb", name: "Workbench and tools", category: "Gear" }] }, world: { ventures: { ventures: [firm()] } } });
const run = (start, from, to, step, { answer = false, seed = "g" } = {}) => {
  let world = start, n = 0; const came = [];
  for (let date = from; date < to;) {
    const next = [addGameDays(date, step), to].sort()[0], had = new Set(lifeCardsOf(world).open.map((one) => one.id));
    world = landLifeCards(world, { player: HIM, from: date, to: next, seed, before: world, beats }).world;
    came.push(...lifeCardsOf(world).given.filter((one) => one.on > date).map((one) => `${one.card} ${one.on}`)); date = next;
    if (answer) for (const one of lifeCardsOf(world).open.filter((each) => !had.has(each.id))) {
      const able = lifeCardsShown(world, { player: HIM, date }).find((each) => each.occurrenceId === one.id).options.filter((each) => each.enabled);
      world = chooseLifeCard(world, { id: one.id, option: able[n++ % able.length].id }, { player: HIM, date }).world;
    }
  }
  return { world, came };
};

test("one a week at the most, none twice within a year, over four years of answers", () => {
  const { came, world } = run(long(), "2016-01-01", "2020-01-01", 7, { answer: true }), rows = came.map((one) => one.split(" "));
  assert.ok(rows.length > 90 && rows.length < 4 * 52, `${rows.length}`);
  rows.forEach(([card, on], index) => {
    if (index) assert.ok(diffGameDays(rows[index - 1][1], on) >= APART, `${rows[index - 1]} then ${card} ${on}`);
    const before = rows.slice(0, index).filter(([key]) => key === card).at(-1);
    if (before && !cardOf(card).follows) assert.ok(!cardOf(card).once && diffGameDays(before[1], on) >= AGAIN, `${card} ${before[1]} and ${on}`);
  });
  assert.ok(rows.some(([card, on]) => card === "yearToday" && on === "2016-02-19") && rows.some(([card, on]) => card === "watch" && on === "2016-10-02") && rows.some(([card, on]) => card === "polling" && on === "2016-05-05"));
  assert.ok(JSON.stringify(world.lifeCards).length < 8000, `${JSON.stringify(world.lifeCards).length} bytes`);
});

test("a new life has its first card within two weeks, and its second within the month", () => {
  for (let n = 0; n < 60; n++) { const { came } = run(rise(), "2016-01-01", "2016-01-31", 30, { seed: `s${n}` }), days = came.map((one) => Number(one.slice(-2))); assert.ok(days[0] <= 15 && days[1] <= 31, `${n}: ${days}`); }
});

test("the same cards come however the days are cut, and others in another game", () => {
  const whole = run(long(), "2016-01-01", "2016-12-31", 365).came;
  for (const step of [1, 7, 30]) assert.deepEqual(run(long(), "2016-01-01", "2016-12-31", step).came, whole, `${step} days at a time`);
  assert.notDeepEqual(run(long(), "2016-01-01", "2016-12-31", 30, { seed: "h" }).came, whole);
});

test("one left alone goes by itself two weeks after he could see it, and costs nothing; a month's skip shows him all of its cards, a year's the last five", () => {
  const start = long(), land = (world, from, to) => landLifeCards(world, { player: HIM, from, to, seed: "g" }).world, open = (world) => lifeCardsOf(world).open.map((one) => `${one.card} ${one.on}`);
  const month = land(start, "2016-01-01", "2016-02-01"), all = lifeCardsOf(month).given.map((one) => `${one.card} ${one.on}`);
  assert.ok(all.length > 1); assert.deepEqual(open(month), all);
  const first = lifeCardsOf(month).open.find((one) => !cardOf(one.card).keeps);
  assert.ok(open(land(month, "2016-02-01", addGameDays("2016-02-01", KEEPS))).includes(`${first.card} ${first.on}`));
  assert.ok(!open(land(month, "2016-02-01", addGameDays("2016-02-01", KEEPS + 1))).includes(`${first.card} ${first.on}`));
  const year = land(start, "2016-01-01", "2016-12-31"), { lifeCards, ...rest } = year;
  assert.equal(lifeCards.open.length, OPEN_MOST); assert.deepEqual(lifeCards.open.map((one) => one.card), lifeCards.given.slice(-OPEN_MOST).map((one) => one.card)); assert.deepEqual(rest, start);
  // One with a day of its own waits longer.
  assert.ok(cardOf("yearToday").keeps > KEEPS && KEEPS_LONG > KEEPS);
});

test("what follows comes: a loan paid back or not, the money for a boiler, a gym session that counts double", () => {
  const boiler = choose("boiler", "pay"), paid = (to) => landLifeCards(boiler.world, { player: HIM, from: boiler.date, to, seed: "g" }).world;
  assert.equal(fortuneOf(boiler.world, HIM), 4910);
  assert.equal(fortuneOf(paid(addGameDays(boiler.date, 29)), HIM), 4910);
  assert.equal(fortuneOf(paid(addGameDays(boiler.date, 30)), HIM), 5000);
  const ends = new Set();
  for (let n = 0; n < 30; n++) {
    const { id, date, world } = dealt("first"); world.lifeCards.open[0].facts.seed = `${n}`;
    const lent = chooseLifeCard(world, { id, option: "lend" }, { player: HIM, date }).world; assert.equal(fortuneOf(lent, HIM), 4900);
    const { world: after, came } = landLifeCards(lent, { player: HIM, from: date, to: "2016-05-20", seed: "g" }), end = came.find((key) => /^first(Came|Went)$/.test(key));
    ends.add(end); assert.equal(fortuneOf(after, HIM), end === "firstCame" ? 5000 : 4900);
  }
  assert.deepEqual([...ends].sort(), ["firstCame", "firstWent"]);
  const shown = choose("rowing", "show").world, trained = { ...shown, person: { ...shown.person, yours: { ...shown.person.yours, log: [...shown.person.yours.log, { stat: "fitness", by: 1, times: 1, on: "2016-03-16", why: "A session at the gym" }] } } };
  const landed = (world) => landLifeCards(world, { player: HIM, from: ON, to: "2016-03-17", seed: "g" }).world;
  assert.equal(barValue(landed(shown), "fitness"), barValue(shown, "fitness"));
  assert.ok(barValue(landed(trained), "fitness") > barValue(trained, "fitness"));
  assert.equal(barValue(landed(landed(trained)), "fitness"), barValue(landed(trained), "fitness"));
});

test("three of them last: £100 more a month, a rent that is written down as held or £20 less, and a sick man's notes", () => {
  const paid = normalizeCharacter(choose("envelope", "same").world.character).jobs[0].pay; assert.equal(paid, 24000);
  const { id, date, world } = dealt("envelope"); world.person.values.business = 30;
  assert.equal(normalizeCharacter(chooseLifeCard(world, { id, option: "same" }, { player: HIM, date }).world.character).jobs[0].pay, 25200);
  const home = (after) => normalizeCharacter(after.character).possessions.find((one) => one.home);
  assert.match(home(choose("twoYears", "sign").world).notes, /The rent stays as it is until 2018-03-15\./);
  const less = dealt("twoYears"); less.world.person.values.reputation = 40;
  assert.equal(home(chooseLifeCard(less.world, { id: less.id, option: "less" }, { player: HIM, date: less.date }).world).upkeep, 6360);
  assert.match(normalizeCircle(choose("outside", "name").world.circle).people.at(-1).notes, /The ring can make what her son needs/);
});

test("without the money, the bar or the firm for it a choice is shut, and says why", () => {
  const { id, date, world } = dealt("boiler"); world.person.values.fortune = 20;
  const [, pay, mend] = lifeCardsShown(world, { player: HIM, date })[0].options;
  assert.deepEqual([pay.enabled, pay.reasonText.english, mend.enabled, mend.reasonText.key], [false, "You haven’t got £90.", false, LIFE_CARD_NOTE_TEXTS.needs]);
  for (const option of ["pay", "mend"]) assert.equal(chooseLifeCard(world, { id, option }, { player: HIM, date }).world, world);
  const none = dealt("tie"); none.world.lifeCards.open[0].facts.firm = "";
  assert.equal(lifeCardsShown(none.world, { player: HIM, date: none.date })[0].options[0].enabled, false);
  assert.ok(chooseLifeCard(world, { id: "gone", option: "pay" }, { player: HIM, date }).problem);
});

test("none for a country, none before phones and none in the far future; a broken record is read as an empty one", () => {
  const start = long(), land = (world, from, to) => landLifeCards(world, { player: HIM, from, to, seed: "g" }).came.length;
  assert.equal(land({ ...start, groups: {} }, "2016-01-01", "2016-12-31"), 0);
  assert.equal(land(start, "1950-01-01", "1950-12-31"), 0);
  assert.equal(land(start, "2100-01-01", "2100-12-31"), 0);
  for (const lifeCards of [null, 5, [], { given: "x", open: [null, { card: "gone", on: "2016-01-01", id: "a" }], done: [{}], pays: [{}] }]) assert.ok(land({ ...start, lifeCards }, "2016-01-01", "2016-12-31") > 10);
});

test("with the AI on: at most one a week, none about the people it speaks for, and none from a skip", () => {
  const people = [person("Lorna Reed", { title: "His mother", born: "1962-01-01", standing: "warm" }), person("Marcus Hill", { stage: "friend" }), person("JAX", { group: "secret" }), person("Anna Bell", { stage: "girlfriend", stages: [{ stage: "girlfriend", date: "2015-12-01" }] })];
  let world = game({ people, character: { jobs: [job()] }, world: { ventures: { ventures: [firm()] } } });
  const came = [], more = { player: HIM, seed: "g", ai: true };
  for (let day = "2016-01-01"; day < "2018-01-01"; day = addGameDays(day, 1)) {
    const done = landLifeCards(world, { ...more, from: day, to: addGameDays(day, 1) });
    world = done.world; for (const key of done.came) came.push([key, addGameDays(day, 1)]);
  }
  assert.ok(came.length > 20, `${came.length}`);
  came.forEach(([key, on], n) => { assert.ok(!WITHOUT_AI.has(key), key); if (n) assert.ok(diffGameDays(came[n - 1][1], on) >= APART); });
  // A skip brings no new one, and lets go of those that have waited too long.
  const skipped = landLifeCards({ ...world, lifeCards: { ...world.lifeCards, last: "" } }, { ...more, from: "2018-01-01", to: "2018-06-01", deals: false });
  assert.deepEqual([skipped.came, skipped.world.lifeCards.open], [[], []]);
});
test("a card that waited from before the AI was switched on, about somebody of his, is not shown and can't be chosen", () => {
  const { world, id, date } = dealt("printerMum"), at = { player: HIM, date };
  assert.equal(lifeCardsShown(world, at).length, 1);
  assert.equal(lifeCardsShown(world, { ...at, ai: true }).length, 0);
  assert.ok(chooseLifeCard(world, { id, option: "now" }, { ...at, ai: true }).problem);
});
test("a card about a home or a job that isn't his any more is gone: no new flat gets the old one's rent", () => {
  const { world, id, date } = dealt("twoYears"), moved = { ...world, character: { ...world.character, possessions: [{ ...ROOM, id: "home-2", name: "Flat", upkeep: 15000 }] } };
  assert.equal(lifeCardsShown(world, { player: HIM, date }).length, 1);
  assert.equal(lifeCardsShown(moved, { player: HIM, date }).length, 0);
  assert.ok(chooseLifeCard(moved, { id, option: "sign" }, { player: HIM, date }).problem);
  const envelope = dealt("envelope"), left = { ...envelope.world, character: { ...envelope.world.character, jobs: [job({ status: "left" })] } };
  assert.equal(lifeCardsShown(left, { player: HIM, date }).length, 0);
});
test("the money for a boiler comes on its day once, in a skip of a month, whatever is switched", () => {
  const { world, id, date } = dealt("boiler"), paid = chooseLifeCard(world, { id, option: "pay" }, { player: HIM, date }).world, to = addGameDays(date, 31), on = addGameDays(date, 30);
  const after = JSON.parse(JSON.stringify(settleCharacterPeriod(paid, HIM, date, to).world)), next = landLifeCards(settleCharacterPeriod(after, HIM, to, addGameDays(to, 1)).world, { player: HIM, from: to, to: addGameDays(to, 1), seed: "g", ai: true, deals: false }).world;
  assert.deepEqual(normalizeCharacter(next.character).ledger.filter((line) => line.amount === 90).map((line) => line.date), [on]);
});

// --- What a job brings (firstDay.js) ------------------------------------------------------------------------------------------------------------------------
const start = (key, date = "2016-01-01", more = {}) => { const world = game(more), at = Array.from({ length: 36 }, (_, n) => `${2016 + Math.floor(n / 12)}-${String((n % 12) + 1).padStart(2, "0")}-02`).find((day) => day >= date && jobsGoing(world, day).some((one) => one.key === key && one.fits)); return { at, ...withJobTaken(world, key, at, { cards: true, seed: "g" }) }; };
const live = (given, from, days, { pick = {}, ai = false } = {}) => {
  let world = given; const came = [];
  for (let day = from, n = 0; n < days; n++) {
    for (const one of lifeCardsOf(world).open) { const option = pick[one.card]; if (option) { const done = chooseLifeCard(world, { id: one.id, option }, { player: HIM, date: day, ai }); assert.equal(done.problem, undefined, one.card); world = done.world; } }
    const next = addGameDays(day, 1), landed = landLifeCards(settleFreight(world, next), { player: HIM, from: day, to: next, seed: "g", ai }); world = landed.world; came.push(...landed.came.map((key) => [key, next])); day = next;
  }
  return { world, came };
};
test("a job has its first day at once, a choice in the second week and a better job after a month; still one a week at the most, with the AI and without it", () => {
  for (const ai of [false, true]) for (const [key, first, then] of [["warehouse", "firstFloor", "double"], ["shop", "firstCounter", "till"], ["office", "firstDesk", "nought"], ["parts", "firstSpace", "crate"]]) {
    const { world, at } = start(key); assert.deepEqual(lifeCardsOf(world).open.map((one) => one.card), [first]);
    const { came } = live(world, at, 40, { ai }), days = [[first, at], ...came];
    assert.ok(came.some(([card, on]) => card === then && diffGameDays(at, on) <= 17), `${key}: ${JSON.stringify(came)}`); assert.ok(came.some(([card]) => card === "opening"), key);
    days.forEach(([card, on], n) => { if (n) assert.ok(diffGameDays(days[n - 1][1], on) >= APART, `${card} ${on}`); });
  }
  // One that came this week is not followed by another the same day; and with the cards off a job brings none.
  const busy = game({ world: { lifeCards: { last: "2016-01-01", given: [{ card: "cat", on: "2016-01-01" }] } } }), going = jobsGoing(busy, "2016-01-02").find((one) => one.fits && ["warehouse", "courier", "office", "shop", "parts"].includes(one.key));
  const taken = withJobTaken(busy, going.key, "2016-01-02", { cards: true, seed: "g" }).world; assert.deepEqual(lifeCardsOf(taken).open, []); assert.ok(live(taken, "2016-01-02", 8).came.some(([card, on]) => /^first[A-Z]/.test(card) && on === "2016-01-08"));
  assert.equal(withJobTaken(busy, going.key, "2016-01-02").world.lifeCards, busy.lifeCards);
});
test("a second job where rockets are made begins at its bench, and brings no card of the first one again within the year", () => {
  const { world, at } = start("parts"), month = live(world, at, 31, { pick: { firstSpace: "breaks", crate: "drive", opening: "take" } }), rest = live(month.world, addGameDays(at, 31), 60, { pick: { opening: "take" } }), cards = ["firstSpace", ...month.came, ...rest.came].flat();
  assert.equal(cards.filter((card) => card === "firstSpace").length, 1); assert.equal(cards.filter((card) => card === "crate").length, 1); assert.equal(cards.filter((card) => card === "firstBench").length, 1);
});
test("a card with a rocket to catch stops running time on its day, and a skip brings it while there is still time", () => {
  const { world, at } = start("parts"), on = lifeCardsOf(world).later.find((one) => one.card === "crate").on;
  assert.equal(nextStretch(world, { from: at, player: HIM, month: true }).to, on); assert.equal(soonDay(world, { from: on, to: addGameDays(on, 30) }), "");
  const to = addGameDays(at, 31), skipped = landLifeCards(world, { player: HIM, from: at, to, seed: "g" }).world, crate = lifeCardsOf(skipped).open.find((one) => one.card === "crate");
  assert.ok(diffGameDays(crate.on, to) <= 2); const sent = chooseLifeCard(skipped, { id: crate.id, option: "drive" }, { player: HIM, date: to }).world;
  assert.equal(orderOf(settleFreight(sent, addGameDays(to, 10)), crate.facts.order).state, "flown");
  // What came of it stays his to answer in another job too.
  const up = live(world, at, 25, { pick: { firstSpace: "nice", crate: "drive" } }).world, flew = lifeCardsOf(up).open.find((one) => one.card === "flew"), moved = withJobLeft(up, flew.facts.job, addGameDays(at, 25)).world;
  assert.ok(lifeCardsShown(moved, { player: HIM, date: addGameDays(at, 25) }).some((one) => one.occurrenceId === flew.id));
  assert.ok(!landLifeCards(world, { player: HIM, from: at, to: addGameDays(at, 365), seed: "g" }).came.includes("crate"));
});
test("whoever one meets at work comes back for a drink, without the AI; who leaves the job hears no more of it", () => {
  const { world, at } = start("warehouse"), met = live(world, at, 30, { pick: { firstFloor: "ask" } }), mate = normalizeCircle(met.world.circle).people[0];
  assert.equal(mate.title, "From work"); assert.ok(met.came.some(([card]) => card === "oneDrink")); assert.equal(lifeCardsOf(met.world).open.find((one) => one.card === "oneDrink")?.facts.who ?? mate.id, mate.id);
  assert.ok(!live(world, at, 40, { pick: { firstFloor: "ask" }, ai: true }).came.some(([card]) => card === "oneDrink"));
  const gone = withJobLeft(world, normalizeCharacter(world.character).jobs[0].id, at).world; assert.deepEqual(lifeCardsShown(gone, { player: HIM, date: at }), []);
  assert.ok(!live(gone, at, 60).came.some(([card]) => ["double", "opening"].includes(card)));
});
test("the better job is taken from the card: the old one ends, the new pays more and begins with a first day of its own", () => {
  const { id, date, world } = dealt("opening"), done = chooseLifeCard(world, { id, option: "take" }, { player: HIM, date }).world, jobs = normalizeCharacter(done.character).jobs;
  assert.deepEqual(jobs.map((one) => [one.status, one.ended || ""]), [["left", date], ["working", ""]]); assert.equal(jobs[1].role, "Team leader"); assert.ok(jobs[1].pay > jobs[0].pay);
  assert.ok(lifeCardsOf(done).later.some((one) => one.card === "opening" && one.facts.job === jobs[1].id));
});
test("whether the satellite flew is read from the delivery and not from the button: the same express that closes too early stays behind, and flies a month later", () => {
  const { world, at } = start("parts"), run_ = (crate) => live(world, at, 75, { pick: { crate, stayed: "see" } });
  const [drove, van] = [run_("drive"), run_("extra")], keys = (one) => one.came.map(([key]) => key).filter((key) => ["flew", "stayed"].includes(key));
  assert.deepEqual([keys(drove), keys(van)], [["flew"], ["stayed", "flew"]]);
  const on = drove.came.find(([key]) => key === "crate")[1], early = settleFreight(withOrderSent({ freight: { ...wheel(on), flights: wheel(on).flights.map((one) => ({ ...one, closes: on })) } }, `wheel-${on}`, "express", { date: on }), addGameDays(on, 10));
  assert.equal(orderOf(early, `wheel-${on}`).missed.length, 1);
  // The days may be cut as one likes.
  const sent_ = { freight: wheel(ON, "ordinary") }; let daily = sent_; for (let n = 1; n <= 60; n++) daily = settleFreight(daily, addGameDays(ON, n)); assert.deepEqual(daily, settleFreight(sent_, addGameDays(ON, 60)));
});
