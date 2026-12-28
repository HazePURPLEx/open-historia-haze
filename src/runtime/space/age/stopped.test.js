/*! Open Historia — the Earth stopped: skips of space only, what waits, and coming home © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
import assert from "node:assert/strict";
import test from "node:test";
import { fortuneOf } from "../../character.js";
import { expectingOf } from "../../expecting.js";
import { diffGameDays } from "../../gameDates.js";
import { normalizeHousehold } from "../../household.js";
import { awayPageOn, whatChangedOn, withSpaceChanged } from "../../whatChanged.js";
import { settleSpace } from "../program.js";
import { yearsOnEarth, withOfficesPassed } from "./awayYears.js";
import { AWAY, TOLD } from "./dials.js";
import { EARTH_WAITS, hearsHim, isEarthStopped, withHimNow } from "./earthWaits.js";
import { withHim, withHisStay } from "./him.js";
import { awayPage, homecomingBlock, readyForHome, withHome } from "./homecoming.js";
import { ageOf } from "./record.js";
import { thereWithHim, togetherSaid } from "./together.js";
import { nextNewsDay } from "./waits.js";
import { cantStop, goingHome, monthsOn, settleSpaceOnly, settleSpaceSlowly, stepsAhead, stoppedOf, withEarthGoing, withEarthStopped } from "./stopped.js";

const ME = "Zed Smith", DAY = "2030-03-01", when = { date: DAY, round: 3 };
const world = (more = {}) => ({
  person: { name: ME, home: "United Kingdom", at: "Leeds", stats: [], values: {} }, character: { builds: [], identities: [], businesses: [], movements: [] }, ventures: { ventures: [] }, wars: [], regionOwnershipOverrides: {},
  circle: { people: [{ id: "mia", name: "Mia Reed", group: "people", stage: "dating", born: "2003-04-05" }, { id: "ana", name: "Ana Cole", group: "people", stage: "met", born: "2001-04-05" }] },
  household: normalizeHousehold({ lovers: [{ name: "Mia Reed" }, { name: "Ana Cole" }], settings: { begins: "let" }, arrangements: [], children: [] }), schedule: { entries: [], plans: [] },
  hisSpace: { on: DAY, age: { on: DAY, tree: { found: ["Orbital Dock", "Lift Engine", "Fusion Engine"].map((name) => ({ name, on: "2029-01-01" })) }, fleets: [{ id: "fleet-1", name: "Red Sails", ships: { cruiser: 2 }, at: "earth" }],
    colonies: [{ id: "col-1", name: "Ares", place: "mars", spot: 0, since: "2029-01-01", people: 400 }] } },
  ...more,
});
// On Mars, with Mia, on the day he stops it.
const up = (more) => { const gone = withHim(world(more), { to: "col-1", along: ["mia"], stay: "open" }, when); assert.equal(gone.problem, undefined); const there = ageOf(gone.world).him.due; return { date: there, world: settleSpace(gone.world, ME, DAY, there).world }; };
const stopped = (more) => { const { date, world: at } = up(more); return { date, world: withEarthStopped(at, { date, round: 4 }).world }; };
const plain = (value) => JSON.parse(JSON.stringify(value));

test("he stops it only once he is up there, and only that is kept of it", () => {
  assert.match(cantStop({ person: {} }, DAY), /nothing in space/);
  assert.match(cantStop(world(), DAY), /Go up there/);
  const { date, world: at } = up(), next = withEarthStopped(at, { date, round: 4 }).world;
  assert.equal(cantStop(at, date), "");
  assert.deepEqual(stoppedOf(next), { since: date, round: 4, with: ["Mia Reed"] });
  assert.equal(isEarthStopped(at), false);
  assert.match(withEarthStopped(next, { date }).problem, /already/);
  // Started again, the game is what it was to the byte.
  assert.equal(JSON.stringify(withEarthGoing(next).hisSpace.age), JSON.stringify(withEarthStopped(at, { date, round: 4 }).world.hisSpace.age).replace(/,?"stopped":\{[^}]*\}/, ""));
  assert.equal("stopped" in withEarthGoing(next).hisSpace.age, false);
});

test("whoever is with him hears him; everybody else waits", () => {
  const { date, world: at } = stopped();
  assert.deepEqual(withHimNow(at, date), ["Mia Reed"]);
  assert.equal(hearsHim(at, date, ["mia reed"]), true);
  assert.equal(hearsHim(at, date, ["Mia Reed", "Ana Cole"]), false);
  assert.equal(hearsHim(withEarthGoing(at), date, ["Ana Cole"]), true);
  assert.ok(Object.values(EARTH_WAITS).every((line) => line.length < 110 && !line.includes("—")));
});

test("whoever is up there with him is told so once it is switched on, and nobody else ever", () => {
  const { date, world: at } = stopped();
  assert.equal(thereWithHim(at, date, "mia reed"), "Ares, on Mars"); assert.equal(thereWithHim(at, date, "Ana Cole"), ""); assert.equal(thereWithHim(world(), DAY, "Mia Reed"), "");
  assert.equal(togetherSaid(at, date, "Mia Reed", true), ", and you are there with him"); assert.equal(togetherSaid(at, date, "Mia Reed", false), ""); assert.equal(togetherSaid(at, date, "Ana Cole", true), "");
});

test("a skip of space is as long as he asks, in one press or in twelve, and nothing on Earth moves", async () => {
  const { date, world: at } = stopped(), [month, year, ten] = stepsAhead(at, date);
  assert.deepEqual([month.to, year.to, ten.to], [monthsOn(date, 1), monthsOn(date, 12), monthsOn(date, 120)]);
  const once = settleSpaceOnly(at, ME, date, year.to);
  let many = at, day = date;
  for (let at2 = 1; at2 <= 12; at2 += 1) { const to = monthsOn(date, at2), done = settleSpaceOnly(many, ME, day, to); many = done.world; day = done.to; }
  assert.equal(once.to, year.to);
  assert.deepEqual(plain(many.hisSpace), plain(once.world.hisSpace));
  const slow = await settleSpaceSlowly(at, ME, date, year.to, {}, { most: 1 });
  assert.deepEqual(plain(slow.world), plain(once.world));
  // (What his colonies sell is his, and is in his money as it comes.)
  const earth = ({ hisSpace: _space, character: _his, person: _he, ...rest }) => rest, before = earth(at), after = earth(once.world);
  assert.deepEqual(plain(after), plain(before));
});

test("monthsOn keeps to the days there are, through any century", () => {
  assert.equal(monthsOn("2030-01-31", 1), "2030-02-28");
  assert.equal(monthsOn("2028-02-29", 12), "2029-02-28");
  assert.equal(monthsOn("2099-12-15", 1), "2100-01-15");
  assert.equal(monthsOn("2030-03-01", -12), "2029-03-01");
});

test("the day he set to come home ends a skip, and three presses for one day are one", () => {
  const { date, world: at } = stopped(), back = withHisStay(at, { stay: "7" }, { date }).world, due = ageOf(back).him.back.due, steps = stepsAhead(back, date);
  assert.ok(steps.every((step, index) => index === 0 || step.to !== steps[index - 1].to));
  assert.ok(steps.at(-1).to <= due);
  assert.equal(settleSpaceOnly(back, ME, date, monthsOn(date, 120)).to, due);
});

test("it ends early for what needs him at once, and for nothing else", () => {
  const { date, world: at } = stopped(), on = nextNewsDay(monthsOn(date, 3)), to = monthsOn(date, 12);
  const asked = (row) => ({ ...at, hisSpace: { ...at.hisSpace, age: { ...at.hisSpace.age, choices: { open: [{ id: "sea-1", kind: "sea", on, about: "mars", name: "Ares", ...row }] } } } });
  assert.equal(settleSpaceOnly(asked({}), ME, date, to).to, to);
  assert.equal(settleSpaceOnly(asked({ stops: true }), ME, date, to).to, on);
  // The next press goes on from there: it never holds him twice.
  assert.equal(settleSpaceOnly(asked({ stops: true }), ME, on, to).to, to);
});

test("a child of whoever is with him is born on its day, and one on the Earth is told of when he is back, on its own day too", async () => {
  const pregnancies = ["Mia Reed", "Ana Cole"].map((mother) => ({ id: `preg-${mother}`, mother, kind: "lover", conceived: "2030-02-01", due: "2030-11-08" }));
  const { date, world: at } = stopped({ politicalActors: politics(), household: normalizeHousehold({ lovers: [{ name: "Mia Reed" }, { name: "Ana Cole" }], settings: { begins: "let" }, pregnancies }) }), to = monthsOn(date, 12);
  const once = settleSpaceOnly(at, ME, date, to), again = settleSpaceOnly(once.world, ME, to, monthsOn(to, 12)), mothers = (one) => one.household.children.map(({ mother }) => mother).sort();
  assert.deepEqual(once.births.map((one) => one.mother), ["Mia Reed"]); assert.equal(again.births.length, 0); assert.deepEqual(mothers(again.world), ["Mia Reed"]);
  assert.deepEqual(again.world.household.pregnancies.map(({ mother }) => mother), ["Ana Cole"]);
  const [hers] = expectingOf(again.world, again.to).pregnancies; if (hers) assert.ok(hers.days > 0, "she stands as he left her");
  const told = withSpaceChanged(at, once.world, { from: date, to, round: 5, births: once.births }), family = whatChangedOn(told, to).find((part) => part.system === "family");
  assert.equal(family.lines.length, 1); assert.match(family.lines[0], /Mia Reed/);
  assert.ok((whatChangedOn(told, to).find((part) => part.system === "space")?.lines.length || 0) <= AWAY.lines);
  const { bundle, away } = await readyForHome({ game: { country: ME, gameDate: again.to, round: 9 }, world: again.world, actions: [], events: [], chats: [] });
  assert.deepEqual(mothers(bundle.world), ["Ana Cole", "Mia Reed"]); assert.deepEqual(bundle.world.household.children.map(({ born }) => born), ["2030-11-08", "2030-11-08"]); assert.equal(bundle.world.household.pregnancies.length, 0);
  assert.match(awayPage(away, withHome(bundle.world, away)).parts[0].lines.join(" "), /to Ana Cole: 1 now/);
});

test("the page on coming home has his own news first, from the day he stopped the Earth", async () => {
  const { date, world: at } = up({ politicalActors: politics(), household: normalizeHousehold({ children: [{ id: "c", name: "Leo", mother: "Ana Cole", born: "2028-06-10" }] }) });
  const could = { ...at, person: { ...at.person, stats: [{ key: "fortune", label: "Fortune", kind: "currency", decimals: 2, minimum: 0 }], values: { ...at.person.values, fortune: 2e9 } }, character: { ...at.character, regular: [{ id: "r", name: "Business loan", kind: "cost", amount: 2500, every: "month", from: "2029-01-01", until: monthsOn(date, 5) }], possessions: [{ id: "h", name: "The house", value: 9, quantity: 1, owed: 5 }] } };
  const had = fortuneOf(could, ME), start = withEarthStopped(could, { date, round: 4, player: ME }).world, to = monthsOn(date, 36), later = settleSpaceOnly(start, ME, date, to).world;
  assert.equal(had, 2e9); assert.equal(stoppedOf(later).had, had);
  const { bundle, away } = await readyForHome({ game: { country: ME, gameDate: to, round: 9 }, world: later, actions: [], events: [], chats: [] }), after = withHome({ ...bundle.world, character: { ...bundle.world.character, possessions: [{ id: "h", name: "The house", value: 9, quantity: 1 }] } }, away);
  const [first] = awayPage({ ...away, passed: [{ date: "2031-01-01", title: "A comet" }] }, after).parts, said = first.lines.join(" ");
  assert.equal(first.title, "Your own"); assert.match(said, /Leo is \d now/); assert.match(said, /Business loan: the last of it was paid on/); assert.match(said, /What you owed on The house is paid off/); assert.match(said, /You had £2bn the day you stopped the Earth/);
});

test("home is reached by the day it takes, or at once where he is home", () => {
  const { date, world: at } = stopped(), way = goingHome(at, date);
  assert.ok(way.due > date);
  assert.equal(ageOf(settleSpaceOnly(way.world, ME, date, way.due).world).him, null);
  assert.equal(goingHome(world(), DAY).due, DAY);
});

// --- Coming home ---------------------------------------------------------------------------------------------------------------------------------------
const LANDS = Object.freeze(["United Kingdom", "France", "Spain"]);
const politics = () => ({ schemaVersion: 1, byPolity: Object.fromEntries(LANDS.map((name) => [name, { government: { headOfState: `Old ${name}`, headOfGovernment: `Chief ${name}`, system: "Republic" }, parties: [] }])) });
const home = async (years, more = {}, told = {}) => {
  const { date, world: at } = stopped({ politicalActors: politics(), ...more }), to = monthsOn(date, years * 12), away = settleSpaceOnly(at, ME, date, to).world;
  const bundle = { game: { country: ME, gameDate: to, round: 9 }, world: { ...away, simulationHistory: [{ mode: "space", date: to }, { mode: "jump", date }] }, actions: [{ id: "a", status: "planned", text: "Buy the harbour" }], events: [], chats: [] };
  return { date, to, bundle, ...(await readyForHome(bundle, told)) };
};

test("what is told of a long time is its last months, and space is not settled again", async () => {
  const done = await home(5);
  assert.equal(done.away.since, done.date);
  assert.equal(done.away.from, monthsOn(done.to, -AWAY.told));
  assert.equal(done.bundle.game.gameDate, done.away.from);
  assert.deepEqual(done.bundle.world.simulationHistory.map((turn) => turn.mode), ["jump"]);
  assert.deepEqual(plain(done.bundle.world.hisSpace), plain(done.away.world.hisSpace));
  // His Actions stay queued as he wrote them, for his next skip.
  assert.deepEqual(done.bundle.actions, []);
  assert.equal(done.away.waits, 1);
  assert.equal(stoppedOf(withHome(done.bundle.world, done.away)), null);
  const short = await home(0.5);
  assert.equal(short.away.from, short.away.since);
});

test("what he planned waits as long as he was gone", async () => {
  const { date } = stopped(), plan = { id: "p", date: monthsOn(date, 1), what: "Dinner with Ana", kind: "date", with: "Ana Cole", status: "planned", part: "evening" };
  const done = await home(2, { schedule: { entries: [], plans: [plan] } });
  assert.equal(diffGameDays(plan.date, done.bundle.world.schedule.plans[0].date), diffGameDays(done.date, done.to));
});

test("a lifetime: whoever is in office past the age is followed, by the story's names or by nobody's", async () => {
  const done = await home(40), { away } = done, block = homecomingBlock(away);
  assert.deepEqual(away.old.map((one) => one.country).sort(), [...LANDS].sort());
  assert.ok(block.length <= AWAY.most, String(block.length));
  assert.ok(LANDS.every((name) => block.includes(`${name}: headOfState (was Old ${name})`)));
  // France got a name in the story's answer; the others are empty, with none made up.
  const answered = { ...done.bundle.world, politicalActors: { ...done.bundle.world.politicalActors, byPolity: { ...done.bundle.world.politicalActors.byPolity, France: { ...done.bundle.world.politicalActors.byPolity.France, government: { ...done.bundle.world.politicalActors.byPolity.France.government, headOfState: { name: "Lise Moreau" }, headOfGovernment: { name: "Paul Girard" } } } } } };
  const after = withOfficesPassed(answered, away.old), held = (name) => after.politicalActors.byPolity[name].government;
  assert.equal(held("France").headOfState.name, "Lise Moreau");
  assert.equal(held("Spain").headOfState?.name, undefined);
  const page = awayPage(away, withHome(answered, away)), lines = page.parts.find((part) => part.title === "Who leads now").lines.join("\n");
  assert.match(lines, /Spain: .* has left office\. Nobody is named yet/);
  assert.match(lines, /France: (Lise Moreau|Paul Girard), after/);
  assert.ok(awayPageOn({ whatChanged: { to: done.to, away: page } }, done.to));
  assert.equal(awayPageOn({ whatChanged: { to: done.to, away: page } }, done.date), null);
});

test("a new king is not named as who leads after the prime minister: whoever heads the government now is", () => {
  const land = (headOfState, headOfGovernment, leader) => ({ person: { home: "France" }, politicalActors: { byPolity: { Thailand: { politicalSystem: { type: "military_regime" }, leader: { name: leader }, government: { headOfState, headOfGovernment } } } } });
  const says = (before, after) => awayPage({ since: "2016-05-04", to: "2030-05-04", game: { country: ME }, world: before, events: [], passed: [], held: { led: [], wars: 0, votes: [] }, waits: 0 }, after).parts.find((part) => part.title === "Who leads now")?.lines;
  const then = land("King Bhumibol", "Prayut Chan-o-cha", "Prayut Chan-o-cha");
  assert.deepEqual(says(then, land("King Vajiralongkorn", "Anutin Charnvirakul", "King Vajiralongkorn")), ["Thailand: Anutin Charnvirakul, after Prayut Chan-o-cha"]);
  assert.equal(says(then, land("King Vajiralongkorn", "Prayut Chan-o-cha", "King Vajiralongkorn")), undefined, "only the king is new");
  // A president who leads, and one who holds both offices, are followed by whoever leads after them, as before.
  assert.deepEqual(says(land("Ann Oak", "Ben Elm", "Ann Oak"), land("Cy Ash", "Ben Elm", "Cy Ash")), ["Thailand: Cy Ash, after Ann Oak"]);
  assert.deepEqual(says(land("Ann Oak", "Ann Oak", "Ann Oak"), land("Cy Ash", "Dee Fir", "Cy Ash")), ["Thailand: Cy Ash, after Ann Oak"]);
});

test("whose terms ran out, and the votes nobody told of: off, the story is sent what it was; on, it is asked who came", async () => {
  const on = (day, kind) => ({ status: "scheduled", kind, earliestDate: day, latestDate: day }), base = politics(), land = (name, government) => ({ ...base.byPolity[name], government: { ...base.byPolity[name].government, ...government } });
  const politicalActors = { ...base, byPolity: { ...base.byPolity, France: land("France", { headOfState: { name: "Emmanuel Macron", title: "President" }, nextElection: on("2032-05-01", "head-of-state") }), Spain: land("Spain", { nextElection: on("2031-11-01", "legislative") }) } };
  const won = (later, date) => ({ id: later, date, race: { later, kind: "country", country: "France", sides: [{ name: "En Marche!", short: "Emmanuel Macron" }] }, result: { side: "En Marche!" } });
  const more = { politicalActors, votes: [won("fr-president-2017", "2017-05-07"), won("fr-president-2022", "2022-04-24")] };
  const off = await home(5, more, { offices: false }), told = await home(5, more, { offices: true });
  assert.equal(TOLD.offices, true); assert.equal(TOLD.waits, true); // (the owner's yes of 27 December.)
  assert.deepEqual(off.away.old, []); assert.equal(off.away.due, undefined);
  assert.deepEqual(plain(off.bundle), plain(told.bundle));
  const before = homecomingBlock(off.away, { waits: false }), after = homecomingBlock(told.away, { waits: false });
  assert.match(before, /\nAnybody in office who would have died or left it by then is followed by somebody new, named in officeChanges\.$/);
  assert.doesNotMatch(before, /two terms|Voted on since|queued/);
  assert.deepEqual(told.away.old.map((one) => [one.country, one.offices]), [["France", ["headOfState"]]]);
  assert.match(after, /These have had their two terms, so somebody new holds the office\..*France: headOfState \(was Emmanuel Macron\)\./);
  assert.match(after, /Voted on since, with nobody told who won: Spain \(2031, was Chief Spain\)\./);
  assert.match(after, /\nAnybody else in office who would have died/);
  assert.ok(after.length <= AWAY.most, String(after.length));
  // Nobody was named: the President with no term left is out all the same, and nobody else is.
  const back = withHome(told.bundle.world, told.away).politicalActors.byPolity;
  assert.equal(back.France.government.headOfState?.name, undefined); assert.equal(back.Spain.government.headOfGovernment, "Chief Spain");
  // His Actions wait: said only when it is switched on, and only when he has some.
  assert.equal(homecomingBlock(off.away, { waits: true }), `${before}\nThe Action he has queued is for the skip after this one: don't tell of it here.`);
  assert.equal(homecomingBlock({ ...off.away, waits: 0 }, { waits: true }), before);
});

test("the block stays inside its size however many there are to name", () => {
  const old = Array.from({ length: 180 }, (_, at) => ({ country: `Country number ${at}`, offices: ["headOfState", "headOfGovernment"], was: { headOfState: `Somebody Old ${at}`, headOfGovernment: `Another Old ${at}` } }));
  const events = Array.from({ length: 60 }, (_, at) => ({ date: `20${30 + Math.floor(at / 2)}-05-01`, title: `A very long title of an election that nobody will ever read to its end, number ${at}` }));
  const block = homecomingBlock({ since: "2030-03-01", to: "2130-03-01", from: "2129-03-01", world: world(), events, passed: [{}], held: { led: ["Spain", "France"], wars: 3, votes: [] }, old });
  assert.ok(block.length <= AWAY.most, String(block.length));
  assert.match(block, /Country number 0:/);
});

test("nothing goes against him on Earth: his companies, his wars and his web are as he left them", async () => {
  const war = { id: "w1", name: "His war", status: "active", own: true, sideA: ["United Kingdom"], sideB: ["Spain"], started: "2029-06-01" }, web = { heat: 40, on: "2029-12-01" };
  const { date, world: at } = stopped({ politicalActors: politics(), wars: [war], web }), to = monthsOn(date, 24);
  const { world: after, held } = await yearsOnEarth(at, ME, { from: date, to });
  assert.deepEqual(after.wars.find((one) => one.id === "w1"), war);
  assert.deepEqual(after.web, web);
  assert.deepEqual(plain(after.character), plain(at.character));
  assert.equal(held.wars, 1);
});
