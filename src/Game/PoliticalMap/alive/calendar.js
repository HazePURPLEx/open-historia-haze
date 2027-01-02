/*! Open Historia — where the calendar's real events happen, for the map © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// The scenario says where each of its events happens (server/scriptedPlaces.js). That is looked up here as the map is drawn, by the id the event was told under (runtime/live/liveDays.js), and is never
// written on the event itself: the AI is told what it always was. Nothing is looked for in an event's words. Pure.
import { VOTES } from "../../../runtime/votes.js";

const list = (value) => (Array.isArray(value) ? value : []);
// A Map: the id an event is told under, and its places. One the country voted on is told by its count, under the vote's own id.
export const calendarPlaces = (beats) => {
  const of = new Map(list(beats).filter((beat) => beat?.id && list(beat.places).length).map((beat) => [beat.id, beat.places])), out = new Map();
  for (const beat of list(beats)) if (of.has(beat?.id)) out.set(beat.vote ? `live-vote-${beat.id}` : `live-${beat.id}`, of.get(beat.id));
  for (const vote of VOTES) if (of.has(vote.beat)) out.set(`live-vote-${vote.id}`, of.get(vote.beat));
  return out;
};
// The events of the save, and those the days on the screen have brought that aren't in it yet (Live/liveClock.js `told`), each once: { events, date }, `date` the day it is on the screen.
export const storyNow = (events, told, date) => {
  const saved = list(events), had = new Set(saved.map((one) => one?.id)), fresh = list(told).filter((one) => one.date > date && !had.has(one.id)).map((one) => ({ ...one, unsaved: true }));
  return { events: fresh.length ? [...saved, ...fresh] : saved, date: fresh.reduce((last, one) => (one.date > last ? one.date : last), date) };
};
