/*! Open Historia — wars that play out by themselves © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// Wars happen around him: each is worked out a day at a time from both sides' armed forces, and what one person does can change it
// (docs/integration/THE-PLAN.md, piece 4; HazePURPLEx said yes to it, 2026-12-22). It takes the place of the battlefields
// (runtime/fronts/) in a one-person game, where every country was equally strong, the same war cut into other skips was another
// war, nobody could cross a sea, and an Action that took a place was thrown out.
//
// There is no chance in it, and nothing is worked out "as a skip begins": all a day needs is in the save, so a war comes out the
// same however he skips. EVERY NUMBER IN THE SUMS IS A FIRST GUESS.
//
//   world.wars[].fight  {
//     aims   [first side's, second's]: { do: attack | hold | leave, size, place, into }   `into`: may enter a country with nuclear
//            weapons, which only his own word allows
//     came   [{ who, side, from, size }]   everyone on a side beside the one that leads it, and the day each comes in
//     going  { <region>: { by, km } }      ground being fought over, and how far across it they are
//     gained [day, day]                    when each side last took ground
//     asked  { side, date }                whose government has asked for peace: thirty days of talks, and nobody fights
//     help   [{ side, by, what, thousands, from }]   what came from outside
//     news   [{ date, side, did, who, place, id }]   what happened, for the story, the Wars page and what changed
//     held   [{ lost, of }, …]  how much of each leader's own land the other side holds
//     why    [{ side, what }]   what tips it, the most first
//     aims[0].dug     his own army dug in by itself, for want of strength: it goes on once there is enough
//     woke, chooses   something changed in a war that had gone quiet, and its governments decide again
//     on     the last day worked out }
//
// Where `own` is on a war, the side that attacks is an army of his own (HazePURPLEx said yes to the war plan, 2026-12-22: "your own army
// is the Warlord's path ... send it to help a side, or make it a side of its own"). It is made of what he has sent there and nothing
// else, it has no land and no government, and it can go in anywhere. Ground it takes it holds, and stays whose it was.
//
// Fighters he designed (units.js) bring what they are good at with them, on their row of `help`: how much they count for going forward
// and standing (`go`, `stay` in strengthOf), how far the front goes in a day and how fast a town falls, each by how much of their side
// they are, and how fast they themselves wear. A side with none of them fights as it always did. So does the way a formation of his fights
// (formations.js): more places at once, one place faster, round the back, dug in, or kept back till it is needed.
//
// Who holds a region stays where it is for the whole game (regionOwnershipOverrides, regionSovereigntyOverrides). A war reads its
// two leaders' standing from the country's own sums (countrySums.js) and moves it there: it keeps none of its own.
//
// Pure.
import { fleetsOver, foughtFromAbove, isAtWar, isHushed, isTold, toldToFightOn } from "./space/age/aloft.js";
import { techArms, techAtWork, techInWar } from "./techAtWork.js";
import { statsAtWork } from "./yourStats.js";
import { compareGameDates, diffGameDays, addGameDays, isGameDate } from "./gameDates.js";
import { defendersOf } from "./alliances.js";
import { crisesOf, sumsOf, withSumsAt, withSumsBegun } from "./countrySums.js";
import { armyOf, weightOf, withArmies, worthOf } from "./warForces.js";
import { contractsOf } from "./stateContracts.js";
import { CUT_OFF, goesIn, PLACES, regrouped, reshaped, ROUND, shapeOn, standsIn, THROUGH, waits, wearsIn } from "./formations.js";
import { cityOf, doesIt, HEALS, hiddenOf, holdsOf, paceOf, wearsOf } from "./units.js";
import { kmApart } from "./warLand.js";
import { EFFORT, NEWS_MOST, normalizeFight, sideOf } from "./warFight.js";
import { calmedOn, lessHard } from "./religions/kept.js";
import { normalizeWarOrders } from "./warOrders.js";
import { doorSays } from "./doorsSay.js";
import { cutOff, standing } from "./net/military.js";
import { withThe } from "./withThe.js";

export { EFFORT, normalizeFight };

export const HOME = 1.5;   // defending your own ground
const PACE_KM = 4;         // a day, for each 1 the attacker is ahead by, up to 3
const THRUSTS = 3;         // places attacked at once
const LOSS = 0.35;         // condition a day in a hard, even fight
const MEND = 0.15;         // condition a day got back
const CALL_UP = 0.00004;   // of its people a day, once its own land is being taken, up to one in a hundred
const CALL_UP_MOST = 0.01;
const RAW = 0.25;          // what somebody just called up counts for, beside an ordinary soldier's 1
export const WORN_OUT = 30;       // an army this worn stops attacking till it has mended
export const LATELY = 60;  // ground taken in this many days says who is winning
export const QUIET = 180;  // days with no ground taken: it costs nobody anything till it wakes
const TALKS = 30;          // days from asking for peace to having it
const HIS_WEAR = 2;        // a few of his in the thick of it wear faster than an army that takes turns: about four months
const OWN_WEAR = 1;        // and a whole army of his takes turns, as any other
const FULL_SPEED = 4, SAFE = 1.2, TIRED = 60; // nobody waiting is needed while their side goes forward as fast as it can, is safe by this much where it holds, and those in front are fresher than that
const SENT_HOME = 30;      // what is his comes home by itself when it is this worn
const STRAIT = 400;        // km of sea a country's own islands are still part of it across
// How much of its own land a country has lost, and what that does to its leader each month.
const LAND = [[0.15, "small"], [0.4, "medium"], [0.7, "large"], [1, "huge"]];
// (On its own charter an alliance for security, with no promise in its treaty to fight for each other.)
export const NO_PROMISE = new Set(["sco"]);

const list = (value) => (Array.isArray(value) ? value : []);
const clean = (value) => String(value ?? "").replace(/\s+/g, " ").trim();
const fold = (value) => clean(value).toLowerCase();
const same = (a, b) => Boolean(fold(a)) && fold(a) === fold(b);
const num = (value) => (typeof value === "number" && Number.isFinite(value) ? value : null);
const dayOf = (value) => (isGameDate(clean(value)) ? clean(value) : "");

export const leadsOf = (war) => [clean(war?.sideA?.[0]), clean(war?.sideB?.[0])];
const membersOf = (war) => [list(war?.sideA).map(clean), list(war?.sideB).map(clean)];
export const sideIn = (war, country) => membersOf(war).findIndex((side) => side.some((one) => same(one, country)));
const LIVE = new Set(["active", "ceasefire"]);
export const liveWars = (world) => list(world?.wars).filter((war) => LIVE.has(war?.status));

// --- The land, as the world has it -------------------------------------------------------------------------------------------
const holderOf = (world, id) => world.regionOwnershipOverrides?.[id] || "";
const lawfulOf = (world, id) => world.regionSovereigntyOverrides?.[id] || holderOf(world, id);
// Which regions are lawfully whose, kept for as long as nothing of it changes. (Taking ground in a war changes who holds a region,
// never whose it is: so this is worked out again only where a border has moved.)
const lawful = new WeakMap();
const lawfulMap = (world, land) => {
  const owners = world.regionOwnershipOverrides || {};
  let found = lawful.get(owners);
  if (!found || found.sovereigns !== world.regionSovereigntyOverrides || found.land !== land) {
    const by = new Map();
    for (const id of land.ids) { const name = lawfulOf(world, id); if (name) { if (!by.has(name)) by.set(name, []); by.get(name).push(id); } }
    lawful.set(owners, found = { sovereigns: world.regionSovereigntyOverrides, land, by, homes: new Map() });
  }
  return found;
};
export const capitalOf = (world, land, country) => land.seats.find((seat) => lawfulOf(world, seat.id) === country)?.id || "";
// A country's own land that a war can reach: all that joins up with its capital, its own islands across a strait among it.
// { ids: Set, near(id), capital }
export const homeOf = (world, land, country) => {
  const { by, homes } = lawfulMap(world, land);
  if (homes.has(country)) return homes.get(country);
  const own = by.get(country) || [], mine = new Set(own), groups = [], seen = new Set();
  for (const first of own) {
    if (seen.has(first)) continue;
    const group = [first]; seen.add(first);
    for (let at = 0; at < group.length; at += 1) for (const next of land.at(group[at]).near) if (mine.has(next) && !seen.has(next)) { seen.add(next); group.push(next); }
    groups.push(group);
  }
  const capital = capitalOf(world, land, country) || [...own].sort((a, b) => land.at(b).km - land.at(a).km || (a < b ? -1 : 1))[0] || "";
  const ids = new Set(groups.find((group) => group.includes(capital)) || []), across = new Map();
  const left = groups.filter((group) => !group.includes(capital));
  for (let joined = true; joined && left.length;) {
    joined = false;
    for (const group of [...left]) {
      let best = null;
      for (const a of group) for (const b of ids) { const km = kmApart(land.at(a), land.at(b)); if (!best || km < best.km || (km === best.km && a + b < best.a + best.b)) best = { km, a, b }; }
      if (!best || best.km > STRAIT) continue;
      for (const [a, b] of [[best.a, best.b], [best.b, best.a]]) across.set(a, [...(across.get(a) || []), b]);
      for (const id of group) ids.add(id);
      left.splice(left.indexOf(group), 1); joined = true;
    }
  }
  const home = { ids, capital, near: (id) => (across.has(id) ? [...land.at(id).near, ...across.get(id)] : land.at(id).near) };
  homes.set(country, home);
  return home;
};
// Whether two countries' own land meets.
const meet = (world, land, a, b) => {
  const other = homeOf(world, land, b).ids;
  for (const id of homeOf(world, land, a).ids) if (land.at(id).near.some((next) => other.has(next))) return true;
  return false;
};

// --- How a war stands --------------------------------------------------------------------------------------------------------
// Whose side holds a region: the one its holder is on, 0 or 1; -1 for neither.
const heldBy = (sides, holder) => (sides[0].has(fold(holder)) ? 0 : sides[1].has(fold(holder)) ? 1 : -1);
const sidesOf = (war) => membersOf(war).map((side) => new Set(side.map(fold)));
// How much of each leader's own land the other side holds: [{ lost, of }, …].
export const landLost = (world, land, war) => {
  const sides = sidesOf(war);
  return leadsOf(war).map((lead, side) => { const { ids } = homeOf(world, land, lead); let lost = 0; for (const id of ids) if (heldBy(sides, holderOf(world, id)) === 1 - side) lost += 1; return { lost, of: ids.size }; });
};
// How it goes for a side: who took ground last, and lately. "winning", "losing" or "even".
export const standingOf = (fight, side, date) => {
  const [mine, theirs] = [fight.gained[side], fight.gained[1 - side]];
  const last = [mine, theirs].filter(Boolean).sort(compareGameDates).at(-1);
  if (!last || diffGameDays(last, date) > LATELY || mine === theirs) return "even";
  return last === mine ? "winning" : "losing";
};
const lastMoved = (war, fight) => [...fight.gained, fight.woke, clean(war.startedDate)].filter(isGameDate).sort(compareGameDates).at(-1) || "";
export const isQuiet = (war, date) => { const fight = normalizeFight(war?.fight); return Boolean(fight) && diffGameDays(lastMoved(war, fight), date) > QUIET; };
// Something changed in it: where it had gone quiet, both governments decide again whether to attack.
const woken = (war, fight, date) => ({ ...fight, woke: date, ...(isQuiet({ ...war, fight }, date) ? { chooses: true } : {}) });
// Whether help from outside is there on a day: his own people and machines go home again.
export const isThere = (one, date) => compareGameDates(one.from, date) <= 0 && !(one.to && compareGameDates(one.to, date) <= 0);
// Its army, the better for what he supplies it with (stateContracts.js, a contract for the army) and for the arms he shares with it
// (techAtWork.js), for as long as he does; and only as much of it as he lets move, where its military is his on the Net (net/military.js).
const ARMED = Object.freeze({ small: 2, medium: 5, large: 10, huge: 20 });
// (Never against him: not where his own stand on the other side.)
const armedOf = (world, who, date, against = false) => {
  const force = standing(world, who, armyOf(world, who)), more = (world.deals ? contractsOf(world.deals, date, who).reduce((sum, { state }) => sum + (state.does === "army" ? ARMED[state.size] : 0), 0) : 0) + (world.science?.shared?.length && !against ? techArms(world, who, date) : 0);
  return more ? { ...force, quality: Math.min(100, force.quality + more) } : force;
};
// His own army, as a country's is: what he has sent that is there, in ordinary soldiers, and how worn they are.
export const isOwn = (war, side) => war?.own === true && side === 0;
const isHisForce = (one) => one.side === 0 && Boolean(one.force);
// (As many as there are, for telling it; and what they count for in the fight, in whatever formation they are.)
const sentOf = (row) => row.thousands, goesOf = (row) => (row.guards ? 0 : row.thousands * goesIn(row)), staysOf = (row) => holdsOf(row) * standsIn(row);
export const ownArmy = (fight, date, countsFor = sentOf) => {
  const there = list(fight?.help).filter((one) => isHisForce(one) && isThere(one, date)), size = there.reduce((sum, one) => sum + countsFor(one), 0);
  return { size, quality: 50, reach: 100, condition: size ? there.reduce((sum, one) => sum + countsFor(one) * one.condition, 0) / size : 100, called: 0, people: 0, nuclear: false };
};
// What of a side's strength going forward has something of its own to it, by how much of it that is: 1 where nothing has.
const mixed = (fight, side, date, all, of) => 1 + list(fight.help).filter((one) => one.force?.good && one.side === side && isThere(one, date)).reduce((sum, one) => sum + ((goesOf(one) * one.condition) / 100) * (of(one) - 1), 0) / Math.max(0.001, all);
// How much faster a side goes for what he has discovered (techAtWork.js), by how much of it is his.
const knownPace = (world, fight, side, date, all) => { const his = list(fight.help).filter((one) => one.force && one.side === side && isThere(one, date)); return his.length ? 1 + (techAtWork(world, { date }).pace - 1) * Math.min(1, his.reduce((sum, one) => sum + (goesOf(one) * one.condition) / 100, 0) / Math.max(0.001, all)) : 1; };
const inShape = (fight, side, date, all, shape) => Math.max(0, Math.min(1, list(fight.help).filter((one) => one.side === side && shapeOn(one) === shape && isThere(one, date)).reduce((sum, one) => sum + (goesOf(one) * one.condition) / 100, 0) / Math.max(0.001, all)));
const partThat = (fight, side, date, all, what) => Math.max(0, Math.min(1, mixed(fight, side, date, all, (one) => (doesIt(one, what) ? 2 : 1)) - 1));
// His Cruisers over it that day (space/age/fleets.js), as rows of help beside the others: those told to fight a country count for whoever it is at
// war with, those that guard one for it, and only where it stands. In a war of his own none of them ever counts against him, whoever comes into it. Nothing on Earth reaches them, so they never wear; and they are read afresh each
// day, never kept in the war's record.
export const fromAbove = (world, war, date) => (world?.hisSpace?.age ? membersOf(war).flatMap((names, side) => names.flatMap((country) => fleetsOver(world, country, date).filter((one) => one.do !== "stand" && !(war.own === true && (one.do === "fight" ? 1 - side : side) === 1))
  .map((one) => ({ side: one.do === "fight" ? 1 - side : side, by: "", what: one.name, thousands: one.soldiers / 1000, from: date, his: true, condition: 100, ...(one.do === "guard" ? { guards: true } : {}), force: { kind: "fleet", id: one.id, name: one.name, count: one.cruisers } })))) : []);
const withThose = (fight, above) => (above.length ? { ...fight, help: [...list(fight.help), ...above] } : fight);
// What each side brings to it that day, in ordinary soldiers (thousands), and what it is made of.
export const strengthOf = (world, land, war, date, { lost = landLost(world, land, war), touches = true } = {}) => {
  const fight = withThose(normalizeFight(war.fight), fromAbove(world, war, date)), leads = leadsOf(war);
  // (While a call for peace holds, everybody on both sides puts in a step less for each: religions/kept.js.)
  const calm = calmedOn(world, war.id, date), puts = (part) => (lessHard(part, calm));
  // (An army under a Hush can't fight: space/age/weapons.js.)
  const fights = (force, who) => (world?.hisSpace?.age && isHushed(world, who, date) ? { ...force, size: 0 } : force);
  return [0, 1].map((side) => {
    // (What he has discovered makes his own soldiers and robots count for more, whichever side they stand beside: techAtWork.js.)
    const tech = list(fight.help).some((one) => one.side === side && one.force) ? techAtWork(world, { date }) : null, he = tech ? statsAtWork(world, { date }) : null;
    // (And so does he: all of them for the Warlord he is, and the men for how he leads them: yourStats.js.)
    const armed = (countsFor, row) => countsFor(row) * (row.force ? techInWar(tech, row.force, countsFor === staysOf) * he.ownForces * (row.force.kind === "robots" ? 1 : he.soldiers) : 1);
    const against = list(fight.help).some((one) => one.side !== side && one.force), his = isOwn(war, side), holding = fight.aims[side].do !== "attack", lead = his ? ownArmy(fight, date, holding ? staysOf : goesOf) : fights(armedOf(world, leads[side], date, against), leads[side]);
    // A country attacked at home puts in half of what it has at least, and everything once a tenth of its land is gone.
    const share = puts(his ? 1 : Math.max(EFFORT[fight.aims[side].size], lost[side].lost > lost[side].of / 10 ? EFFORT.huge : fight.aims[1 - side].do === "attack" ? EFFORT.large : 0));
    const friends = fight.came.filter((one) => one.side === side && compareGameDates(one.from, date) <= 0)
      .map((one) => ({ who: one.who, weight: weightOf(fights(armedOf(world, one.who, date, against), one.who), puts(EFFORT[one.size]), !leads.some((who) => meet(world, land, one.who, who))) }));
    const helpers = fight.help.filter((one) => one.side === side && isThere(one, date) && !(his && isHisForce(one))), helped = (countsFor) => helpers.reduce((sum, one) => sum + armed(countsFor, one) * ((one.condition ?? 100) / 100), 0);
    const ownAs = (countsFor) => weightOf(his ? ownArmy(fight, date, (row) => armed(countsFor, row)) : lead, share, !touches && !holding), beside = friends.reduce((sum, one) => sum + one.weight, 0);
    const own = ownAs(holding ? staysOf : goesOf), help = helped(holding ? staysOf : goesOf), go = ownAs(goesOf) + beside + helped(goesOf), stay = ownAs(staysOf) + beside + helped(staysOf);
    return { lead, share, own, friends, help, go, stay, all: holding ? stay : go };
  });
};

// What tips it, the most first: each thing by how much more of it one side has than the other.
const whyOf = (strength, aims) => {
  const [a, b] = strength, by = (what, x, y) => ({ what, side: x >= y ? 0 : 1, by: Math.abs(Math.log(Math.max(0.01, x) / Math.max(0.01, y))) });
  const bare = (one) => Math.max(0.001, one.own), aided = (one, more) => (bare(one) + more) / bare(one);
  const sum = (one) => one.friends.reduce((all, friend) => all + friend.weight, 0);
  return [by("troops", a.lead.size, b.lead.size), by("quality", worthOf(a.lead.quality), worthOf(b.lead.quality)), by("effort", a.share, b.share), by("fresh", a.lead.condition, b.lead.condition),
    by("friends", aided(a, sum(a)), aided(b, sum(b))), by("help", aided(a, a.help), aided(b, b.help)), ...(aims[0].do === "attack" && aims[1].do !== "attack" ? [{ what: "home", side: 1, by: Math.log(HOME) }] : [])]
    .filter((one) => one.by > 0.15).sort((x, y) => y.by - x.by).slice(0, 5).map(({ side, what }) => ({ side, what }));
};

// --- One war begun ----------------------------------------------------------------------------------------------------------
const noted = (fight, row) => ({ ...fight, news: [...fight.news, row].slice(-NEWS_MOST) });
// Who is bound to come to a country's help, each with the day they are there: a neighbour in three days, the rest by how far
// their army can go. One bound to both sides stays out.
const allies = (world, land, war, date, late = 0) => {
  const [attacker, defender] = leadsOf(war), inIt = new Set(membersOf(war).flat().map(fold));
  const bound = (who) => defendersOf(world, who).filter(({ via }) => !(via?.kind === "institution" && NO_PROMISE.has(via.id)));
  // (His own attack, with a woman of his in an army who reaches them: their friends take longer to come, fourDoors.js.)
  const slow = world?.web && (war.own === true || war.his === true) ? doorSays("friendsLater", world, defender) : 0;
  // (And with all Europe his, no member comes to another's side against him: theUnion.js.)
  const alone = (war.own === true || war.his === true) && doorSays("quietIn", world, defender);
  const theirs = new Set(bound(attacker).map(({ ally }) => fold(ally)));
  return bound(defender).filter(({ ally }) => !(alone && doorSays("quietIn", world, ally)) && !inIt.has(fold(ally)) && !theirs.has(fold(ally)) && homeOf(world, land, ally).ids.size).map(({ ally }) => {
    const near = [attacker, defender].some((who) => meet(world, land, ally, who));
    return { who: ally, side: 1, from: addGameDays(date, late + slow + (near ? 3 : 6 + Math.round((100 - armyOf(world, ally).reach) / 10))), size: near ? "large" : "medium" };
  }).filter(({ who }) => armyOf(world, who).size >= 1);
};
const begun = (world, land, war, date, { fresh = true, late = 0 } = {}) => {
  // (Attacked by his own word, a country with nuclear weapons may be entered: nobody else goes into one.)
  const members = membersOf(war), into = war.his === true;
  // One already on when it is first worked out goes on as it stood: attacking if it is new, both holding if it has lasted.
  const attack = fresh || (isGameDate(war.startedDate) && diffGameDays(war.startedDate, date) < QUIET);
  const fight = normalizeFight({
    on: date, aims: [{ do: attack ? "attack" : "hold", size: "large", ...(into ? { into } : {}) }, { do: "hold", size: "medium" }],
    came: [0, 1].flatMap((side) => members[side].slice(1).map((who) => ({ who, side, from: date, size: "medium" }))), news: [],
  });
  let next = leadsOf(war).reduce((all, lead) => withSumsBegun(all, lead, date), world);
  fight.held = landLost(next, land, war);
  if (!fresh) return { world: next, war: { ...war, fight } };
  const called = allies(next, land, war, date, late);
  // Attacked: people stand behind whoever leads them.
  next = withSumsAt(next, leadsOf(war)[1], date, [{ stat: "leader", way: "up", size: "large", kind: "heals", what: `Attacked by ${leadsOf(war)[0]}`, date }, { stat: "unity", way: "up", size: "medium", kind: "heals", what: `Attacked by ${leadsOf(war)[0]}`, date }]);
  return { world: next, war: { ...war, fight: noted({ ...fight, came: [...fight.came, ...called] }, { date, side: 0, did: "began", who: leadsOf(war)[0] }) } };
};

// --- One day of one war -----------------------------------------------------------------------------------------------------
const ended = (war, date, lost, note) => {
  const { fight, ...rest } = war;
  return { ...rest, status: "ended", endedDate: date, lastUpdatedDate: date, note, outcome: { lost: lost < 0 ? [] : membersOf(war)[lost], dissolved: [], date },
    fight: noted({ ...fight, going: {}, on: date }, { date, side: lost < 0 ? 0 : 1 - lost, did: "ended", who: lost < 0 ? "" : leadsOf(war)[1 - lost] }) };
};
// What of his own is in a war, a day on: worn by the fighting, rested by a quiet day, and home before it is broken. Nobody with a name
// dies and no machine is lost (his choice, war-rework/plan.md, "Can you lose your own forces?").
// (With what he has discovered: techAtWork.js.)
const worn = (world, fight, date, hurt = [0, 0], own = false) => {
  if (!fight.help.some((one) => one.force && !one.to)) return fight;
  const tech = techAtWork(world, { date });
  const home = [], help = fight.help.map((one) => {
    if (!one.force || !isThere(one, date)) return one;
    // (Nobody hits back at those nobody has found yet.)
    const found = diffGameDays(one.from, date) >= hiddenOf(one), hit = found ? (own && isHisForce(one) ? OWN_WEAR : HIS_WEAR) * hurt[one.side] * wearsOf(one) * tech.lasting * wearsIn(one, fight.help, fight.aims[one.side].do !== "attack") : 0;
    const condition = Math.max(0, Math.min(100, one.condition - hit + MEND * tech.recovery + (doesIt(one, "heal") ? HEALS : 0)));
    if (condition >= SENT_HOME) return { ...one, condition };
    home.push({ date, side: one.side, did: "home", who: one.what });
    return { ...one, condition, to: date };
  });
  return home.reduce(noted, { ...fight, help });
};
const mended = (world, war, date) => {
  const fight = war.fight, who = [...leadsOf(war).filter((_, side) => !isOwn(war, side)), ...fight.came.filter((one) => compareGameDates(one.from, date) <= 0).map((one) => one.who)];
  return withArmies(world, Object.fromEntries(who.map((name) => { const force = armyOf(world, name), money = sumsOf(world, name)?.now.money; return [name, { ...force, condition: Math.min(100, force.condition + MEND * (num(money) === null ? 1 : 0.5 + money / 100)) }]; })));
};
// What a war does to a side's country, once a month.
const monthOf = (world, war, side, { lost, of }, date) => {
  const how = standingOf(war.fight, side, date), other = leadsOf(war)[1 - side], months = Math.round(diffGameDays(war.startedDate, date) / 30);
  const down = (stat, size, what) => ({ stat, way: "down", size, kind: "heals", what, date });
  if (lost) return [down("leader", LAND.find(([most]) => lost / of <= most)[1], `${other} holds some of its land`), ...["order", "growth", "safety", "trade"].map((part) => down(part, "medium", "The war at home")), down("unity", "small", "The war at home")];
  // (Every other month: seven months of losing far away bring down a leader who stands where Britain's does.)
  if (months % 2) return [];
  if (how === "losing") return [down("leader", "medium", `Losing the war with ${other}`)];
  return how === "even" && !isQuiet(war, date) ? [down("leader", "small", `The war with ${other} goes nowhere`)] : [];
};
const take = (world, id, holder, owner) => {
  const owners = { ...world.regionOwnershipOverrides, [id]: holder }, sovereigns = { ...world.regionSovereigntyOverrides };
  if (same(holder, owner)) delete sovereigns[id]; else sovereigns[id] = owner;
  // (Where whose land it is has not moved, what was worked out of that stands.)
  const known = same(lawfulOf(world, id), owner) && lawful.get(world.regionOwnershipOverrides);
  if (known) lawful.set(owners, { ...known, sovereigns });
  return { ...world, regionOwnershipOverrides: owners, regionSovereigntyOverrides: sovereigns };
};

export const warDay = (world, land, war, date) => {
  let fight = war.fight;
  const leads = leadsOf(war), sides = sidesOf(war), homes = leads.map((lead) => homeOf(world, land, lead));
  // Everyone who comes in that day.
  for (const one of fight.came) if (one.from === date && !sides[one.side].has(fold(one.who))) {
    const key = one.side ? "sideB" : "sideA";
    war = { ...war, [key]: [...list(war[key]), one.who] }; sides[one.side].add(fold(one.who));
    fight = noted(fight, { date, side: one.side, did: "joined", who: one.who });
  }
  const lost = landLost(world, land, { ...war, fight });
  const over = (side, note) => ({ world, war: ended({ ...war, fight: { ...fight, held: landLost(world, land, war) } }, date, side, note) });
  // One that has been told to leave goes home: what it held is whose it was, and the war is over.
  const leaving = fight.aims.findIndex((aim) => aim.do === "leave");
  if (leaving >= 0) {
    for (const id of homes[1 - leaving].ids) if (heldBy(sides, holderOf(world, id)) === leaving) world = take(world, id, leads[1 - leaving], leads[1 - leaving]);
    fight = noted(fight, { date, side: leaving, did: "left", who: leads[leaving] });
    return over(leaving, `${leads[leaving]} has gone home, and the old border is back`);
  }
  // Talking: nobody fights, armies mend, and on the thirtieth day they have it.
  if (fight.asked) {
    war = { ...war, fight: { ...worn(world, fight, date, [0, 0], war.own), on: date, going: {} } };
    if (diffGameDays(fight.asked.date, date) >= TALKS) return over(fight.asked.side, `${leads[fight.asked.side]} asked for peace, and each side keeps what it holds`);
    return { world: mended(world, war, date), war };
  }
  const holder = (id) => heldBy(sides, holderOf(world, id));
  const nearOf = (side) => (id) => homes[side].near(id);
  const next = [0, 1].map((side) => {
    const found = [];
    for (const at of [1 - side, side]) for (const id of homes[at].ids) if (holder(id) === 1 - side && nearOf(at)(id).some((other) => holder(other) === side)) found.push(id);
    return found;
  });
  const touches = next[0].length > 0 || next[1].length > 0;
  // Woken: a government that only held attacks where its own land is held, or where the war was its own, if it is strong enough.
  if (fight.chooses) {
    const { chooses: _done, ...rest } = fight, w = strengthOf(world, land, { ...war, fight }, date, { lost, touches });
    fight = { ...rest, aims: fight.aims.map((aim, side) => (aim.do === "hold" && (side === 0 || lost[side].lost > 0) && w[side].go > w[1 - side].stay * HOME * 1.1 ? { ...aim, do: "attack" } : aim)) };
  }
  // His own that dug in for want of strength attack again the day what he has above them is enough, by more ships or a new order: nobody
  // told them to hold. (Those on the ground wake it as they come: withOrder.)
  if (war.own && fight.aims[0].do === "hold" && isQuiet({ ...war, fight }, date) && fromAbove(world, war, date).some((one) => one.side === 0 && !one.guards)
    && (fight.aims[0].dug || leadsOf(war).slice(1).some((who) => compareGameDates(toldToFightOn(world, who), addGameDays(lastMoved(war, fight), QUIET)) > 0))) {
    const w = strengthOf(world, land, { ...war, fight }, date, { lost, touches }), { dug: _dug, ...aim } = fight.aims[0];
    if (w[0].go > w[1].stay * HOME * 1.1) fight = { ...fight, woke: date, aims: [{ ...aim, do: "attack" }, fight.aims[1]] };
  }
  // Those of his told to wait go in the day their side isn't going forward at full speed without them, or isn't safe where it holds, or
  // those in front of them are worn: so nobody in reserve is ever a war lost for want of them.
  const waiting = fight.help.filter((one) => isThere(one, date) && waits(one));
  if (waiting.length) {
    const without = strengthOf(world, land, { ...war, fight }, date, { lost, touches }), needs = [0, 1].map((side) => {
      const front = fight.help.filter((one) => one.side === side && one.force?.form && !one.to && !waits(one)), sent = front.reduce((sum, one) => sum + one.thousands, 0);
      return (fight.aims[side].do === "attack" && without[side].go < without[1 - side].stay * HOME * FULL_SPEED) || (fight.aims[1 - side].do === "attack" && without[1 - side].go * SAFE >= without[side].stay * HOME) || (sent > 0 && front.reduce((sum, one) => sum + one.thousands * one.condition, 0) / sent < TIRED);
    });
    fight = { ...fight, help: fight.help.map((one) => (needs[one.side] && waiting.includes(one) ? { ...one, called: date } : one)) };
  }
  // Its own land is being taken: a country calls people up.
  let armies = {};
  const army = (name) => armies[name] || armyOf(world, name);
  for (const side of [0, 1]) {
    const force = army(leads[side]);
    if (!lost[side].lost || force.called >= force.people * CALL_UP_MOST) continue;
    const come = force.people * CALL_UP, size = force.size + come;
    armies[leads[side]] = { ...force, size, called: force.called + come, quality: 50 * Math.sqrt((worthOf(force.quality) * force.size + RAW * come) / size) };
  }
  world = withArmies(world, armies); armies = {};
  const above = fromAbove(world, war, date), whole = withThose(fight, above);
  const strength = strengthOf(world, land, { ...war, fight }, date, { lost, touches });
  const w = strength.map((one) => one.all), going = { ...fight.going }, gained = [...fight.gained], fought = [false, false];
  let news = fight.news;
  for (const side of [0, 1]) {
    const aim = fight.aims[side], own = isOwn(war, side), force = own ? ownArmy(whole, date) : army(leads[side]);
    if (own && !force.size) continue; // nobody of his is there
    const mine = (id) => homes[side].ids.has(id), { go } = strength[side], { stay } = strength[1 - side];
    const back = lost[side].lost > 0 && go > stay * HOME; // one that only defends takes back its own, when it can
    if ((aim.do !== "attack" && !back) || force.condition < WORN_OUT || crisesOf(world, leads[side]).includes("loyalty") || (!own && cutOff(world, leads[side]))) continue;
    const ahead = go / Math.max(0.001, stay * HOME) - 1, pace = mixed(fight, side, date, go, paceOf) * knownPace(world, whole, side, date, go), towns = mixed(fight, side, date, go, cityOf), crossing = touches ? 0 : partThat(fight, side, date, go, "water"), flying = partThat(fight, side, date, go, "fly");
    const [line, spear, pincer] = ["line", "spearhead", "pincer"].map((shape) => inShape(fight, side, date, go, shape));
    // (How much of a place's own neighbours this side has: two of them and it is being gone round, all of them and it is cut off.)
    const round = (id) => { const beside = homes[1 - side].ids.has(id) ? homes[1 - side].near(id) : nearOf(side)(id), ours = beside.filter((other) => holder(other) === side).length; return !beside.some((other) => holder(other) === 1 - side) && ours ? CUT_OFF : ours > 1 ? ROUND : 0; };
    let places = next[side];
    // No ground beside the enemy: a landing on a coast, or over the border of a neighbour that has come in.
    if (!touches) {
      const beside = fight.came.some((one) => one.side === side && compareGameDates(one.from, date) <= 0 && meet(world, land, one.who, leads[side]));
      places = [...homes[0].ids, ...homes[1].ids].filter((id) => holder(id) === 1 - side && (own || land.at(id).coast || (mine(id) && beside)));
    }
    if (aim.do !== "attack") places = places.filter(mine);
    const barred = armyOf(world, leads[1 - side]).nuclear && !aim.into;
    if (barred) places = places.filter(mine);
    if (!places.length || (!touches && ahead <= 0)) continue;
    fought[side] = true;
    const goal = land.at(aim.place) ? aim.place : homes[1 - side].capital, seat = land.at(goal) || land.at(places[0]);
    const ranked = places.map((id) => ({ id, first: id === goal ? 0 : 1, begun: going[id]?.by === side ? 0 : 1, km: kmApart(land.at(id), seat) }))
      .sort((a, b) => a.first - b.first || a.begun - b.begun || a.km - b.km || (a.id < b.id ? -1 : 1));
    const many = touches ? THRUSTS + Math.round(PLACES * line) : 1 + Math.round((THRUSTS - 1) * crossing);
    // (Going round, what is nearly shut in comes first.)
    if (pincer > 0.5) ranked.sort((a, b) => round(b.id) - round(a.id));
    // (A spearhead has on its one place all it would have had on the others.)
    const thrusts = ranked.slice(0, many).map(({ id }, at) => ({ id, by: (1 + crossing) * (at ? 1 - spear : 1 + Math.max(THROUGH, many - 1) * spear) * (pincer ? 1 + round(id) * pincer : 1) })).filter((one) => one.by > 0.001);
    // (Those that fly go for what it is after wherever that is, as fast as there are many of them.)
    if (flying && aim.do === "attack" && !barred && holder(goal) === 1 - side && !thrusts.some((one) => one.id === goal)) thrusts.push({ id: goal, by: flying });
    for (const { id, by } of thrusts) {
      // (Not strong enough to gain ground: it is fought over all the same.)
      const town = land.at(id).town || homes.some((home) => home.capital === id);
      const km = (going[id]?.by === side ? going[id].km : 0) + PACE_KM * Math.max(0, Math.min(3, ahead)) * pace * by * (town ? towns : 1);
      if (km < land.at(id).km) { going[id] = { by: side, km }; continue; }
      delete going[id];
      const freed = mine(id), owner = freed ? leads[side] : leads[1 - side];
      world = take(world, id, leads[side], owner);
      gained[side] = date;
      news = [...news, { date, side, did: freed ? "freed" : "took", who: leads[side], place: land.at(id).name, id, ...(id === homes[1 - side].capital || id === homes[side].capital ? { capital: true } : {}) }];
    }
  }
  fight = { ...fight, on: date, going, gained, why: whyOf(strength, fight.aims), news: news.slice(-NEWS_MOST) };
  const hurts = [0, 0];
  if (fought[0] || fought[1]) for (const side of [0, 1]) {
    const hurt = hurts[side] = LOSS * Math.min(3, Math.sqrt(w[1 - side] / Math.max(0.001, w[side] * (fight.aims[1 - side].do === "attack" ? HOME : 1))));
    for (const name of [...(isOwn(war, side) ? [] : [leads[side]]), ...strength[side].friends.map((one) => one.who)]) { const force = army(name); armies[name] = { ...force, condition: Math.max(0, force.condition - hurt) }; }
  }
  world = withArmies(world, armies);
  fight = worn(world, fight, date, hurts, war.own);
  war = { ...war, fight };
  world = mended(world, war, date);
  // A war that has gone nowhere for six months: whoever was attacking digs in.
  if (fight.aims.some((aim) => aim.do === "attack") && isQuiet(war, date)) war = { ...war, fight: { ...fight, aims: fight.aims.map((aim) => (aim.do === "attack" ? { ...aim, do: "hold", ...(war.own ? { dug: true } : {}) } : aim)), going: {} } };
  const now = landLost(world, land, war), days = diffGameDays(war.startedDate, date);
  war = { ...war, fight: { ...war.fight, held: now } };
  if (days > 0 && days % 30 === 0) for (const side of [0, 1]) world = withSumsAt(world, leads[side], date, monthOf(world, war, side, now[side], date));
  for (const side of [0, 1]) {
    if (strength[side].friends.length) continue; // one with friends beside it isn't beaten while they fight
    if (now[side].of && now[side].lost === now[side].of) return over(side, `${leads[side]} has no land left`);
    if (homes[side].capital && holder(homes[side].capital) === 1 - side && armyOf(world, leads[side]).condition < 40) return over(side, `${leads[side]}'s capital is gone and its army is broken`);
  }
  // Nobody of his is left there, and nothing it took is held: it is over.
  if (war.own && !now[1].lost && !whole.help.some((one) => isHisForce(one) && !one.to)) return over(0, `${leads[0]} has gone home`);
  if (strength[1].friends.length && !now[1].lost && gained[1]) return over(0, `${leads[0]} is thrown out, and it stops at the border`);
  for (const side of [0, 1]) if (crisesOf(world, leads[side]).includes("leader")) return { world, war: { ...war, fight: noted({ ...war.fight, asked: { side, date } }, { date, side, did: "asked", who: leads[side] }) } };
  return { world, war };
};

// --- What the turn's story and his Actions did -------------------------------------------------------------------------------
// Each on its own day (countryDays.js `given.wars`):
//   { do: "row", id, holder, owner }          a region an Action of his took: it is so, and the war goes on from there
//   { do: "record", war }                     a war as the story left its record: begun, joined, held or ended
//   { do: "order", war, side, aim }           what a government tells its army
//   { do: "help", war, side, by, what, thousands }
const withOrder = (world, land, op, date) => {
  if (op.do === "row") return { ...take(world, op.id, op.holder, op.owner), wars: list(world.wars).map((war) => tookIn(world, land, war, op, date)) };
  if (op.do === "march") return marched(world, land, op, date);
  // A formation of his that fights another way, wherever it is: in a war, or on its way to one.
  if (op.do === "shape") {
    // (And it is the last word on it: one he pressed before is taken over.)
    const next = (row) => reshaped(row, op.force.form, date), waiting = list(world.warOrders).filter((one) => !(one.do === "shape" && one.force?.form?.id === op.force.form.id));
    return { ...world, ...(list(world.warOrders).length ? { warOrders: regrouped(waiting, op.force.form.id, op.members).map((one) => (["send", "march"].includes(one.do) ? reshaped(one, op.force.form) : one)) } : {}),
      wars: list(world.wars).map((war) => (!LIVE.has(war.status) ? war : war.fight ? { ...war, fight: { ...war.fight, help: list(war.fight.help).map(next) } } : war.part ? { ...war, part: list(war.part).map(next) } : war)) };
  }
  // Some of his that his Action let go, who were in a war or on their way: that many fewer of them there.
  if (op.do === "fewer") {
    let left = op.count;
    const fewer = (row) => { if (!left || row.to || row.force?.id !== op.id) return row; const gone = Math.min(left, row.force.count), stay = row.force.count - gone; left -= gone; return stay ? { ...row, thousands: (row.thousands * stay) / row.force.count, what: String(row.what).replace(/^[\d,]+/, stay.toLocaleString("en-GB")), force: { ...row.force, count: stay } } : { ...row, to: date }; };
    const orders = list(world.warOrders).map((one) => (["send", "march"].includes(one.do) ? fewer(one) : one)).filter((one) => !one.to);
    return { ...world, ...(list(world.warOrders).length ? { warOrders: orders } : {}), wars: list(world.wars).map((war) => (war.fight ? { ...war, fight: { ...war.fight, help: list(war.fight.help).map(fewer) } } : war.part ? { ...war, part: list(war.part).map(fewer) } : war)) };
  }
  const at = list(world.wars).findIndex((war) => war.id === (op.war?.id ?? op.war));
  if (op.do === "record") {
    const was = list(world.wars)[at];
    let fight = was?.fight ? withMembers(was.fight, op.war, date) : null;
    if (fight && op.war.status === "ended" && LIVE.has(was.status)) fight = noted({ ...fight, going: {}, held: landLost(world, land, op.war) }, { date, side: 0, did: "ended", who: "" });
    const kept = { ...op.war, ...(fight ? { fight } : {}) };
    return { ...world, wars: at < 0 ? [...list(world.wars), kept] : world.wars.map((war, index) => (index === at ? kept : war)) };
  }
  const war = world.wars?.[at];
  if (war && isTold(war)) return withPartTold(world, war, op, date);
  if (!war?.fight) return world;
  if (["join", "talk", "home"].includes(op.do)) return withHisWord(world, war, op, date);
  const fight = op.do === "help" ? { ...woken(war, war.fight, date), help: [...war.fight.help, { side: op.side, by: op.by, what: op.what, thousands: op.thousands, from: date, ...(op.his ? { his: true } : {}), ...(op.force ? { force: op.force, condition: op.condition ?? 100 } : {}) }] }
    : { ...war.fight, aims: war.fight.aims.map((aim, side) => (side === op.side ? { ...aim, dug: undefined, ...op.aim } : aim)), woke: date, ...(op.aim.do === "attack" && war.fight.asked ? { asked: undefined } : {}) };
  return { ...world, wars: world.wars.map((one, index) => (index === at ? { ...war, fight: normalizeFight(fight) } : one)) };
};
// How long nobody finds an army of his, by how well each part of it hides and how much of it that is.
export const hiddenDays = (rows) => { const all = list(rows).reduce((sum, one) => sum + (one.thousands || 0), 0); return all ? Math.round(rows.reduce((sum, one) => sum + (one.thousands || 0) * hiddenOf(one), 0) / all) : 0; };
// An army of his own takes a country on: the war begins with the first of them, and the rest join it there.
const marched = (world, land, op, date) => {
  let next = world, war = list(world.wars).find((one) => one.id === op.war);
  if (!war) {
    const made = { id: op.war, title: op.title || `${op.as} in ${op.country}`, status: "active", sideA: [op.as], sideB: [op.country], startedDate: date, lastUpdatedDate: date, his: true, own: true };
    if (!homeOf(world, land, op.country).ids.size) return world;
    const done = begun(world, land, made, date, { late: Math.round(op.hidden ?? hiddenOf(op)) });
    // (What it goes for first, where he named a place the map has; else the capital.)
    const goal = clean(op.place) && land.ids.find((id) => same(land.at(id).name, op.place));
    war = goal ? { ...done.war, fight: { ...done.war.fight, aims: done.war.fight.aims.map((aim, side) => (side ? aim : { ...aim, place: goal })) } } : done.war;
    next = { ...done.world, wars: [...list(world.wars), war] };
  }
  return LIVE.has(war.status) && war.fight ? withOrder(next, land, { do: "help", war: war.id, side: 0, by: op.by || "", what: op.what, thousands: op.thousands, his: true, force: op.force, condition: op.condition }, date) : next;
};
// Those armies of his there have been, by name; and how much of a country one holds, 0 to 1, by its land.
export const hisArmies = (world) => [...new Set(list(world?.wars).filter((war) => war?.own === true).map((war) => leadsOf(war)[0]))];
export const heldByHim = (world, country) => {
  const armies = new Set(hisArmies(world).map(fold)), owners = world?.regionOwnershipOverrides || {}, sovereigns = world?.regionSovereigntyOverrides || {};
  if (!armies.size) return 0;
  let all = 0, his = 0;
  for (const [id, holder] of Object.entries(owners)) if (same(sovereigns[id] || holder, country)) { all += 1; if (armies.has(fold(holder))) his += 1; }
  return all ? his / all : 0;
};
// Whether a country is his by it: nearly all of its land, or a good part of it and it gave up. ("A country it takes is yours, grip 100.")
const ALL_OF_IT = 0.9, GAVE_UP = 0.25;
export const takenByHim = (world, country) => {
  const held = heldByHim(world, country);
  return held >= ALL_OF_IT || (held >= GAVE_UP && list(world?.wars).some((war) => war?.own === true && war.status === "ended" && list(war.outcome?.lost).some((who) => same(who, country))));
};
// The land his own armies hold, for his page: [{ army, country, held, of, yours }], the most of a country first.
export const landsHeld = (world) => {
  const armies = new Map(hisArmies(world).map((name) => [fold(name), name])), owners = world?.regionOwnershipOverrides || {}, sovereigns = world?.regionSovereigntyOverrides || {}, all = new Map(), held = new Map();
  if (!armies.size) return [];
  for (const [id, holder] of Object.entries(owners)) {
    const country = clean(sovereigns[id] || holder), army = armies.get(fold(holder));
    all.set(country, (all.get(country) || 0) + 1);
    if (army && !same(army, country)) held.set(`${army}|${country}`, { army, country, held: (held.get(`${army}|${country}`)?.held || 0) + 1 });
  }
  return [...held.values()].map((one) => ({ ...one, of: all.get(one.country), yours: takenByHim(world, one.country) })).sort((a, b) => b.held / b.of - a.held / a.of || (a.country < b.country ? -1 : 1));
};
// Who would come to a country's help if an army of his own went in (its name is on no treaty).
export const wouldCome = (world, country) => [...new Set(defendersOf(world, country).filter(({ via }) => !(via?.kind === "institution" && NO_PROMISE.has(via.id))).map(({ ally }) => ally))].filter((ally) => armyOf(world, ally).size >= 1 && !(doorSays("quietIn", world, country) && doorSays("quietIn", world, ally)));
// What a country that is attacked at home fights with, in ordinary soldiers (thousands).
export const defenceOf = (world, country, friends = []) => (weightOf(standing(world, country, armyOf(world, country)), EFFORT.large) + friends.reduce((sum, one) => sum + weightOf(standing(world, one, armyOf(world, one)), EFFORT.medium, true), 0)) * HOME;
// A war the story tells, as one side of it holds no country on the map: what he puts into it stands on its record, and the story says what
// comes of it. Nothing of his wears there.
export { isTold };
// Whoever he calls home: by who they are, and by their formation where it was that he called.
const isCalled = (one, op) => one.force?.id === op.force.id && !one.to && (!op.force.form || one.force.form?.id === op.force.form.id);
const withPartTold = (world, war, op, date) => {
  const part = op.do === "home" ? list(war.part).map((one) => (isCalled(one, op) ? { ...one, to: date } : one))
    : op.do === "help" && op.his ? [...list(war.part), { side: op.side, by: op.by, what: op.what, thousands: op.thousands, from: date, his: true, ...(op.force ? { force: op.force, condition: op.condition ?? 100 } : {}) }] : war.part;
  return part === war.part ? world : { ...world, wars: world.wars.map((one) => (one === war ? { ...war, part } : one)) };
};
// What only he, or whoever listens to him, tells a war (hisPart.js): a country to come in or go home, a government to ask for peace, his
// own to come back.
const withHisWord = (world, war, op, date) => {
  const { fight } = war, kept = (next) => ({ ...world, wars: world.wars.map((one) => (one === war ? next : one)) });
  if (op.do === "home") return kept({ ...war, fight: { ...fight, help: fight.help.map((one) => (isCalled(one, op) ? { ...one, to: date } : one)) } });
  if (op.do === "talk") return fight.asked ? world : kept({ ...war, fight: noted({ ...fight, asked: { side: op.side, date } }, { date, side: op.side, did: "asked", who: leadsOf(war)[op.side] }) });
  const force = armyOf(world, op.country);
  return kept({ ...war, fight: { ...woken(war, fight, date), came: [...fight.came.filter((one) => !same(one.who, op.country)), { who: op.country, side: op.side, from: addGameDays(date, 3 + Math.round((100 - force.reach) / 10)), size: op.size || "large" }] } });
};
// A friend of one side that is told to go home, or to put in more or less than it does.
const withFriendTold = (world, war, op, date) => {
  const { fight } = war, mine = fight.came.find((one) => same(one.who, op.country)), key = op.side ? "sideB" : "sideA";
  if (!mine) return world;
  const next = op.do === "leave" ? { ...war, [key]: list(war[key]).filter((who) => !same(who, op.country)), fight: noted({ ...woken(war, fight, date), came: fight.came.filter((one) => one !== mine) }, { date, side: op.side, did: "left", who: mine.who }) }
    : { ...war, fight: { ...woken(war, fight, date), came: fight.came.map((one) => (one === mine ? { ...one, size: op.size || (op.do === "attack" ? "large" : "small") } : one)) } };
  return { ...world, wars: world.wars.map((one) => (one === war ? next : one)) };
};
// His word since the last skip (world.warOrders), each carried out on the first day its war is worked out after it. One for a war that is
// over is gone, and one for a war that has not been worked out yet waits a day.
const withHisOrders = (world, land, date) => {
  const orders = normalizeWarOrders(world.warOrders);
  if (!orders.length) return world;
  const warOf = (order) => list(world.wars).find((war) => war.id === order.war), waits = (order) => { const war = warOf(order); if (order.do === "march" && !war) return !land || compareGameDates(order.date, date) > 0; return Boolean(war) && LIVE.has(war.status) && ((!isTold(war) && (!war.fight || !land)) || compareGameDates(order.date, date) > 0); };
  if (orders.every(waits)) return world;
  let next = { ...world, warOrders: orders.filter(waits) };
  for (const order of orders.filter((one) => !waits(one))) {
    if (order.do === "march") { next = marched(next, land, { ...order, hidden: hiddenDays(orders.filter((one) => one.do === "march" && one.war === order.war)) }, date); continue; }
    const war = list(next.wars).find((one) => one.id === order.war);
    if (!war || !LIVE.has(war.status)) continue;
    const who = order.do === "join" ? order.beside : order.country, there = sideIn(war, who), side = there >= 0 ? there : list(war.fight?.came).find((one) => same(one.who, who))?.side ?? -1, leads = same(leadsOf(war)[side], order.country);
    if (side < 0 && !["home", "shape"].includes(order.do)) continue;
    if (["help", "send"].includes(order.do)) next = withOrder(next, land, { do: "help", war: war.id, side, by: order.by || "", what: order.what || "", thousands: order.thousands || 0, his: true, force: order.force, condition: order.condition }, date);
    else if (["attack", "hold", "leave"].includes(order.do)) next = leads ? withOrder(next, land, { do: "order", war: war.id, side, aim: { do: order.do, ...(order.size ? { size: order.size } : {}), ...(order.place && land.ids.find((id) => same(land.at(id).name, order.place)) ? { place: land.ids.find((id) => same(land.at(id).name, order.place)) } : {}) } }, date) : withFriendTold(next, war, { ...order, side }, date);
    else next = withOrder(next, land, { ...order, side }, date);
  }
  if (!next.warOrders.length) delete next.warOrders;
  return next;
};
// Ground his Action took counts for whoever it went to, in the war it is part of.
const tookIn = (world, land, war, op, date) => {
  if (!war.fight || !LIVE.has(war.status)) return war;
  const sides = sidesOf(war), from = heldBy(sides, holderOf(world, op.id)), to = heldBy(sides, op.holder);
  if (to < 0 || from !== 1 - to) return war;
  const { [op.id]: _done, ...going } = war.fight.going, freed = same(op.holder, op.owner), capital = leadsOf(war).some((lead) => homeOf(world, land, lead).capital === op.id);
  return { ...war, fight: noted({ ...war.fight, going, gained: war.fight.gained.map((day, side) => (side === to ? date : day)), woke: date }, { date, side: to, did: freed ? "freed" : "took", who: op.holder, place: land.at(op.id)?.name || op.id, id: op.id, ...(capital ? { capital } : {}) }) };
};
// What it is called: as he says, or as the last one was, or after him.
export const armyName = (world, player = "", said = "") => clean(said).slice(0, 80) || hisArmies(world).at(-1) || (((name) => (name ? `${name}'s army` : "His own army"))(clean(player) || clean(world?.person?.name)));
const slug = (value) => fold(value).replace(/[^\p{L}\p{N}]+/gu, "-").replace(/^-+|-+$/g, "");
// The war it is, or would be: { id, title, as, live }.
export const ownWar = (world, country, { date = "", player = "", as = "" } = {}) => {
  const live = liveWars(world).find((war) => war.own && same(leadsOf(war)[1], country)), waiting = normalizeWarOrders(world?.warOrders).find((one) => one.do === "march" && same(one.country, country)), name = live ? leadsOf(live)[0] : waiting?.as || armyName(world, player, as);
  return { id: live?.id || waiting?.war || `own-${slug(country)}-${date}`, title: live?.title || `${name} in ${withThe(country)}`, as: name, live: Boolean(live) };
};
// A country one of his fleets has come to begin a war with, on his word: an army of his own, as one sent in is, and begun once for each time he says so.
const begunFromAbove = (world, land, date) => foughtFromAbove(world, date).reduce((next, { country, on, by }) => {
  if (isAtWar(next, country, { fought: true }) || list(next.wars).some((war) => war.own === true && same(leadsOf(war)[1], country) && compareGameDates(war.startedDate, on) >= 0) || !homeOf(next, land, country).ids.size) return next;
  const { id, title, as } = ownWar(next, country, { date, player: by }), done = begun(next, land, { id, title, status: "active", sideA: [as], sideB: [country], startedDate: date, lastUpdatedDate: date, his: true, own: true }, date);
  return { ...done.world, wars: [...list(next.wars), done.war] };
}, world);
// The members a war's record has now: whoever is new comes in that day, and whoever has gone is gone.
const withMembers = (fight, war, date) => {
  const members = membersOf(war), leads = leadsOf(war).map(fold);
  const kept = fight.came.filter((one) => compareGameDates(one.from, date) > 0 || members[one.side].some((who) => same(who, one.who)));
  const more = [0, 1].flatMap((side) => members[side].filter((who) => !leads.includes(fold(who)) && !kept.some((one) => same(one.who, who))).map((who) => ({ who, side, from: date, size: "medium" })));
  return { ...(more.length || kept.length < fight.came.length ? woken(war, fight, date) : fight), came: [...kept, ...more] };
};

// --- In the loop ------------------------------------------------------------------------------------------------------------
// The oldest first, always: a country in two wars has one army, and which was worked out first went by which had the later news (C2).
const inOrder = (a, b) => compareGameDates(dayOf(a.startedDate) || "0001-01-01", dayOf(b.startedDate) || "0001-01-01") || (a.id < b.id ? -1 : 1);
// One day of every war (countryDays.js). `land`: the map's own (warLand.js); without one no war moves.
export const warsDay = (state, { date, from, land, given }) => {
  let world = state.world;
  // (With no map of the regions no war moves; what he sends to one the story tells is there all the same.)
  if (!land) { const sent = withHisOrders(world, null, date); return sent === world ? state : { ...state, world: sent }; }
  for (const op of list(given?.wars)) world = withOrder(world, land, op, date);
  world = begunFromAbove(withHisOrders(world, land, date), land, date);
  for (const { id } of list(world.wars).filter((war) => war.status === "active" && (!isGameDate(war.startedDate) || compareGameDates(war.startedDate, date) <= 0)).sort(inOrder)) {
    let war = world.wars.find((one) => one.id === id);
    if (war.fight?.on && compareGameDates(war.fight.on, date) >= 0) continue; // (its day is done: the last of the skip before)
    if (leadsOf(war).some((lead, side) => !isOwn(war, side) && !homeOf(world, land, lead).ids.size)) continue; // a side with no land on the map is only told of
    if (!normalizeFight(war.fight)) {
      const fresh = isGameDate(war.startedDate) && compareGameDates(war.startedDate, from) >= 0;
      ({ world, war } = begun(world, land, war, date, { fresh }));
    } else ({ world, war } = warDay(world, land, { ...war, fight: normalizeFight(war.fight) }, date));
    world = { ...world, wars: world.wars.map((one) => (one.id === id ? { ...war, lastUpdatedDate: war.fight.news.at(-1)?.date === date ? date : war.lastUpdatedDate } : one)) };
  }
  return world === state.world ? state : { ...state, world };
};
// Somebody new leads a country (leadersChanged.js): one that had asked for peace chooses again, and so do both governments of a
// war that had gone quiet. A government attacks where its own land is held, or where the war was its own, if it is strong enough.
export const warsOnNewLeader = (world, { country, date }) => {
  const mine = (war) => LIVE.has(war.status) && war.fight && leadsOf(war).some((lead) => same(lead, country));
  if (!list(world?.wars).some(mine)) return world;
  return { ...world, wars: world.wars.map((war) => {
    if (!mine(war)) return war;
    const side = leadsOf(war).findIndex((lead) => same(lead, country)), { asked, ...rest } = normalizeFight(war.fight);
    return { ...war, fight: { ...woken(war, rest, date), ...(asked && asked.side !== side ? { asked } : {}) } };
  }) };
};

// What a turn did to its wars, told apart from how they stand by it: { start, ops }. `start` is the world after the turn with its
// wars, and the ground of whoever is in one, as the turn found them (`before`); `ops` what the turn did to them, each on the day
// of the event that carries it, as warsDay reads them. Everything else is as the turn left it.
export const warOpsOf = (before, after, { events = [], to = "" } = {}) => {
  const ops = [], had = new Map(list(before?.wars).map((war) => [war.id, war]));
  const parties = new Set([...liveWars(before), ...liveWars(after)].flatMap((war) => membersOf(war).flat().map(fold)));
  const when = new Map();
  for (const event of list(events)) for (const key of ["regionControlOps", "regionTransfers"]) for (const op of list(event?.impacts?.[key])) if (op?.regionId && (key === "regionTransfers" || op.op === "control")) when.set(clean(op.regionId), { date: clean(event.date), op, whole: key === "regionTransfers" });
  const owners = { ...after?.regionOwnershipOverrides }, sovereigns = { ...after?.regionSovereigntyOverrides };
  const row = (id, holder, owner) => { if ([holder, holderOf(before, id)].some((name) => parties.has(fold(name)))) { ops.push({ do: "row", date: when.get(id)?.date || to, id, holder, owner }); return true; } return false; };
  let moved = false;
  if (before?.regionOwnershipOverrides !== after?.regionOwnershipOverrides || before?.regionSovereigntyOverrides !== after?.regionSovereigntyOverrides) for (const id of Object.keys(owners)) {
    if (holderOf(before, id) === holderOf(after, id) && lawfulOf(before, id) === lawfulOf(after, id)) continue;
    if (!holderOf(before, id) || !row(id, holderOf(after, id), lawfulOf(after, id))) continue;
    owners[id] = holderOf(before, id); moved = true;
    const was = before.regionSovereigntyOverrides?.[id];
    if (was) sovereigns[id] = was; else delete sovereigns[id];
  }
  // (Before the turn's own record is written, what its events say of the ground: an occupation takes it, and leaves it whose it was.)
  if (!moved && before?.regionOwnershipOverrides === after?.regionOwnershipOverrides) for (const [id, { op, whole }] of when) {
    const holder = clean(op.toCode);
    if (holder && holderOf(before, id) && !same(holder, holderOf(before, id))) row(id, holder, whole || /^(treaty|annexation|unification|independence)$/i.test(clean(op.basis)) ? holder : lawfulOf(before, id));
  }
  const wars = list(after?.wars).flatMap((war) => {
    const was = had.get(war.id);
    if (!was) { if (LIVE.has(war.status) || isGameDate(war.startedDate)) ops.push({ do: "record", date: isGameDate(war.startedDate) ? war.startedDate : to, war: { ...war, status: "active", his: true } }); if (war.status === "ended") ops.push({ do: "record", date: war.endedDate || to, war: { ...war, his: true } }); return []; }
    const changed = was.status !== war.status || JSON.stringify(membersOf(was)) !== JSON.stringify(membersOf(war));
    if (!changed) return [{ ...war, ...(was.fight ? { fight: was.fight } : {}) }];
    ops.push({ do: "record", date: (war.status === "ended" ? war.endedDate : war.lastUpdatedDate) || to, war: { ...war, ...(was.his ? { his: true } : {}) } });
    return [was];
  });
  const start = { ...after, ...(moved ? { regionOwnershipOverrides: owners, regionSovereigntyOverrides: sovereigns } : {}), ...(after?.wars || wars.length ? { wars } : {}) };
  return { start, ops };
};
// The regions being fought over, for the map: whoever is part of the way across one claims it. The claims as they were for a world
// at peace, or with nothing under way.
export const withFoughtOver = (claimants, wars) => {
  const fought = list(wars).filter((war) => war?.status === "active" && war.fight).flatMap((war) => Object.entries(war.fight.going || {}).map(([id, { by }]) => [id, leadsOf(war)[sideOf(by)]]));
  return fought.length ? { ...claimants, ...Object.fromEntries(fought.map(([id, who]) => [id, [...new Set([...list(claimants?.[id]), who])]])) } : claimants;
};
// How much of a friend he has been to a country at war, under his own name, for his standing there (grip.js): in thousands of soldiers.
export const helpGiven = (world, country, player = "") => list(world?.wars).flatMap((war) => { const side = sideIn(war, country); return side < 0 ? [] : [...list(normalizeFight(war.fight)?.help), ...list(war.part)].filter((one) => one.his && one.side === side && (!player || !one.by || same(one.by, player))); }).reduce((sum, one) => sum + one.thousands, 0);
