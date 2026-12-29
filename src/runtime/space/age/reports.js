/*! Open Historia — what each of his places reports after a skip of space © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// One report for a whole planet, one for a whole star, one for a region of the galaxy further out, and never one event after another (HazePURPLEx, 2026-12-27).
// Each is read off his space as it stood before and as it stands now, so it is the same for a month and for ten years:
//
//   { key, name, says, more, bad, go }
//      key    the place ("mars"), the star ("tau-ceti") or the region ("r12"); "" for what is of no place (his research, the countries)
//      says   the one thing that matters most there, from its name on: "reports a food shortage"        more   a few words besides, or ""
//      bad    something is wrong there                                                                    go     where it is on the one map (SpaceMap.jsx `at`)
//
// Whoever runs a place may write it instead: `voices` (below). Nothing is told to the AI. Pure.
import { normalizeSpace } from "../atWork.js";
import { placeName } from "../places.js";
import { happened } from "../program.js";
import { AWAY, PEOPLE_DIALS } from "./dials.js";
import { powerOf, starAt } from "./economy.js";
import { regionName, regionsOf } from "./galaxy.js";
import { governorAt, holderOfPost, sectorPost, starPost } from "./governed.js";
import { barsOf, stageOfWorld, WORLD_STAGES } from "./green.js";
import { POWERS } from "./others.js";
import { ageOf } from "./record.js";
import { GOODS_SAID, monthsSaid, runsShort } from "./runsShort.js";
import { coloniesOf, STAGES, stageOf } from "./standing.js";
import { isFar, regionOfStar, starNamed, starOf } from "./stars.js";
import { leftWith } from "./theirs.js";

const count = (value) => Math.round(value).toLocaleString("en-GB"), number = (many, one, more) => (many === 1 ? `one ${one}` : `${count(many)} ${more}`);
const an = (word) => `${/^[aeiou]/i.test(word) ? "an" : "a"} ${word.toLowerCase()}`;
// Whose report a place's news is in.
export const reportKey = (place) => { const star = starOf(place); return !star ? place : isFar(star) && regionOfStar(star) ? `r${regionOfStar(star)}` : star; };
const regionIn = (key) => Number(/^r(\d+)$/.exec(key)?.[1]) || 0;
const nameOf = (world, key) => (regionIn(key) ? regionName(world, regionIn(key)) : key === "orbit" ? "Your station over the Earth" : starNamed(key)?.name || (key === "ceres" ? "Ceres" : placeName(key))); // (One world speaks for the asteroids, as on the map.)
// (A star or a region is no town, however many live at the one home there: it has one.)
const wide = (key) => Boolean(regionIn(key) || starNamed(key));
const goTo = (key) => (regionIn(key) ? { region: regionIn(key) } : starNamed(key) ? { star: key } : { place: key });

// All that is his at each key on a day: { homes, bases, people, worlds: [place] }.
const standing = (world, date) => {
  const all = new Map(), at = (key) => { if (!all.has(key)) all.set(key, { homes: [], bases: [], people: 0 }); return all.get(key); };
  for (const one of coloniesOf(world, date)) if (!leftWith(world, one.id)) { const own = at(reportKey(one.place)); own.homes.push(one); own.people += one.people; }
  for (const one of normalizeSpace(world?.hisSpace).bases) if (one.since <= date && !(one.closed && one.closed <= date) && !one.colony) { const own = at(reportKey(one.place)); own.bases.push(one); own.people += one.people || 0; }
  return all;
};
// Who has left him since: colonies by name, or the whole region (theirs.js).
const goneSince = (before, after, date, key) => (leftWith(after, key) ? (leftWith(before, key) ? [] : [""]) : coloniesOf(after, date).filter((one) => reportKey(one.place) === key && leftWith(after, one.id) && !leftWith(before, one.id)).map(({ name }) => name));
const greenest = (world, places, date) => Math.max(0, ...places.map((place) => WORLD_STAGES.indexOf(stageOfWorld(barsOf(world, place, date)))));
const GREENER = Object.freeze({ thin: "has air you can almost breathe", rain: "has rain now", green: "is green now", earth: "is a second Earth now" });

// What matters at one place, the most pressing first; the first that is so is what it reports. Each: (here) => { says, bad } or null.
const HEADS = [
  ({ now }) => (now.homes.some((one) => one.hungry > PEOPLE_DIALS.dies) ? { says: "reports a famine: people are dying of hunger", bad: true } : null),
  ({ now, short }) => { const food = short.find(({ line, out }) => out && line === "people"); return food ? { says: now.homes.some((one) => one.hungry > PEOPLE_DIALS.leaves) ? "reports a food shortage, and people are leaving" : "reports a food shortage", bad: true } : null; },
  ({ short }) => { const out = short.filter((one) => one.out); return out.length ? { says: `reports a shortage of ${out.map(({ line }) => GOODS_SAID[line]).join(" and ")}`, bad: true } : null; },
  ({ gone }) => (gone.length ? { says: gone[0] ? `reports that ${some(gone)} ${gone.length === 1 ? "has left you and rules itself" : "have left you and rule themselves"} now` : "has left you and rules itself now", bad: true } : null),
  ({ short }) => (short.length ? { says: `reports ${GOODS_SAID[short[0].line]} for ${short[0].months < 1 ? "" : "only "}${monthsSaid(short[0].months)}`, bad: true } : null),
  ({ was, now, key, greener }) => (greener && !regionIn(key) ? { says: starNamed(key) ? `has a world that ${GREENER[greener]}` : GREENER[greener], good: Boolean(was || now) } : null),
  ({ was, now, key }) => { const big = biggest(now.homes), had = biggest(was?.homes || []); return big > had && now.homes.length && big > 0 ? { says: now.homes.length > 1 || wide(key) ? `has ${an(STAGES[big].name)} now` : `is ${an(STAGES[big].name)} now` } : null; },
  ({ share, had }) => (share >= 1 && had < 1 ? { says: "is full: every world worth living on has people of yours on it" } : share && !had ? { says: "has its first people" } : null),
  ({ gate }) => (gate ? { says: "has its star gate open" } : null),
  ({ was, now, key }) => (!was?.homes.length && now.homes.length ? { says: wide(key) ? "has a colony of yours now" : "is a colony of yours now" } : !was && now.bases.length ? { says: "has people of yours on it now" } : null),
  ({ seen }) => (seen ? { says: "has had its first ship of yours" } : null),
  ({ dark }) => (dark ? { says: "reports too little power, and grows slowly", bad: true } : null),
  ({ now, found }) => (found && !now.homes.length ? { says: "reports what your ships found there" } : null),
  ({ was, now }) => (was && now.people > was.people * 1.02 ? { says: "reports that all is well" } : null),
  ({ share, had }) => (share > had + 0.02 ? { says: "reports that all is well" } : null),
  ({ was, now }) => (was && now.people < was.people * 0.98 ? { says: "reports fewer people than before", bad: true } : null),
  ({ built }) => (built ? { says: "reports that all is well" } : null),
];
const biggest = (homes) => Math.max(-1, ...homes.map((one) => STAGES.indexOf(stageOf(one.people))));
const besides = ({ was, now, built, found, share, had, key, by }) => [
  by ? `From ${by}` : "",
  regionIn(key) && share >= 0.01 ? `${Math.round(share * 100)}% full${Math.round(had * 100) < Math.round(share * 100) ? `, from ${Math.round(had * 100)}%` : ""}` : "",
  now.people ? `${count(now.people)} people${was && now.people !== was.people ? `, ${count(Math.abs(now.people - was.people))} ${now.people > was.people ? "more" : "fewer"}` : ""}` : "",
  was?.homes.length && now.homes.length > was.homes.length ? number(now.homes.length - was.homes.length, "new colony", "new colonies") : "", built ? number(built, "new district", "new districts") : "", found,
].filter(Boolean).map((one) => `${one.replace(/\.$/, "")}.`).map((one) => one[0].toUpperCase() + one.slice(1)).join(" ");

// Who sends it: whoever governs the place (governed.js), and nobody where nobody does.
const senderOf = (world, key) => { const one = starNamed(key) || regionIn(key) ? holderOfPost(world, regionIn(key) ? sectorPost(regionIn(key)) : starPost(key)) : governorAt(world, key); return !one ? "" : one.ai ? "the AI that governs it" : one.name; };
// Whoever speaks for a place in place of all this: [(world, key, { was, from, to }) => { says, more, bad } | null]. A governor's own report goes here.
export const voices = [];

export const reportsOf = (before, after, { from = "", to = "", ofAge = [] } = {}) => {
  const had = standing(before, from), has = standing(after, to), short = runsShort(after, to), regions = new Map(regionsOf(after).map((one) => [`r${one.n}`, one.share])), wereRegions = new Map(regionsOf(before).map((one) => [`r${one.n}`, one.share]));
  const finds = new Map(); for (const row of happened(after, from, to)) if (row.find && !["back", "launched"].includes(row.what)) finds.set(reportKey(row.place), row.find);
  const stars = ageOf(after).stars, within = (day) => Boolean(day) && day > from && day <= to, keyOf = (star) => (star === "sun" ? "" : isFar(star) && regionOfStar(star) ? `r${regionOfStar(star)}` : star);
  const visited = Object.keys(stars).filter((star) => within(stars[star].seen)).map(keyOf).filter(Boolean), gates = Object.keys(stars).filter((star) => star !== "sun" && within(stars[star].gate)).map(keyOf);
  const worlds = new Map(); for (const place of Object.keys(ageOf(after).worlds)) worlds.set(reportKey(place), [...(worlds.get(reportKey(place)) || []), place]);
  const rows = [...new Set([...has.keys(), ...had.keys(), ...regions.keys(), ...finds.keys(), ...visited, ...gates, ...worlds.keys()])].map((key) => {
    const was = had.get(key) || null, now = has.get(key) || { homes: [], bases: [], people: 0 }, places = worlds.get(key) || [], green = places.length ? greenest(after, places, to) : 0;
    const here = {
      key, was, now, gone: goneSince(before, after, to, key), by: senderOf(after, key), short: short.filter((one) => now.homes.some(({ place }) => one.stars.includes(starAt(place)))), greener: green > (places.length ? greenest(before, places, from) : 0) ? WORLD_STAGES[green].key : "",
      share: regions.get(key) || 0, had: wereRegions.get(key) || 0, gate: gates.includes(key), seen: visited.includes(key), found: finds.get(key) || "",
      dark: now.homes.some((one) => stageOf(one.people) !== STAGES[0] && powerOf(after, one, to) < 0.9), built: now.homes.reduce((sum, one) => sum + one.plots.filter(({ on }) => within(on)).length, 0),
    };
    const own = voices.reduce((said, voice) => said || voice(after, key, { was: before, from, to }), null), head = own || HEADS.reduce((said, one) => said || one(here), null); if (!head) return null;
    return { key, name: nameOf(after, key), says: head.says, more: own ? own.more || "" : besides(here), ...(head.bad ? { bad: true } : {}), go: goTo(key), size: (head.bad ? (here.short.length ? 2e15 : 1e15) : 0) + now.people + (here.share || 0) * 1e12 };
  }).filter(Boolean).sort((a, b) => b.size - a.size);
  const kept = rows.slice(0, AWAY.reports).map(({ size: _size, ...row }) => row), rest = rows.slice(AWAY.reports), left = rest.length;
  return [...kept, ...(left ? [{ key: "", name: number(left, "other place", "other places"), says: rest.some(({ bad }) => bad) ? "report something wrong as well" : left === 1 ? "has nothing wrong" : "have nothing wrong", more: "", go: { level: 4 } }] : []), ...elsewhere(ofAge)];
};
// What is of no place, a line for each: what he found, what the countries did, and what came about among each people that isn't from the Earth (governments.js, throneHurn.js), the newest first.
const some = (all, most = 3) => (all.length > most ? `${all.slice(0, most).join(", ")} and ${all.length - most} more` : all.length > 1 ? `${all.slice(0, -1).join(", ")} and ${all.at(-1)}` : all[0]);
const elsewhere = (rows) => {
  const found = rows.filter(({ what }) => what === "found").map(({ id }) => id), countries = [...new Set(rows.filter(({ what }) => what === "country").map(({ id }) => id))];
  const news = new Map(); for (const { what, id, says } of rows) if (["rule", "hurn"].includes(what) && POWERS[id]) news.set(id, [says, ...(news.get(id) || [])]);
  return [
    ...[...news].map(([id, [last, ...rest]]) => ({ key: "", name: POWERS[id].name, says: `send news: ${last}`, more: rest.slice(0, 2).map((one) => `${one}.`).join(" "), go: { people: id } })),
    ...(found.length ? [{ key: "", name: "Your research", says: `has found ${some(found.reverse())}`, more: "", go: { page: "research" } }] : []),
    ...(countries.length ? [{ key: "", name: "The Earth's countries", says: `came further in space: ${some(countries)}`, more: "", go: { page: "countries" } }] : []),
  ];
};
// As one line of words.
export const reportSaid = ({ name, says, more }) => `${name} ${says}.${more ? ` ${more}` : ""}`;
