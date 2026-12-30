/*! Open Historia — the high people of the other peoples: who wears a shield, and who follows when one of them dies © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// A people never goes without somebody in a place that decides something: whoever dies by the player's hand is followed on the same day, so every vote, treaty and story has somebody to go on with.
//
//   id      as their own files know them (councilLiss.js for the seven)
//   name    who has the place first           next   who has it after them, and after those
//   seat    they have a vote in the council, which stays when they die: only what moved that one voice is gone with them
//   leads   they speak for the people: whoever follows speaks for it
//
// Kept in the people's row of the one record (others.js): fallen [{ id, on }], in order. A people without a list here has nobody the player can kill. Nothing is told to the AI. Pure.
import { otherBy, withOther } from "./others.js";
import { withRule } from "./rule.js";

const high = (id, name, next, more = {}) => Object.freeze({ id, name, next, ...more });
export const HIGH = Object.freeze({
  liss: Object.freeze([
    // (The seven choose the First Light from among themselves. The one of the docks has sat there the longest after her.)
    high("ilvane", "Ilvane, the First Light", ["The Tidemother of the docks, the First Light", "The Tidemother of the long voyages, the First Light", "The new First Light"], { seat: true, leads: true }),
    // (When a seat is free, the next eldest woman comes ashore to it.)
    high("docks", "The Tidemother of the docks", ["The new Tidemother of the docks"], { seat: true }), high("voyages", "The Tidemother of the long voyages", ["The new Tidemother of the long voyages"], { seat: true }),
    high("shores", "The Tidemother of the far shores", ["The new Tidemother of the far shores"], { seat: true }), high("gardens", "The Tidemother of the gardens", ["The new Tidemother of the gardens"], { seat: true }),
    high("quiet", "The Tidemother of the quiet water", ["The new Tidemother of the quiet water"], { seat: true }), high("caelor", "Caelor", ["Serethil", "Whoever commands the guard"]),
  ]),
});
const list = (value) => (Array.isArray(value) ? value : []);
export const highOf = (people, id) => (HIGH[people] || []).find((one) => one.id === id) || null;
/** Those of a people who died by his hand until a day, in order: [{ id, on }]. */
export const fallenOf = (world, people, date = "9999-12-31") => list(otherBy(world, people)?.fallen).filter((one) => one?.id && one.on <= date);
/** Who has a place of theirs on a day: { id, name, since, nth }. `nth`: 0 for the first of them. Null where there is no such place. */
export const highNow = (world, people, id, date) => { const one = highOf(people, id); if (!one) return null; const dead = fallenOf(world, people, date).filter((row) => row.id === id), nth = dead.length; return { id, name: nth ? one.next[Math.min(nth, one.next.length) - 1] : one.name, since: dead.at(-1)?.on || "", nth }; };
/** One of them has died: whoever follows is there at once. { world, was, now } or { world } where there is nobody of that name. */
export const withHighDead = (world, people, id, { date }) => {
  const was = highNow(world, people, id, date); if (!was) return { world };
  const fell = withOther(world, people, ({ fallen }) => ({ fallen: [...list(fallen), { id, on: date }] })), next = highOf(people, id).seat ? withRule(fell, people, ({ marks }) => ({ marks: list(marks).filter(({ voice }) => voice !== id) })) : fell;
  return { world: next, was, now: highNow(next, people, id, date) };
};
