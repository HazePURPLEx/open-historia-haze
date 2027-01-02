/*! Open Historia — his colonies: districts, people, and what they make © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// `age.colonies`: [{ id, name, place, site, spot, land, good, since, base, calling, people, bit, plots, next, coming, lands }]
//
//   spot     where on the globe: { lng, lat }     land     which of its world's lands that is (lands.js); none on one from before there were any
//   people   how many live there             bit      what was left under one person, in thousandths, for the month after
//   plots    [{ at, what, since, on, was }]  a district on a plot (plots.js), begun and ready on a day; `was`: what it takes the place of
//   next     [{ at, what }]                  what he has chosen and could not pay for yet: it waits, and is begun on the first of a month he can
//   coming   [{ people, on }]                people on their way          run      an id in his circle, "robots" or ""
//   calling  what it is for (CALLINGS)       own      false: whoever runs it builds it by herself
//
// It grows by itself: on the first of each month there are births, and people who want to live there come. Everything a colony does is a sum over what
// stands on its plots, so a save keeps no figure that could go wrong. Nothing is ever lost by itself, breaks, or is worse for where it stands. Only where there is no food do people leave (economy.js),
// and only what he does there on foot himself takes a life, or a dome its air for a while (onFoot.js).
// Its money was played over twenty years: docs/integration/space-age/numbers.md. Nothing of it is told to the AI. Pure.
import { addGameDays, isGameDate } from "../../gameDates.js";
import { ruleNumber } from "../../rules/numbers.js";
import { clean, normalizeSpace } from "../atWork.js";
import { groundName } from "../places.js";
import { knows, lift, makes, priceOf, two, VISITORS, VISITORS_FAR, waysTo, WORKS } from "../program.js";
import { canCarry, readyToCarry, withCarried, seedsOf } from "./carry.js";
import { backedPrice } from "./backing.js";
import { payCredits, spaceHolds } from "./credits.js";
import { builtFor, payBuilders } from "../../links/firmsBuild.js";
import { DISTRICT_KEYS, DISTRICTS, districtOf } from "./districts.js";
import { byColonies, keptBy } from "./kept.js";
import { GOVERNOR_DIALS, PEOPLE_DIALS, PLOT_DIALS } from "./dials.js";
import { landAt, landSaid } from "./lands.js";
import { goalOf, ledBy, postOf, postsOf, ruleAt, withPost } from "./governed.js";
import { asksFor, billOf, bornIn, coverFor, districtMetal, flowOf, greenSaid, heldBy, lacksMost, plentyAt, spareIn, lineStage, metalFor, movesOn, starAt, withMetal } from "./economy.js";
import { withDid } from "./did.js";
import { canGreen, giftsAt } from "./green.js";
import { shipsAt, takesFuel } from "./fleets.js";
import { shareSold } from "./market.js";
import { lessBy, moreBy } from "./gains.js";
import { buildsFor, diamondsOf } from "./exoticGifts.js";
import { besidePlot, isPlot, PLOTS_MOST, standsOn } from "./plots.js";
import { CALLINGS, colonyBy, colonyRow, coloniesOf, doesOf, mayChoose, plotOn, soldiersOf, stageOf, STAGES, standing, TOWN, wideOf, wouldDoes } from "./standing.js";
import { goodAt, LINES } from "./lines.js";
import { ageOf, newAgeId, told, withAge, withAgeOn } from "./record.js";
import { GOODS, goodOf } from "./spots.js";
import { bringsAt, heldBack, leftWith } from "./theirs.js";

export { DISTRICTS };
export { CALLINGS, colonyBy, coloniesOf, doesOf, mayChoose, plotOn, soldiersOf, stageOf, STAGES } from "./standing.js";
const list = (value) => (Array.isArray(value) ? value : []);
const count = (value) => Math.round(value).toLocaleString("en-GB");

// --- As it is kept -----------------------------------------------------------------------------------------------------------------------
const withRow = (world, id, change, pressed = "") => (pressed ? withAgeOn : (now, _date, how) => withAge(now, how))(world, pressed, (age) => ({ colonies: age.colonies.map((one) => (one.id === id ? tidy({ ...one, ...change(colonyRow(one)) }) : one)) }));
// (A row keeps nothing that says nothing.)
const tidy = ({ bit, coming, hungry, ...one }) => ({ ...one, ...(bit ? { bit } : {}), ...(hungry ? { hungry } : {}), ...(coming?.length ? { coming } : {}) });

// --- What each district does ------------------------------------------------------------------------------------------------------------------
// What a district put on a free plot would do there, and why: { does, beside, power, ground }.
export const wouldDo = (colony, at, what) => {
  const by = besidePlot(at).map((one) => plotOn(colony, one, "9999-12-31")?.what), liked = districtOf(what).better.filter((one) => by.includes(one));
  return { does: wouldDoes(colony, at, what), beside: liked, power: what !== "power" && by.includes("power"), ground: GOODS[goodOf(colony)]?.what === what };
};

// --- Room, money and people -----------------------------------------------------------------------------------------------------------------------
// (What he has found counts from the first of the month after, so that the money of a month is one sum however a skip is cut.)
const month1 = (date) => `${date.slice(0, -2)}01`;
const ROOM_AT_FIRST = 6, MOST_HEADS = 200;
export const roomOf = (world, colony, date) => { if (colony.moon) return ruleNumber(world, "n-moon-room") * 1e9; const gifts = giftsAt(world, colony.place, date); return Math.floor((ROOM_AT_FIRST + doesOf(colony, "homes", date) * stageOf(colony.people).homes) * gifts.room * wideOf(colony)); };
// Heads as money counts them: each of the first two hundred, and ever less for each after that, because a city does things together.
const heads = (people) => (people <= MOST_HEADS ? people : MOST_HEADS * (people / MOST_HEADS) ** 0.25);
// What all it makes in a month is worth at its full price.
const fullOf = (world, colony, date) => {
  const all = (what) => doesOf(colony, what, date), crowd = heads(colony.people);
  return ledBy(world, colony.place, "money") * (all("works") + all("mine") * 0.6) * crowd * WORKS * (knows(world, "Orbital Works", month1(date)) ? 2 : 1) + all("park") * (VISITORS[colony.place] || VISITORS_FAR) * (crowd > MOST_HEADS ? crowd / MOST_HEADS : 1);
};
// (All his colonies sell to the same Earth, market.js: added up once for a day.)
const fulls = new WeakMap();
const fullsOf = (world, date) => { const kept = fulls.get(world); if (kept?.date === date) return kept.by; const by = coloniesOf(world, date).map((one) => ({ id: one.id, full: fullOf(world, one, date) })); fulls.set(world, { date, by }); return by; };
// Pounds a month: { makes, costs }.
export const moneyOf = (world, colony, date) => {
  const full = fullOf(world, colony, date);
  let others = 0; for (const one of fullsOf(world, date)) if (one.id !== colony.id) others += one.full;
  const made = full * shareSold(others + full, "goods") * moreBy(world, "colonyMoney", month1(date));
  // (What it lacks of food, metal and fuel comes from the Earth, economy.js. What whoever lives there leaves him of the money, and nothing to pay where they rule themselves: theirs.js.)
  // (And diamonds, where the ground is made of them: exoticGifts.js.)
  return { makes: (made + doesOf(colony, "mine", date) * wideOf(colony) * diamondsOf(world, colony.place)) * bringsAt(world, colony.id, date), costs: billOf(world, colony, date) };
};
// How many more there are after a month, in thousandths of a person: { born, come }. `come` is what it asks for; who is sent is movesOn's (economy.js).
export const growthOf = (world, colony, date) => ({ born: bornIn(world, colony, date), come: asksFor(world, colony, date) });
// How many more it can hold: room in its homes, and up to the next size where that is still shut (heldBy).
export const leftIn = (world, colony, date) => { const held = heldBy(world, colony, date); return Math.max(0, Math.min(roomOf(world, colony, date), held ? held.size.people - 1 : Infinity) - colony.people); };
const movesFor = (world, date) => movesOn(world, date, (one) => leftIn(world, one, date));
// How many plots there are to build on. They open one by one as more people live there, so that there is always a next one to choose; past the first seven only under
// Domes (or where nobody needs one). At how many people each opens, to two figures: [people], the first at 0.
const OPENS = Object.freeze(Array.from({ length: PLOTS_MOST }, (_, n) => {
  const row = PLOT_DIALS.opens.findIndex(([, plots]) => n < plots); if (n < PLOT_DIALS.first) return 0; if (row <= 0) return PLOT_DIALS.opens[0][0];
  const [from, had] = PLOT_DIALS.opens[row - 1], [to, has] = PLOT_DIALS.opens[row]; return Number((from * (to / from) ** ((n + 1 - had) / (has - had))).toPrecision(2));
}));
const domed = (world, colony, date) => knows(world, "Domes", date) || giftsAt(world, colony.place, date).open;
export const plotsOf = (world, colony, date) => { const many = OPENS.findLastIndex((people) => colony.people >= people) + 1; return domed(world, colony, date) ? many : Math.min(PLOT_DIALS.first, many); };
// What opens the next: { people, domes }, how many must live there (0 where that many do) and whether Domes are still to be found. Or null, once it has all there is.
export const opensMore = (world, colony, date) => { const domes = !domed(world, colony, date), next = OPENS[plotsOf(world, colony, date)]; return next === undefined ? null : { people: next > colony.people ? next : 0, domes }; };
export const freePlots = (world, colony, date) => { const taken = new Set(colony.plots.map((one) => one.at)); return Array.from({ length: plotsOf(world, colony, date) }, (_, at) => at).filter((at) => !taken.has(at)); };
// Everything the page shows of one on a day.
export const colonyOn = (world, colony, date) => {
  const stage = stageOf(colony.people), after = STAGES[STAGES.indexOf(stage) + 1] || null, { makes: made, costs } = moneyOf(world, colony, date), { born } = growthOf(world, colony, date), room = roomOf(world, colony, date), left = leftIn(world, colony, date), come = movesFor(world, date).get(colony.id) || 0;
  return { stage, after, room, made, costs, held: heldBy(world, colony, date), born: Math.min(left, Math.floor(born / 1000)), come: Math.min(Math.max(0, left - Math.floor(born / 1000)), Math.trunc(come / 1000)), size: plotsOf(world, colony, date), free: freePlots(world, colony, date), built: colony.plots.length, soldiers: soldiersOf(colony, date) };
};

// --- For the others: ships (fleets.js), research (tree.js), war -------------------------------------------------------------------------------------
// The colonies with one or more of a district that is ready: [{ id, name, place, does }]. "shipyard" builds ships there, "port" turns them round quicker,
// "water" fuels them, "lab" helps the space tree, "garrison" has soldiers.
const kinds = new Map();
export const withKind = (world, what, date) => {
  if (!kinds.has(what)) kinds.set(what, keptBy("districts of a kind", byColonies, (now, on) => coloniesOf(now, on).filter((one) => !leftWith(now, one.id)).map((one) => ({ id: one.id, name: one.name, place: one.place, does: doesOf(one, what, on) })).filter((one) => one.does > 0)));
  return kinds.get(what)(world, date);
};

// --- Building --------------------------------------------------------------------------------------------------------------------------------------
const PRICE = Object.freeze({ homes: 15e6, farm: 10e6, water: 12e6, power: 12e6, mine: 15e6, works: 20e6, lab: 10e6, shipyard: 30e6, port: 20e6, garrison: 20e6, park: 25e6, air: 20e6 });
// (In thousandths of a credit, and the metal it takes that isn't in store: economy.js.)
export const metalOfDistrict = (world, colony, what, date) => metalFor(world, starAt(colony.place), districtMetal(world, colony, what, date), date);
export const priceOfDistrict = (world, colony, what, date) => two(bareOf(world, colony, what, date) + metalOfDistrict(world, colony, what, date).price);
const bareOf = (world, colony, what, date) => {
  const stage = stageOf(colony.people), gifts = giftsAt(world, colony.place, date), mines = doesOf(colony, "mine", date);
  return builtFor(world) * ((PRICE[what] * stage.price * makes(world) * (knows(world, "Moon Mines", date) ? 2 / 3 : 1) * backedPrice(world, date) * gifts.build * buildsFor(world, colony.place) * lessBy(world, "aloft", date)) / (1 + 0.15 * mines) + (stage.key === "camp" ? lift(world, colony.place, 1, date) : 0));
};
// The day one begun on a day is ready. A camp's comes from the Earth, on the next ship; from an outpost on it is made there. With a Builder at that world
// it takes half as long.
export const readyOn = (world, colony, date) => {
  const stage = stageOf(colony.people), days = (STAGES.indexOf(stage) < TOWN ? 30 : 60) * (knows(world, "Self-Building Machines", date) ? 0.5 : 1) * (shipsAt(world, colony.place, "builder", date) ? 0.5 : 1);
  return addGameDays(stage.key === "camp" ? waysTo(world, colony.place, date, { people: true })[0]?.arrives || date : date, Math.ceil(days));
};
const begun = (colony, { at, what }, date, on) => { const old = colony.plots.find((one) => one.at === at), was = old ? standsOn(old, date) : ""; return { plots: [...colony.plots.filter((one) => one.at !== at), { at, what, since: date, on, ...(was ? { was } : {}) }].sort((a, b) => a.at - b.at), next: colony.next.filter((one) => one.at !== at) }; };
const NOBODY = "Nobody lives there yet.";
// A district on a plot. `colony`: its id, or a base's, which becomes a colony by it. What he can't pay for with `wait` is kept for the day he can.
export const withDistrict = (world, player, { colony: id = "", at = 0, what = "", wait = false } = {}, when) => {
  const carried = asColony(world, id, when.date);
  if (carried.problem) return { world, problem: carried.problem };
  const colony = colonyBy(carried.world, carried.id), old = colony?.plots.find((one) => one.at === at);
  if (!colony || colony.since > when.date) return { world, problem: NOBODY };
  if (heldBack(world, colony.id)) return { world, problem: heldBack(world, colony.id) };
  if (!districtOf(what)) return { world, problem: "Choose what to build." };
  if (!isPlot(at) || at >= plotsOf(carried.world, colony, when.date)) return { world, problem: "There is no plot there yet." };
  if (old?.on > when.date) return { world, problem: `${districtOf(old.what).name} is being ${old.lost ? "mended" : "built"} there.` };
  if (old?.what === what) return { world, problem: "It stands there already." };
  const cost = priceOfDistrict(carried.world, colony, what, when.date), paid = payBuilders(carried.world, player, cost, `${colony.name}: ${districtOf(what).name.toLowerCase()}`, when.date);
  if (paid.problem && !wait) return { world, problem: paid.problem };
  if (paid.problem) return { world: withRow(carried.world, colony.id, ({ next }) => ({ next: [...next.filter((one) => one.at !== at), { at, what }] }), when.date), id: colony.id, waits: true };
  const on = readyOn(carried.world, colony, when.date);
  return { world: withRow(withMetal(paid.world, starAt(colony.place), districtMetal(carried.world, colony, what, when.date), when.date), colony.id, (now) => begun(now, { at, what }, when.date, on), when.date), id: colony.id, on, cost };
};
// What waits for the money, taken back.
export const withoutNext = (world, id, at, when) => ({ world: withRow(world, id, ({ next }) => ({ next: next.filter((one) => one.at !== at) }), when.date) });

// A colony as it is once all that is being built is ready. (Its plots by themselves, kept for the day, so that what they do is worked out once.)
const allReady = new WeakMap(), onceReady = (colony, date) => { let had = allReady.get(colony.plots); if (had?.date !== date) allReady.set(colony.plots, had = { date, plots: colony.plots.map((one) => ({ ...one, on: date })) }); return { ...colony, plots: had.plots }; };
// How many more homes it takes to come to the size that opens more ground, with what stands and is being built. (By what they hold as they stand: a better plot is never counted on.)
export const homesFor = (world, colony, date) => {
  const more = opensMore(world, colony, date)?.people || 0; if (!more) return 0;
  const all = onceReady(colony, date); return Math.max(0, Math.ceil((more / (giftsAt(world, colony.place, date).room * wideOf(colony)) - ROOM_AT_FIRST) / stageOf(more - 1).homes - doesOf(all, "homes", date)));
};
// What whoever runs it builds next, and what he is shown first: { at, what, why }, `why` "full" (homes: hardly any room), "room" (homes: its last plots, for the size after this one), "short" (a line runs short), "swap" (the same, in the place of `instead`), "lacks" (it has none) or "".
// Enough homes first, one each of what everybody needs, then by what the colony is for.
// (Hardly any homes: fewer than so many.)
const FEWEST = 10;
const LIKES = Object.freeze({ homes: 5, works: 2, farm: 2, park: 2, mine: 1.5, power: 1.5, lab: 1, water: 1, air: 1, garrison: 0.75, shipyard: 0.75, port: 0.75 }), FIRST = ["homes", "works", "farm", "water", "park"];
export const chooses = (world, colony, date) => {
  const free = freePlots(world, colony, date).filter((at) => !colony.next.some((one) => one.at === at)), { goal, green, mode } = ruleAt(world, colony.place), { likes: wanted } = goalOf(goal), turns = Boolean(ageOf(world).worlds[colony.place]?.bars);
  const gifts = giftsAt(world, colony.place, date), has = Object.fromEntries(DISTRICT_KEYS.map((key) => [key, colony.plots.filter((one) => one.what === key).length])), later = onceReady(colony, date);
  // (A world is made green only by his own word: green.js, governors.js. Then the first Air works comes before all else, in the place of what there is most of where no plot is free.)
  const first = green && !turns && !has.air && !gifts.free && canGreen(colony.place, world);
  // (Built full and too small to grow into the size that opens more ground: whoever governs there puts homes in the place of what there is most of.)
  if (!free.length && !first && mode !== "hand" && homesFor(world, colony, date) > 0 && leftIn(world, later, date) < FEWEST) { const [most] = ["works", "mine", "lab", "park", "water"].sort((a, b) => has[b] - has[a]), old = has[most] && colony.plots.findLast((one) => one.what === most && one.on <= date); return old ? { at: old.at, what: "homes", why: "full" } : null; }
  if (!free.length) { const [most] = first ? ["works", "mine", "park", "lab"].sort((a, b) => has[b] - has[a]) : [], old = has[most] > 1 && colony.plots.findLast((one) => one.what === most && one.on <= date); if (old) return { at: old.at, what: "air", why: "lacks" };
    // (And with every plot built on, what runs short takes the place of what there is too much of, one at a time.)
    const what = colony.plots.some((one) => one.on > date) ? "" : lacksMost(world, colony, date, 1), spare = what && spareIn(world, colony, date, [...wanted, colony.calling && CALLINGS[colony.calling].what]); return spare ? { at: spare.at, what, why: "swap", instead: spare.what } : null; }
  const skip = (key) => (key === "water" && gifts.water) || (key === "air" && (gifts.free || (canGreen(colony.place, world) && !green && !turns))), full = colony.people >= roomOf(world, later, date) * 0.6, likes = (key) => LIKES[key] * (colony.calling && CALLINGS[colony.calling].what === key ? 3 : 1) * (wanted.includes(key) ? 3 : 1);
  // (The last free plots are kept for the homes it takes to come to where the next one opens.)
  const stage = stageOf(colony.people), homesLeft = homesFor(world, later, date);
  const needs = !first && ((full && has.homes < colony.plots.length * 0.6 + 1) || (homesLeft > 0 && free.length <= homesLeft)), lacks = first ? "air" : FIRST.find((key) => !has[key] && !skip(key));
  // (A small one has room for one of each and its homes, and the Earth for the rest.)
  const short = needs || first || (lacks && stage.rings === 1) ? "" : lacksMost(world, colony, date);
  const plenty = needs || short || lacks ? null : plentyAt(world, colony, date);
  const what = needs ? "homes" : short || lacks || DISTRICT_KEYS.filter((key) => !skip(key) && !(plenty.has(key) && likes(key) === LIKES[key])).reduce((best, key) => ((has[key] + 1) / likes(key) < (has[best] + 1) / likes(best) ? key : best));
  return { at: bestOf(later, free, what, date), what, why: needs ? (full ? "full" : "room") : short ? "short" : lacks ? "lacks" : "" };
};
// The plot for a kind of district: where it does the most, and does the most for what is beside it; the nearest to the middle of those.
const bestOf = (later, free, what, date) => {
  const worth = (at) => wouldDoes(later, at, what) + besidePlot(at).reduce((sum, one) => { const by = plotOn(later, one, date); return sum + (by && (what === "power" || districtOf(by.what).better.includes(what)) ? 0.2 : 0); }, 0);
  return free.map((at) => ({ at, does: worth(at) })).reduce((best, one) => (one.does > best.does + 1e-9 ? one : best)).at;
};
// The same for one he only names (orders.js), or -1 where no plot is free.
export const plotFor = (world, colony, what, date) => {
  const free = freePlots(world, colony, date).filter((at) => !colony.next.some((one) => one.at === at));
  return free.length && districtOf(what) ? bestOf(onceReady(colony, date), free, what, date) : -1;
};

// --- What it is for ----------------------------------------------------------------------------------------------------------------------
export const withCalling = (world, id, calling, when) => { const colony = colonyBy(world, id); return !colony || (calling && !CALLINGS[calling]) ? { world, problem: "Choose what it is for." } : heldBack(world, id) ? { world, problem: heldBack(world, id) } : !mayChoose(colony) ? { world, problem: "It has to be a town first." } : { world: withRow(world, id, () => ({ calling: calling || "" }), when.date) }; };
export const withColonyName = (world, id, name, when) => (clean(name, 40) ? { world: withRow(world, id, () => ({ name: clean(name, 40) }), when.date) } : { world, problem: "Give it a name." });

// --- People -------------------------------------------------------------------------------------------------------------------------------------------------
const grew = (was, now, on) => { const stage = stageOf(now.people); return stage === stageOf(was.people) || STAGES.indexOf(stage) < STAGES.indexOf(stageOf(was.people)) ? null : { on, what: "stage", id: now.id, stage: stage.key, says: `${now.name} is ${/^[aeiou]/i.test(stage.name) ? "an" : "a"} ${stage.name.toLowerCase()} now, with ${count(now.people)} people` }; };
// People who are there from a day on, however they came (an Ark, a gate): nobody is turned away, room or not. { world, happened }.
export const withPeople = (world, id, many, day) => { const was = colonyBy(world, id), more = Math.max(0, Math.floor(many)); if (!was || !more) return { world, happened: [] }; const row = grew(was, { ...was, people: was.people + more }, day); return { world: withAge(withRow(world, id, () => ({ people: was.people + more })), (age) => told(age, row)), happened: row ? [row] : [] }; };
// People who died there. { world, died }: never more than there were.
export const withoutPeople = (world, id, many, day) => { const was = colonyBy(world, id), died = Math.min(was?.people || 0, Math.max(0, Math.floor(many))); return { world: died ? withRow(world, id, () => ({ people: was.people - died }), day) : world, died }; };
// A dome that lost its air (onFoot.js): what stood there gives nothing until it is mended, which takes as long as building there does. It is then as a district that is being built, for all that asks. { world, on, had }.
export const withDomeLost = (world, id, at, day) => { const colony = colonyBy(world, id), old = colony?.plots.find((one) => one.at === at); if (!old || !standsOn(old, day)) return { world, on: "", had: "" }; const what = standsOn(old, day), on = readyOn(world, colony, day); return { world: withRow(world, id, ({ plots }) => ({ plots: plots.map((one) => (one === old || one.at === at ? { at, what, since: day, on, lost: day } : one)) }), day), on, had: what }; };
export const SHIPLOAD = 100;
// How many his own card for a colony offers to send at once.
export const SENDS = Object.freeze([10, SHIPLOAD]);
// People sent from the Earth on the next ship, up to a hundred: they are there the day it lands.
export const withSettlers = (world, player, { colony: id = "", many = 10 } = {}, when) => {
  const colony = colonyBy(world, id), number = Math.max(1, Math.min(SHIPLOAD, Math.floor(Number(many)) || 1)), go = colony && waysTo(world, colony.place, when.date, { people: true })[0];
  if (!go) return { world, problem: colony ? "Nothing you have can reach it." : NOBODY };
  if (heldBack(world, id)) return { world, problem: heldBack(world, id) };
  const cost = priceOf.people(world, colony.place, number, when.date), paid = payCredits(world, player, cost, `${colony.name}: ${count(number)} more people`, when.date);
  return paid.problem ? { world, problem: paid.problem } : { world: withRow(paid.world, id, ({ coming }) => ({ coming: [...coming, { people: number, on: go.arrives > when.date ? go.arrives : addGameDays(when.date, 1) }] }), when.date), on: go.arrives, cost };
};
// How many the Earth should send to a colony before it can grow by itself (a town does), a shipload at the most: 0 where some are on their way, where there
// are hardly any homes free, or where no ship of his can take them.
export const settlersFor = (world, colony, date) => { const free = leftIn(world, colony, date); return mayChoose(colony) || list(colony.coming).length || free < FEWEST || heldBack(world, colony.id) || !waysTo(world, colony.place, date, { people: true })[0] ? 0 : Math.min(SHIPLOAD, free); };
// The most of them that cost no more than so much, and that price: { many, cost }, or null.
export const settlersWithin = (world, colony, most, date) => { const wanted = settlersFor(world, colony, date), each = [wanted, 50, 20, FEWEST].filter((many) => many && many <= wanted).map((many) => ({ many, cost: priceOf.people(world, colony.place, many, date) })); return wanted ? each.find(({ cost }) => cost <= most) || null : null; };
// A colony from nothing, on a day (an Ark that has landed): { world, id }. One of a base of his is carry.js's.
export const withColony = (world, { name, place, site = "", spot = null, land = "", good = "", people = 6, exact = false }, date) => { const id = newAgeId(world, "colony"), start = exact ? people : Math.max(people, seedsOf(world, date)); return { world: withAge(world, (age) => ({ colonies: [...age.colonies, { id, name: clean(name, 40) || "The colony", place, site, spot: spot || { lng: 0, lat: 0 }, ...(land ? { land } : {}), ...(GOODS[good] ? { good } : {}), since: date, base: "", calling: "", people: start, plots: [], next: [] }] })), id }; };

// --- Its days (parts.js) ---------------------------------------------------------------------------------------------------------------------------------------
const nextMonth = (from) => month1(addGameDays(month1(from), 32));
const soonest = (days, from) => days.filter((day) => day > from).sort()[0] || "";
// Each month: births, and those who come to live there; then what waits, and what she builds.
const monthOver = (world, id, day, moves) => {
  const was = colonyBy(world, id), left = leftIn(world, was, day), all = Math.round(growthOf(world, was, day).born + (moves.get(id) || 0)) + was.bit, more = Math.min(left, Math.floor(all / 1000)), short = 1 - coverFor(world, was, "people", day);
  // (A camp always has what it brought. Anywhere else people go where there is food, and only die after years of it.)
  const hungry = short > 0.05 && was.people >= STAGES[1].people ? was.hungry + 1 : 0, gone = hungry > PEOPLE_DIALS.leaves ? Math.ceil((was.people * short * PEOPLE_DIALS.goes) / 100) : 0;
  return withRow(world, id, () => ({ people: Math.max(0, was.people + more - gone), bit: left > more ? all - more * 1000 : 0, hungry }));
};
const hungers = (was, now, on) => (now.hungry === PEOPLE_DIALS.leaves + 1 ? { on, what: "hungry", id: now.id, says: `People are leaving ${now.name}: there isn't enough food` } : now.hungry === PEOPLE_DIALS.dies + 1 ? { on, what: "hungry", id: now.id, says: `People are dying of hunger in ${now.name}` } : null);
// The dearest thing whoever governs a place may begin by themselves, of what he holds; and what is left this month of the limit he set. `spent`: a post → its sum, since that was last written down.
export const mostFor = ({ mode, may }, holds) => (mode === "auto" ? (holds * GOVERNOR_DIALS.big) / 100 : mode === "help" ? Math.max((holds * GOVERNOR_DIALS.small) / 100, Math.min(may, (holds * GOVERNOR_DIALS.big) / 100)) : 0);
export const leftOf = (world, { spend, at }, spent = new Map()) => (spend === null ? Infinity : spend - (postOf(world, at.spend).spent || 0) - (spent.get(at.spend) || 0));
export const withCostSpent = (world, key, cost, day) => (key ? withPost(world, key, ({ spent = 0 }) => ({ spent: Math.round(spent + cost) }), day) : world);
// (What he holds that day: settle.js. `bill`, `many`: what governors have built of it, paid for all together.)
const purseOf = (world, player) => { const holds = spaceHolds(world, player); return { left: Number.isFinite(holds) && holds !== null ? holds : Infinity, bill: 0, many: 0 }; };
// (`did`: what governors did, for their cards: did.js.)
const building = (world, id, day, player, spent, purse, did) => {
  let next = world;
  const begin = (one, price = null) => { const own = price === null, now = colonyBy(next, id), cost = own ? priceOfDistrict(next, now, one.what, day) : price; if (cost > purse.left) return false; const paid = own ? payBuilders(next, player, cost, `${now.name}: ${districtOf(one.what).name.toLowerCase()}`, day) : { world: next }; if (paid.problem) return false; purse.left -= cost; if (!own) { purse.bill += cost; purse.many += 1; } next = withRow(withMetal(paid.world, starAt(now.place), districtMetal(next, now, one.what, day), day), id, (row) => begun(row, one, day, readyOn(next, now, day))); return true; };
  for (const one of colonyBy(next, id).next) if (!begin(one)) break;
  const now = colonyBy(next, id);
  // (Whoever governs there builds one a month in a camp and more as it grows, each no dearer than their switch allows and all of them within the limit he set: governed.js.)
  const rule = ruleAt(next, now.place); if (rule.mode === "hand") return next;
  const { calling } = goalOf(rule.goal); if (rule.mode === "auto" && calling && !now.calling && mayChoose(now)) next = withRow(next, id, () => ({ calling }));
  for (let turn = 0; turn < stageOf(now.people).rings; turn += 1) {
    const one = chooses(next, colonyBy(next, id), day); if (!one) break;
    const cost = priceOfDistrict(next, colonyBy(next, id), one.what, day); if (cost > mostFor(rule, purse.left) || cost > leftOf(next, rule, spent) || !begin(one, cost)) break;
    did.push({ place: now.place, what: one.what, spent: cost }); if (rule.at.spend) spent.set(rule.at.spend, (spent.get(rule.at.spend) || 0) + cost);
  }
  // (And sends for people while there are too few of them for it to grow by itself.)
  const go = settlersWithin(next, colonyBy(next, id), Math.min(purse.left, mostFor(rule, purse.left), leftOf(next, rule, spent)), day), sent = go && withSettlers(next, player, { colony: id, many: go.many }, { date: day });
  if (sent && !sent.problem) { next = sent.world; purse.left -= go.cost; did.push({ place: now.place, what: "people", many: go.many, spent: go.cost }); if (rule.at.spend) spent.set(rule.at.spend, (spent.get(rule.at.spend) || 0) + go.cost); }
  return next;
};
// Pounds a month of each. (Kept from one day to the next while only his ships move: most days of ten years are such days.)
const monthRows = keptBy("colonies' money", (world, date) => [...byColonies(world, date), takesFuel(world, date), greenSaid(world, date)], (world, date) => coloniesOf(world, date).flatMap((one) => { const { makes: made, costs } = moneyOf(world, one, date); return [{ key: one.id, colony: one.id, name: `${one.name}: crops, steel and fuel from the Earth`, amount: -costs }, { key: `${one.id}:made`, colony: one.id, name: one.name, amount: made }]; }));
// The days on which something of one is ready or somebody arrives there, sorted; and the first of all those after a day.
const ahead = new WeakMap(), daysAhead = (one) => { if (!ahead.has(one)) ahead.set(one, [...list(one.coming), ...list(one.plots)].map(({ on }) => on).sort()); return ahead.get(one); };
const nextOf = (colonies, from) => { let first = ""; for (const one of colonies) for (const day of daysAhead(one)) if (day > from) { if (!first || day < first) first = day; break; } return first; };
export const COLONIES = Object.freeze({
  key: "colonies",
  begin: (world, player, from) => ({ lands: normalizeSpace(world?.hisSpace).bases.filter(canCarry).map((base) => base.since), from, late: knows(world, "Domes", from) && readyToCarry(world, from).length > 0 }),
  // (Somebody whose ship came in as he pressed something, and a base that could have been a colony already: the day after.)
  nextDay: (age, from, kept) => (age.colonies.some((one) => list(one.coming).some((row) => row.on <= from)) || (kept?.late && kept.from === from) ? addGameDays(from, 1) : soonest([...(kept?.lands || []), ...(age.colonies.length ? [nextMonth(from)] : []), nextOf(age.colonies, from)], from)),
  onDay: (world, day, { from, player }) => {
    const happened = [], spent = new Map(), did = [], first = day === month1(day), purse = purseOf(world, player); let next = world;
    if (first) for (const { key, spent: was } of postsOf(next)) if (was) next = withPost(next, key, () => ({ spent: null }), day);
    const tell = (row) => { if (row) { happened.push(row); next = withAge(next, (age) => told(age, row)); } };
    // Under Domes every base of his on solid ground is a colony.
    if (knows(next, "Domes", day)) for (const base of readyToCarry(next, day)) { const done = withCarried(next, base.id, day); if (!done.problem) { next = done.world; tell({ on: day, what: "colony", id: done.id, says: `${base.name}, on ${groundName(base.place)}, is a colony now: build on its ground` }); } }
    const moves = day === month1(day) ? movesFor(next, day) : null;
    for (const { id, coming, plots } of coloniesOf(next, day)) {
      // (Nothing of it is due: so it is on nearly every day a skip stops at, which is one on which a ship lands somewhere.)
      if (!first && !coming.some((one) => one.on <= day) && !plots.some((plot) => plot.was && plot.on <= day)) continue;
      const was = colonyBy(next, id), landed = was.coming.filter((one) => one.on <= day).reduce((sum, one) => sum + one.people, 0);
      if (landed) next = withRow(next, id, (now) => ({ people: now.people + landed, coming: now.coming.filter((one) => one.on > day) }));
      // (What a new district took the place of is gone the day it is ready.)
      if (was.plots.some((plot) => plot.was && plot.on <= day)) next = withRow(next, id, (now) => ({ plots: now.plots.map((plot) => { if (!plot.was || plot.on > day) return plot; const { was: _old, ...ready } = plot; return ready; }) }));
      if (day === month1(day) && was.since < day) { next = monthOver(next, id, day, moves); tell(hungers(was, colonyBy(next, id), day)); if (!leftWith(next, id)) next = building(next, id, day, player, spent, purse, did); }
      tell(grew(was, colonyBy(next, id), day));
      // (Since when it has been a town: whoever comes from there does so from the next five years on, officers.js.)
      if (first && !was.town && mayChoose(colonyBy(next, id))) next = withRow(next, id, () => ({ town: day }));
    }
    if (purse.bill) next = payBuilders(next, player, purse.bill, `Built by your governors: ${count(purse.many)} ${purse.many === 1 ? "district" : "districts"}`, day).world || next;
    for (const [key, sum] of spent) next = withCostSpent(next, key, sum, day);
    next = withDid(next, did, day, world, from);
    return { world: next, happened };
  },
  month: (world, date) => monthRows(world, date),
  moved: (was, now) => now.colonies.flatMap((row) => {
    const old = was.colonies.find((one) => one.id === row.id), one = colonyRow(row); if (old === row) return [];
    // (What a base had already isn't begun by his first district there.)
    if (!old) return [`${one.name}: a colony, on ${groundName(one.place)}`, ...one.plots.filter((plot) => plot.since > one.since && !(one.base && plot.since < now.on)).map((plot) => `${one.name}: ${districtOf(plot.what).name.toLowerCase()} begun`)];
    const before = colonyRow(old), said = [];
    if (before.name !== one.name) said.push(`${before.name} is called ${one.name}`);
    for (const plot of one.plots) if (!before.plots.some((own) => own.at === plot.at && own.what === plot.what)) said.push(`${one.name}: ${districtOf(plot.what).name.toLowerCase()} begun`);
    // (What he did there on foot, as it is told, onFoot.js.)
    for (const told_ of list(now.told)) if (["shot", "dome"].includes(told_.what) && told_.id === one.id && !list(was.told).some((own) => own.what === told_.what && own.id === one.id && own.on === told_.on && own.says === told_.says)) said.push(told_.says);
    for (const plot of before.plots) if (!one.plots.some((own) => own.at === plot.at)) said.push(`${one.name}: ${districtOf(plot.what).name.toLowerCase()} taken back`);
    if (one.next.length > before.next.length) said.push(`${one.name}: ${one.next.filter((plot) => !before.next.some((own) => own.at === plot.at && own.what === plot.what)).map((plot) => districtOf(plot.what).name.toLowerCase()).join(", ")}, when there is money`); else if (one.next.length < before.next.length && one.plots.length === before.plots.length) said.push(`${one.name}: one thing fewer waits`);
    const sent = (all) => all.coming.reduce((sum, each) => sum + each.people, 0); if (sent(one) > sent(before)) said.push(`${one.name}: ${count(sent(one) - sent(before))} more people on their way`);
    if (one.lands.length > before.lands.length) said.push(`${one.name} went on to ${one.lands.slice(before.lands.length).map(({ id }) => landSaid(landAt(one.place, id) || { name: id })).join(", ")}`);
    if (before.calling !== one.calling) said.push(one.calling ? `${one.name} is for: ${CALLINGS[one.calling].name.toLowerCase()}` : `${one.name} is for nothing special`);
    return said;
  }).concat(was.colonies.filter((old) => !now.colonies.some((one) => one.id === old.id)).map((old) => `${old.name}: a base again`)),
});

// --- What a press would bring ---------------------------------------------------------------------------------------------------------------------------------------
// One of his, or a base of his as the colony it would be: { world, id } or { world, problem }. A page looks at it so, and only a press makes it one.
export const asColony = (world, id, date) => { const base = normalizeSpace(world?.hisSpace).bases.find((one) => one.id === id); return colonyBy(world, id) ? { world, id } : base?.colony ? { world, id: base.colony } : withCarried(world, id, date); };
// A district on a plot against what is there now, once it stands: { room, makes, costs, born, come, soldiers, cheaper, others, does, goods }.
//   goods     [{ line, good, more }]: how many loads more a month it makes of each line, "Titanium"
//   cheaper   how much less building costs, 0 to 1            others   how many districts beside it do more for it
export const gainOf = (world, colony, at, what, date) => {
  const stands = colony.plots.map((one) => ({ ...one, on: date })), was = { ...colony, plots: stands }, now = { ...colony, plots: [...stands.filter((one) => one.at !== at), { at, what, since: date, on: date }] }, money = [was, now].map((one) => moneyOf(world, one, date)), grows = [was, now].map((one) => growthOf(world, one, date)), price = [was, now].map((one) => bareOf(world, one, "homes", date));
  const flows = [was, now].map((one) => flowOf(world, one, date));
  return {
    room: roomOf(world, now, date) - roomOf(world, was, date), makes: money[1].makes - money[0].makes, costs: money[1].costs - money[0].costs, born: Math.round(grows[1].born - grows[0].born) / 1000, come: Math.round(grows[1].come - grows[0].come) / 1000, soldiers: soldiersOf(now, date) - soldiersOf(was, date), cheaper: 1 - price[1] / price[0],
    others: besidePlot(at).filter((one) => (plotOn(now, one, date)?.does || 0) > (plotOn(was, one, date)?.does || 0) + 1e-9).length, does: plotOn(now, at, date).does,
    goods: LINES.filter((line) => flows[1][line.key]).map((line) => ({ line: line.key, good: goodAt(line, lineStage(world, line, date)), more: flows[1][line.key].made - flows[0][line.key].made })).filter((one) => one.more > 0.05),
  };
};
