/*! Open Historia — research in the space tree © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// "A whole new research tree that progressively unlocks more tech with an endgame of wormholes" (HazePURPLEx, 2026-12-26). Kept apart from his
// Science, which knows nothing above level 5 and is told to his Advisor; this is told to nobody. One technology at a time in each line. He
// presses the one he is after, and what it needs is taken up by itself, lowest level first.
//
//   how fast   his own pace, as Science has it (science.js hisPace: his powers, his AIs, his best free laboratory), and what the tree itself adds
//   what for   each under way costs what its level does, a year (techs.js costsOf), and a late one by what space brings him; one choice of funding for all
//   where      Earth's lines are for anybody, with nothing in space; those of Places can be begun only while somebody of his, or a laboratory, is there
//   after      a line with nothing left to find goes on by steps, one after another, for as long as he pays for them
//
// Nothing found is ever lost, and one put aside keeps what is done. Pure.
import { yearlyLettings } from "../../character.js";
import { diffGameDays, addGameDays } from "../../gameDates.js";
import { fortuneOf } from "../purse.js";
import { spaceHolds } from "./credits.js";
import { galaxyLearns } from "./galaxy.js";
import { wondersSeen } from "./starMap.js";
import { FUNDING, hisPace } from "../../science.js";
import { baseOn, handedOver, labsOpening, normalizeSpace } from "../atWork.js";
import { keptBy } from "./kept.js";
import { foundOn, knows, normalizeTree, stepsBy, TREE_FUNDING, treeEmpty, treeOf, wayOfStep } from "./knows.js";
import { DEED_TECHS, deedLacking, deedSaid } from "./deeds.js";
import { RESEARCH } from "./dials.js";
import { gainOf } from "./gains.js";
import { allSpaceAYear } from "../program.js";
import { ageOf, told, withAge, withAgeOn } from "./record.js";
import { leftWith } from "./theirs.js";
import { costsOf, daysOf, EARTH_LINES, FAR, isLate, leastOf, LINES, needsOf, sideOf, stepName, techNamed, techsOf, TREE } from "./techs.js";
import { gainSaid, NAMED_PLACES } from "./techsMore.js";
import { anybodyAt, nextThere } from "./there.js";

export { EARTH_LINES, LINES, SPACE_LINES, TREE, techNamed } from "./techs.js";
export { knows, treeOf } from "./knows.js";

const list = (value) => (Array.isArray(value) ? value : []);
const fold = (value) => String(value ?? "").trim().toLowerCase();
const put = (world, change) => withAge(world, () => { const tree = treeOf(world), next = normalizeTree({ ...tree, ...change(tree) }); return { tree: treeEmpty(next) ? null : next }; });

// --- What he has, and what is under way ------------------------------------------------------------------------------------------------------
export const foundBy = (world, date = "") => new Set(TREE.filter((one) => knows(world, one.name, date)).map((one) => one.name));
// One of the nine that his Science has under way already (begun before the tree was, or by his Advisor): it goes on there.
const inScience = (world, name) => list(world?.science?.research).find((one) => fold(one?.tech) === fold(name)) || null;
// The one each line that stands idle would do best to begin with: the lowest there is of what can be begun, one a line, in the order of the lines.
export const nextOf = (rows, lines = LINES) => lines.flatMap((line) => { const here = rows.filter((one) => one.line === line), one = here.some((each) => each.status === "going") ? null : here.filter((each) => (each.status === "open" || each.status === "rests" || (each.status === "next" && !each.missing.length)) && !each.nobody).sort((a, b) => (b.status === "rests") - (a.status === "rests") || a.level - b.level)[0]; return one ? [one] : []; });
// What a goal takes up, itself among it. (The Thinking Star comes first for the furthest: everything after it goes three times faster, so it is
// the quicker way there.)
export const wayTo = (world, goal) => { const one = techNamed(goal); if (!one) return []; const all = new Set([...needsOf(one.name), one.name]); if (one.side === "space" && one.level >= FAR) for (const name of [...needsOf("Thinking Star"), "Thinking Star"]) all.add(name); return TREE.filter((tech) => all.has(tech.name) && !knows(world, tech.name)); };
// All of them but the steps, each with how it stands: "found" (`on`), "going" (`done`), "rests" (begun, and put aside), "next" (the goal will take it up), "open", "locked".
export const ageTechs = (world) => {
  const tree = treeOf(world), way = new Set(wayTo(world, tree.goal).map((one) => one.name));
  return TREE.map((one) => {
    const missing = one.needs.filter((name) => !knows(world, name)), row = tree.going.find((each) => each.name === one.name), science = inScience(world, one.name), found = knows(world, one.name);
    const status = found ? "found" : science ? "going" : row ? (row.rests ? "rests" : "going") : way.has(one.name) ? "next" : missing.length ? "locked" : "open";
    return { ...one, status, missing, ...(found ? { on: foundOn(world, one.name) } : {}), ...(science && !found ? { done: Number(science.progress) || 0, science: true } : row && !found ? { done: row.done } : {}), ...(tree.goal === one.name ? { goal: true } : {}), ...(one.place && !found && !row && !anybodyAt(world, one.place) ? { nobody: true } : {}), ...(!found && !row && !science && deedLacking(world, one.name) ? { nobody: true, deed: deedLacking(world, one.name) } : {}) };
  });
};
// A line's steps, once there is nothing else left to find in it: { name, line, step (the one he is on, or could begin), had, status, done, way (what it brings), want (what he asked for, ""), does: { way: how much }, ways: [{ key, by: how much a step brings, has: how much they have brought }] }, or null.
const lineDone = (world, line, date = "") => techsOf(line).every((one) => knows(world, one.name, date));
export const stepOf = (world, line) => {
  if (!lineDone(world, line)) return null;
  const { going, steps, ways } = treeOf(world), had = stepsBy(world, line), name = stepName(line, had + 1), row = going.find((one) => one.name === name), did = steps?.[line]?.did, want = ways?.[line] || "", way = wayOfStep(line, did, want), each = RESEARCH.steps[line];
  return { ...techNamed(name), way, want, does: { [way]: each[way] }, ways: Object.entries(each).map(([key, by]) => ({ key, by, has: by * (did?.[key] || 0) })), had, status: row ? (row.rests ? "rests" : "going") : "open", missing: [], done: row?.done || 0 };
};

// --- How fast ---------------------------------------------------------------------------------------------------------------------------------
// Laboratories of his off the Earth: a base's, and a colony's districts once a base has become one (which its base then no longer counts).
const labsAway = (world, date) => normalizeSpace(world?.hisSpace).bases.filter((base) => !handedOver(base, date) && baseOn(base, date)?.parts.lab).length
  + list(ageOf(world).colonies).filter((one) => !leftWith(world, one?.id)).reduce((sum, one) => sum + list(one?.plots).filter((plot) => plot?.what === "lab" && !(plot.on && date && plot.on > date)).length, 0);
const LABS_MOST = 10;
// How many times plain pace each line goes at on a day, funding apart.
const pacesOn = (world, player, date = "") => {
  const his = hisPace(date && world?.hisSpace ? { ...world, hisSpace: { ...world.hisSpace, on: date } } : world, player, { finds: foundBy(world, date).size })
    * (knows(world, "Thinking Star", date) ? 3 : 1) * (knows(world, "Far Laboratories", date) ? 1 + 0.1 * Math.min(LABS_MOST, labsAway(world, date)) : 1) * (1 + 0.1 * wondersSeen(world, date)) * galaxyLearns(world, date) * (1 + gainOf(world, "tree", date)), ring = knows(world, "Particle Ring", date) ? 1.25 : 1;
  return Object.fromEntries(LINES.map((line) => [line, his * (["Engines", "Industry"].includes(line) ? ring : 1)]));
};
export const paceOfLine = (world, player, line, date = "") => pacesOn(world, player, date)[line];
const MILLION = 1e6;
// Percent a day, in whole millionths and never a day longer for it, so that a year in one go and in 365 comes to the same.
const perDay = (world, paces, tech, funding) => { const speed = (FUNDING[funding] || FUNDING.standard).speed; return speed ? Math.max(1, Math.ceil(100 * Math.min((paces[tech.line] * speed) / daysOf(tech, world), 1 / leastOf(tech, world)) * MILLION - 1e-6)) / MILLION : 0; };
const daysTo = (done, a) => (a ? Math.max(1, Math.ceil(Math.round((100 - done) * MILLION) / Math.round(a * MILLION))) : null);
// How long one would take from now, needs apart and as things stand; null where nothing is spent on it.
export const daysLeft = (world, player, name, date = "") => { const tech = techNamed(name), tree = treeOf(world); return tech && !knows(world, tech.name) ? daysTo(tree.going.find((one) => one.name === tech.name)?.done || 0, perDay(world, pacesOn(world, player, date), tech, tree.funding)) : null; };
// Whether that is as soon as it can ever be (dials.js RESEARCH.least), so that no more money and no quicker mind brings it any sooner.
export const soonest = (world, player, name, date = "", funding = treeOf(world).funding) => { const tech = techNamed(name), { speed } = FUNDING[funding] || FUNDING.standard; return Boolean(tech && speed && (pacesOn(world, player, date)[tech.line] * speed) / daysOf(tech, world) >= 1 / leastOf(tech, world)); };
// The day he would have one if he went after it from now, with all it needs and as things stand; "" where nothing is spent on it.
export const dayOf = (world, player, name, when) => {
  const tech = techNamed(name), start = tech && !knows(world, tech.name) ? (tech.step ? withResearch : withGoal)(world, tech.name, when) : null;
  if (!start || start.problem || (!tech.step && wayTo(world, tech.name).some((one) => deedWaits(world, one.name, when.date)))) return "";
  let next = start.world, at = when.date;
  for (let turn = 0; turn < 400; turn += 1) {
    const day = treePart.nextDay(ageOf(next), at, { world: next, player, still: true });
    if (!day) return "";
    next = treePart.onDay(next, day, { from: at, player }).world; at = day;
    if (knows(next, tech.name)) return day;
  }
  return "";
};
// (Nothing is done out there while this is worked out, so what waits for that has no day yet.)
const deedWaits = (world, name, date) => !treeOf(world).going.some((row) => row.name === name) && Boolean(deedLacking(world, name, date));
// What a late one would cost a year if it were begun on a day, with standard money, to three figures (dials.js RESEARCH.late). It is settled there and then and
// kept with it, so that what a day costs changes only when something is found or taken up.
const LATE = RESEARCH.late;
const lateCosts = (world, tech, date = "") => { const { in: brings } = allSpaceAYear(world, date); return Math.max(costsOf(tech), Number((LATE[tech.side] * brings * (brings / (brings + LATE.half) || 0)).toPrecision(3))); };
const started = (world, tech, date) => ({ name: tech.name, since: date, done: 0, ...(isLate(tech) ? { costs: lateCosts(world, tech, date) } : {}) });
// What one costs a month while it is under way; one that isn't begun, as it would if it were now.
export const costOf = (world, name, funding = treeOf(world).funding) => {
  const tech = techNamed(name), { cost } = FUNDING[funding] || FUNDING.standard; if (!tech) return 0;
  if (!isLate(tech)) return (costsOf(tech) * cost) / 12;
  const row = treeOf(world).going.find((one) => one.name === tech.name);
  return ((row ? row.costs || costsOf(tech) : lateCosts(world, tech)) * Math.min(cost, LATE.full)) / 12;
};
// And for so many days of it.
export const costFor = (world, name, days) => (costOf(world, name) * 12 * days) / 365;

// --- What is taken up ----------------------------------------------------------------------------------------------------------------------------
// Each line that stands idle goes on: with what the goal needs first, then with what he had put aside, then, where he wants every line busy, with
// anything it can, its steps after all the rest. Lowest level first, and as the tree has them.
const busy = (tree, line) => Boolean(sideOf(line) === "earth" ? tree.earth : tree.all);
// (`deeds` false: on a day that is only where a skip was cut, one that waits for something to be done out there isn't looked at, so that a year in one skip and in 365 is the same.)
const canBegin = (world, tech, date, deeds = true) => (deeds ? !deedLacking(world, tech.name, date) : !DEED_TECHS.includes(tech.name)) && !knows(world, tech.name) && !inScience(world, tech.name) && tech.needs.every((need) => knows(world, need)) && (!tech.place || anybodyAt(world, tech.place, date));
const awake = ({ rests: _rests, ...row }) => row;
const takeUp = (world, date, deeds = true) => {
  const tree = treeOf(world), way = wayTo(world, tree.goal).map((one) => one.name);
  let going = tree.going.filter((one) => !knows(world, one.name) && !inScience(world, one.name));
  for (const line of LINES) {
    if (going.some((one) => !one.rests && techNamed(one.name).line === line)) continue;
    const aside = (tech) => going.some((one) => one.name === tech.name), step = lineDone(world, line) ? techNamed(stepName(line, stepsBy(world, line) + 1)) : null;
    const open = step ? [step] : techsOf(line).filter((tech) => aside(tech) || canBegin(world, tech, date, deeds)).sort((a, b) => a.level - b.level);
    const next = open.find((tech) => way.includes(tech.name)) || open.find((tech) => aside(tech) && (!tech.step || busy(tree, line))) || (busy(tree, line) ? open[0] : null);
    if (next) going = aside(next) ? going.map((one) => (one.name === next.name ? awake(one) : one)) : [...going, started(world, next, date)];
  }
  return JSON.stringify(going) === JSON.stringify(tree.going) && !(tree.goal && knows(world, tree.goal)) ? world : put(world, () => ({ going, ...(tree.goal && knows(world, tree.goal) ? { goal: "" } : {}) }));
};
// One begun now, in its own line; what that line was on is put aside, and nothing of it is lost.
const begun = (world, tech, date) => {
  const { going } = treeOf(world), row = going.find((one) => one.name === tech.name) || started(world, tech, date);
  return put(world, () => ({ going: [awake(row), ...going.filter((one) => one.name !== tech.name).map((one) => (techNamed(one.name).line === tech.line ? { ...one, rests: true } : one))] }));
};

// --- Pressing a button ------------------------------------------------------------------------------------------------------------------------------
// The one he is after: { world } or { world, problem }. "" for none.
export const withGoal = (world, name, when) => {
  const one = techNamed(name);
  if (!name) return { world: put(world, () => ({ goal: "" })) };
  if (one?.step) return withResearch(world, one.name, when);
  if (!one || knows(world, one.name)) return { world, problem: one ? `You have ${one.name} already.` : "There is no such technology." };
  // (A line that is on something the goal has no need of, while the goal has something for it, goes over to that.)
  let next = put(world, () => ({ goal: one.name }));
  const way = wayTo(next, one.name), names = way.map((tech) => tech.name);
  for (const line of LINES) {
    const on = treeOf(next).going.find((row) => !row.rests && techNamed(row.name).line === line), first = way.filter((tech) => tech.line === line && canBegin(next, tech, when.date)).sort((a, b) => a.level - b.level)[0];
    if (on && first && !names.includes(on.name)) next = begun(next, first, when.date);
  }
  return { world: takeUp(next, when.date) };
};
// One to be researched: now where it can be, else it is what he is after.
export const withResearch = (world, name, when) => {
  const one = techNamed(name);
  if (one?.step ? !lineDone(world, one.line) || one.step !== stepsBy(world, one.line) + 1 : !one || knows(world, one.name)) return one?.step ? { world, problem: knows(world, one.name) ? `You have ${one.name} already.` : `Find everything else in ${one.line} first.` } : withGoal(world, name || " ", when);
  if (inScience(world, one.name)) return { world, problem: `${one.name} is under way on your Science screen.` };
  if (one.needs.some((need) => !knows(world, need))) return withGoal(world, one.name, when);
  if (one.place && !treeOf(world).going.some((row) => row.name === one.name) && !anybodyAt(world, one.place, when.date)) return { world, problem: `Somebody of yours, or a laboratory, has to be at ${NAMED_PLACES[one.place]} first.` };
  const lacks = treeOf(world).going.some((row) => row.name === one.name) ? null : deedLacking(world, one.name, when.date); if (lacks) return { world, problem: `${one.name} needs ${deedSaid(lacks)}` };
  return { world: takeUp(begun(world, one, when.date), when.date) };
};
// One stopped: put aside with what is done, till he takes it up again.
export const withRest = (world, name) => { const one = techNamed(name); return { world: one ? put(world, ({ going, goal }) => ({ going: going.map((row) => (row.name === one.name ? { ...row, rests: true } : row)), ...(goal && wayTo(world, goal).some((tech) => tech.name === one.name) ? { goal: "" } : {}), [one.side === "earth" ? "earth" : "all"]: false })) : world }; };
export const withFunding = (world, funding) => (TREE_FUNDING.includes(funding) ? { world: put(world, () => ({ funding })) } : { world, problem: "Choose how much to spend." });
// What a line's steps are to bring from now on, the one under way among them; "" for each thing in turn.
export const withWay = (world, line, way) => (RESEARCH.steps[line] && (!way || Object.hasOwn(RESEARCH.steps[line], way)) ? { world: put(world, ({ ways }) => { const { [line]: _was, ...rest } = ways || {}; return { ways: way ? { ...rest, [line]: way } : rest }; }) } : { world, problem: "Choose what it is to bring." });
// Whether the lines the goal has nothing for go on with the rest of the tree: space's, or Earth's.
export const withAllLines = (world, all, when, side = "space") => ({ world: takeUp(put(world, () => ({ [side === "earth" ? "earth" : "all"]: Boolean(all) })), when.date) });
// Some of them his at once (what the Vault holds): { world, happened }.
export const withFound = (world, names, date) => {
  const fresh = list(names).map((name) => techNamed(name)).filter((one) => one && !knows(world, one.name));
  if (!fresh.length) return { world, happened: [] };
  const { steps: before, ways } = treeOf(world), brings = (one) => wayOfStep(one.line, before?.[one.line]?.did, ways?.[one.line]);
  const happened = fresh.map((one) => ({ on: date, what: "found", id: one.name, says: one.step ? `${one.name} is done. ${gainSaid(brings(one), RESEARCH.steps[one.line][brings(one)])}` : `You found ${one.name}` }));
  // (A step is counted, and the line goes on with the next.)
  const steps = fresh.filter((one) => one.step), rest = fresh.filter((one) => !one.step);
  let next = put(world, (tree) => ({
    ...(rest.length ? { found: [...tree.found, ...rest.map((one) => ({ name: one.name, on: date }))] } : {}),
    ...(steps.length ? { steps: { ...tree.steps, ...Object.fromEntries(steps.map((one) => { const did = before?.[one.line]?.did, last = brings(one); return [one.line, { n: one.step, on: date, did: { ...did, [last]: (did?.[last] || 0) + 1 }, last }]; })) }, going: tree.going.map((row) => { const one = steps.find((each) => each.name === row.name); return one ? { ...started(world, techNamed(stepName(one.line, one.step + 1)), date), ...(row.rests ? { rests: true } : {}) } : row; }) } : {}),
  }));
  for (const row of happened) next = withAge(next, (age) => told(age, row));
  return { world: takeUp(next, date), happened };
};

// --- A skip's days (settle.js) ------------------------------------------------------------------------------------------------------------------------
const FAR_AHEAD = 40000;
// What is found in space is paid in credits, and what is found on the Earth at home.
const purseFor = (name) => (techNamed(name)?.side === "earth" ? "home" : "space"), SINCE = Object.freeze({ space: "unpaid", home: "unpaidHome" });
// What a day of all that is under way on one side costs, and what he holds for it (null where the game keeps no fortune of his).
export const purseOf = (world, player, side = "space") => { const tree = treeOf(world), has = (side === "home" ? fortuneOf : spaceHolds)(world, player); return { day: (active(tree).filter((one) => purseFor(one.name) === side).reduce((sum, one) => sum + costOf(world, one.name, tree.funding), 0) * 12) / 365, has: Number.isFinite(has) && has !== null ? Math.max(0, has) : null }; };
/** Research he takes up on a day without the money for one day of it stands still from that day on (settle.js): `was` before he pressed, `now` after. */
export const withHeldUp = (was, now, player, date) => (was === now ? now : Object.keys(SINCE).reduce((next, side) => { if (ageOf(now)[SINCE[side]] || purseOf(was, player, side).day) return next; const { day, has } = purseOf(now, player, side); return day && has !== null && has < day ? withAgeOn(next, date, () => ({ [SINCE[side]]: date })) : next; }, now));
// Why nothing goes on where `name` is found, where that is for want of money: { day, has }, or null.
export const standsStill = (world, player, name = "") => { const side = purseFor(name), since = ageOf(world)[SINCE[side]], { day, has } = purseOf(world, player, side); return day && ((has !== null && has < day) || (since && since !== normalizeSpace(world?.hisSpace).on)) ? { day, has: has || 0 } : null; };
const active = (tree) => (tree.funding === "paused" ? [] : tree.going.filter((one) => !one.rests));
// What each has done by a day, from what it had on the last day worked out: for the days that were paid for (settle.js), so many or { space, home }.
const moved = (world, player, from, day, paid = Math.max(0, diffGameDays(from, day) || 0), known = null) => {
  const tree = treeOf(world), days = (name) => (typeof paid === "number" ? paid : paid[purseFor(name)]), on = new Set(active(tree).map((one) => one.name));
  if (!on.size) return tree.going;
  const paces = known || pacesOn(world, player, from);
  return tree.going.map((one) => (on.has(one.name) ? { ...one, done: Math.min(100, Math.round(one.done * MILLION + days(one.name) * Math.round(perDay(world, paces, techNamed(one.name), tree.funding) * MILLION)) / MILLION) } : one));
};
/** All that is under way so many days further, at the pace it goes at: what a find brings (lifeFound.js, young.js). Nothing is finished by it: that is the next day's. */
export const withStudy = (world, player, days, date) => (days > 0 && active(treeOf(world)).length ? put(world, () => ({ going: moved(world, player, date, date, days).map((one, n) => { const had = treeOf(world).going[n].done; return one.done === had ? one : { ...one, done: Math.max(had, Math.min(99.9, one.done)) }; }) })) : world);
// The next day on which something can be begun that only waits for somebody to be there: tomorrow, where they are there by now. What waits for something to be
// done out there (deeds.js) is looked at on the first of each month; not while a day is only worked out (`still`: dayOf).
// (`deeds` is listed when it is first asked for: deeds.js and this file read each other, and either may be loaded first.)
let deedsOf = null;
const placed = TREE.filter((one) => one.place), deeds = () => (deedsOf ||= TREE.filter((one) => DEED_TECHS.includes(one.name))), nextFirst = (from) => `${addGameDays(`${from.slice(0, -2)}01`, 32).slice(0, -2)}01`;
const opensNext = (world, tree, from, still = false) => {
  if (!tree.goal && !tree.all) return "";
  const lines = new Set(tree.going.filter((one) => !one.rests).map((one) => techNamed(one.name).line)), way = new Set(tree.goal ? wayTo(world, tree.goal).map((one) => one.name) : []);
  const waits = (one) => !lines.has(one.line) && (tree.all || way.has(one.name)) && !knows(world, one.name) && one.needs.every((need) => knows(world, need));
  const days = placed.filter(waits).map((one) => (anybodyAt(world, one.place, from) ? addGameDays(from, 1) : nextThere(world, one.place, from)));
  if (!still && deeds().some(waits)) days.push(nextFirst(from));
  return days.filter(Boolean).sort()[0] || "";
};
// So many days of research done at once in all that is under way (the crystals of wares.js), and how many bring the first of it: 0 where nothing is.
export const daysToFirst = (world, player, date) => { const tree = treeOf(world), paces = pacesOn(world, player, date), all = active(tree).map((one) => daysTo(one.done, perDay(world, paces, techNamed(one.name), tree.funding))).filter(Boolean); return all.length ? Math.min(...all) : 0; };
export const withDaysFound = (world, player, days, date) => { const going = moved(world, player, date, date, days), next = put(world, () => ({ going })); return withFound(next, going.filter((one) => one.done >= 100 && !one.rests).map((one) => one.name), date); };
// The rent his homes bring beyond what is agreed for them (dials.js `rent`): by the day, as the rest of this is, so that it begins the day it is found.
const lettings = keptBy("rent", (world) => [world.character], (world) => yearlyLettings(world.character));
const moreRent = (world, date) => { const by = gainOf(world, "rent", date), rent = by && world.character ? lettings(world, date) : 0; return rent ? [{ key: "rent", name: "More rent from your homes", amount: (rent * by) / 12, home: true }] : []; };
export const treePart = {
  key: "tree",
  begin: (world, player, from) => ({ world, player, from }),
  // The next day one is found, or a laboratory opens off the Earth, after which all of it goes faster.
  nextDay: (age, from, kept) => {
    const { world, player } = kept;
    const now = { ...world, hisSpace: { ...world.hisSpace, age } }, tree = treeOf(now), rows = active(tree);
    const soon = opensNext(now, tree, from, kept.still); if (!rows.length) return soon;
    const paces = pacesOn(now, player, from); Object.assign(kept, { at: from, of: age, paces });
    const days = rows.map((one) => addGameDays(from, daysTo(one.done, perDay(now, paces, techNamed(one.name), tree.funding)))), labs = labsOpening(world, from, addGameDays(from, FAR_AHEAD))[0];
    return [...days, ...(labs ? [labs] : []), ...(soon ? [soon] : [])].sort((a, b) => (diffGameDays(a, b) > 0 ? -1 : 1))[0];
  },
  onDay: (world, day, { from, player, paid, kept }) => {
    if (!treeOf(world).going.length) return { world: opensNext(world, treeOf(world), from) ? takeUp(world, day, day.endsWith("-01")) : world, happened: [] };
    // (How fast it goes was worked out just now, to know which day this is.)
    const going = moved(world, player, from, day, paid, kept?.at === from && kept.of === ageOf(world) ? kept.paces : null), done = going.filter((one) => one.done >= 100 && !one.rests).map((one) => one.name);
    const next = put(world, () => ({ going }));
    return done.length ? withFound(next, done, day) : { world: takeUp(next, day, day.endsWith("-01")), happened: [] };
  },
  month: (world, date) => { const tree = treeOf(world), rows = Object.keys(SINCE).flatMap((side) => { const amount = active(tree).filter((one) => purseFor(one.name) === side).reduce((sum, one) => sum + costOf(world, one.name, tree.funding), 0); return amount ? [{ key: side === "home" ? "tree-earth" : "tree", name: side === "home" ? "Research on Earth" : "Space research", amount: -amount, waits: true, ...(side === "home" ? { home: true } : {}) }] : []; }); return [...rows, ...moreRent(world, date)]; },
  moved: (was, now) => {
    const before = normalizeTree(was?.tree), after = normalizeTree(now?.tree), had = new Set(before.found.map((one) => one.name)), stepped = (tree) => Object.entries(tree.steps || {}).flatMap(([line, { n }]) => (n > (before.steps?.[line]?.n || 0) ? [stepName(line, n)] : [])), on = (tree) => new Map(tree.going.filter((one) => !one.rests).map((one) => [one.name, one])), then = on(before), rows = [];
    // (One line for the research itself, however much of it moved: an order for a far goal begins several at once.)
    const names = (all) => (all.length > 1 ? `${all.slice(0, -1).join(", ")} and ${all.at(-1)}` : all[0]), found = [...after.found.filter((one) => !had.has(one.name)).map((one) => one.name), ...stepped(after)], begun = [...on(after).keys()].filter((name) => !then.has(name));
    const aside = [...then.keys()].filter((name) => !on(after).has(name) && !found.includes(name)), says = [];
    if (found.length) says.push(`${names(found)} found`);
    if (after.goal !== before.goal) says.push(after.goal ? `${after.goal} is what you are after` : "nothing in particular to be after");
    if (begun.length) says.push(`${names(begun)} begun`);
    if (aside.length) says.push(`${names(aside)} put aside`);
    if (Boolean(after.all) !== Boolean(before.all)) says.push(after.all ? "every line kept busy" : "only what you ask for");
    if (Boolean(after.earth) !== Boolean(before.earth)) says.push(after.earth ? "every line on Earth kept busy" : "on Earth, only what you ask for");
    if (says.length) rows.push(`${[...found, ...begun, ...aside].some((name) => techNamed(name)?.side === "earth") || after.earth !== before.earth ? "Research" : "Space research"}: ${says.join("; ")}`);
    for (const line of LINES) if ((after.ways?.[line] || "") !== (before.ways?.[line] || "")) { const way = after.ways?.[line]; rows.push(way ? `Each step of ${line} from now on: ${gainSaid(way, RESEARCH.steps[line][way])}` : `Each step of ${line} brings what it can in turn`); }
    if (after.funding !== before.funding) rows.push({ paused: "Nothing more is spent on space research", low: "Little is spent on space research", standard: "Space research has what it needs", crash: "All that can be is spent on space research" }[after.funding]);
    return rows;
  },
};
