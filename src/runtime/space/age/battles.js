/*! Open Historia — battles in space, as they are kept, and one that nobody flies © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// A battle has sides, and each of them is a party (parties.js): nothing here knows who is good, and the player's is one side like the other. Flown by his own hand it is worked out shot by shot
// (Game/Space/fly/battle), and otherwise here, by the same ships (battleKinds.js). Either way it is written down once, as it ends: one he leaves half way never happened.
//
//   age.battles  [{ id, on, at: { world, star }, sides: [{ party, name, ships, fleet, vessel }], for: { what: "job" | "raid" | "war" | "self", id }, won, beside (whose fleet he fought with, where it wasn't his own), how, flew, downed: [{ party, ship, many, vessel }], hit, money }]
//     sides    one row for each fleet that was there, and one for the ship he flew himself (`vessel`)       won     a party, or "" where he was beaten and nobody of his was left
//     how      "won" | "fled" (they ran) | "beaten" (his own ship went down)                                 flew    he was in it himself
//     downed   `vessel`: which ship of age.vessels it was, where somebody paid for just that one (hunted.js)
//     share    { credits, gear: [names] }: what his fleets brought home of what pirates left behind, where he wasn't there to take it himself (loot.js)
//     hit      { hard: 0 to 100, where: ["bridge" | "guns" | "engines" | "middle"] }: his own ship            money   what he had from it, in thousandths of a credit
//
// His beaten warships drop out, and are back in their fleet once they are mended. He never dies: with his own ship down he wakes at the nearest place that lets him in, and only what was in his hold is
// gone. What a battle is about (a raid, their base) is whoever's it is: pirates.js, farPirates.js, bands.js. Nothing is told to the AI. Pure.
import { addGameDays } from "../../gameDates.js";
import { ruleNumber } from "../../rules/numbers.js";
import { KINDS } from "../battleKinds.js";
import { METRES } from "../shipSizes.js";
import { added, fleetsOf } from "./aloft.js";
import { withCreditsFor } from "./credits.js";
import { sameDice } from "./galaxyShape.js";
import { himOn, withHisDays } from "./him.js";
import { withJobLost } from "./jobs.js";
import { knows } from "./knows.js";
import { dropsLoot, withShare } from "./loot.js";
import { leadsBy } from "./named.js";
import { partyRead, partyThinks, placesOf, YOU } from "./parties.js";
import { fliesRound } from "./pilot.js";
import { shipWithHim } from "./shipStays.js";
import { spacePower } from "../../powerSpace.js";
import { ageOf, newAgeId, withAge, withAgeOn } from "./record.js";
import { lightYears, starOf } from "./stars.js";

const list = (value) => (Array.isArray(value) ? value : []), SUN = "sun", KEPT = 100;
export const starAt = (place) => starOf(place) || SUN;

// --- How strong a side is -----------------------------------------------------------------------------------------------------------------------------------
export const WARSHIPS = Object.freeze(["cruiser", "flagship"]);
export const warshipsIn = (ships) => Object.fromEntries(WARSHIPS.filter((kind) => ships?.[kind] > 0).map((kind) => [kind, ships[kind]]));
/** How much more harm fleets do that he fights beside, for a power of his that leads (powerSpace.js): 1 without one. */
export const ledByHim = (world) => (spacePower(world, "lead") ? 1 + ruleNumber(world, "h-lead") / 100 : 1);
/** The warships of some fleets of his as they come to a battle, with the fighters their Cruisers bring: { ships, guns, shield }. `guns`, `shield`: how much stronger they are for what he has found, and for who leads them. `beside`: he fights with them himself. */
export const forceOf = (world, fleets, date, { beside = false } = {}) => {
  const ships = fleets.reduce((all, one) => added(all, warshipsIn(one.ships)), {}), fighters = (ships.cruiser || 0) * ruleNumber(world, "b-fighters"), leads = Math.max(beside && fleets.length ? ledByHim(world) : 1, ...fleets.map((one) => leadsBy(world, one, "war")));
  return { ships: { ...ships, ...(fighters ? { fighter: fighters } : {}) }, ...foundOf(world, date, leads) };
};
export const foundOf = (world, date, leads = 1) => ({ guns: leads * (1 + (knows(world, "Star Lances", date) ? ruleNumber(world, "b-lances") / 100 : 0)), shield: 1 + (knows(world, "Shields", date) ? ruleNumber(world, "b-shields") / 100 : 0) });
/** What stands on guard at a place: { turret, drone }, how many of each. */
export const guardsOf = (world) => Object.fromEntries([["turret", "b-turrets"], ["drone", "b-drones"]].map(([kind, id]) => [kind, Math.round(ruleNumber(world, id))]).filter(([, many]) => many > 0));
/** What a side weighs in a battle that nobody flies. (A shield is a third of what a ship holds.) */
export const worthOf = ({ ships, guns = 1, shield = 1 }) => Object.entries(ships || {}).reduce((sum, [kind, many]) => sum + many * (KINDS[kind]?.worth || 0), 0) * Math.sqrt(guns * (1 + (shield - 1) / 3));
/** A band of so much strength: { ships, lead }. More than half of it is in its large ships, and the largest of them leads it. */
export const bandOf = (strength) => {
  const ships = {}; let left = Math.max(1, Math.round(strength)), large = Math.floor(left * 0.6); const take = (kind, most) => { const many = Math.min(most, Math.floor(large / KINDS[kind].worth)); if (many > 0) { ships[kind] = many; large -= many * KINDS[kind].worth; left -= many * KINDS[kind].worth; } };
  take("flagship", 1); take("warship", large > 40 ? Math.ceil(large / 22) : 1); take("gunboat", 99); if (left > 0) ships.raider = left;
  return { ships, lead: ["flagship", "warship", "gunboat", "raider"].find((kind) => ships[kind]) };
};
const count = (many) => many.toLocaleString("en-GB");
/** "1 warship and 6 raiders". */
export const forceSaid = (ships) => { const all = ["flagship", "cruiser", "warship", "gunboat", "raider", "fighter", "turret", "drone", "cannon", "sea"].filter((kind) => ships?.[kind] > 0).map((kind) => { const one = KINDS[kind], name = ships[kind] === 1 ? one.name : one.many; return `${count(ships[kind])} ${kind === "cruiser" ? name : name.toLowerCase()}`; }); return all.length > 1 ? `${all.slice(0, -1).join(", ")} and ${all.at(-1)}` : all[0] || ""; };

// --- One that nobody flies ------------------------------------------------------------------------------------------------------------------------------------
const hash = (text) => { let sum = 2166136261; for (const letter of text) sum = Math.imul(sum ^ letter.codePointAt(0), 16777619); return (sum ^ (sum >>> 13)) >>> 0; };
/** Two sides, { party, name, ships, lead, guns, shield, mends }, as battle.js has them: who won and what each lost, in the shape battleOf there gives. The stronger wins, give or take a little luck; `seed`: a text, and the same one gives the same battle. With a power that brings luck (powerSpace.js) it is never against the player. */
export const bySum = (world, sides, seed) => {
  const dice = sameDice(hash(seed)), luck = ruleNumber(world, "b-luck") / 100, lucky = sides[0].party === YOU && Boolean(spacePower(world, "luck")), worth = [worthOf(sides[0]) * (1 + (lucky ? dice() : dice() * 2 - 1) * luck), worthOf(sides[1])], first = worth[0] >= worth[1] ? 0 : 1, share = Math.max(...worth) > 0 ? Math.min(...worth) / Math.max(...worth) : 0;
  const lost = [0, 0]; lost[first] = 1 - Math.sqrt(1 - share * share); lost[1 - first] = 1;
  const out = sides.map((side, n) => {
    const downed = {}; let fled = 0;
    for (const [kind, many] of Object.entries(side.ships)) {
      // (Whoever loses and doesn't mend its ships runs once the one that leads them is down: half of the rest get away.)
      const down = n !== first && KINDS[kind].post ? many : n === first ? Math.min(many, Math.floor(many * lost[n] + dice() * 0.999)) : side.mends || kind === side.lead ? many : Math.min(many, Math.floor(many * 0.5 + dice())); if (down) downed[kind] = down; fled += n === first ? 0 : many - down;
    }
    return { party: side.party, name: side.name, ships: side.ships, downed, fled };
  });
  return { won: sides[first].party, how: out[1 - first].fled ? "fled" : "won", seconds: 0, sides: out, his: 0, hit: { hard: 0, where: [] } };
};
/** What is left of a side of his once his own ship is down fights on by the same sum: the result of the whole of it. (`ran` of a side, by kind: those who had fled by then, or were on their way. They don't come back for it.) */
export const foughtOn = (world, result, sides, seed) => {
  if (result.how !== "beaten") return result;
  const left = sides.map((side, n) => { const { downed, ships, ran = {} } = result.sides[n], still = Object.fromEntries(Object.entries(ships).map(([kind, many]) => [kind, many - (downed[kind] || 0) - (ran[kind] || 0)]).filter(([, many]) => many > 0)); return { ...side, ships: still }; }), any = left.map(({ ships }) => Object.keys(ships).length > 0);
  if (!any[0]) return { ...result, won: "" };
  const rest = any[1] ? bySum(world, left, seed) : { won: sides[0].party, sides: left.map((one) => ({ downed: {}, fled: 0, party: one.party })) };
  return { ...result, won: rest.won, sides: result.sides.map((one, n) => ({ ...one, downed: sums(one.downed, rest.sides[n].downed), fled: one.fled + rest.sides[n].fled })) };
};
const sums = (a, b) => Object.fromEntries([...new Set([...Object.keys(a), ...Object.keys(b)])].map((kind) => [kind, (a[kind] || 0) + (b[kind] || 0)]).filter(([, many]) => many > 0));
// How large a battle can be drawn: past so many ships on a side one stands for several, on both sides alike.
const DRAWN = 110, LARGE = 14;
/** The sides as they are flown, and how many of the real ones each ship there stands for: { sides, each }. */
export const drawnSides = (sides) => {
  const each = Math.max(1, ...sides.map(({ ships }) => Math.max(Object.values(ships).reduce((sum, many) => sum + many, 0) / DRAWN, Object.entries(ships).reduce((sum, [kind, many]) => sum + (KINDS[kind].big ? many : 0), 0) / LARGE))); if (each === 1) return { sides, each };
  return { each, sides: sides.map((side) => ({ ...side, ships: Object.fromEntries(Object.entries(side.ships).map(([kind, many]) => [kind, /* (Each of these stands at a place of its own.) */ KINDS[kind].fixed ? many : Math.max(1, Math.round(many / each))])) })) };
};
/** What came of one so flown, for the real ships. */
export const realResult = (result, sides, each) => (each === 1 ? result : { ...result, sides: result.sides.map((one, n) => ({ ...one, ships: sides[n].ships, downed: Object.fromEntries(Object.entries(one.downed).filter(([kind, many]) => many > 0 && sides[n].ships[kind]).map(([kind, many]) => [kind, Math.min(sides[n].ships[kind], KINDS[kind].fixed ? many : many >= one.ships[kind] ? sides[n].ships[kind] : Math.round(many * each))])), fled: Math.round(one.fled * each), ...(one.ran ? { ran: Object.fromEntries(Object.entries(one.ran).map(([kind, many]) => [kind, Math.round(many * each)])) } : {}) })) });

// --- What a battle is flown by (Game/Space/fly/battle), out of the scenario's Rules & AI page ------------------------------------------------------------------
export const battleRules = (world) => {
  const n = (id) => ruleNumber(world, id);
  return { his: n("b-shots"), lance: n("b-beam") / 100, aim: n("b-aim") / 1000, mendsAfter: Math.max(0.1, n("b-mends")), waits: n("b-waits"), power: 1 + n("b-power") / 100, less: 1 - n("b-less") / 100, faster: 1 + n("b-bastion") / 100,
    posts: { turret: { hull: n("b-turret-holds"), harm: n("b-turret-harm"), reach: (n("b-turret-reach") * 1000) / METRES }, drone: { hull: n("b-drone-holds"), harm: n("b-drone-harm"), keeps: (n("b-drone-far") * 1000) / METRES } } };
};

// --- Written down ------------------------------------------------------------------------------------------------------------------------------------------------
// His warships that were beaten, out of the fleets that were there, the first of them first, and back in them on the day they are mended.
export const withDropped = (world, ids, downed, date) => {
  const left = { ...downed }, on = addGameDays(date, Math.max(1, Math.round(ruleNumber(world, "b-mended")))); if (!WARSHIPS.some((kind) => left[kind] > 0)) return world;
  const fleets = fleetsOf(world).map((fleet) => {
    if (!ids.includes(fleet.id)) return fleet; const out = {}; for (const kind of WARSHIPS) { const many = Math.min(fleet.ships[kind] || 0, left[kind] || 0); if (many > 0) { out[kind] = many; left[kind] -= many; } } if (!Object.keys(out).length) return fleet;
    return { ...fleet, ships: Object.fromEntries(Object.entries(fleet.ships).map(([kind, many]) => [kind, many - (out[kind] || 0)]).filter(([, many]) => many > 0)), joining: [...list(fleet.joining), { on, ships: out }] };
  });
  return withAge(world, () => ({ fleets }));
};
/** Where he wakes once his ship is down: the nearest place that lets him in, from the world he was at. { key ("" the Earth), name }. */
export const wakesAt = (world, from, date, player = "") => {
  const star = starAt(from), far = (place) => (place === from ? 0 : starAt(place) === star ? 0.001 : lightYears(star, starAt(place)) ?? 1e9), lets = ({ owner }) => owner === YOU || !partyRead(owner) || (partyThinks(world, owner, date, player)?.mood ?? 0) >= ruleNumber(world, "b-lets");
  const all = [{ key: "", name: "the Earth", far: far("earth") }, ...placesOf(world, date).filter((one) => one.at.world && lets(one)).map((one) => ({ key: one.id, name: one.name, far: one.at.world === "orbit" ? far("earth") : far(one.at.world) }))];
  return all.sort((a, b) => a.far - b.far)[0];
};
const withWoken = (was, wakes, date) => {
  // (The jobs whose loads he carried are lost with them.)
  const world = [...new Set(list(ageOf(was).pilot?.hold).map(({ job }) => job).filter(Boolean))].reduce((next, id) => withJobLost(next, id, date).world, was), { him } = ageOf(world), had = himOn(world, date), with_ = list(him?.with);
  // (What he had in his hold on that trip is gone, and nothing else of his.)
  const { hold: _hold, at: _at, stays: _stays, ...pilot } = ageOf(world).pilot || {}, next = withAgeOn(world, date, () => ({ pilot, him: wakes.key ? { at: wakes.key, since: date, left: date, due: date, there: true, ...(with_.length ? { with: with_ } : {}) } : null }));
  return had || wakes.key ? withHisDays(next, date) : next;
};
/**
 * A battle that has ended, in the save. `fight`: { what, id, star, place, sides, fleets: [ids], vessel } (bands.js, hunted.js); `result`: as battle.js battleOf and bySum give it; `ship`: the id of the ship he flew, "" where he wasn't there.
 * { world, row, wakes }: the money, his ships that dropped out, where he woke, and whether that cost him what was in his hold (`lost`). What it was about is not done here.
 */
export const withBattle = (world, player, { fight, result, ship = "" }, date) => {
  const [ours, theirs] = result.sides, won = result.won === ours.party, id = newAgeId(world, "battle"), fleets = fleetsOf(world).filter((one) => fight.fleets.includes(one.id));
  const money = won ? Math.round(Object.entries(theirs.downed).reduce((sum, [kind, many]) => sum + many * KINDS[kind].worth, 0) * ruleNumber(world, "b-left") * 1e6) : 0;
  const downed = [ours, theirs].flatMap((side) => Object.entries(side.downed).filter(([, many]) => many > 0).map(([kind, many]) => ({ party: side.party, ship: kind, many, ...(fight.vessel && side === theirs && kind === fight.sides[1].lead ? { vessel: fight.vessel } : {}) })));
  const row = { id, on: date, at: { world: fight.place, star: fight.star }, sides: [...fleets.map((one) => ({ party: ours.party, name: one.name, fleet: one.id, ships: warshipsIn(one.ships) })), ...(ship ? [{ party: YOU, vessel: ship, ships: {} }] : []), { party: theirs.party, name: theirs.name, ships: theirs.ships }], for: { what: fight.what, id: fight.id }, ...(fight.beside ? { beside: ours.party } : {}), won: won ? YOU : result.won, how: result.how, flew: Boolean(ship), ...(downed.length ? { downed } : {}), ...(result.hit.hard ? { hit: result.hit } : {}), ...(money ? { money } : {}) };
  const name = theirs.name === "Pirates" ? "the pirates" : theirs.name;
  let next = withDropped(world, fight.fleets, ours.downed, date); if (money) next = withCreditsFor(next, player, { amount: money, text: `What was left of ${name}, at ${fight.at}`, date }).world;
  // (Nobody of his was there to pick up what drifts about, or he went down before it was over: his fleets bring some of it.)
  if (won && row.sides[0].fleet && (!ship || result.how === "beaten") && !fight.beside && dropsLoot(world, theirs.party)) { const { world: with_, share } = withShare(next, { downed: theirs.downed, base: fight.kind === "base" }, sameDice(hash(`loot ${fight.id} ${date}`)), date); next = with_; if (share) row.share = share; }
  next = withAge(next, ({ battles }) => ({ battles: [...battles, row].slice(-KEPT) }));
  const wakes = ship && result.how === "beaten" ? wakesAt(next, fight.place, date, player) : null;
  return { world: wakes ? withWoken(next, wakes, date) : next, row, wakes: wakes && { ...wakes, lost: list(ageOf(next).pilot?.hold).length > 0 } };
};
/** All a battle brought: what was left of their ships, and what was in their stores where it was their base. */
export const broughtBy = (one) => (one?.money || 0) + (one?.stores || 0);
/** The last fight at a star, or the end of the pirates who lived there: { on, says, brought }, or null. What is told of it is kept as long as any other news. */
export const lastFoughtAt = (world, star, date) => {
  const row = ageOf(world).told.filter((one) => one.says && one.on <= date && ((one.what === "pirates" && one.id === star) || (one.what === "battle" && one.place && starAt(one.place) === star))).at(-1); if (!row) return null;
  return { on: row.on, says: row.says, brought: broughtBy(ageOf(world).battles.find((one) => one.id === row.id || (one.on === row.on && one.at?.star === star && one.won === YOU))) };
};
/** Every battle there was, the newest first. */
export const battlesOf = (world) => [...ageOf(world).battles].reverse();
/** Whether he is at a star in his own ship, or on his way there: a battle there waits for him. */
export const hisAt = (world, star, date) => { if (!ageOf(world).pilot || !shipWithHim(world, date)) return false; const now = himOn(world, date); if (!now || now.state === "coming") return false; const at = fliesRound(world, date); return at ? starAt(at) === star : now.state === "going" && starAt(ageOf(world).colonies.find(({ id }) => id === now.at)?.place || now.at) === star; };

export const battlesPart = Object.freeze({
  key: "battles",
  moved: (was, now) => (was.battles === now.battles ? [] : now.battles.filter((one) => !was.battles.some(({ id }) => id === one.id)).map((one) => `A battle in space, ${one.won === YOU ? "won" : "lost"}`)),
});
