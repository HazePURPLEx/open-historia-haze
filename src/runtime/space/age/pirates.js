/*! Open Historia — pirates on the long roads between his stars © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// Once loads of his have gone between two stars for half a year, somebody wants them. First ships that answer nobody are seen on the road, half a year before
// they stop anything. Then, now and then, they take a load: of a route (economy.js) what it carried that month, of a fleet that trades what it earns in one.
// NEVER A FREIGHTER, AND NOBODY IS HURT. A road with a warship of his in port at either star, or in the very fleet, is safe: they turn back. One that nobody guards he is warned of a month ahead, and whoever he
// sends then fights them for it (bands.js). A gate, a door or a
// wormhole at both ends is no road at all (and then farPirates.js has those in the regions further out). After a while it is known where they live, and his warships fight for it there (bands.js): won, he has twice what they took, and
// hears of no others for five years (PIRATE_DIALS.quiet). Nothing else ends it, and nothing hurries him.
//
// How it is kept: raids.js. All its numbers: PIRATE_DIALS. All of it comes about on the first of a month, but the day his Cruisers reach their base, so a year
// in one skip and in 365 is the same. Nothing is told to the AI. Pure.
import { credited } from "../coins.js";
import { addGameDays } from "../../gameDates.js";
import { fleetOf, fleetsOf, whereIs } from "./aloft.js";
import { foughtBySum, withAlarm } from "./bands.js";
import { spaceHolds, withCreditsFor, withCreditsPaid } from "./credits.js";
import { ECONOMY_DIALS, PIRATE_DIALS as DIALS } from "./dials.js";
import { daysBetween, lineStage, routesOf, starAt } from "./economy.js";
import { starsIn } from "./farStars.js";
import { fleetPart } from "./fleets.js";
import { ruleNumber } from "../../rules/numbers.js";
import { goodAt, LINES } from "./lines.js";
import { NOVA_STAR } from "./novaWorld.js";
import { guardOf, hearsThem, hushAt, isArmed, rookeriesOf, waitsOn } from "./raids.js";
import { withLairs } from "./lairs.js";
import { ageOf, told, withAge } from "./record.js";
import { placeOf, roadOn } from "./roads.js";
import { coloniesOf } from "./standing.js";
import { lightYears, regionOfStar, isFar, starNamed, starOf, STARS } from "./stars.js";
import { pickOf } from "./waits.js";
import { isLit } from "./workDone.js";

const SUN = "sun", HOME = regionOfStar(SUN), first = (date) => `${date.slice(0, -2)}01`;
export const monthAfter = (date, many = 1) => { let on = first(date); for (let n = 0; n < many; n += 1) on = first(addGameDays(on, 32)); return on; };
const monthsOf = (date) => { const [year, month] = date.split("-"); return Number(year) * 12 + Number(month); };
export const monthsIn = (from, to) => monthsOf(to) - monthsOf(from);
export const starSaid = (key) => (!key || key === SUN ? "the Sun" : starNamed(key)?.name || key);
export const goodSaid = (world, key, date) => { const line = LINES.find((one) => one.key === key); return line ? goodAt(line, lineStage(world, line, date)) : "Goods"; };
const roadSaid = ({ from, to }) => `the road from ${starSaid(from)} to ${starSaid(to)}`;
export const sumSaid = credited((value) => (value >= 1e9 ? `${Number((value / 1e9).toPrecision(3))}bn` : value >= 1e6 ? `${Number((value / 1e6).toPrecision(3))}m` : `${Math.round(value).toLocaleString("en-GB")}`));

// Every road of his that takes time between two stars, on a day: [{ id, from, to, line }] for a route, [{ id, from, to, fleet }] for a fleet that trades.
export const longRoads = (world, date) => [
  ...routesOf(world).filter(({ on, from, to }) => on <= date && daysBetween(world, from, to, date) > 0),
  ...fleetsOf(world).filter(({ order, ships }) => order?.do === "trade" && ships.freighter).flatMap((fleet) => {
    const ends = [fleet.order.from, fleet.order.to].map((key) => placeOf(world, key) || "earth"), [from, to] = ends.map(starAt); if (from === to) return [];
    const road = roadOn(world, ...ends, date); return road && road.arrives > road.leaves ? [{ id: fleet.id, from, to, fleet }] : [];
  }),
];
const farEnd = ({ from, to }) => (to === SUN ? from : to);
// What he may know of them on a day, for the map and the cards: null while there is nothing. { base (only once it is found), warned, taken, took, unsafe: [roads nobody guards], safe: [{ …, guard }] }.
export const piratesOn = (world, date) => {
  const { pirates } = ageOf(world); if (!pirates?.warned || pirates.warned > date || isLit(world, HOME, date)) return null;
  const roads = longRoads(world, date).map((one) => ({ ...one, guard: guardOf(world, one, date) }));
  // (With a Listening Dark he knows where they live from the first, and which load they are after next.)
  const hears = hearsThem(world, date), { next } = pirates;
  return { base: pirates.found || hears ? pirates.base : "", ...(hears && next?.on > date && !hushAt(world, pirates.base, date) && monthsIn(date, next.on) <= ruleNumber(world, "n-dark-months") ? { next } : {}), warned: pirates.warned, taken: pirates.taken || 0, took: pirates.took || {}, unsafe: roads.filter(({ guard }) => !guard), safe: roads.filter(({ guard }) => guard) };
};
export const haulOf = (took) => Math.max(DIALS.least, Math.round(DIALS.back * Object.entries(took || {}).reduce((sum, [key, many]) => sum + (key === "money" ? many : many * ECONOMY_DIALS.load), 0)));

// Where they live: near the end of the road, at a star where nobody of his does.
const baseFor = (world, road, date) => {
  const end = farEnd(road), his = new Set([...coloniesOf(world, date).map(({ place }) => starAt(place)), ...longRoads(world, date).flatMap(({ from, to }) => [from, to])]), all = isFar(end) && regionOfStar(end) !== regionOfStar(SUN) ? starsIn(regionOfStar(end)) : STARS;
  const free = all.map(({ key }) => key).filter((key) => key !== NOVA_STAR.key && !his.has(key)).sort((a, b) => lightYears(end, a) - lightYears(end, b)).slice(0, DIALS.near);
  return free[pickOf(`base ${date} ${end}`, free.length || 1)] || "";
};
const set = (world, change, ...rows) => withAge(world, (age) => ({ pirates: { ...age.pirates, ...change }, ...(rows.length ? told(age, ...rows) : {}) }));
const without = (world, ...keys) => withAge(world, ({ pirates }) => ({ pirates: Object.fromEntries(Object.entries(pirates).filter(([key]) => !keys.includes(key))) }));
const row = (on, id, says, more = {}) => ({ on, what: "pirates", id, ...more, says });

// Their base is taken: that is the end of them. (`by`: whoever did it, `fleet` the first of the fleets that were there; `burnt`: it was the Flare Hook, and no ship; `eaten`: the Maw, and it is told as what a weapon did.)
export const taken = (world, player, day, { by, fleet = "", burnt = false, eaten = false, more = "" }) => {
  const { pirates } = ageOf(world), haul = haulOf(pirates.took), said = row(day, pirates.base, `${by} ${burnt ? "burned" : eaten ? "ate" : "took"} the pirates' base at ${starSaid(pirates.base)}, and ${sumSaid(haul)} was in its stores. The roads are safe${more}`, { ...(fleet ? { fleet } : {}), ...(eaten ? { what: "weaponat" } : {}), ...(more ? { brought: more } : {}) });
  const next = withCreditsFor(world, player, { amount: haul, text: `The pirates' stores, at ${starSaid(pirates.base)}`, date: day }).world;
  return { world: withLairs(withAge(next, (age) => ({ pirates: { quiet: monthAfter(day, DIALS.quiet), beaten: (pirates.beaten || 0) + 1 }, ...told(age, said) })), day), row: said };
};
// Warships of his at their star fight for it, found or not. (A Rookery needs no battle, nor does the Flare Hook.)
export const beaten = (world, player, day, burnt = "") => {
  const { pirates } = ageOf(world); if (!pirates?.base) return null; if (burnt) return taken(world, player, day, { by: burnt, burnt: true });
  const nest = rookeriesOf(world, day).find(({ star }) => star === pirates.base); return nest ? taken(world, player, day, { by: nest.name, fleet: nest.id }) : foughtBySum(world, player, "pirates", "base", day);
};
// What came of the load they were after: { world, row }.
const raided = (world, player, day, roads) => {
  const { pirates } = ageOf(world), { next, got } = pirates; if (!next || next.on > day) return { world };
  const done = without(world, "next", "got", "meet"), road = roads.find(({ id }) => id === next.road) || routesOf(world).find(({ id }) => id === next.road); if (!road || next.on !== day) return { world: done };
  if (got) { const said = row(day, road.id, `Pirates took ${Math.round(got.loads).toLocaleString("en-GB")} loads of ${goodSaid(world, got.line, day).toLowerCase()} on ${roadSaid(road)}. Nobody was hurt`); return { world: set(done, { taken: (pirates.taken || 0) + 1 }, said), row: said }; }
  if (hushAt(world, pirates.base, day)) return { world: done };
  const fought = foughtBySum(world, player, "pirates", "raid", day); if (fought) return fought;
  const guard = guardOf(world, road, day);
  if (guard) { if (pirates.turned) return { world: done }; const said = row(day, road.id, `Pirates saw ${guard.name} at the end of ${roadSaid(road)}, and turned back`); return { world: set(done, { turned: day }, said), row: said }; }
  if (!road.fleet || waitsOn(world, road, day)) return { world: done };
  const holds = spaceHolds(world, player), made = Math.round(fleetPart.month(world, day).find(({ key }) => key === `${road.id}:made`)?.amount || 0), lost = Number.isFinite(holds) && holds !== null ? Math.min(made, Math.max(0, Math.floor(holds))) : made; if (!(lost > 0)) return { world: done };
  const said = row(day, road.id, `Pirates stopped ${road.fleet.name} on ${roadSaid(road)} and took its load, worth ${sumSaid(lost)}. Its ships and crews are safe`);
  const paid = withCreditsPaid(done, player, { amount: lost, text: `A load of ${road.fleet.name}, taken by pirates`, date: day }).world;
  return { world: set(paid, { taken: (pirates.taken || 0) + 1, took: { ...pirates.took, money: (pirates.took?.money || 0) + lost } }, said), row: said };
};

export const piratesPart = Object.freeze({
  key: "pirates",
  nextDay: (age, from) => {
    const { pirates, routes, fleets, weapons } = age;
    // (His warships at their star already: the day after he gave the word, however long the skip.)
    if (pirates?.base && weapons.some(({ kind, at, on, leg }) => kind === "rookery" && on && !leg && at === pirates.base)) return addGameDays(from, 1);
    if (pirates?.base && fleets.map(fleetOf).some((one) => { if (!isArmed(one.ships)) return false; const now = whereIs(one, from); return now.state !== "flying" && starOf(now.from) === pirates.base; })) return addGameDays(from, 1);
    return pirates?.next || routes.length || fleets.some(({ order, ships }) => order?.do === "trade" && ships?.freighter) ? monthAfter(from) : "";
  },
  onDay: (world, day, { player }) => {
    const happened = [], end = beaten(world, player, day); if (end) return { world: end.world, happened: [end.row] };
    if (day !== first(day) || ageOf(world).pirates?.quiet > day) return { world };
    // (With the Lighthouse shining on the Sun's own region there is nowhere left to hide: workDone.js.)
    if (isLit(world, HOME, day)) return { world: ageOf(world).pirates ? withAge(world, () => ({ pirates: null })) : world };
    const roads = longRoads(world, day); if (!roads.length && !ageOf(world).pirates) return { world };
    const raid = ageOf(world).pirates ? raided(world, player, day, roads) : { world }; let next = raid.world; if (raid.row) happened.push(raid.row);
    if (!roads.length) return { world: next, happened };
    const now = () => ageOf(next).pirates || {}, tell = (change, id, says) => { const said = row(day, id, says); next = set(next, change, said); happened.push(said); };
    if (!now().since) next = without(set(next, { since: day }), "quiet");
    if (!now().warned && monthsIn(now().since, day) >= DIALS.seen) {
      const road = roads.find((one) => !guardOf(next, one, day)) || roads[0], base = baseFor(next, road, day);
      if (base) tell({ warned: day, base }, road.id, `Ships that answer nobody were seen on ${roadSaid(road)}. A Cruiser in port at ${starSaid(farEnd(road))} keeps it safe`);
    }
    if (!now().warned) return { world: next, happened };
    if (roads.every((one) => guardOf(next, one, day))) next = set(next, { guarded: (now().guarded || 0) + 1 });
    if (!now().found && ((now().taken || 0) >= DIALS.taken || (now().guarded || 0) >= DIALS.guarded)) tell({ found: day }, now().base, `It is known where the pirates live: at ${starSaid(now().base)}. Beat them there, and that is the end of them`);
    const on = monthAfter(day);
    if (!hushAt(next, now().base, day) && monthsIn(now().warned, on) >= DIALS.warned && pickOf(`raid ${on} ${now().since}`, now().found ? DIALS.found : DIALS.raids) === 0) {
      const road = roads[pickOf(`road ${on}`, roads.length)]; next = set(next, { next: { road: road.id, on } });
      if (!guardOf(next, road, on)) { const alarm = withAlarm(next, player, "pirates", { star: farEnd(road), by: on, where: roadSaid(road) }, day); next = alarm.world; if (alarm.row) happened.push(alarm.row); }
    }
    return { world: next, happened };
  },
});
