/*! Open Historia — what he is asked to decide up there © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// These things come to him, never more than two a month with all else that waits (waiting.js), and never more than three open at once:
//
//   sea      the first sea on a world wants a name                            asked the day it first rains there
//   runner   a colony has grown to a town, and nobody governs that world        asked that day
//   faction  people up there want something of their own (factions.js)           asked on their own day of the month, the twentieth
//   rich     two of his colonies want the same find                           asked on the day it is made (surprises.js)
//   ship     a white ship watches from the edge of the solar system   asked on the first of the month it comes (meetings.js)
//   dig      where people of his live they made two finds: which first?       about every eight months, on the day of the month's news (waits.js)
//   leader   a fleet has nobody to lead it, and three offer (names.js)         on the day of the month's news
//   person   an admiral or a governor asks for what they want (names.js)       the same
//   stands   somebody wants his job, and says so a year ahead (stands.js)          on the first of a month, whatever else waits
//   raid     pirates are making for a road that nobody guards (bands.js)       a month before they are there, on the first of a month, whatever else waits
//   wish     a governor of his asks for something big (governors.js)             on the day of the month's news
//
// NOT ASKED AT ALL: what he has answered for good (always.js), and which find is dug first where a governor of his is on Automatic: they choose, by what they work
// towards. Both are done the day it would have been asked, as he would do it, and where they can't be (he hasn't the money) he is asked after all.
//
// What finds no room is asked on the next month's day. Every answer gets him something, there is no "no" but to a wish of a governor's or a faction's, and nothing is lost by waiting: the find he
// leaves is dug a year later by itself. As it is kept: waits.js. EVERY SIZE HERE IS A FIRST GUESS. Pure.
import { addGameDays, diffGameDays } from "../../gameDates.js";
import { baseOn, handedOver, normalizeSpace } from "../atWork.js";
import { placeAt, placeName, placeSaid } from "../places.js";
import { alwaysAt, alwaysKey, alwaysMoved, withAlways, withDone } from "./always.js";
import { withAskAnswered } from "./asks.js";
import { withRaidAnswer } from "./bands.js";
import { colonyBy, leftIn, roomOf, withPeople } from "./colony.js";
import { withCreditsFor } from "./credits.js";
import { ASK_DIALS } from "./dials.js";
import { withDid } from "./did.js";
import { goalOf, governorAt, ruleAt } from "./governed.js";
import { ungoverned, wishesOn, withGovernor, withSomebody, withWish } from "./governors.js";
import { greenOn, withSeaName, WORLD_STAGES } from "./green.js";
import { homesOf } from "./news.js";
import { withFactionAnswer } from "./factions.js";
import { withShipAnswer } from "./meetings.js";
import { asksForLeader, asksOfNames, withNameAnswer, withOfficer } from "./names.js";
import { asksOf } from "./programmes.js";
import { ageOf, told, withAge } from "./record.js";
import { withStandAnswer } from "./stands.js";
import { coloniesOf, stageOf, STAGES, TOWN } from "./standing.js";
import { treeOf } from "./knows.js";
import { leftWith } from "./theirs.js";
import { choicesIn, choicesOf, choiceSaid, isNewsDay, pickOf, withChoices } from "./waits.js";
import { withRich } from "./surprises.js";

export { choicesOf, choiceSaid } from "./waits.js";
const OPEN_MOST = 3, DIG_EVERY = 240, DIG_FIRST = 60, LATER = 365;

// --- The finds ---------------------------------------------------------------------------------------------------------------------------
// `gives`: "room" (a place where people can live), "money" (worth money on the Earth) or "mind" (worth something to those who study it).
const find = (name, gives) => Object.freeze({ name, gives });
export const FINDS = Object.freeze({
  cave: find("A cave as big as a cathedral", "room"), tunnel: find("A tunnel as wide as a motorway", "room"), hollow: find("A deep hollow with a roof of solid rock", "room"),
  platinum: find("A seam of platinum", "money"), iron: find("A buried mountain of iron and nickel", "money"), crystals: find("Crystals as long as an arm", "money"),
  layer: find("A layer in the ground nobody can explain", "mind"), glass: find("Glass that keeps light for hours", "mind"), sun: find("Ground that kept the story of the young Sun", "mind"),
});
const going = (world) => treeOf(world).going.filter((one) => !one.rests);
// (Worth more the further away, and the more there are to dig it out.)
const worthOf = (place, people) => Math.round((placeAt(place)?.hard || 4) * 20 * stageOf(people).find) * 1e6;
const comeOf = (people) => Math.max(20, Math.round(people * 0.1));
// What a find would bring at a place on a day: { gives, money } or { gives, people } or { gives, points }. (With nothing under way in the space tree what
// is worth studying is worth money.)
export const findBrings = (world, about, key, date) => {
  const colony = colonyBy(world, about), base = colony ? null : normalizeSpace(world?.hisSpace).bases.find((one) => one.id === about), { gives } = FINDS[key], place = (colony || base)?.place;
  if (gives === "room") return { gives, people: colony ? comeOf(colony.people) : 10, base: !colony };
  return gives === "mind" && going(world, date).length ? { gives, points: ASK_DIALS.mind } : { gives: "money", money: worthOf(place, colony?.people || 0) };
};
export const findSaid = (brings, money) => (brings.gives === "room" ? (brings.base ? "Homes for ten more people" : `${brings.people.toLocaleString("en-GB")} more people come to live there`) : brings.gives === "mind" ? `${brings.points}% more done of everything you are researching in the space tree` : `Worth ${money(brings.money)} on the Earth`);
// A base that has become a colony since goes on as that.
const homeNow = (world, about, date) => { const base = normalizeSpace(world?.hisSpace).bases.find((one) => one.id === about); return base?.colony && handedOver(base, date) ? base.colony : about; };
const dug = (world, player, { about, name, find: key }, date) => {
  const id = homeNow(world, about, date), brings = findBrings(world, id, key, date), text = `${FINDS[key].name}, at ${name}`; let next = world;
  if (brings.gives === "money") next = withCreditsFor(next, player, { amount: brings.money, text, date, taxable: true }).world;
  else if (brings.gives === "mind") next = withAge(next, (age) => ({ tree: { ...age.tree, going: age.tree.going.map((one) => (one.rests ? one : { ...one, done: Math.min(99.9, one.done + brings.points) })) } }));
  else if (brings.base) { const space = normalizeSpace(next.hisSpace); next = { ...next, hisSpace: { ...space, bases: space.bases.map((one) => (one.id === id && baseOn(one, date) ? { ...one, adds: [...one.adds, { what: "homes", count: 1, left: date, on: date }] } : one)) } }; }
  else next = withPeople(next, id, brings.people, date).world;
  const row = { on: date, what: "dug", id, find: key, says: `${FINDS[key].name}, at ${name}: ${brings.gives === "money" ? "dug, and sold on the Earth" : brings.gives === "mind" ? "dug, and your research is further for it" : brings.base ? "dug, and there are homes in it for ten" : `dug, and ${brings.people.toLocaleString("en-GB")} people have moved in`}` };
  return { world: withAge(next, (age) => told(age, row)), happened: [row] };
};

// --- His answers --------------------------------------------------------------------------------------------------------------------------
const settledNow = (world, one, date, more = {}) => withChoices(world, ({ open, done }) => ({ open: open.filter(({ id }) => id !== one.id), done: [...done, { id: one.id, on: date, asked: one.on, ...more }] }));
// `answer`: what is done about a raid ("leave", "send:<fleets>", "lead:<fleets>"); what a faction asks given, traded or refused ("give", "trade", "no"); the sea's name; an id of his circle, "robots" or "" (himself) for who governs it; "yes" or "no" to a wish; or the key of the find to dig first. { world } or { world, problem }.
export const withChoice = (world, player, id, answer, when) => {
  const one = choicesOf(world).open.find((each) => each.id === id);
  if (!one) return { world, problem: "That is decided already." };
  if (one.kind === "faction") return withFactionAnswer(world, player, one.about, answer, when);
  if (one.kind === "sea") { const done = withSeaName(world, one.about, answer, when); return done.problem ? { world, problem: done.problem } : { world: settledNow(done.world, one, when.date) }; }
  if (one.kind === "runner") { const done = answer ? withGovernor(world, one.about, answer, when) : { world }; return done.problem ? { world, problem: done.problem } : { world: settledNow(done.world, one, when.date) }; }
  if (one.kind === "leader") { const done = answer && answer !== "no" ? withOfficer(world, player, one.about, answer, when) : { world }; return done.problem ? { world, problem: done.problem } : { world: settledNow(done.world, one, when.date) }; }
  if (one.kind === "raid") { const done = withRaidAnswer(world, player, one, answer, when); return done.problem ? { world, problem: done.problem } : { world: settledNow(done.world, one, when.date) }; }
  if (one.kind === "person") { const done = withNameAnswer(world, player, one.about, answer, when); return done.problem ? { world, problem: done.problem } : { world: settledNow(done.world, one, when.date) }; }
  if (one.kind === "stands") return withStandAnswer(world, player, answer, when);
  if (one.kind === "wish") { const done = withWish(world, player, one, answer === "yes", when); return done.problem ? { world, problem: done.problem } : { world: settledNow(done.world, one, when.date, answer === "yes" ? { yes: 1 } : {}) }; }
  if (one.kind === "rich") { const done = withRich(world, player, one, answer, when.date); return done.problem ? { world, problem: done.problem } : { world: settledNow(done.world, one, when.date) }; }
  if (one.kind === "ship") { const done = withShipAnswer(world, answer, when.date); return done.problem ? { world, problem: done.problem } : { world: settledNow(done.world, one, when.date) }; }
  if (!one.finds.includes(answer)) return { world, problem: "Choose one of the two." };
  const done = dug(world, player, { ...one, find: answer }, when.date), other = one.finds.find((key) => key !== answer);
  return { world: withChoices(settledNow(done.world, one, when.date), ({ later }) => ({ later: [...later, { on: addGameDays(when.date, LATER), about: one.about, name: one.name, find: other }] })) };
};

// --- What he needn't be asked ------------------------------------------------------------------------------------------------------------------------------
/** What his answer to one is as what he always answers (always.js); "" for one that can't stand. */
export const standingAnswer = (one, answer) => (one.kind === "dig" ? FINDS[answer]?.gives || "" : one.kind === "runner" ? (answer === "robots" ? "robots" : String(answer).startsWith("local:") ? "local" : "") : one.kind === "sea" ? "theirs" : one.kind === "leader" ? (answer === "no" ? "no" : "") : one.kind === "rich" ? (answer === "share" ? "share" : "") : one.kind === "raid" ? (answer === "leave" ? "leave" : String(answer).startsWith("send") ? "send" : "") : answer);
/** His answer, and from now on the same whenever it is asked. { world } or { world, problem }. */
export const withChoiceAlways = (world, player, id, answer, when) => {
  const one = choicesOf(world).open.find((each) => each.id === id), own = one?.kind === "runner" && standingAnswer(one, answer), next = own && withSomebody(world, one.about, own, when.date);
  // (Somebody for a world, and on Automatic, as for every one after it.)
  const done = own && governorAt(next, one.about) ? { world: settledNow(next, one, when.date) } : withChoice(world, player, id, answer, when); if (done.problem || !one) return done;
  const stands = withAlways(done.world, alwaysKey(one), standingAnswer(one, answer), when); return stands.problem ? stands : { world: sameNow(stands.world, player, alwaysKey(one), when.date) };
};
/** The same for what a country asks (asks.js). */
export const withAskAlways = (world, player, id, answer, when) => {
  const one = asksOf(world).find((each) => each.id === id), done = withAskAnswered(world, player, id, answer, when); if (done.problem || !one) return done;
  const key = `country:${one.kind}`, stands = withAlways(done.world, key, answer, when); return stands.problem ? stands : { world: sameNow(stands.world, player, key, when.date) };
};
// The answer to one of them out of what he always says: a find of the kind he wants first, a name for a sea, somebody for a world, or the very word.
const wordFor = (one, answer) => (one.kind === "dig" ? one.finds.find((key) => FINDS[key].gives === answer) || "" : one.kind === "sea" ? `The Sea of ${one.name}` : answer);
// Which find a governor on Automatic has dug first: by what they work towards, and with nothing said room where hardly any is left, and else money.
const chosenBy = (world, one, day) => {
  const colony = colonyBy(world, homeNow(world, one.about, day)); if (one.kind !== "dig" || !colony || ruleAt(world, colony.place).mode !== "auto") return "";
  const { finds = "" } = goalOf(ruleAt(world, colony.place).goal), wants = finds || (leftIn(world, colony, day) < roomOf(world, colony, day) * 0.1 ? "room" : "money"); return one.finds.find((key) => FINDS[key].gives === wants) || one.finds[0];
};
const bySelf = (world, id) => withChoices(world, ({ done }) => ({ done: done.map((each) => (each.id === id ? { ...each, self: 1 } : each)) }));
// One that is open, answered without him: the world after it, or null where it is his to answer.
const answered = (world, player, one, day) => {
  const key = alwaysKey(one), always = alwaysAt(world, key), word = always ? wordFor(one, always) : "", own = word ? "" : chosenBy(world, one, day); if (!word && !own) return null;
  if (always && one.kind === "runner") { const next = withSomebody(world, one.about, always, day); return governorAt(next, one.about) ? withDone(bySelf(settledNow(next, one, day), one.id), key, day) : null; }
  const done = withChoice(world, player, one.id, word || own, { date: day }); if (done.problem) return null;
  const next = bySelf(done.world, one.id); return word ? withDone(next, key, day) : withDid(next, [{ place: colonyBy(next, homeNow(next, one.about, day)).place, what: "find" }], day, world);
};
// Whatever else of that kind waits for him already is answered with it, the same day; one that can't be waits on.
const sameNow = (world, player, key, day) => {
  if (!alwaysAt(world, key)) return world; let next = world;
  for (const one of choicesOf(next).open) if (alwaysKey(one) === key) next = answered(next, player, one, day) || next;
  for (const one of asksOf(next)) if (`country:${one.kind}` === key) next = askAnswered(next, player, one, day) || next;
  return next;
};
// What a country asks, as he always answers it; null where that can't be.
const askAnswered = (world, player, one, day) => { const key = `country:${one.kind}`, always = alwaysAt(world, key), done = always && withAskAnswered(world, player, one.id, always, { date: day, self: true }); return done && !done.problem ? withDone(done.world, key, day) : null; };
// What was told of between the two.
const since = (was, now) => { const had = new Set(ageOf(was).told); return ageOf(now).told.filter((row) => !had.has(row)); };
const opened = (world, one, day) => withChoices(world, ({ open }) => ({ open: [...open, one], ...(one.kind === "dig" ? { dug: day } : {}) }));

// --- What comes up (parts.js) --------------------------------------------------------------------------------------------------------------
// (Asked for as it is needed: these files ask for one another.)
const rains = (stage) => WORLD_STAGES.indexOf(stage) >= WORLD_STAGES.findIndex(({ key }) => key === "rain");
const comingUp = (world, player, day, monthly) => {
  const age = ageOf(world), { open, done, dug: last } = choicesIn(age), had = (id) => open.some((one) => one.id === id) || done.some((one) => one.id === id), all = [];
  // (His people first: they ask once in years, and where his worlds grow fast a new one asks for a governor every month.)
  if (monthly) all.push(...asksOfNames(world, player, day).filter(({ about }) => !open.some((one) => one.kind === "person" && one.about === about)), ...asksForLeader(world, day).filter(({ id }) => !had(id) && !open.some(({ kind }) => kind === "leader")).slice(0, 1));
  for (const place of Object.keys(age.worlds)) { const now = greenOn(world, place, day); if (rains(now.stage) && !now.sea && !had(`sea:${place}`)) all.push({ id: `sea:${place}`, kind: "sea", on: day, about: place, name: placeSaid(place) }); }
  for (const one of coloniesOf(world, day)) if (STAGES.indexOf(stageOf(one.people)) >= TOWN && !leftWith(world, one.id) && !governorAt(world, one.place) && ![...all, ...open, ...done].some(({ id }) => id === `runner:${one.place}`)) all.push({ id: `runner:${one.place}`, kind: "runner", on: day, about: one.place, name: placeName(one.place) });
  if (monthly) all.push(...wishesOn(world, player, day));
  if (monthly && !open.some(({ kind }) => kind === "dig")) {
    const homes = homesOf(world, day).filter((one) => one.place !== "orbit" && !leftWith(world, one.id) && diffGameDays(one.since, day) >= DIG_FIRST);
    if (homes.length && (!last || diffGameDays(last, day) >= DIG_EVERY)) {
      const home = homes[pickOf(`dig ${day}`, homes.length)], kinds = going(world).length ? [["room", "money"], ["money", "mind"], ["mind", "room"]][pickOf(`kinds ${day}`, 3)] : ["room", "money"];
      // (Never one they have made there already, while there is another of its kind: dug, or still to be dug.)
      const here = [home.id, colonyBy(world, home.id)?.base], had = new Set([...age.told.filter((row) => row.what === "dug" && here.includes(row.id)), ...choicesIn(age).later.filter((row) => here.includes(row.about))].map((row) => row.find));
      const finds = kinds.map((gives) => { const all = Object.keys(FINDS).filter((key) => FINDS[key].gives === gives), fresh = all.filter((key) => !had.has(key)), keys = fresh.length ? fresh : all; return keys[pickOf(`${gives} ${day} ${home.id}`, keys.length)]; });
      all.push({ id: `dig:${day}:${home.id}`, kind: "dig", on: day, about: home.id, name: home.name, finds });
    }
  }
  return all;
};
const FAR = "9999-12-31";
export const choicesPart = Object.freeze({
  key: "choices",
  nextDay: (age, from) => { const next = choicesIn(age).later.reduce((first, one) => (one.on < first ? one.on : first), FAR); return next === FAR ? "" : next > from ? next : addGameDays(from, 1); },
  onDay: (world, day, { from, player, room }) => {
    const happened = []; let next = world;
    const due = choicesOf(next).later.filter((one) => one.on <= day);
    if (due.length) next = withChoices(next, ({ later }) => ({ later: later.filter((one) => one.on > day) }));
    for (const one of due) { const done = dug(next, player, one, day); happened.push(...since(next, done.world)); next = done.world; }
    // (Only on a day that is the same however the days are cut: the month's own, or the one on which it came about.)
    const monthly = isNewsDay(day), about = ageOf(next).told.filter((row) => row.on === day && row.on > from && ["world", "stage"].includes(row.what)).map(({ id }) => colonyBy(next, id)?.place || id);
    if (monthly || about.length) for (const one of comingUp(next, player, day, monthly).filter((each) => monthly || about.includes(each.about))) {
      const without = answered(opened(next, one, day), player, one, day); if (without) { happened.push(...since(next, without)); next = without; continue; }
      if (choicesOf(next).open.filter(({ kind }) => !["faction", "stands"].includes(kind)).length >= OPEN_MOST || !(room?.(next) > 0)) continue;
      const row = { on: day, what: "choice", id: one.id, says: choiceSaid(one) };
      next = withAge(opened(next, one, day), (age) => told(age, row)); happened.push(row);
    }
    // (What other parts brought him today, and once a month whatever still waits: people out there, a rich find, countries.)
    if (Object.keys(ageOf(next).always).length) {
      const was = next;
      for (const one of choicesOf(next).open) if ((monthly || one.on === day) && alwaysAt(next, alwaysKey(one))) next = answered(next, player, one, day) || next;
      for (const one of asksOf(next)) if (monthly || one.on === day) next = askAnswered(next, player, one, day) || next;
      const always = monthly && alwaysAt(next, "runner"); if (always) for (const key of ungoverned(next, day)) { const more = withSomebody(next, key, always, day); if (more !== next) next = withDone(more, "runner", day); }
      happened.push(...since(was, next));
    }
    return { world: next, happened };
  },
  moved: (was, now) => {
    const before = choicesIn(was), after = choicesIn(now), had = new Set(before.done.map(({ id }) => id)), open = new Map(before.open.map((one) => [one.id, one])), dig = after.later.filter((one) => !before.later.includes(one));
    const always = alwaysMoved(was, now);
    // (The sea's name, who governs and what a wish brings are told by their own parts.)
    return [...after.done.filter(({ id }) => !had.has(id) && open.get(id)?.kind === "dig").map(({ id }) => { const one = open.get(id), left = dig.find((row) => row.about === one.about)?.find, first = one.finds.find((key) => key !== left); return `${one.name}: ${FINDS[first].name.replace(/^A /, "a ")} dug first`; }), ...always];
  },
});
