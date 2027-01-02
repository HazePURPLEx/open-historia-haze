/*! Open Historia — what he has behind him when he demands a country © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// "Take it: you make a demand, with something behind it. It needs no powers. It needs a reason for them to be afraid: people, guns,
// money, need, or whatever your scenario gives you. The country gives in, stalls or fights, by how steady it is and how much you've
// brought." (docs/integration/politics-rework/plan.md, "Four ways to the top"; docs/integration/the-map/README.md, step 10.)
//
// "yes they should fight back but threats should amtter, try to make it seem realistic" (HazePURPLEx, 2026-12-23). So he may say what
// follows if they refuse. It counts for as much as what it rests on, and as much as his word does: a threat he once made and let go is
// taken for a bluff the next time, one he carried out is not. And it is what keeps them off him: a government he worries, and does not
// frighten, goes for what he has (standoff.js). One he doesn't worry does nothing at all.
//
// The demand is a race like any other of his (races.js, kind "rule"): two sides, him and the government, what he does before the day moves
// it, and time stops when the day comes. This is where each side starts, read afresh from his records each time, so that what he brings in
// the meantime counts too. EVERY SIZE HERE IS A FIRST GUESS. Pure.
import { normalizeCharacter } from "./character.js";
import { normalizeCircle, worksForHim } from "./circle.js";
import { feelingOf } from "./countrySums.js";
import { diffGameDays, isGameDate } from "./gameDates.js";
import { doorsBehind } from "./fromBehind.js";
import { gripOf } from "./grip.js";
import { forcesOf, partsOf } from "./hisPart.js";
import { castOf } from "./inPower/index.js";
import { samePerson } from "./leadersChanged.js";
import { behindIt, movementsOf } from "./movements.js";
import { contractsOf, neededFor, worksBetter } from "./stateContracts.js";
import { DOORS } from "./theWeb.js";
import { holdOf } from "./theHouse.js";
import { armyOf } from "./warForces.js";
import { wantOf } from "./wants.js";
import { spaceNeeds } from "./space/age/programmes.js";
import { techNeeds } from "./techAtWork.js";
import { religionsOf } from "./religions/kept.js";
import { cityGround, menWithHim } from "./turf/ground.js";
import { CITIES } from "./turf/areas.js";
import { ruleNumber } from "./rules/numbers.js";
import { fleetsOver, needsFromSpace } from "./space/age/aloft.js";
import { coloniesOf } from "./space/age/colony.js";
import { weaponsIn } from "./space/age/weapons.js";
import { landPeople } from "./movements.js";
import { heldByHim, leadsOf } from "./wars.js";

const list = (value) => (Array.isArray(value) ? value : []);
const fold = (value) => clean(value).toLowerCase();
const clean = (value) => String(value ?? "").replace(/\s+/g, " ").trim();
const same = (a, b) => Boolean(fold(a)) && fold(a) === fold(b);
const bounded = (value, most) => Math.max(0, Math.min(most, value));
const count = (n) => (n >= 1e6 ? `${(n / 1e6).toFixed(1)} million` : Math.round(n).toLocaleString("en-GB"));
export const BEHIND_MOST = Object.freeze({ people: 40, guns: 40, inside: 25, need: 25, money: 20, fear: 20, doors: 25, threat: 30 });
// What he can say follows: `on` what it rests on, `act` the press that does it, `done` once he has, `said` for "He says that if they refuse, …" (i18n-ignore).
export const THREATS = Object.freeze({
  strike: { on: "people", name: "The streets: they stop work and march", act: "Call them out", done: "Your people are out on strike and in the streets.", said: "his people will stop work and march" },
  army: { on: "guns", name: "My robots and guards move in", act: "Send them in", done: "Your robots and guards are moving in.", said: "his robots and guards will move in" },
  cut: { on: "need", name: "They go without what I supply", act: "Cut them off", done: "What you supplied has stopped.", said: "he will cut off what he supplies" },
  debt: { on: "money", name: "I call in what they owe", act: "Call it in", done: "You called in what they owe, and nobody else will lend to them.", said: "he will call in what they owe him" },
});
const THREATENS = 0.5;                                  // of what it rests on, how much more it counts for being said
const KEPT = 0.3, EMPTY = 0.35, WORD = [0.2, 1.6];      // what each one he carried out, or let go, does to his word
export const TO_DO_IT = 30;                             // how many days after a refusal before it was only talk
const DIGS_IN = 1.3;                                    // how much more than steady they are it takes: nobody hands a country over for the asking
const AFRAID = 0.15, UNEASY = 0.08;                     // a threat worth so much of that, and they leave him alone, or think twice first
const WORRIED = 0.25;                                   // with so much of it behind him, he worries them
const DOOR = 5;                                         // each woman's door of his that is open all over the country (fromBehind.js), up to five of them
const SHUT_OUT = 0.5;                                   // what his people inside, and his guards, are still worth once they went for them
const STREETS = 0.15;     // of a country's people behind him, how many are all of it
const STEADY = 60;        // for a country with no number of its own

// Everybody who counts there, as he stands with them. (Not peopleInPower: that one asks how they lean on the votes, of which this is one.)
const crowdOf = (world, country, date) => {
  const cards = normalizeCircle(world?.circle).people;
  return castOf(country, date).flatMap((one) => { const card = cards.find((each) => samePerson(each.name, one.name)); return card ? [{ ...one, his: worksForHim(card), owes: wantOf(card).owes || "" }] : []; });
};
// How far they believe him, from the demands he has made in this name: 1 for one who has threatened nobody yet.
export const wordOf = (world, { player = "", as = "", date = "" } = {}) => {
  const name = fold(as) || fold(player), said = list(world?.votes).filter(({ race } = {}) => race?.kind === "rule" && race.him && race.threat && (fold(race.as) || fold(race.who)) === name);
  const kept = said.filter(({ race }) => race.done).length, empty = said.filter(({ race, result }) => !race.done && !race.moot && (race.off || (result && result.side !== race.who && isGameDate(date) && (diffGameDays(result.date, date) ?? 0) > TO_DO_IT))).length;
  const value = Math.max(WORD[0], Math.min(WORD[1], 1 + KEPT * kept - EMPTY * empty));
  return { value, kept, empty, says: value > 1 ? "They've seen you do it" : value < 1 ? "They think you're bluffing" : "They don't know yet if you mean it" };
};
// Whether they know who is behind it: a name of his that nobody has found out leads them to nothing of his.
// (One that is on no list of his, misspelt or renamed since, is nobody they know.)
export const hiddenAs = (world, as) => Boolean(clean(as)) && normalizeCharacter(world?.character).identities.find((each) => fold(each.name) === fold(as))?.status !== "burned";
// What stands behind a demand of his, and how steady the country is: { rows: [{ key, name, got, most, why, above }] (`above`: as in grip.js), sum, steady, takes, share }, `takes` what
// it needs of him to be handed over, `share` where he would start, of 100. `as`: the identity he makes it as, whose name they are afraid of. `threat`: what he says follows, one of THREATS;
// `can`: those he has something for. `hits`: what they have gone for already (standoff.js).
// (Asked many times of the same world, by the map, the time panel and every day of a skip: the last few answers are kept, for as long as
// nothing they were worked out from has changed.)
const FROM = ["character", "circle", "deals", "wars", "warOrders", "hisUnits", "ventures", "countrySums", "politicalActors", "person", "votes", "forces", "schedule", "regions", "regionOwnershipOverrides", "regionSovereigntyOverrides", "web", "household", "house", "polityOverrides", "hisSpace", "religions", "gangs", "builtInRules", "religions", "gangs", "builtInRules"], KEEPS = 12;
let answers = [];
export const behindHim = (world, country, about = {}) => {
  const key = JSON.stringify([country, about]), from = FROM.map((part) => world?.[part]), had = answers.find((one) => one.key === key && one.from.every((part, at) => part === from[at]));
  if (had) return had.said;
  const said = workedOut(world, country, about);
  answers = [{ key, from, said }, ...answers].slice(0, KEEPS);
  return said;
};
// Of those who follow a religion of his there, the part that comes out into the streets for him; and the men of his boroughs there, who carry what guards do.
// ("1 in 0" is nobody, and there are never more of them than there are.)
const faithful = (world, country, date) => { const said = ruleNumber(world, "l-streets"), each = said > 0 ? Math.max(1, said) : Infinity; return religionsOf(world).founded.map((one) => ({ name: one.name, ...behindIt(world, { backers: { by: one.by } }, country, date) })).map((one) => ({ ...one, n: one.n / each, share: one.share / each })).filter((one) => one.n > 0); };
const menThere = (world, country) => (ruleNumber(world, "l-men") > 0 ? CITIES.filter((city) => same(city.country, country)).reduce((sum, city) => sum + menWithHim(world, cityGround(world, city).filter((one) => one.his)), 0) : 0);
// His colonists who stand up for him there, 1 in so many of all of them, and his superweapons that are finished. (Named in `above` alone: nothing up there is told to the AI.)
const fromColonies = (world, country, date) => {
  const said = ruleNumber(world, "l-colonists"), each = said > 0 ? Math.max(1, said) : Infinity, all = world?.hisSpace?.age && Number.isFinite(each) ? coloniesOf(world, date).reduce((sum, one) => sum + Math.max(0, Number(one.people) || 0), 0) : 0;
  const n = Math.floor(all / each), people = n > 0 ? landPeople(world, country, date) : 0;
  return { n: people ? n : 0, share: people ? n / people : 0 };
};
const finished = (world, date) => (world?.hisSpace?.age && ruleNumber(world, "l-weapon") > 0 ? weaponsIn(world).filter(({ on }) => on && (!date || on <= date)) : []);
const workedOut = (world, country, { date = "", player = "", as = "", threat = "", done = "", hits = [], ahead = 0 } = {}) => {
  const character = normalizeCharacter(world?.character), grip = gripOf(world, country, { date, player, people: crowdOf(world, country, date) }), row = (key) => grip.rows.find((one) => one.key === key) || { got: 0, why: [] };
  const crowds = movementsOf(world).map((one) => ({ name: one.name, ...behindIt(world, one, country, date) })).filter((one) => one.n > 0).concat(faithful(world, country, date)), colonists = fromColonies(world, country, date), share = crowds.reduce((sum, one) => sum + one.share, 0) + colonists.share;
  // (Those he has sent in against it are behind him as much as those at home.)
  const sent = (id) => partsOf(world).filter((one) => one.force?.id === id && same(one.against || leadsOf(list(world?.wars).find((war) => war.id === one.war))[1], country)).reduce((sum, one) => sum + one.force.count, 0);
  // (And his fleets over it, which no soldier of theirs can reach: they count as his guns there do.)
  const ships = fleetsOver(world, country, date).filter((one) => one.do !== "guard");
  const men = menThere(world, country), forces = forcesOf(world, { date }).map((one) => ({ ...one, free: one.free + sent(one.id) })).filter((one) => one.free > 0), hidden = hiddenAs(world, as), went = (on) => list(hits).some((one) => one.on === on), soldiers = forces.reduce((sum, one) => sum + ((one.free * one.each * one.condition) / 100000) * (one.kind === "guards" && went("guards") ? SHUT_OUT : 1), 0) + (men * ruleNumber(world, "l-men")) / 1000 + ships.reduce((sum, one) => sum + one.soldiers, 0) / 1000, army = armyOf(world, country);
  const needs = [...neededFor(world?.deals, country, date, worksBetter(world, date)), ...techNeeds(world, country, date).filter((one) => !one.space)], loans = needs.filter((one, at) => contractsOf(world?.deals, date, country)[at]?.state.does === "loan"), others = needs.filter((one) => !loans.includes(one)), above = [...techNeeds(world, country, date).filter((one) => one.space), ...needsFromSpace(world, country, date), ...spaceNeeds(world, country, date)], worth = (rows) => rows.reduce((sum, one) => sum + one.worth, 0);
  const { doors } = doorsBehind(world, country, { house: Boolean(world?.house) && holdOf(world, country, { date }).his });
  // (Of a name nobody knows is his, his superweapons say nothing.)
  const weapons = hidden ? [] : finished(world, date);
  const identity = character.identities.find((one) => clean(as) && clean(one.name).toLowerCase() === clean(as).toLowerCase());
  const rows = [
    { key: "people", name: "People in the streets", got: BEHIND_MOST.people * Math.sqrt(Math.min(1, share / STREETS)), above: colonists.n ? [`People of your colonies, ${count(colonists.n)}`] : [], why: crowds.map((one) => `${one.name}, ${count(one.n)}`) },
    { key: "guns", name: "Your robots and guards", got: BEHIND_MOST.guns * Math.sqrt(Math.min(1, soldiers / Math.max(0.1, army.size))), above: ships.map((one) => one.name), why: forces.map((one) => `${one.name}${one.free > 1 ? ` ×${count(one.free)}` : ""}`).concat(men > 0 ? [`Men of your boroughs ×${count(men)}`] : []) },
    { key: "inside", name: "Your people inside", got: ((row("people").got + row("hold").got) / 2) * (went("inside") ? SHUT_OUT : 1), above: [...row("people").above, ...row("hold").above], why: [...row("people").why, ...row("hold").why] },
    { key: "need", name: "What they need from you", got: hidden ? 0 : row("business").got + worth([...others, ...above]) * 1.5, above: hidden ? [] : above.map((one) => one.what), why: hidden ? [] : [...others.map((one) => one.what), ...row("business").why] },
    { key: "money", name: "What they owe you", got: hidden ? 0 : worth(loans) * 1.5, why: hidden ? [] : loans.map((one) => one.what) },
    // (They work for him without a word: a government that goes for what he has never finds them.)
    ...(doors.length ? [{ key: "doors", name: "Your women in the right places", got: doors.length * DOOR, why: doors.map((door) => DOORS[door]) }] : []),
    { key: "fear", name: identity ? "The name they fear" : "Who you are", got: (identity ? (Number(identity.fame) || 0) * 0.2 : row("known").got / 2) + weapons.length * ruleNumber(world, "l-weapon"), above: weapons.map((one) => one.name), why: identity ? [identity.name] : [] },
  ].map((one) => ({ above: [], ...one, got: Math.round(bounded(one.got, BEHIND_MOST[one.key])), most: BEHIND_MOST[one.key] }));
  const got = Object.fromEntries(rows.map((one) => [one.key, one.got])), rests = { ...got, need: hidden ? 0 : Math.min(got.need, Math.round(worth([...others, ...above]) * 1.5)) };
  const can = Object.keys(THREATS).filter((key) => rests[THREATS[key].on] > 0), word = wordOf(world, { player, as, date });
  // (Once he has done it, it is no longer hanging over them: they feel it instead, in how steady they are.)
  if (can.includes(threat) && !done) rows.push({ key: "threat", name: "Your threat", got: Math.round(bounded(rests[THREATS[threat].on] * THREATENS * word.value, BEHIND_MOST.threat)), above: [], why: [word.says], most: BEHIND_MOST.threat });
  const sum = rows.reduce((all, one) => all + one.got, 0), held = heldByHim(world, country), steady = Math.max(10, Math.round((feelingOf(world, country)?.stability ?? STEADY) * (1 - held))); // (what his army holds of it steadies nobody)
  const takes = Math.round(steady * DIGS_IN), hangs = rows.find((one) => one.key === "threat")?.got || 0;
  // (`ahead`: what he has done since he made it, in the same coin.)
  const all = sum + ahead, how = all >= takes ? "gives" : all < takes * WORRIED ? "laughs" : hangs >= takes * AFRAID ? "stalls" : hangs >= takes * UNEASY ? "wavers" : "fights";
  return { rows, sum, steady, takes, how, can, hidden, share: Math.round((1000 * sum) / Math.max(1, sum + takes)) / 10 };
};
// How they answer today: { days, says }, and what they are doing about one he has made already.
export const GIVES_IN = 3, STALLS = 30;
const ANSWERS = Object.freeze({
  gives: ["They'd give in within three days.", "They're about to give in."],
  stalls: ["They'd play for time, and leave you alone: they're afraid of what you'd do. You'd have thirty days to bring more.", "They're playing for time. They're afraid of what you'd do, so they leave you alone."],
  fights: ["They'd hit back. You worry them, and nothing holds them off. You'd have thirty days to bring more.", "They're hitting back. You worry them, and nothing holds them off."],
  wavers: ["They'd think twice, then hit back. The threat worries them, but not enough. You'd have thirty days to bring more.", "They're weighing it up. The threat worries them, but it won't hold them off for long."],
  laughs: ["They'd laugh at it, and do nothing. You'd have thirty days to change that.", "They're not taking you seriously."],
});
export const answerOf = ({ how }) => ({ days: how === "gives" ? GIVES_IN : STALLS, says: ANSWERS[how][0], now: ANSWERS[how][1] });
// Told to the AI beside where it stands: what is behind it, the most first. i18n-ignore.
// (What stands behind it from space alone is left out: nothing up there is told to the AI. Of a name nobody knows is his: what stands behind it, and never whose or what it is called.)
export const behindText = ({ rows, hidden = false }) => list(rows).filter((one) => one.got > 0 && (one.why.length || !one.above?.length)).sort((a, b) => b.got - a.got).slice(0, 4).map((one) => `${one.name.toLowerCase()} ${one.got}${one.why.length && !hidden ? ` (${one.why.slice(0, 2).join(", ")})` : ""}`).join("; ");
