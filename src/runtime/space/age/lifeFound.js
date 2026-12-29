/*! Open Historia — what he has found alive on other worlds © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// What lives on a world is worked out from the world (life.js). What he knows of it: the largest kinds are seen from orbit the day a ship of his comes to the
// star (none of them under ice), and people of his who live there find another every few months, on the first of one, till they know them all. Each brings all
// he is researching a day further, one that is of use ten.
//
//   age.life   { found: { <place>: how many his people there have found }, names: { "<place>/<kind>": as he calls it }, first: the day the first of all was seen }
//
// So a world of his takes a number, one only seen from orbit nothing. The order they are found in is always the same. How many and how often is his to change (rules/numbers.js SPACE_OTHERS). Nothing is told to the AI. Pure.
import { clean } from "../atWork.js";
import { ruleNumber } from "../../rules/numbers.js";
import { lifeOf, USES } from "./life.js";
import { wildOn } from "./lifeWild.js";
import { NOVA } from "./novaWorld.js";
import { ageOf, told, withAge, withAgeOn } from "./record.js";
import { coloniesOf } from "./standing.js";
import { beenOn } from "./starMap.js";
import { starOf, starWorld, worldsRound } from "./stars.js";
import { leftWith } from "./theirs.js";
import { withStudy } from "./tree.js";

const NOTHING = Object.freeze({ found: Object.freeze({}), names: Object.freeze({}), first: "" });
const lifeRow = (world) => ({ ...NOTHING, ...ageOf(world).life });
// What lives on a world of another star, in the order it is found: { dark: whether it all lives under ice, kinds }. (Nova Prime is as empty as the Vault says it is.)
const made = new Map(), NONE = Object.freeze({ level: 0, dark: false, wild: 0, kinds: Object.freeze([]) });
export const livingOn = (place) => {
  if (made.has(place)) return made.get(place);
  const world = place === NOVA ? null : starWorld(place); if (!world) return NONE;
  const life = lifeOf(world);
  // (Those that are met on foot there, lifeWild.js, come first: they stand in the open, and a ship sees them all.)
  const { plants, beasts } = wildOn(place), level = Math.max(life.level, beasts.length ? 2 : plants.length ? 1 : 0), of = level ? Object.freeze({ level, dark: life.about.dark, wild: plants.length + beasts.length, kinds: Object.freeze([...[...beasts, ...plants].sort((a, b) => b.long - a.long || a.id - b.id), ...[...life.kinds].sort((a, b) => b.long - a.long || a.id - b.id)]) }) : NONE;
  if (made.size > 4000) made.clear(); made.set(place, of); return of;
};
// How many of them a ship sees from above.
const seenFrom = (world, { dark, wild, kinds }) => (dark ? 0 : Math.min(kinds.length, wild + Math.floor(ruleNumber(world, "o-life-orbit"))));
const named = (world, place, kind) => { const his = lifeRow(world).names[`${place}/${kind.id}`]; return his ? { ...kind, name: his, was: kind.name } : kind; };
/** What he knows of the life on a world on a day: { seen: whether anybody has looked, all: how many kinds there are, known: [kind], more }. A name of his stands in `name`, and the first one in `was`. */
export const knownOn = (world, place, date) => {
  const its = livingOn(place), { kinds } = its, seen = Boolean(beenOn(world, starOf(place), date)); if (!seen) return { seen, all: 0, known: [], more: 0 };
  const many = Math.min(kinds.length, Math.max(seenFrom(world, its), lifeRow(world).found[place] || 0)); return { seen, all: kinds.length, known: kinds.slice(0, many).map((one) => named(world, place, one)), more: kinds.length - many };
};
const starsSeen = (world, date) => [...new Set([...Object.keys(ageOf(world).stars), ...coloniesOf(world, date).map((one) => starOf(one.place))])].filter((star) => star && star !== "sun" && beenOn(world, star, date));
/** The book of life: every world on which he knows of something alive, the last one reached first: [{ place, name, on, all, known, more }]. */
export const bookOf = (world, date) => starsSeen(world, date).flatMap((star) => { const on = beenOn(world, star, date); return worldsRound(star).filter(({ key }) => livingOn(key).level).map(({ key, name }) => ({ place: key, name, on, ...knownOn(world, key, date) })); }).sort((a, b) => (a.on < b.on ? 1 : a.on > b.on ? -1 : b.known.length - a.known.length));

/** What he calls one of them; "" gives it its first name back. */
export const withLifeName = (world, place, id, name, when) => {
  const { kinds } = livingOn(place), kind = kinds.find((one) => one.id === id); if (!kind || !knownOn(world, place, when.date).known.some((one) => one.id === id)) return { world, problem: "Nobody has found that yet." };
  const said = clean(name, 40), key = `${place}/${id}`; return { world: withAgeOn(world, when.date, (age) => { const { [key]: _was, ...names } = age.life?.names || {}; return { life: { ...age.life, names: said && said !== kind.name ? { ...names, [key]: said } : names } }; }) };
};

// --- Its days (parts.js) --------------------------------------------------------------------------------------------------------------------------------------
const monthAfter = (day) => { const [year, month] = day.split("-").map(Number); return month === 12 ? `${year + 1}-01-01` : `${day.slice(0, 5)}${String(month + 1).padStart(2, "0")}-01`; }, monthsIn = (from, to) => (Number(to.slice(0, 4)) - Number(from.slice(0, 4))) * 12 + Number(to.slice(5, 7)) - Number(from.slice(5, 7));
// The worlds of other stars where people of his live, and since when.
const livedOn = (world, date) => { const all = new Map(); for (const one of coloniesOf(world, date)) if (starOf(one.place) && one.people > 0 && !leftWith(world, one.id) && !(all.get(one.place) <= one.since)) all.set(one.place, one.since); return all; };
export const lifePart = Object.freeze({
  key: "life",
  nextDay: (age, from) => (age.colonies.some((one) => starOf(one?.place)) ? monthAfter(from) : ""),
  onDay: (world, day, { from, player }) => {
    const rows = [], found = {}; let days = 0; const every = ruleNumber(world, "o-life-months");
    const more = (kinds) => { for (const kind of kinds) days += ruleNumber(world, kind.use ? "o-life-use" : "o-life-days"); };
    // (A star is reached by the ships, or by a colony that begins, which stand before this in the list of parts: so on this very day.)
    for (const star of starsSeen(world, day)) if (beenOn(world, star, day) > from) for (const { key } of worldsRound(star)) { const its = livingOn(key), { kinds } = its, orbit = seenFrom(world, its); more(kinds.slice(0, orbit)); if (orbit && !rows.length && !lifeRow(world).first) rows.push({ on: day, what: "alive", id: key, place: key, says: `Something lives on ${starWorld(key).name}: the first life anybody has found away from the Earth` }); }
    const first = rows.length ? day : "";
    if (day.endsWith("-01")) for (const [place, since] of livedOn(world, day)) {
      const its = livingOn(place), { kinds } = its, had = Math.max(seenFrom(world, its), lifeRow(world).found[place] || 0), months = monthsIn(since, day); if (had >= kinds.length || !months || months % Math.max(1, Math.round(every))) continue;
      const kind = kinds[had]; found[place] = had + 1; more([kind]);
      if (kind.use) rows.push({ on: day, what: "alive", id: `${place}/${kind.id}`, place, says: `Your people on ${starWorld(place).name} found something of use, the ${kind.name.toLowerCase()}. ${USES[kind.use]}` });
    }
    if (!days) return { world };
    const next = withAge(withStudy(world, player, days, day), (age) => ({ ...(first || Object.keys(found).length ? { life: { ...age.life, ...(first ? { first } : {}), ...(Object.keys(found).length ? { found: { ...age.life?.found, ...found } } : {}) } } : {}), ...(rows.length ? told(age, ...rows) : {}) }));
    return { world: next, happened: rows };
  },
  moved: (was, now) => Object.entries({ ...was.life?.names, ...now.life?.names }).filter(([key]) => (was.life?.names?.[key] || "") !== (now.life?.names?.[key] || "")).map(([key]) => { const [place, id] = key.split("/"), kind = livingOn(place).kinds.find((one) => one.id === Number(id)); return `The ${kind?.name.toLowerCase()} is called ${now.life?.names?.[key] || kind?.name}`; }),
});
