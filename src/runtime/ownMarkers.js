/*! Open Historia — the markers he puts on the map himself © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// A name and a colour on a spot of the Earth, his alone: nobody in the game knows of them, the AI is never told, and nothing goes by them. They are world.ownMarkers,
// and undefined where he has none, so that a save without any is as it was. Pure.
const finite = (...values) => values.every((value) => typeof value === "number" && Number.isFinite(value));
const list = (value) => (Array.isArray(value) ? value : []), text = (value, most) => String(value ?? "").replace(/\s+/g, " ").trim().slice(0, most).trim();
export const MARKER_NAME_MOST = 60;
export const MARKER_COLOURS = Object.freeze({ gold: "#ffc04a", red: "#e0664f", green: "#4fb884", blue: "#4a97dd", teal: "#35b3a6", white: "#f3f1ea" });
const FIRST = "gold";

export const markersKept = (value) => list(value).filter((one) => text(one?.id, 60) && text(one?.name, MARKER_NAME_MOST) && finite(one.lng, one.lat) && Math.abs(one.lng) <= 180 && Math.abs(one.lat) <= 90).map((one) => ({
  id: text(one.id, 60), name: text(one.name, MARKER_NAME_MOST), colour: Object.hasOwn(MARKER_COLOURS, one.colour) ? one.colour : FIRST, lng: one.lng, lat: one.lat,
}));
export const markersOf = (world) => markersKept(world?.ownMarkers);
const withThem = (world, markers) => { const { ownMarkers: _was, ...rest } = world || {}; return markers.length ? { ...rest, ownMarkers: markers } : rest; };
/** One put on the map, or changed where there is one with its id. { world } or { world, problem }. */
export const withMarker = (world, marker) => {
  const [made] = markersKept([marker]); if (!made) return { world, problem: text(marker?.name, MARKER_NAME_MOST) ? "Press the map where it goes." : "Give it a name." };
  const markers = markersOf(world), at = markers.findIndex((one) => one.id === made.id);
  return { world: withThem(world, at < 0 ? [...markers, made] : markers.map((one, n) => (n === at ? made : one))) };
};
export const withoutMarker = (world, id) => ({ world: withThem(world, markersOf(world).filter((one) => one.id !== id)) });

// What a change to them was, for the history of changes (recordChanges.js).
export const markersMoved = (before, after) => {
  const was = markersKept(before), now = markersKept(after);
  return [
    ...now.filter((one) => !was.some((old) => old.id === one.id)).map((one) => `Marker put on the map: ${one.name}`),
    ...was.filter((old) => !now.some((one) => one.id === old.id)).map((old) => `Marker taken off the map: ${old.name}`),
    ...now.filter((one) => { const old = was.find((row) => row.id === one.id); return old && JSON.stringify(old) !== JSON.stringify(one); }).map((one) => `Marker changed: ${one.name}`),
  ];
};
