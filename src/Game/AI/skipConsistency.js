/*! Open Historia — what the game itself works out after a time skip © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// Fork: the game's own consistency pass after a time skip. A model tells the story right and leaves out a line of
// bookkeeping (a skip put a satellite in orbit and wrote no launch, 2026-12-09); each rule here fills one such gap from
// the answer's own structured facts, never from its words (the owner's rule: no keywording), and stands aside
// wherever the answer already wrote the line itself, so nothing is ever drawn or counted twice.
//
// A rule is { id, says, apply }:
//   id     a short name, for the log and the tests
//   says   what it does, in a sentence
//   apply  ({ events, date }) => what it adds: { strikes } (strike records as placeStrikes makes them, ids left for
//          the pass to give), and nothing it does not change
// Pure, and runs in bare node. A new rule goes on SKIP_CONSISTENCY_RULES with a test of its own.

import { decodeEventStrikes } from "./nativeFrontLedger.js";
import { spaceBodyOf } from "../../runtime/markerFamily.js";
import { isLaunch } from "../../runtime/strikes.js";

const list = (value) => (Array.isArray(value) ? value : []);
const text = (value) => (typeof value === "string" ? value.trim() : "");

// A structure an event builds in space went up on a rocket: the rocket is drawn going up from where it left (its
// place on the map, spaceScene.js), unless the event wrote a rocket launch of its own.
export const SPACE_BUILD_LAUNCH = Object.freeze({
  id: "space-build-launch",
  says: "A structure an event builds in space is drawn going up on a rocket, where the event drew none.",
  apply: ({ events = [], date = "" } = {}) => ({
    strikes: list(events).flatMap((event) => {
      if (decodeEventStrikes(event?.impacts?.strikes, event?.id).some((strike) => isLaunch(strike.weapon))) return [];
      return list(event?.impacts?.markerOps)
        .filter((op) => text(op?.op).toLowerCase() === "build" && spaceBodyOf(op?.marker)
          && Number.isFinite(Number(op?.marker?.lng)) && Number.isFinite(Number(op?.marker?.lat)) && text(op?.marker?.ownerCode))
        .map((op) => {
          const pad = { name: text(op.marker.name), lng: Number(op.marker.lng), lat: Number(op.marker.lat) };
          return { eventId: text(event?.id), date: text(event?.date) || text(date), owner: text(op.marker.ownerCode), weapon: "rocket launch", count: 1, down: 0, from: pad, to: pad };
        });
    }),
  }),
});

export const SKIP_CONSISTENCY_RULES = Object.freeze([SPACE_BUILD_LAUNCH]);

// Every rule run over the turn's fresh events: what they add between them, at most `room` strikes, each given its id.
//   { strikes, fired: [{ id, strikes }] }  (fired says which rules added what, for the log)
export const consistencyAfterSkip = ({ events = [], date = "", room = Infinity, rules = SKIP_CONSISTENCY_RULES } = {}) => {
  const strikes = [];
  const fired = [];
  for (const rule of list(rules)) {
    let added;
    try {
      added = rule.apply({ events, date }) ?? {};
    } catch (error) {
      console.warn(`[skip] the consistency rule ${rule?.id} failed; this turn goes without it.`, error);
      continue;
    }
    const taken = list(added.strikes).slice(0, Math.max(0, room - strikes.length));
    if (taken.length) fired.push({ id: rule.id, strikes: taken.length });
    strikes.push(...taken);
  }
  return {
    strikes: strikes.map((strike, at) => ({ id: `skip-rule:${text(date)}:${at}`, ...strike })),
    fired,
  };
};
