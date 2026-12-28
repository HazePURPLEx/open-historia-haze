/*! Open Historia — the votes a scenario writes itself © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// A scripted event that is a vote (server/scriptedVotes.js), as the votes the game counts have it (votes.js): the same name, day, sides, card and count.
// What of one is saved, once somebody stepped in or it was counted, has the vote itself with it (`def`), so that a save reads the same without its scenario.
//
// Whether one is held at all hangs on the event's own conditions (Game/AI/scriptedEventResolution.js), read off the world as it stands: Britain's Parliament
// has nothing to vote on where the country voted to stay. One whose day it is asks again, once those before it that day are counted. The AI is told of
// none of these votes (votes.js `aiKnows`). Pure.
import { evaluateScriptedEventCondition, evaluateScriptedEventConditions } from "../Game/AI/scriptedEventResolution.js";
import { compareGameDates, isGameDate } from "./gameDates.js";

const list = (value) => (Array.isArray(value) ? value : []);
const clean = (value, most = 160) => String(value ?? "").trim().slice(0, most);

const made = new WeakMap();
const voteOf = (beat) => {
  if (!beat?.vote || !isGameDate(beat.date)) return null;
  if (made.has(beat)) return made.get(beat);
  const rows = list(beat.outcomes).filter((one) => one?.id).map((one) => ({ ...one, side: one.side || one.title, weight: Math.max(0, Number(one.weight) || 0) })), all = rows.reduce((sum, one) => sum + one.weight, 0);
  const sides = rows.map(({ id, side, weight }) => ({ name: side, id, start: (100 * weight) / (all || 1) })), real = [...sides].sort((a, b) => b.start - a.start)[0]?.name;
  const def = sides.length < 2 || !all || new Set(sides.map(({ name }) => name)).size < sides.length ? null : {
    id: beat.id, name: beat.vote.name, held: beat.vote.held || beat.vote.name, country: beat.vote.country, date: beat.date, ...(beat.vote.opens ? { opens: beat.vote.opens } : {}), ...(beat.vote.of ? { of: beat.vote.of, seats: Math.round(all) } : {}), sides, real,
    told: Object.fromEntries(rows.map((one) => [one.side, { title: one.title, text: one.text, then: "", ...(one.means ? { means: one.means } : {}) }])),
    moves: Object.fromEntries(rows.filter((one) => list(one.moves).length).map((one) => [one.side, one.moves.map((move) => ({ ...move, what: one.title }))])),
    leaves: Object.fromEntries(rows.filter((one) => one.leaves).map((one) => [one.side, one.leaves])),
    when: { operator: beat.trigger?.operator || "all", ...(beat.trigger?.requiredCount ? { requiredCount: beat.trigger.requiredCount } : {}), conditions: list(beat.trigger?.conditions) },
  };
  made.set(beat, def && kept(def));
  return made.get(beat);
};
const known = new WeakMap();
// The votes of a scenario's calendar, in its order.
export const writtenVotes = (beats) => {
  if (!Array.isArray(beats)) return [];
  if (!known.has(beats)) known.set(beats, beats.map(voteOf).filter(Boolean));
  return known.get(beats);
};
// One as it was saved, or null where it can't be read.
const read = new WeakMap();
export const keptVote = (raw) => { if (!raw || typeof raw !== "object") return null; if (!read.has(raw)) read.set(raw, kept(raw)); return read.get(raw); };
const kept = (raw) => {
  const sides = list(raw.sides).filter((side) => side?.name && Number.isFinite(side.start)).map(({ name, id, start }) => ({ name, id: clean(id), start })), id = clean(raw.id), own = (value) => (value && typeof value === "object" ? value : {});
  if (!id || !clean(raw.name) || !clean(raw.country) || !isGameDate(raw.date) || sides.length < 2 || sides.some(({ name }) => !raw.told?.[name]?.title)) return null;
  const def = { id, name: raw.name, held: raw.held || raw.name, country: raw.country, date: raw.date, ...(isGameDate(raw.opens) ? { opens: raw.opens } : {}), ...(raw.of === "MPs" && raw.seats > 0 ? { of: "MPs", seats: raw.seats } : {}), sides, real: clean(raw.real) || sides[0].name, told: raw.told, moves: own(raw.moves), leaves: own(raw.leaves), when: own(raw.when) };
  // (What tells one from the calendar's own in votes.js; its event is told by its count, never beside it.)
  return Object.freeze({ ...def, written: true, beats: { [id]: { told: true } } });
};
// What of it goes into the save.
export const forSave = ({ id, name, held, country, date, opens, of, seats, sides, real, told, moves, leaves, when }) => ({ id, name, held, country, date, ...(opens ? { opens } : {}), ...(of ? { of, seats } : {}), sides, real, told, moves, leaves, when });

// Whether it is held, as the world stands. `counting`: on its day, as it is about to be. Before that, one that waits only for another vote of the same day may be.
export const isHeld = (world, vote, { beats = [], counting = false } = {}) => {
  const conditions = list(vote.when.conditions);
  if (!conditions.length || evaluateScriptedEventConditions(vote.when, world).matched) return true;
  if (counting || vote.when.operator !== "all") return false;
  const together = new Set([...writtenVotes(beats), ...list(world?.votes).map((one) => one?.def).filter(Boolean)].filter((one) => compareGameDates(one.date, vote.date) === 0).map((one) => one.id)), settled = (id) => list(world?.votes).some((one) => one?.id === id && one.result);
  return conditions.every((one) => evaluateScriptedEventCondition(one, world).matched || (together.has(one.eventId) && !settled(one.eventId)));
};
// What the last of a country's counted votes says of its leaving an institution: { on }, `on` "" where it stays after all; null where none says anything.
export const leavingBy = (world, institution, isIt = () => true) => list(world?.votes).filter((one) => one?.def && one.result && isIt(one.def.country)).map((one) => ({ date: one.result.date, says: one.def.leaves?.[one.result.side] }))
  .filter(({ says }) => says?.institution === institution).sort((a, b) => compareGameDates(a.date, b.date)).at(-1)?.says || null;
