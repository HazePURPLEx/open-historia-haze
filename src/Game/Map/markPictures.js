/*! Open Historia — a unit type's mark as a picture for the map © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// A scenario's own unit type is marked by an emoji (runtime/unitTypes.js icon). The map's fonts have no emoji, and a
// label that holds one is slow to place and can drop its whole layer while the map waits on it (a battlefield's troops
// "blinking", a player's recording, 2026-12-07). So a mark is drawn as a picture of its own, made in a canvas the first
// time the map asks for it (styleimagemissing), and laid beside the label, not in it.

export const TROOP_MARK_PREFIX = "troop-mark2-";
const SIZE = 56;

const pictureOf = (mark) => {
  if (typeof document === "undefined") return null;
  const canvas = document.createElement("canvas");
  canvas.width = SIZE;
  canvas.height = SIZE;
  const context = canvas.getContext("2d");
  if (!context) return null;
  const middle = SIZE / 2;
  // The mark alone, lifted off the map by a soft light halo: no disc behind it (a dark disc read as a black blob).
  context.font = `${Math.round(SIZE * 0.62)}px "Apple Color Emoji","Segoe UI Emoji","Noto Color Emoji",sans-serif`;
  context.textAlign = "center";
  context.textBaseline = "middle";
  context.shadowColor = "rgba(255, 255, 255, 0.95)";
  context.shadowBlur = 7;
  context.fillText(mark, middle, middle + 2);
  context.shadowBlur = 3;
  context.fillText(mark, middle, middle + 2);
  return context.getImageData(0, 0, SIZE, SIZE);
};

// For the map's styleimagemissing: makes a troop's mark the first time it is asked for.
export const addTroopMarkPicture = (map, id) => {
  if (!map || typeof id !== "string" || !id.startsWith(TROOP_MARK_PREFIX) || map.hasImage(id)) return;
  const picture = pictureOf(id.slice(TROOP_MARK_PREFIX.length));
  if (picture) map.addImage(id, picture, { pixelRatio: 2 });
};
