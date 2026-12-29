/*! Open Historia — the wars of the great peoples: how one begins, is fought and ends © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// A war is said a year ahead, with its reason and what it is for: one region of the other's, never one with a home in it. Then fleets of real warships fly to a star of that region and meet the ones that
// wait there. Every fleet belongs to somebody's warships (`by`), so whoever goes down is gone from their house.
//
//   state.warned  [{ by, on, said, due, aim, why }]
//   state.wars    [{ id, by, on, since, aim, star, why, held (whose fleet stands in it: `by` or `on`), next (the day somebody sets off), began: { <id>: warships as it began }, fights: [{ on, won, sides: { <id>: [came, lost] } }] }]
//   state.fleets  [{ id, war, of, by: { <part>: warships }, ships, from, to, star, left, due, meets }]     `due`: they are there; `meets`: the day they fight, "" for those that wait
//   state.past    the wars that are over, the newest last
//
// The numbers: rules/numbers.js SPACE_OTHERS, "o-far-…". The working rows of powers.js are changed in place. Nothing is told to the AI. Pure.
import { addGameDays } from "../../gameDates.js";
import { bySum } from "./battles.js";
import { starsIn } from "./farStars.js";
import { monthsOn } from "./others.js";
import { answerOf, atWar, mindOf, pairOf, treatyOf } from "./powerMinds.js";
import { closedRegions, GOOD_NAMES, homeRegion, POWER_ROWS, regionsApart, richesOf } from "./powerRows.js";
import { needsOf, monthsOf, regionsOfPower, shipsOfPower } from "./powerGoods.js";
import { throwOf } from "./rule.js";

const PAST = 30, inName = (id) => POWER_ROWS[id].in, called = (id) => POWER_ROWS[id].name;
export const starName = (key) => starsIn(Number(/^r(\d+)-/.exec(key)?.[1])).find((one) => one.key === key)?.name || "";
const markBoth = (state, from, to, kind, worth, years, date) => { if (worth && years) state.marks.push({ from, to, kind, worth, on: date, till: monthsOn(date, Math.round(years * 12)) }); };
export const partyOfPower = (id) => `other:${id}`;
/** Those of a part that are at home. */
const atHome = (state, id, part) => state.who[id].parts[part].ships - state.fleets.reduce((sum, one) => sum + (one.of === id ? one.by[part] || 0 : 0), 0);
const goesTo = (state, id, aim, share, dials, date, war) => {
  const by = {}; let ships = 0; for (const part of Object.keys(state.who[id].parts)) { const many = Math.floor((Math.max(0, atHome(state, id, part)) * share) / 100); if (many) { by[part] = many; ships += many; } } if (!ships) return null;
  const from = regionsOfPower(state.who[id]).filter((n) => n !== aim).sort((a, b) => regionsApart(a, aim) - regionsApart(b, aim) || a - b)[0] || homeRegion(id), row = { id: `far-${(state.count = (state.count || 0) + 1)}`, war: war.id, of: id, by, ships, from, to: aim, star: war.star, left: date, due: addGameDays(date, Math.max(1, Math.round(dials.way * regionsApart(from, aim)))) };
  state.fleets.push(row); return row;
};

// --- How it begins --------------------------------------------------------------------------------------------------------------------------------------------------------
/** What one would go to war for: a region of the other's within reach, never one with a home in it, rich in what it is shortest of; for whoever begins none, only one that was taken from it. */
export const aimOf = (state, id, on, dials) => {
  const mine = regionsOfPower(state.who[id]), needs = needsOf(state.who[id], dials), [wants] = ["people", "building", "ships"].sort((a, b) => monthsOf(state.who[id], a, needs) - monthsOf(state.who[id], b, needs)), lost = new Set(state.past.filter((one) => one.by === on && one.on === id && one.took).map(({ aim }) => aim));
  const all = regionsOfPower(state.who[on]).filter((n) => !closedRegions().has(n) && (POWER_ROWS[id].begins || lost.has(n))).map((n) => ({ n, far: Math.min(...mine.map((m) => regionsApart(n, m))) })).filter(({ far }) => far <= dials.reach);
  return all.sort((a, b) => richesOf(b.n)[wants] * 2 - b.far - (richesOf(a.n)[wants] * 2 - a.far) || a.n - b.n)[0]?.n || 0;
};
/** Once a year, one people about another: it says that it goes to war, or it doesn't. */
export const wouldFight = (state, id, on, date, dials, tell) => {
  if (atWar(state, id) || atWar(state, on) || treatyOf(state, id, on) || state.warned.some((one) => one.by === id || one.on === id) || (state.truces[pairOf(id, on)] || "") > date) return;
  const mind = mindOf(state, id, on, date, dials); if (mind.mood >= POWER_ROWS[id].warns || shipsOfPower(state.who[id]) * 100 < shipsOfPower(state.who[on]) * dials.dares) return;
  const aim = aimOf(state, id, on, dials); if (!aim || !answerOf(state, id, "war", mind, date.slice(0, 4), dials).yes) return;
  const why = [...mind.reasons].filter(({ worth }) => worth < 0).sort((a, b) => a.worth - b.worth)[0] || { kind: "start" }, due = monthsOn(date, Math.round(dials.notice)); state.warned.push({ by: id, on, said: date, due, aim, why: { kind: why.kind, ...(why.good ? { good: why.good } : {}) } });
  if (due > date) tell("warned", { by: id, on, aim, due, why });
};
export const withWarnings = (state, date, dials, tell) => {
  for (const one of state.warned.filter(({ due }) => due <= date)) {
    state.warned = state.warned.filter((each) => each !== one);
    if (mindOf(state, one.by, one.on, date, dials).mood >= dials.calms || !regionsOfPower(state.who[one.on]).includes(one.aim)) { tell("calmed", one); continue; }
    const star = starsIn(one.aim)[Math.floor(throwOf(state.seed, "star", one.aim, date) * starsIn(one.aim).length)].key;
    const war = { id: `war-${(state.count = (state.count || 0) + 1)}`, by: one.by, on: one.on, since: date, aim: one.aim, star, why: one.why, held: one.on, next: date, began: { [one.by]: shipsOfPower(state.who[one.by]), [one.on]: shipsOfPower(state.who[one.on]) }, fights: [] };
    state.wars.push(war); state.deals = state.deals.filter((each) => each.between !== pairOf(one.by, one.on)); markBoth(state, one.on, one.by, "attacked", -dials.attacked, dials.remembers, date); tell("war", war);
  }
};

// --- A front ---------------------------------------------------------------------------------------------------------------------------------------------------------------
/** Two who fight without an end (powerRows.js `front`): at one star of the other's, every so many months, and it stays whose it was. */
export const frontOf = (state, id, date) => {
  const on = POWER_ROWS[id].front, [aim] = regionsOfPower(state.who[on]).filter((n) => !closedRegions().has(n)).sort((a, b) => regionsApart(a, homeRegion(id)) - regionsApart(b, homeRegion(id)) || a - b), stars = starsIn(aim);
  return { id: `front-${id}`, by: id, on, since: date, aim, star: stars[Math.floor(throwOf("front", id, aim) * stars.length)].key, why: { kind: "front" }, front: true, held: on, next: date, began: {}, fights: [] };
};

// --- How it is fought ------------------------------------------------------------------------------------------------------------------------------------------------------
const sent = (state, war, id) => state.fleets.filter((one) => one.war === war.id && one.of === id), other = (war, id) => (id === war.by ? war.on : war.by);
/** The two sides of a battle, as battles.js bySum and the flight take them; whoever holds the star is the stronger for it. */
export const sidesOf = (state, war, dials) => { const goes = other(war, war.held), side = (id) => ({ party: partyOfPower(id), name: called(id), ships: { cruiser: sent(state, war, id).reduce((sum, one) => sum + one.ships, 0) }, guns: id === war.held ? dials.atHome : 1, shield: 1 }); return [side(goes), side(war.held)]; };
const loses = (state, war, id, many) => {
  // (Out of the houses that sent them, by how many each had there, the largest first for what is left over.)
  const rows = sent(state, war, id), whole = rows.reduce((sum, one) => sum + one.ships, 0); let left = Math.min(many, whole);
  for (const one of rows) for (const part of Object.keys(one.by).sort((a, b) => one.by[b] - one.by[a] || (a < b ? -1 : 1))) { const goes = Math.min(left, one.by[part], Math.ceil((many * one.by[part]) / whole)); one.by[part] -= goes; one.ships -= goes; left -= goes; state.who[id].parts[part].ships -= goes; }
  for (const one of rows) for (const part of Object.keys(one.by)) { const goes = Math.min(left, one.by[part]); one.by[part] -= goes; one.ships -= goes; left -= goes; state.who[id].parts[part].ships -= goes; }
};
/** A battle that has ended: `result` as bySum gives it, its first side whoever came to take the star. */
export const withFight = (state, war, result, date, dials, tell) => {
  const holds = war.held, came = other(war, holds), won = result.won === partyOfPower(came) ? came : holds, sides = {};
  [came, holds].forEach((id, n) => { const had = result.sides[n].ships.cruiser || 0, lost = Math.min(had, result.sides[n].downed.cruiser || 0); sides[id] = [had, lost]; loses(state, war, id, lost); });
  // (Whoever is beaten goes home; whoever has won stays at the star.)
  state.fleets = state.fleets.filter((one) => one.war !== war.id || (one.of === won && one.ships > 0)); for (const one of sent(state, war, won)) delete one.meets;
  war.fights.push({ on: date, won, sides }); war.held = won; war.next = monthsOn(date, Math.round(dials.rests));
  if (war.front) { state.fleets = state.fleets.filter((one) => one.war !== war.id); war.held = war.on; war.next = monthsOn(date, Math.max(1, Math.round(dials.front))); war.fights = war.fights.slice(-6); }
  tell("fight", { ...war, won, lost: other(war, won), sides });
};
/** A war ends: whoever won, or holds the star, has the region. */
export const ends = (state, war, winner, date, dials, tell) => {
  const took = winner === war.by && war.held === war.by, loser = winner ? other(war, winner) : "";
  if (took) { const from = Object.values(state.who[war.on].parts).find(({ regions }) => regions.includes(war.aim)); from.regions = from.regions.filter((n) => n !== war.aim); const [first] = Object.entries(state.who[war.by].parts).sort(([, a], [, b]) => a.regions.length - b.regions.length || regionsApart(a.regions[0], war.aim) - regionsApart(b.regions[0], war.aim)); first[1].regions.push(war.aim); markBoth(state, war.on, war.by, "taken", -dials.taken, dials.remembers, date); }
  state.wars = state.wars.filter((one) => one !== war); state.fleets = state.fleets.filter((one) => one.war !== war.id); state.truces[pairOf(war.by, war.on)] = monthsOn(date, Math.round(dials.truce * 12));
  const over = { id: war.id, by: war.by, on: war.on, since: war.since, till: date, aim: war.aim, why: war.why, won: winner, took, fights: war.fights.length }; state.past = [...state.past, over].slice(-PAST); tell("peace", { ...over, loser });
};
/** The first of a month for each war: somebody sets off, or gives up. */
export const withWarMonth = (state, date, dials, tell) => {
  for (const war of [...state.wars]) {
    if (war.front && !dials.front) continue;
    if (state.fleets.some((one) => one.war === war.id && one.due > date) || state.fleets.some((one) => one.war === war.id && one.meets > date)) continue;
    const weak = [war.by, war.on].filter((id) => shipsOfPower(state.who[id]) * 100 < war.began[id] * dials.gives), goes = other(war, war.held);
    if (!war.front && monthsOn(war.since, Math.round(dials.longest * 12)) <= date) { ends(state, war, war.held, date, dials, tell); continue; }
    // (Whoever would have to come and take the star, and can't any more, gives it up.)
    if (weak.length && (weak.includes(goes) || weak.length === 2)) { ends(state, war, war.held, date, dials, tell); continue; }
    if (war.next > date) continue; const row = goesTo(state, goes, war.aim, dials.sends, dials, date, war); if (!row) { if (!war.front) ends(state, war, war.held, date, dials, tell); continue; }
    if (!sent(state, war, war.held).length) { const waits = goesTo(state, war.held, war.aim, dials.sends, dials, date, war); if (waits) waits.due = waits.due > row.due ? row.due : waits.due; }
    row.meets = addGameDays(row.due, Math.max(0, Math.round(dials.waits))); if (!war.front) tell("sails", { ...war, row });
  }
};
/** The battles that are fought on a day with nobody of the Earth in them. */
export const withFights = (state, world, date, dials, tell) => { for (const war of [...state.wars]) if (state.fleets.some((one) => one.war === war.id && one.meets && one.meets <= date)) { const sides = sidesOf(state, war, dials); withFight(state, war, bySum(world, sides, `${state.seed} ${war.id} ${date}`), date, dials, tell); } };
export const whySaid = (why, id, on) => (why.kind === "front" ? `${inName(id)} eat every world they come to, and ${inName(on)} stand in the way` : why.kind === "short" ? `they are short of ${GOOD_NAMES[why.good].toLowerCase()}, and ${inName(on)} have plenty` : why.kind === "taken" ? `${inName(on)} took a region of theirs` : why.kind === "attacked" ? `${inName(on)} attacked them before` : why.kind === "border" ? `${inName(on)} live too near` : why.kind === "bad" ? "they have quarrelled before" : why.kind === "ended" ? `${inName(on)} let a treaty go` : "they never liked each other");
