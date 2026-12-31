/*! Open Historia — pirates in the far regions of the galaxy © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// Once no road between his stars takes any time there is nothing left to rob near the Sun (pirates.js). Out in a region of the galaxy there is: what its worlds
// sell has to come together from thousands of stars. So once he holds a few regions, ships that answer nobody are seen in one of them, by the same rules as at home:
// half a year before they take anything, then a load now and then, NEVER A FREIGHTER, AND NOBODY IS HURT. They live in that region, or, where he opened it by a door,
// in one beside it where nobody is. A warship of his in port at any star of the region keeps it safe; those that come to their star fight for it, as at home, and he is warned of a raid a month ahead (bands.js).
//
//   age.farPirates    { since, region, base, warned, next, taken, guarded, took: { money }, found, turned, quiet, beaten }
//      since     the first of the month he first held so many regions       region   which one they rob
//      next      the first of the month they next try for a load            the rest as raids.js has it
//
// There is only ever one band of them out there, and they wait while there is a road near home to rob. All of it comes about on the first of a month, but the day his
// Cruisers reach their base, so a year in one skip and in 365 is the same. All its numbers: PIRATE_DIALS. Nothing is told to the AI. Pure.
import { addGameDays } from "../../gameDates.js";
import { fleetOf, fleetsOf, whereIs } from "./aloft.js";
import { foughtBySum, withAlarm } from "./bands.js";
import { spaceHolds, withCreditsFor, withCreditsPaid } from "./credits.js";
import { PIRATE_DIALS as DIALS } from "./dials.js";
import { ruleNumber } from "../../rules/numbers.js";
import { starAt } from "./battles.js";
import { starsIn } from "./farStars.js";
import { regionBrings, regionName, regionOf, regionsOf } from "./galaxy.js";
import { besideRegion, REGIONS } from "./galaxyShape.js";
import { NOVA_STAR } from "./novaWorld.js";
import { haulOf, longRoads, monthAfter, monthsIn, sumSaid, starSaid } from "./pirates.js";
import { hearsThem, hushAt, isArmed, rookeriesOf } from "./raids.js";
import { withLairs } from "./lairs.js";
import { ageOf, told, withAge } from "./record.js";
import { coloniesOf } from "./standing.js";
import { regionOfStar, starOf } from "./stars.js";
import { leftWith } from "./theirs.js";
import { pickOf } from "./waits.js";
import { isLit } from "./workDone.js";

const FAR = DIALS.far, HOME = regionOfStar("sun"), atStar = (fleet, date) => { if (!isArmed(fleet.ships)) return ""; const now = whereIs(fleet, date); return now.state === "flying" ? "" : starOf(now.from); };
const guardIn = (world, n, date) => fleetsOf(world).find((one) => { const star = atStar(one, date); return star && regionOfStar(star) === n; }) || rookeriesOf(world, date).find(({ star }) => regionOfStar(star) === n) || ageOf(world).weapons.find(({ kind, on, at }) => kind === "shore" && on && on <= date && regionOfStar(at) === n) || hushAt(world, ageOf(world).farPirates?.base, date);
const starsOfHis = (world, date) => new Set(coloniesOf(world, date).map(({ place }) => starOf(place)));
// What he may know of them on a day: null while there is nothing. { region, base (only once it is found), warned, taken, took, guard, star: where a Cruiser is well sent to keep it safe }.
export const farPiratesOn = (world, date) => {
  const { farPirates: now } = ageOf(world); if (!now?.warned || now.warned > date || leftWith(world, `r${now.region}`) || isLit(world, now.region, date)) return null;
  const his = starsOfHis(world, date), stars = starsIn(now.region).map(({ key }) => key);
  const hears = hearsThem(world, date);
  return { region: now.region, base: now.found || hears ? now.base : "", ...(hears && now.next > date && !hushAt(world, now.base, date) && monthsIn(date, now.next) <= ruleNumber(world, "n-dark-months") ? { next: now.next } : {}), warned: now.warned, taken: now.taken || 0, took: now.took || {}, guard: guardIn(world, now.region, date), star: stars.find((key) => his.has(key)) || stars[0] };
};

// Which region they rob: one of those that bring him most, and never the Sun's own. And where they live.
const regionFor = (world, date) => { const all = regionsOf(world).filter(({ n }) => n !== HOME && !leftWith(world, `r${n}`) && !isLit(world, n, date)).sort((a, b) => b.share - a.share || a.n - b.n).slice(0, FAR.of); return all[pickOf(`far region ${date}`, all.length || 1)]?.n || 0; };
const baseFor = (world, n, date) => {
  const { regions } = ageOf(world), beside = regions[n]?.by === "door" ? besideRegion(REGIONS[n - 1]).map((one) => one.n).filter((one) => !regions[one] && one !== HOME && !isLit(world, one, date)) : [], lives = beside[pickOf(`far beside ${date}`, beside.length || 1)] || n;
  const his = starsOfHis(world, date), free = starsIn(lives).map(({ key }) => key).filter((key) => key !== NOVA_STAR.key && !his.has(key)); return free[pickOf(`far base ${date}`, free.length || 1)] || "";
};
const set = (world, change, ...rows) => withAge(world, (age) => ({ farPirates: { ...age.farPirates, ...change }, ...(rows.length ? told(age, ...rows) : {}) }));
const row = (on, id, says, more = {}) => ({ on, what: "pirates", id, ...more, says });

// Their base is taken: that is the end of them. (As pirates.js has it.)
export const takenFar = (world, player, day, { by, fleet = "", burnt = false, eaten = false, more = "" }) => {
  const { farPirates: now } = ageOf(world), haul = haulOf(now.took), said = row(day, now.base, `${by} ${burnt ? "burned" : eaten ? "ate" : "took"} the pirates' base at ${starSaid(now.base)}, and ${sumSaid(haul)} was in its stores. ${regionName(world, now.region)} is safe${more}`, { ...(fleet ? { fleet } : {}), ...(eaten ? { what: "weaponat" } : {}), ...(more ? { brought: more } : {}) });
  const next = withCreditsFor(world, player, { amount: haul, text: `The pirates' stores, at ${starSaid(now.base)}`, date: day }).world;
  return { world: withLairs(withAge(next, (age) => ({ farPirates: { quiet: monthAfter(day, DIALS.quiet), beaten: (now.beaten || 0) + 1 }, ...told(age, said) })), day), row: said };
};
// Warships of his at their star fight for it, found or not.
export const beatenFar = (world, player, day, burnt = "") => {
  const { farPirates: now } = ageOf(world); if (!now?.base) return null; if (burnt) return takenFar(world, player, day, { by: burnt, burnt: true });
  const nest = rookeriesOf(world, day).find(({ star }) => star === now.base); return nest ? takenFar(world, player, day, { by: nest.name, fleet: nest.id }) : foughtBySum(world, player, "farPirates", "base", day);
};
// They try for a load: { world, row }. It is what the region brings him in so many months, and never more than he has.
const raided = (world, player, day) => {
  const { farPirates: now } = ageOf(world), after = { next: monthAfter(day, FAR.every + pickOf(`far raid ${day}`, FAR.more + 1)) }, name = regionName(world, now.region), guard = guardIn(world, now.region, day);
  if (hushAt(world, now.base, day)) return { world: set(world, { ...after, meet: undefined }) };
  const fought = foughtBySum(world, player, "farPirates", "raid", day); if (fought) return { ...fought, world: set(fought.world, after) };
  if (now.meet) return raided(set(world, { meet: undefined }), player, day);
  if (guard) { if (now.turned) return { world: set(world, after) }; const said = row(day, `r${now.region}`, `Pirates saw ${guard.name} in ${name}, and turned back`); return { world: set(world, { ...after, turned: day }, said), row: said }; }
  const holds = spaceHolds(world, player), made = Math.round(FAR.months * regionBrings(world, regionOf(world, now.region), day)), lost = Number.isFinite(holds) && holds !== null ? Math.min(made, Math.max(0, Math.floor(holds))) : made; if (!(lost > 0)) return { world: set(world, after) };
  const said = row(day, `r${now.region}`, `Pirates took a load on its way through ${name}, worth ${sumSaid(lost)}. Nobody was hurt`), paid = withCreditsPaid(world, player, { amount: lost, text: `A load from ${name}, taken by pirates`, date: day }).world;
  return { world: set(paid, { ...after, taken: (now.taken || 0) + 1, took: { money: (now.took?.money || 0) + lost } }, said), row: said };
};

export const farPiratesPart = Object.freeze({
  key: "farPirates",
  nextDay: ({ farPirates: now, regions, fleets, weapons }, from) => {
    // (His warships at their star already: the day after he gave the word, however long the skip.)
    if (now?.base && weapons.some(({ kind, at, on, leg }) => kind === "rookery" && on && !leg && at === now.base)) return addGameDays(from, 1);
    if (now?.base && fleets.map(fleetOf).some((one) => atStar(one, from) === now.base)) return addGameDays(from, 1);
    return now || Object.keys(regions).length >= FAR.regions ? monthAfter(from) : "";
  },
  onDay: (world, day, { player }) => {
    const end = beatenFar(world, player, day); if (end) return { world: end.world, happened: [end.row] };
    const was = ageOf(world).farPirates; if (!day.endsWith("-01") || was?.quiet > day || (!was && Object.keys(ageOf(world).regions).length < FAR.regions)) return { world };
    // (A region that rules itself now is no longer his to rob, and one that the Lighthouse shines on is no place to hide: they go too, and it begins again elsewhere.)
    if (!was?.since || (was.region && (leftWith(world, `r${was.region}`) || isLit(world, was.region, day)))) return { world: withAge(world, () => ({ farPirates: { since: day, ...(was?.beaten ? { beaten: was.beaten } : {}) } })) };
    const happened = []; let next = world; const now = () => ageOf(next).farPirates, tell = (change, id, says) => { const said = row(day, id, says); next = set(next, change, said); happened.push(said); };
    if (!now().warned) {
      if (monthsIn(now().since, day) < DIALS.seen) return { world };
      const region = regionFor(next, day), base = region && baseFor(next, region, day); if (!base) return { world };
      tell({ warned: day, region, base, next: monthAfter(day, DIALS.warned) }, `r${region}`, `Ships that answer nobody were seen in ${regionName(next, region)}. A Cruiser in port at any star there keeps it safe`);
      return { world: next, happened };
    }
    if (guardIn(next, now().region, day)) next = set(next, { guarded: (now().guarded || 0) + 1 });
    if (now().next <= day && !longRoads(next, day).length) { const raid = raided(next, player, day); next = raid.world; if (raid.row) happened.push(raid.row); }
    // (The first of the month before the next: he is asked, where nobody of his is there.)
    if (now().next === monthAfter(day) && !now().meet && !longRoads(next, day).length && !guardIn(next, now().region, day)) {
      const star = coloniesOf(next, day).map(({ place }) => starAt(place)).find((one) => regionOfStar(one) === now().region), alarm = star ? withAlarm(next, player, "farPirates", { star, by: now().next, where: `your loads in ${regionName(next, now().region)}` }, day) : { world: next }; next = alarm.world; if (alarm.row) happened.push(alarm.row);
    }
    if (!now().found && ((now().taken || 0) >= FAR.taken || (now().guarded || 0) >= DIALS.guarded)) tell({ found: day }, now().base, `It is known where the pirates live: at ${starSaid(now().base)}. Beat them there, and that is the end of them`);
    return { world: next, happened };
  },
});
