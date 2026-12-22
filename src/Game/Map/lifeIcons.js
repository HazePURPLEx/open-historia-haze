/*! Open Historia — the icons of his world on the map © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// The badges LifeLayers.jsx draws his things with (runtime/lifeOnMap.js LIFE_KINDS): a dark disc, a ring in the
// kind's colour and a white pictogram, drawn once into a canvas and handed to the map as an image. Flat colours only
// (no gradient, nothing purple: the house rules).

// Each kind's ring colour, and its pictogram as 24×24 SVG path data, stroked.
export const LIFE_ICONS = Object.freeze({
  home: { colour: "#e0a43a", paths: ["M4 11.5 12 4.5l8 7", "M6.5 10v9.5h11V10", "M10.5 19.5v-5h3v5"] },
  vehicle: { colour: "#9fb3c8", paths: ["M3.5 16.5v-3l2.2-4.6h12.6l2.2 4.6v3z", "M7 16.5v2", "M17 16.5v2", "M6.5 13.2h1.5", "M16 13.2h1.5"] },
  business: { colour: "#46b37b", paths: ["M4 8.5h16v10.5H4z", "M9 8.5V6.2h6v2.3", "M4 13h16"] },
  study: { colour: "#4a90d9", paths: ["M2.5 9.5 12 5.5l9.5 4L12 13.5z", "M6.5 11.3v4.4c3 2.2 8 2.2 11 0v-4.4", "M21.5 9.5v5"] },
  job: { colour: "#2fa59a", paths: ["M5 19.5v-14h9v14", "M14 10h5v9.5", "M8 8.5h3", "M8 12h3", "M8 15.5h3", "M3.5 19.5h17"] },
  circle: { colour: "#d4af37", paths: ["M12 3.8l2.4 5 5.4.6-4 3.7 1.1 5.4L12 15.8l-4.9 2.7 1.1-5.4-4-3.7 5.4-.6z"] },
  friend: { colour: "#e07a5f", paths: ["M12 19.5c-7-5-8.4-9.3-6-11.6 2-1.9 4.6-1 6 1.3 1.4-2.3 4-3.2 6-1.3 2.4 2.3 1 6.6-6 11.6z"] },
  agent: { colour: "#c0392b", paths: ["M2.5 12c3.5-5.5 15.5-5.5 19 0-3.5 5.5-15.5 5.5-19 0z", "M12 9.2a2.8 2.8 0 1 0 0 5.6 2.8 2.8 0 1 0 0-5.6z"] },
  people: { colour: "#b8c0c8", paths: ["M12 4.6a3.4 3.4 0 1 0 0 6.8 3.4 3.4 0 1 0 0-6.8z", "M5.2 19.6c.9-4.4 12.7-4.4 13.6 0"] },
});

export const lifeIconId = (kind) => `life-${kind}`;
// The layers a click on him or his things is taken by (LifeLayers.jsx); Nations.jsx leaves such a click alone.
export const LIFE_CLICK_LAYERS = Object.freeze(["life-things", "life-around", "life-around-clusters", "life-near-ring", "life-near-things", "life-clusters", "life-him-count", "life-him"]);
export const LIFE_ICON_IDS = Object.freeze(Object.keys(LIFE_ICONS).map(lifeIconId));
const KIND_OF_ID = new Map(Object.keys(LIFE_ICONS).map((kind) => [lifeIconId(kind), kind]));

// Drawn at twice its size on the screen, for sharp edges on a fine screen.
export const LIFE_ICON_PIXEL_RATIO = 2;
const SIZE = 44;

// The badge for `kind` as the map takes an image ({ width, height, data }), or null where nothing can draw it.
export const lifeIcon = (kind) => {
  const icon = LIFE_ICONS[kind];
  if (!icon || typeof document === "undefined") return null;
  const canvas = document.createElement("canvas");
  canvas.width = SIZE;
  canvas.height = SIZE;
  const ctx = canvas.getContext("2d");
  if (!ctx || typeof Path2D === "undefined") return null;
  const middle = SIZE / 2;
  ctx.beginPath();
  ctx.arc(middle, middle, middle - 3, 0, Math.PI * 2);
  ctx.fillStyle = "#14181f";
  ctx.fill();
  ctx.lineWidth = 3.5;
  ctx.strokeStyle = icon.colour;
  ctx.stroke();
  ctx.save();
  // The 24-unit pictogram, 26 pixels across, in the middle.
  const scale = 26 / 24;
  ctx.translate(middle - 12 * scale, middle - 12 * scale);
  ctx.scale(scale, scale);
  ctx.lineWidth = 1.9;
  ctx.lineCap = "round";
  ctx.lineJoin = "round";
  ctx.strokeStyle = "#ffffff";
  for (const path of icon.paths) ctx.stroke(new Path2D(path));
  ctx.restore();
  const { data } = ctx.getImageData(0, 0, SIZE, SIZE);
  return { width: SIZE, height: SIZE, data: new Uint8Array(data.buffer) };
};

// Puts the badge the map asks for on it, if it is one of these and it is not there yet.
export const provideLifeIcon = (map, id) => {
  const kind = KIND_OF_ID.get(id);
  if (!kind) return;
  try {
    if (map.hasImage(id)) return;
    const image = lifeIcon(kind);
    if (image) map.addImage(id, image, { pixelRatio: LIFE_ICON_PIXEL_RATIO });
  } catch { /* the map is between styles: asked again when the next one has loaded */ }
};
