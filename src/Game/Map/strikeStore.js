/*! Open Historia — which strikes the map is asked to play © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// A card of the Events panel, or a page of its own (Game/Space), asks to see
// one again: the map plays it (StrikeLayers.jsx). What is played by itself, and
// when, is strikeQueue.js's.
//
// One small list of requests and whoever listens. It knows nothing of the map
// and loads anywhere.

let serial = 0;
let request = null;
const listeners = new Set();

const emit = () => {
  for (const listener of [...listeners]) listener();
};

// The last thing asked: { serial, eventId, ids }, or null.
export const getStrikeRequest = () => request;
export const subscribeStrikeRequests = (listener) => {
  listeners.add(listener);
  return () => listeners.delete(listener);
};

// Play these again, whether or not they have been played: by their ids, or
// every strike of an event.
export const replayStrikes = ({ eventId = "", ids = null } = {}) => {
  const event = String(eventId ?? "").trim();
  const wanted = Array.isArray(ids) ? ids.map((id) => String(id ?? "").trim()).filter(Boolean) : null;
  if (!event && !(wanted && wanted.length > 0)) return;
  serial += 1;
  request = { serial, eventId: event, ids: wanted };
  emit();
};

// (For the tests: as if nothing had been asked.)
export const forgetStrikeRequests = () => {
  request = null;
};
