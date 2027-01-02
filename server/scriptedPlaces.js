/*! Open Historia — where a scenario's scripted event happens © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// A scripted event may say where it happens, so that the map can show it there (src/Game/PoliticalMap/alive/happens.js). One of real history is no
// different: its town is its scenario's to write, and nothing is looked for in its words.
//
//   places     [{ kind, name, lng, lat }], the first of them the one the map shows
//     kind     "city", "structure" (a building, a launch site) or "sea"
//
// THE MAP ALONE READS IT. It is never copied onto the event that is saved nor put into what the AI is told.
// Shared by the stores (normalizeScriptedEvents) and the game, so it lives under server/ and imports nothing.
const KINDS = ["city", "structure", "sea"], MOST = 4;
const degrees = (value, most) => (value !== null && value !== "" && Number.isFinite(Number(value)) && Math.abs(Number(value)) <= most ? Number(Number(value).toFixed(4)) : null);

// { places } for an event that says so, {} for any other.
export const scriptedPlaceFields = (entry) => {
  const places = (Array.isArray(entry?.places) ? entry.places : []).flatMap((raw) => {
    const kind = String(raw?.kind ?? "").trim().toLowerCase(), name = String(raw?.name ?? "").replace(/\s+/g, " ").trim().slice(0, 120), lng = degrees(raw?.lng, 180), lat = degrees(raw?.lat, 90);
    return KINDS.includes(kind) && name && lng !== null && lat !== null ? [{ kind, name, lng, lat }] : [];
  }).slice(0, MOST);
  return places.length ? { places } : {};
};
