/*! Open Historia — where a base stands on the Moon or Mars © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// A structure in space (markerFamily.js spaceBodyOf) keeps its `lng`/`lat` on
// the Earth: the launch site it went up from, which is where the map found it
// a place. A base on the Moon or Mars also stands somewhere on that body, and
// the Moon view (Map/MoonLayer.jsx) and the Moon in the globe's sky
// (Map/spaceScene.js) draw it there:
//
//   - its own `surface` { lng, lat }, when one was set (kept by gameState.js
//     normalizeMarkerEntry; a later step lets the story or the Game Master set it);
//   - else a place of its own, the same each time, from its id: on the Moon
//     toward the south pole, where the real plans for bases are (62° to 76°
//     south: the pole itself is beyond what the flat map can show), and on
//     Mars between 40° north and 40° south.
//
// Pure. Loads in plain Node.

import { spaceBodyOf } from "./markerFamily.js";

const clean = (value) => String(value ?? "").trim();

// A number from 0 up to 1 that belongs to one thing.
const chance = (id, what) => {
  const text = `${id}|${what}`;
  let hash = 2166136261;
  for (let index = 0; index < text.length; index += 1) {
    hash ^= text.charCodeAt(index);
    hash = Math.imul(hash, 16777619);
  }
  return ((hash >>> 0) % 100000) / 100000;
};

const round4 = (value) => Math.round(value * 10000) / 10000;

// A place on a body as kept: { lng, lat } within range, or null.
export const normalizeSurfacePlace = (value) => {
  if (!value || typeof value !== "object") return null;
  const lng = Number(value.lng);
  const lat = Number(value.lat);
  if (!Number.isFinite(lng) || !Number.isFinite(lat) || Math.abs(lat) > 90) return null;
  return { lng: round4(((lng + 180) % 360 + 360) % 360 - 180), lat: round4(lat) };
};

// Where a base stands on its body ({ lng, lat }), or null for anything not on the Moon or Mars.
export const surfacePlaceOf = (marker) => {
  const body = spaceBodyOf(marker);
  if (body !== "moon" && body !== "mars") return null;
  const own = normalizeSurfacePlace(marker?.surface);
  if (own) return own;
  const id = clean(marker?.id) || clean(marker?.name);
  const lng = round4(chance(id, "lng") * 360 - 180);
  const lat = body === "moon" ? round4(-62 - 14 * chance(id, "lat")) : round4(80 * chance(id, "lat") - 40);
  return { lng, lat };
};
