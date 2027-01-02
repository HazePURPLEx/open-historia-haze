/*! Open Historia — charts of the far stars, and what somebody else left there © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// Round one in so many of the far stars (farStars.js) somebody lived once, and is long gone: one bare or frozen world there has relics in the ground, always the
// same ones in every game. He learns where by a ship of his that has been to the star, or by a chart he buys, each to the next one further out.
//
//   age.charts   { <star>: the day he bought the chart }
//   age.relics   { "<world>#<day>": { on, home, is } }: what his people there have dug up and he still has. `home`: the property of his it is on show in, by its id; `is`: one he found himself, by name (FOUND; outings.js)
//
// People of his who live on such a world dig one up every so many months, on the first of one. So many bid for each, others every month. What one is called, what
// it is worth and who bids is by its own id, and kept nowhere. Every number is on the Rules & AI page (runtime/rules/numbers.js SPACE_GOODS). Nothing is told to
// the AI. Pure.
import { withMoneyIn } from "../purse.js";
import { addGameDays } from "../../gameDates.js";
import { isProperty } from "../../property.js";
import { ruleNumber } from "../../rules/numbers.js";
import { withThe } from "../../withThe.js";
import { placeSaid } from "../places.js";
import { payCredits } from "./credits.js";
import { starsIn } from "./farStars.js";
import { REGION_COUNT } from "./galaxyShape.js";
import { isGone } from "./gone.js";
import { programmesOn } from "./programmes.js";
import { ageOf, told, withAge, withAgeOn } from "./record.js";
import { coloniesOf } from "./standing.js";
import { beenOn } from "./starMap.js";
import { isFar, starNamed, starOf, worldsRound } from "./stars.js";
import { leftWith } from "./theirs.js";

// The same number between 0 and 1 for the same question, always.
const chance = (...said) => { let n = 2166136261; for (const one of said.join("|")) n = Math.imul(n ^ one.charCodeAt(0), 16777619); n = Math.imul(n ^ (n >>> 15), 2246822507); n = Math.imul(n ^ (n >>> 13), 3266489909); return ((n ^ (n >>> 16)) >>> 0) / 4294967296; };
const pick = (list, by) => list[Math.floor(by * list.length)];

// --- Where they are -----------------------------------------------------------------------------------------------------------------------------------------
const BARE = new Set(["rock", "ice", "lava"]), has = (star, world) => { const one_in = ruleNumber(world, "g-relics-stars"); return one_in > 0 && chance(star, "relics") < 1 / one_in; };
/** The world round a far star that has relics in its ground, by its key, or "". */
export const relicWorld = (star, world) => (isFar(star) && has(star, world) ? worldsRound(star).find(({ kind }) => BARE.has(kind))?.key || "" : "");
// Those a chart can lead to: the stars the map names in every region, the nearest first.
let charted = { by: null, all: [] };
const allCharted = (world) => { const by = ruleNumber(world, "g-relics-stars"); if (charted.by !== by) charted = { by, all: Array.from({ length: REGION_COUNT }, (_, n) => starsIn(n + 1)).flat().filter(({ key }) => relicWorld(key, world)).sort((a, b) => a.ly - b.ly || (a.key < b.key ? -1 : 1)).map(({ key }) => key) }; return charted.all; };
/** Whether he knows of the relics round a star. */
export const relicsKnown = (world, star, date) => Boolean(relicWorld(star, world)) && Boolean(ageOf(world).charts[star] || beenOn(world, star, date));
/** The places he knows of: [{ star, place, name, ly, his: whether people of his live there }], the nearest first. */
export const relicPlaces = (world, date) => {
  const { charts, stars } = ageOf(world), homes = coloniesOf(world, date), his = new Set(homes.map(({ place }) => place));
  return [...new Set([...Object.keys(charts), ...Object.keys(stars), ...homes.map(({ place }) => starOf(place))])].filter((star) => star && relicsKnown(world, star, date) && !isGone(world, relicWorld(star, world), date))
    .map((star) => { const place = relicWorld(star, world); return { star, place, name: placeSaid(place), ly: starNamed(star).ly, his: his.has(place) }; }).sort((a, b) => a.ly - b.ly);
};

// --- The charts ---------------------------------------------------------------------------------------------------------------------------------------------
export const nextChart = (world, date) => allCharted(world).find((star) => !relicsKnown(world, star, date) && !isGone(world, relicWorld(star, world), date)) || "";
export const chartPrice = (world) => Math.round((ruleNumber(world, "g-charts-cost") + ruleNumber(world, "g-charts-more") * Object.keys(ageOf(world).charts).length) * 1e9);
/** { world, star } or { world, problem }. */
export const withChart = (world, player, when) => {
  const star = nextChart(world, when.date); if (!star) return { world, problem: "There is no chart you haven't got." };
  const paid = payCredits(world, player, chartPrice(world), "A star chart", when.date);
  return paid.problem ? { world, problem: paid.problem } : { world: withAgeOn(paid.world, when.date, (age) => ({ charts: { ...age.charts, [star]: when.date } })), star };
};

// --- What is dug up -----------------------------------------------------------------------------------------------------------------------------------------
const OF = ["black glass", "blue metal", "carved stone", "something like bone", "gold nobody can melt", "clear crystal", "grey clay", "silver wire"], THINGS = ["A mask", "A bowl", "A lamp that still shines", "A clock with eleven hours", "A book of plates", "A toy", "A map of another sky", "A crown for a narrow head", "A thing that hums", "A game with no rules left", "A statue with four arms", "A key", "A bell", "A mirror that shows it a moment late"];
const first = (date) => `${date.slice(0, -2)}01`, months = (date) => Number(date.slice(0, 4)) * 12 + Number(date.slice(5, 7));
// (`is`: what he brought home himself.)
const FOUND = Object.freeze({ clock: "A clock with eleven hours, still going" }), nameOf = (id, row) => FOUND[row?.is] || `${pick(THINGS, chance(id, "thing"))}, of ${pick(OF, chance(id, "of"))}`;
const placeOf = (id) => id.split("#")[0];
const BILLION = 1e9, near = (value) => Math.round(value / 1e6) * 1e6;
const worth = (world, id) => ruleNumber(world, "g-relics-price") * BILLION * (0.5 + 1.5 * chance(id, "worth") ** 2);
/** What he has: [{ id, name, place, on, home }], the last found first. */
export const relicsOf = (world) => Object.entries(ageOf(world).relics).map(([id, row]) => ({ id, name: nameOf(id, row), place: placeOf(id), on: row.on, home: row.home || "" })).sort((a, b) => (a.on < b.on ? 1 : a.on > b.on ? -1 : a.id < b.id ? -1 : 1));
/** Who bids for one this month: [{ key, who, amount }], the most first. */
export const bidsFor = (world, id, date) => {
  const on = first(date), from = programmesOn(world, date).map(({ country }) => country).sort((a, b) => chance(id, on, a) - chance(id, on, b)).slice(0, Math.floor(ruleNumber(world, "g-relics-bids"))), all = worth(world, id), spread = ruleNumber(world, "g-relics-spread") / 100;
  return from.map((country, n) => ({ key: country, who: `a ${n === 1 ? "collector" : "museum"} in ${withThe(country)}`, amount: near(all * (1 - spread + 2 * spread * chance(id, on, country, "bid"))) })).filter(({ amount }) => amount > 0).sort((a, b) => b.amount - a.amount);
};
export const withRelicSold = (world, player, id, to, when) => {
  const one = relicsOf(world).find((row) => row.id === id), bid = bidsFor(world, id, when.date).find(({ key }) => key === to);
  if (!one || !bid) return { world, problem: one ? "Choose who is to have it." : "You haven't got it any more." };
  const paid = withMoneyIn(world, player, { amount: bid.amount, text: `${one.name}, sold`, date: when.date, taxable: true }).world;
  return { world: withAgeOn(paid, when.date, (age) => { const { [id]: _sold, ...relics } = age.relics; return { relics }; }) };
};
/** The homes and other property of his one can stand in: [{ id, name }]. */
export const showrooms = (world) => (world?.character?.possessions || []).filter((item) => isProperty(item) && item.id && !item.heldBy).map(({ id, name }) => ({ id, name }));
// On show in a property of his, or put away ("").
export const withRelicShown = (world, id, home, when) => {
  const had = ageOf(world).relics[id]; if (!had || (home && !showrooms(world).some((one) => one.id === home))) return { world, problem: had ? "Choose a home of yours." : "You haven't got it any more." };
  return { world: withAgeOn(world, when.date, (age) => ({ relics: { ...age.relics, [id]: { on: had.on, ...(had.is ? { is: had.is } : {}), ...(home ? { home } : {}) } } })) };
};

// --- Its days (parts.js) ------------------------------------------------------------------------------------------------------------------------------------------
// The colonies of his that dig, one a world, the first there; and the months between two finds (0: never).
const digging = (world, date) => { const seen = new Map(); for (const one of coloniesOf(world, date)) if (!leftWith(world, one.id) && relicWorld(starOf(one.place), world) === one.place && !(seen.get(one.place)?.since <= one.since)) seen.set(one.place, one); return [...seen.values()]; };
const every = (world) => Math.floor(ruleNumber(world, "g-relics-months"));
/** The day the next is dug up on a world, or "" where nobody digs. */
export const nextRelic = (world, place, date) => { const one = digging(world, date).find((each) => each.place === place), each = every(world); if (!one || !each) return ""; let at = first(addGameDays(first(date), 32)); while ((months(at) - months(one.since)) % each) at = first(addGameDays(at, 32)); return at; };
// (Given to the Ordin, governments.js, and not sold.)
const broughtBack = ({ others }, id) => (others?.ordin?.rule?.deeds || []).some((deed) => deed.relic === id);
export const relicsPart = Object.freeze({
  key: "relics",
  nextDay: (age, from) => (age.colonies.some((one) => isFar(starOf(one?.place))) ? first(addGameDays(first(from), 32)) : ""),
  onDay: (world, day, { from }) => {
    const each = every(world); if (day !== first(day) || day <= from || !each) return { world, happened: [] };
    const now = digging(world, day).filter((one) => months(day) > months(one.since) && (months(day) - months(one.since)) % each === 0); if (!now.length) return { world, happened: [] };
    const next = withAge(world, (age) => ({ relics: { ...age.relics, ...Object.fromEntries(now.map((one) => [`${one.place}#${day}`, { on: day }])) } })), dug = relicsOf(next).filter(({ on }) => on === day);
    const happened = dug.map((one) => ({ on: day, what: "relic", id: one.id, place: one.place, says: `Your people on ${placeSaid(one.place)} dug up something nobody of ours made: ${one.name.slice(0, 1).toLowerCase()}${one.name.slice(1)}` }));
    return { world: withAge(next, (age) => told(age, ...happened)), happened };
  },
  moved: (was, now) => {
    const named = (id) => nameOf(id, was.relics[id] || now.relics[id]), rows = Object.keys(now.charts).filter((star) => !was.charts[star]).map((star) => `A star chart bought: relics round ${starNamed(star)?.name}`);
    for (const [id, one] of Object.entries(was.relics)) { const has = now.relics[id]; if (!has) rows.push(broughtBack(now, id) ? `${named(id)}, brought back to the Ordin` : `${named(id)}, sold`); else if ((has.home || "") !== (one.home || "")) rows.push(has.home ? `${named(id)}, put on show` : `${named(id)}, put away`); }
    return rows;
  },
});
