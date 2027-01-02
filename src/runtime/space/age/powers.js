/*! Open Historia — the great peoples live by themselves © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// The Liss and the Hurn hold regions of the galaxy, make and carry goods, think well or badly of each other, sign treaties and go to war, whether or not anybody of the Earth looks. It is
// worked out by the game alone, with the same dice every time, so ten years in one skip and in 3,650 come to the same.
//
//   what each holds and is good at   powerRows.js          goods, stores, prices   powerGoods.js
//   what they think, and how each decides   powerMinds.js          wars   powerWars.js
//
//   age.powers  { on, seed, count, who: { <id>: { parts: { <part>: { regions: [n], ships } }, store: { <good>: loads }, short: { <good>: months } } }, sent: { "a>b": { <good>: loads a month } },
//                 deals: [{ between, kind, since, till }], marks: [{ from, to, kind, worth, on, till }], truces: { "a|b": day }, warned, wars, fleets, past }
//
// They begin on 1 January of a year of their own ("o-far-year"). Until he meets the first of them nothing is kept: it is worked out from that day on whenever it is asked for, and never
// told. From the day he has met one it is in the save, and what he does counts in it. Of a people he hasn't met he is told nothing by name.
//
// On the first of a month: goods, wars, and on 1 January all that comes once a year (a vote, a treaty, ships, a new region, what goes on between two peoples). A fleet comes, and fights, on its own day.
// The numbers: rules/numbers.js SPACE_OTHERS, "o-far-…". Nothing is told to the AI. Pure.
import { changesOf } from "../../rules/builtIn.js";
import { ruleNumber } from "../../rules/numbers.js";
import { regionName } from "./galaxy.js";
import { answerFor } from "./governments.js";
import { hasMet, monthsOn, othersOf } from "./others.js";
import { ageOf, told, withAge } from "./record.js";
import { answerOf, atWar, mindOf, pairOf, treatyOf, warOf } from "./powerMinds.js";
import { beginsWith, closedRegions, GOOD_NAMES, POWER_IDS, POWER_ROWS } from "./powerRows.js";
import { keepsOf, monthsOf, needsOf, nextRegion, priceOf, regionsOfPower, shipsOfPower, withBuilt, withMonth } from "./powerGoods.js";
import { ruleOf, throwOf, withVoiceMark } from "./rule.js";
import { ends, frontOf, sidesOf, starName, whySaid, withFight, withFights, withWarMonth, withWarnings, wouldFight } from "./powerWars.js";

// --- Its numbers -------------------------------------------------------------------------------------------------------------------------------------------------------
const DIALS = { year: "year", front: "front", road: "road", treatyRoad: "treaty-road", holds: "holds", turns: "turns", bad: "bad", badLess: "bad-less", burns: "burns", shipTakes: "ship-metal", builds: "builds", spreads: "spreads", middle: "middle", treaty: "treaty", trades: "trades", hungry: "hungry", border: "border", wants: "wants", from: "from", votes: "votes", warVotes: "war-votes", minds: "minds", sworn: "sworn", lasts: "lasts", affair: "affair", affairWorth: "affair-worth", affairYears: "affair-years", ended: "ended", notice: "notice", calms: "calms", dares: "dares", reach: "reach", attacked: "attacked", taken: "taken", remembers: "remembers", sends: "sends", way: "way", waits: "waits", rests: "rests", atHome: "at-home", gives: "gives", longest: "longest", truce: "truce", shame: "shame", glory: "glory", counts: "counts" };
const kept = new Map();
/** The same object for the same numbers. */
export const powerDials = (world) => {
  const changes = changesOf(world), key = Object.keys(changes).filter((id) => /^o-(far|gov|young-year|kessari|green|ordin)/.test(id)).sort().map((id) => `${id}=${changes[id]}`).join("|");
  if (!kept.has(key)) { if (kept.size > 20) kept.clear(); const all = Object.fromEntries(Object.entries(DIALS).map(([name, id]) => [name, ruleNumber(world, `o-far-${id}`)])); kept.set(key, Object.freeze({ ...all, atHome: 1 + all.atHome / 100, key })); }
  return kept.get(key);
};

// --- How it stood as it began, and from one day to another ------------------------------------------------------------------------------------------------------
const list = (value) => (Array.isArray(value) ? value : []), first = (date) => `${date.slice(0, -2)}01`, nextFirst = (date) => monthsOn(date, 1);
const begins = (dials, seed = "") => {
  const who = {}; for (const id of POWER_IDS) { const now = { parts: Object.fromEntries(Object.entries(beginsWith()[id]).map(([part, regions]) => [part, { regions: [...regions], ships: 0 }])), store: {}, short: {}, ...(POWER_ROWS[id].without ? { without: [...POWER_ROWS[id].without] } : {}) }; for (const part of Object.keys(now.parts)) now.parts[part].ships = keepsOf(id, now, part); const needs = needsOf(now, dials); for (const good of Object.keys(needs)) now.store[good] = Math.round(needs[good] * 6); who[id] = now; }
  const state = { on: `${String(Math.max(1, dials.year)).padStart(4, "0")}-01-01`, seed, count: 0, who, sent: {}, deals: [], marks: [], truces: {}, warned: [], wars: [], fleets: [], past: [] }; for (const id of POWER_IDS) if (POWER_ROWS[id].front) state.wars.push(frontOf(state, id, state.on)); return state;
};
const pairs = (state) => { const ids = Object.keys(state.who); return ids.flatMap((a, n) => ids.slice(n + 1).map((b) => [a, b])); };
const once = (state, date, dials, his, tell) => {
  const year = date.slice(0, 4), dice = (...words) => throwOf(state.seed, ...words, year);
  state.marks = state.marks.filter(({ till }) => till > date); for (const pair of Object.keys(state.truces)) if (state.truces[pair] <= date) delete state.truces[pair];
  for (const [a, b] of pairs(state)) {
    const war = warOf(state, a, b), deal = treatyOf(state, a, b), short = [a, b].filter((id) => Object.keys(state.who[id].short).length); if (war || [a, b].some((id) => POWER_ROWS[id].alone)) continue;
    // Something happens between them, good or bad, and one of them remembers it.
    if (dice("affair", a, b) * 100 < dials.affair && dials.affairYears) { const good = dice("good", a, b) < 0.45, [from, to] = dice("whom", a, b) < 0.5 ? [a, b] : [b, a]; state.marks.push({ from, to, kind: good ? "good" : "bad", worth: good ? dials.affairWorth : -dials.affairWorth, on: date, till: monthsOn(date, Math.round(dials.affairYears * 12)) }); tell("affair", { from, to, good }); }
    const minds = { [a]: mindOf(state, a, b, date, dials), [b]: mindOf(state, b, a, date, dials) }, ask = (id) => answerOf(state, id, "treaty", minds[id], year, dials);
    if (deal) {
      // It runs for its years and is put to both again; and whoever can't bear the other any more lets it go.
      const sore = [a, b].find((id) => minds[id].mood < POWER_ROWS[id].warns), over = deal.till <= date, no = over ? [a, b].find((id) => !ask(id).yes) : "";
      if (sore || no) { const by = sore || no; state.deals = state.deals.filter((one) => one !== deal); state.marks.push({ from: by === a ? b : a, to: by, kind: "ended", worth: -dials.ended, on: date, till: monthsOn(date, Math.round(dials.affairYears * 12)) }); tell("ended", { by, to: by === a ? b : a, sore: Boolean(sore) }); }
      else if (over) { deal.till = monthsOn(date, Math.round(dials.lasts * 12)); tell("again", { a, b, till: deal.till }); }
    } else if (dials.lasts && !(state.truces[pairOf(a, b)] > date) && !state.warned.length && (short.length || Object.keys(state.sent).length)) {
      const asks = short[0] || a, says = [a, b].map((id) => [id, ask(id)]), no = says.filter(([, one]) => !one.yes);
      if (!no.length) { const till = monthsOn(date, Math.round(dials.lasts * 12)); state.deals.push({ between: pairOf(a, b), kind: "treaty", since: date, till }); tell("treaty", { a, b, asks, till, votes: says.find(([, one]) => one.takes)?.[1].votes }); }
      else if (short.length) state.no = { ...state.no, [pairOf(a, b)]: { on: date, by: no[0][0], votes: no[0][1].votes } };
    }
  }
  for (const id of Object.keys(state.who)) for (const on of Object.keys(state.who)) if (id !== on) wouldFight(state, id, on, date, dials, tell);
  const held = new Set(Object.values(state.who).flatMap(regionsOfPower)), free = (n) => n > dials.middle && !held.has(n) && !closedRegions().has(n) && !his.has(n);
  for (const [id, now] of Object.entries(state.who)) {
    withBuilt(id, now, dials);
    // (A bad year for one of the three goods, till the next 1 January.)
    delete now.bad; if (dice("bad", id) * 100 < dials.bad) { const good = Object.keys(GOOD_NAMES)[Math.floor(dice("which", id) * 3)]; if (!now.without?.includes(good)) now.bad = { good }; }
    if (!atWar(state, id) && regionsOfPower(now).length < POWER_ROWS[id].most && dials.spreads && dice("spreads", id) * dials.spreads < 1) { const to = nextRegion(id, now, free, dials); if (to) { now.parts[to.part].regions.push(to.n); held.add(to.n); tell("spread", { by: id, part: to.part, n: to.n }); } }
  }
};
const nextOf = (state) => state.fleets.flatMap(({ meets }) => (meets && meets > state.on ? [meets] : [])).concat(nextFirst(state.on)).sort()[0];
/** The working rows brought on to `to`. `his`: the regions his people are in; `tell(kind, what, day)` hears of everything. */
const bringOn = (state, to, world, numbers, his, tell = () => {}) => {
  const dials = { ...numbers, asks: (id, ask, year) => answerFor(id, ask, `${year}-01-01`, { world, seed: state.seed }) };
  for (let day = nextOf(state); day <= to; day = nextOf(state)) {
    state.on = day; const say = (kind, what) => tell(kind, what, day); withFights(state, world, day, dials, say);
    if (day.endsWith("-01")) {
      withMonth(state, dials, new Set(state.wars.map(({ aim }) => aim)), (a, b) => (warOf(state, a, b) || POWER_ROWS[a].alone || POWER_ROWS[b].alone ? 0 : treatyOf(state, a, b) ? dials.treatyRoad : state.truces[pairOf(a, b)] > day ? 0 : dials.road));
      withWarnings(state, day, dials, say); withWarMonth(state, day, dials, say); if (day.endsWith("-01-01")) once(state, day, dials, his, say);
    }
  }
  return state;
};

// (What nobody has met yet is the same in every game with the same numbers, so it is worked out once and kept by the year.)
const NOBODY = new Set(), before = new Map();
const unmet = (world, date, dials) => {
  const luck = ruleNumber(world, "b-luck"), seed = world?.spaceShared?.seed || "", key = `${seed}|${dials.key}|${luck}`; if (!before.has(key)) { if (before.size > 6) before.clear(); before.set(key, [Object.freeze(begins(dials, seed))]); }
  const had = before.get(key); if (date <= had[0].on) return had[0];
  while (Number(had.at(-1).on.slice(0, 4)) < Number(date.slice(0, 4))) had.push(bringOn(structuredClone(had.at(-1)), `${String(Number(had.at(-1).on.slice(0, 4)) + 1).padStart(4, "0")}-01-01`, world, dials, NOBODY));
  const from = had[Number(date.slice(0, 4)) - Number(had[0].on.slice(0, 4))]; return nextOf(from) > date ? from : bringOn(structuredClone(from), date, world, dials, NOBODY);
};
/** How all of it stands on a day; only to be read. */
export const powersOn = (world, date) => ageOf(world).powers || unmet(world, date, powerDials(world));
const metAny = (world, date) => othersOf(world).filter(({ id, met }) => POWER_ROWS[id] && met && met <= date).map(({ met }) => met).sort()[0] || "";
// The regions anybody of the Earth is in.
const regionsHeld = (world) => [ageOf(world).regions, ...Object.values(world?.spaceOwners || {}).map(({ space }) => ageOf({ hisSpace: space }).regions)].flatMap((regions) => Object.keys(regions).map(Number));
/** The world with them in the save, where he has met one of them. */
export const withPowers = (world, date) => { if (ageOf(world).powers) return world; const met = metAny(world, date); if (!met) return world;
  // (A region his people were in already is his. The one with their home in it he shares with them.)
  // (Where others have a book of their own there is one galaxy for all of them: it goes by the game's own dice from the first day to the last, whoever meets the first of them, and when.)
  const state = { ...structuredClone(unmet(world, date, powerDials(world))), seed: world.spaceShared?.seed || met }, his = Object.fromEntries(regionsHeld(world).map((n) => [n, true])); for (const now of Object.values(state.who)) for (const one of Object.values(now.parts)) one.regions = one.regions.filter((n) => !his[n] || closedRegions().has(n));
  return withAge(world, () => ({ powers: state }));
};

// --- What there is to see on a day -------------------------------------------------------------------------------------------------------------------------------------
/** The warships of one part: a house of the Hurn, say. */
export const partShips = (world, id, part, date) => powersOn(world, date).who[id]?.parts[part]?.ships || 0;
export const withPartShips = (world, id, part, more, date) => { const next = withPowers(world, date); return withAge(next, ({ powers }) => { const now = powers.who[id]; return { powers: { ...powers, who: { ...powers.who, [id]: { ...now, parts: { ...now.parts, [part]: { ...now.parts[part], ships: now.parts[part].ships + more } } } } } }; }); };
/** What a good costs among them on a day, 100 as usual. */
export const powerPrice = (world, id, good, date) => { const now = powersOn(world, date).who[id]; return priceOf(now, good, needsOf(now, powerDials(world))); };
/** One of them, as its page shows it, or null before he has met them: { regions, ships, goods: [{ key, name, made, store, months, price, short, goes: [{ to, many }], comes }], others: [{ id, name, mood, reasons, treaty, no, war, warned, truce }], past }. Whom he hasn't met is left out. */
export const powerSeen = (world, id, date) => {
  const state = powersOn(world, date), now = state.who[id]; if (!now || !hasMet(world, id, date)) return null; const dials = powerDials(world), needs = needsOf(now, dials), known = Object.keys(state.who).filter((one) => one !== id && hasMet(world, one, date));
  const sum = (from, to, good) => state.sent[`${from}>${to}`]?.[good] || 0;
  return {
    regions: regionsOfPower(now).length, ships: shipsOfPower(now), wants: Object.keys(now.parts).reduce((all, part) => all + keepsOf(id, now, part), 0),
    goods: Object.keys(needs).filter((good) => needs[good] > 0).map((good) => ({ key: good, name: GOOD_NAMES[good], months: monthsOf(now, good, needs), price: priceOf(now, good, needs), short: now.short[good] || 0, bad: now.bad?.good === good, sells: known.filter((to) => sum(id, to, good) > 0), buys: known.filter((from) => sum(from, id, good) > 0) })),
    others: known.map((other) => ({ id: other, name: POWER_ROWS[other].name, in: POWER_ROWS[other].in, ...mindOf(state, id, other, date, dials), treaty: treatyOf(state, id, other), no: state.no?.[pairOf(id, other)] || null, war: warOf(state, id, other), warned: state.warned.find((one) => pairOf(one.by, one.on) === pairOf(id, other)) || null, truce: state.truces[pairOf(id, other)] > date ? state.truces[pairOf(id, other)] : "" })),
    past: state.past.filter((one) => [one.by, one.on].every((each) => each === id || known.includes(each)) && [one.by, one.on].includes(id)).reverse(),
  };
};
/** Who of those he has met holds a region: { id, part, name, war } or null. */
export const holderOf = (world, n, date) => { const state = powersOn(world, date); for (const [id, now] of Object.entries(state.who)) if (hasMet(world, id, date)) for (const [part, { regions }] of Object.entries(now.parts)) if (regions.includes(Number(n))) return { id, part, name: POWER_ROWS[id].name, war: state.wars.find(({ aim }) => aim === Number(n)) || null }; return null; };
/** The regions of all he has met: [{ id, regions }]. */
export const heldSeen = (world, date) => (metAny(world, date) ? Object.entries(powersOn(world, date).who).filter(([id]) => hasMet(world, id, date)).map(([id, now]) => ({ id, regions: regionsOfPower(now) })) : []);
const seesWar = (world, date) => ({ by, on }) => hasMet(world, by, date) || hasMet(world, on, date);
/** The wars there are, as far as he knows either side. */
export const warsSeen = (world, date) => (metAny(world, date) ? powersOn(world, date).wars.filter(seesWar(world, date)) : []);
/** Their fleets on the way, or at a star they fight over, as far as he knows either side. */
export const fleetsSeen = (world, date) => { if (!metAny(world, date)) return []; const state = powersOn(world, date), wars = state.wars.filter(seesWar(world, date)); return state.fleets.filter((one) => wars.some(({ id }) => id === one.war)).map((one) => ({ ...one, name: hasMet(world, one.of, date) ? POWER_ROWS[one.of].name : "" })); };
/** The battles that are about to be fought where fleets have met: [{ war, star, by, sides }]. */
export const fightsOpen = (world, date) => { if (!metAny(world, date)) return []; const state = powersOn(world, date), dials = powerDials(world); return state.wars.filter(seesWar(world, date)).flatMap((war) => { const came = state.fleets.find((one) => one.war === war.id && one.meets && one.due <= date && one.meets > date); return came ? [{ war, star: war.star, by: came.meets, sides: sidesOf(state, war, dials) }] : []; }); };

// --- Its days (parts.js) ------------------------------------------------------------------------------------------------------------------------------------------------
const ROW = "powers", count = (many) => many.toLocaleString("en-GB"), ships = (many) => (many === 1 ? "1 warship" : `${count(many)} warships`);
// What he is told of a thing: a line, or "" for what isn't worth one.
const said = (world, date, kind, what) => {
  const met = (id) => hasMet(world, id, date), name = (id) => (met(id) ? POWER_ROWS[id].name : "A people you haven't met"), inside = (id) => (met(id) ? POWER_ROWS[id].in : "a people you haven't met"), where = (n) => regionName(world, n), day = (value) => { const [y, m, d] = value.split("-").map(Number); return `${d} ${["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"][m - 1]} ${y}`; };
  switch (kind) {
    case "warned": return `${name(what.by)} say they will go to war with ${inside(what.on)} over ${where(what.aim)} on ${day(what.due)}, because ${met(what.on) ? whySaid(what.why, what.by, what.on) : "of an old quarrel"}`;
    case "calmed": return `${name(what.by)} think better of it, and don't go to war with ${inside(what.on)}`;
    case "war": return `${name(what.by)} and ${inside(what.on)} are at war over ${where(what.aim)}`;
    case "sails": return `${ships(what.row.ships)} of ${inside(what.row.of)} set off for ${starName(what.star)} in ${where(what.aim)}. They fight there on ${day(what.row.meets)}`;
    // (Their front is on their pages: it would be the same line every year.)
    case "fight": return what.front ? "" : `${name(what.won)} won the battle at ${starName(what.star)}. They lost ${count(what.sides[what.won][1])} of ${ships(what.sides[what.won][0])}, and ${inside(what.lost)} ${count(what.sides[what.lost][1])} of ${count(what.sides[what.lost][0])}`;
    case "peace": return `${name(what.by)} and ${inside(what.on)} make peace. ${what.took ? `${where(what.aim)} goes to ${inside(what.by)}` : `${where(what.aim)} stays with ${inside(what.on)}`}`;
    case "treaty": return `${name(what.a)} and ${inside(what.b)} sign a trade treaty, until ${day(what.till)}`;
    case "again": return `${name(what.a)} and ${inside(what.b)} sign their trade treaty again, until ${day(what.till)}`;
    case "ended": return `${name(what.by)} let their treaty with ${inside(what.to)} go`;
    default: return "";
  }
};
const tellsOf = (what) => [what.by, what.on, what.a, what.b, what.to].filter(Boolean);
export const powersPart = Object.freeze({
  key: ROW,
  nextDay: ({ powers, others }, from) => (powers ? nextOf({ ...powers, on: powers.on > from ? powers.on : from }) : POWER_IDS.map((id) => others[id]?.met || "").filter(Boolean).map((met) => (met > from ? met : monthsOn(from, 1))).sort()[0] || ""),
  onDay: (world, date) => {
    const was = withPowers(world, date), { powers } = ageOf(was); if (!powers) return { world }; if (nextOf(powers) > date) return { world: was };
    const rows = [], over = [], state = bringOn(structuredClone(powers), date, was, powerDials(was), new Set(regionsHeld(was)), (kind, what, on) => {
      if (kind === "peace") over.push([what, on]); if (tellsOf(what).some((id) => hasMet(was, id, on))) { const says = said(was, on, kind, what); if (says) rows.push({ on, what: ROW, id: what.id || `${what.by || what.a}-${kind}`, says }); }
    });
    let next = withAge(was, (age) => ({ powers: state, ...(rows.length ? told(age, ...rows) : {}) }));
    for (const [war, on] of over) next = afterWar(next, war, on);
    return { world: next, happened: rows };
  },
});
// A war that is over moves whoever has a throne: the houses stand less by one who lost it, and more by one who won.
const afterWar = (world, war, on) => {
  const dials = powerDials(world), winner = war.won, loser = winner === war.by ? war.on : war.by; let next = world;
  for (const [id, kind, worth] of [[winner, "war-won", dials.glory], [loser, "war-lost", -dials.shame]]) if (id && POWER_ROWS[id].way === "oaths" && hasMet(next, id, on)) for (const part of Object.keys(ageOf(next).powers.who[id].parts)) next = withVoiceMark(next, id, part, kind, worth, on, Math.round(dials.counts * 12));
  return next;
};
/** A treaty is with whoever has the throne: with somebody else on it, it is over. (Asked by the throne's own file, on the day.) */
export const withoutTreaties = (world, id, date) => {
  const { powers } = ageOf(world); if (!powers) return { world, says: [] }; const gone = powers.deals.filter(({ between }) => between.split("|").includes(id)); if (!gone.length) return { world, says: [] };
  return { world: withAge(world, () => ({ powers: { ...powers, deals: powers.deals.filter((one) => !gone.includes(one)) } })), says: gone.map(({ between }) => { const other = between.split("|").find((one) => one !== id); return `The treaty of ${POWER_ROWS[id].in} with ${hasMet(world, other, date) ? POWER_ROWS[other].in : "a people you haven't met"} went with whoever had the throne`; }) };
};
/** A battle somebody of the Earth fought in, written into their war (powerJoin.js): `result` with its sides as `fight.sides` has them. { world }. */
export const withPowerFight = (world, fight, result, date) => {
  const state = structuredClone(ageOf(world).powers || {}), war = state.wars?.find(({ id }) => id === fight.id); if (!war) return { world }; const rows = [], came = `other:${war.held === war.by ? war.on : war.by}`, sides = [...result.sides].sort((a, b) => (b.party === came) - (a.party === came));
  withFight(state, war, { ...result, sides }, date, powerDials(world), (kind, what) => { const says = said(world, date, kind, what); if (says) rows.push({ on: date, what: ROW, id: war.id, says }); });
  return { world: withAge(world, (age) => ({ powers: state, ...(rows.length ? told(age, ...rows) : {}) })) };
};
/** They sign a treaty, or make peace, on a day between their own: he asked them to (powerWord.js). Peace leaves the region with whoever holds the star. Both: { world, says }. */
export const withPowerTreaty = (world, a, b, date) => {
  const state = structuredClone(ageOf(world).powers), till = monthsOn(date, Math.round(powerDials(world).lasts * 12)); state.deals.push({ between: pairOf(a, b), kind: "treaty", since: date, till }); state.warned = state.warned.filter((one) => pairOf(one.by, one.on) !== pairOf(a, b));
  return { world: withAge(world, () => ({ powers: state })), says: said(world, date, "treaty", { a, b, till }) };
};
export const withPowerPeace = (world, a, b, date) => {
  const state = structuredClone(ageOf(world).powers); let over = null; ends(state, warOf(state, a, b), warOf(state, a, b).held, date, powerDials(world), (_kind, what) => { over = what; });
  return { world: afterWar(withAge(world, () => ({ powers: state })), over, date), says: said(world, date, "peace", over) };
};
export { POWER_ROWS };
