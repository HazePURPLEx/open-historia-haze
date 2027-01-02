/*! Open Historia — the icons of his world on the map © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// The badges LifeLayers.jsx draws his things with (runtime/lifeOnMap.js LIFE_KINDS): a dark disc, a ring in the
// kind's colour and a white pictogram, drawn once into a canvas and handed to the map as an image. Flat colours only
// (no gradient, nothing purple: the house rules).

const CAR = Object.freeze(["M3.5 16.5v-3l2.2-4.6h12.6l2.2 4.6v3z", "M7 16.5v2", "M17 16.5v2", "M6.5 13.2h1.5", "M16 13.2h1.5"]);
// Each kind's ring colour, and its pictogram as 24×24 SVG path data, stroked.
export const LIFE_ICONS = Object.freeze({
  home: { colour: "#e0a43a", paths: ["M4 11.5 12 4.5l8 7", "M6.5 10v9.5h11V10", "M10.5 19.5v-5h3v5"] },
  vehicle: { colour: "#9fb3c8", paths: CAR },
  business: { colour: "#46b37b", paths: ["M4 8.5h16v10.5H4z", "M9 8.5V6.2h6v2.3", "M4 13h16"] },
  study: { colour: "#4a90d9", paths: ["M2.5 9.5 12 5.5l9.5 4L12 13.5z", "M6.5 11.3v4.4c3 2.2 8 2.2 11 0v-4.4", "M21.5 9.5v5"] },
  job: { colour: "#2fa59a", paths: ["M5 19.5v-14h9v14", "M14 10h5v9.5", "M8 8.5h3", "M8 12h3", "M8 15.5h3", "M3.5 19.5h17"] },
  circle: { colour: "#d4af37", paths: ["M12 3.8l2.4 5 5.4.6-4 3.7 1.1 5.4L12 15.8l-4.9 2.7 1.1-5.4-4-3.7 5.4-.6z"] },
  friend: { colour: "#e07a5f", paths: ["M12 19.5c-7-5-8.4-9.3-6-11.6 2-1.9 4.6-1 6 1.3 1.4-2.3 4-3.2 6-1.3 2.4 2.3 1 6.6-6 11.6z"] },
  agent: { colour: "#c0392b", paths: ["M2.5 12c3.5-5.5 15.5-5.5 19 0-3.5 5.5-15.5 5.5-19 0z", "M12 9.2a2.8 2.8 0 1 0 0 5.6 2.8 2.8 0 1 0 0-5.6z"] },
  people: { colour: "#b8c0c8", paths: ["M12 4.6a3.4 3.4 0 1 0 0 6.8 3.4 3.4 0 1 0 0-6.8z", "M5.2 19.6c.9-4.4 12.7-4.4 13.6 0"] },
  // Land he has bought (runtime/plots.js).
  plot: { colour: "#e0a43a", paths: ["M4 7.5 14 4.5l6 11-12 4z", "M9 6l5.5 11.5"] },
  // What kind of home, vehicle or business it is, where its record says so (the one map's plan, "His mark on the map").
  warehouse: { colour: "#e0a43a", paths: ["M3 19.5V9.6l9-5.1 9 5.1v9.9", "M7.5 19.5v-7h9v7", "M7.5 16h9"] },
  tower: { colour: "#e0a43a", paths: ["M12 2.5v4", "M8.5 20V6.5h7V20", "M4.5 20h15", "M12 10.5v5"] },
  island: { colour: "#e0a43a", paths: ["M3 20c3-3.6 15-3.6 18 0", "M11.5 17c0-3.8.5-6.2 2-8.6", "M13.5 8.4C11 6 7.6 6.6 6.3 9.6", "M13.5 8.4c2.2-2.6 5.8-2 7 1.2", "M13.5 8.4c-.6-2.4.2-4 2-4.9"] },
  car: { colour: "#9fb3c8", paths: CAR },
  boat: { colour: "#9fb3c8", paths: ["M3 16h18l-2.8 4H5.8z", "M11 12.8V3.5l-6 9.3z", "M14.5 12.8V7l4 5.8z"] },
  plane: { colour: "#9fb3c8", paths: ["M12 2.8c1.2 0 1.7 1.4 1.7 3v3.4l7.3 4.5v2l-7.3-2.2v3.8l2.3 1.8v1.7l-4-1-4 1v-1.7l2.3-1.8v-3.8L3 15.7v-2l7.3-4.5V5.8c0-1.6.5-3 1.7-3z"] },
  office: { colour: "#46b37b", paths: ["M5 20V4h14v16z", "M9 8.3h1", "M14 8.3h1", "M9 12.3h1", "M14 12.3h1", "M12 20v-3.2"] },
  cafe: { colour: "#46b37b", paths: ["M4.5 9h11.5v5.5a5 5 0 0 1-5 5H9.5a5 5 0 0 1-5-5z", "M16 11h1.5a2.7 2.7 0 0 1 0 5.4H15.6", "M8 3.5v2.2", "M12.5 3.5v2.2"] },
  shop: { colour: "#46b37b", paths: ["M5 4.5h14l2 5.5a3 3 0 0 1-6 0 3 3 0 0 1-6 0 3 3 0 0 1-6 0z", "M5 13.5V20h14v-6.5"] },
  lab: { colour: "#46b37b", paths: ["M8.8 3.8h6.4", "M10.2 3.8v6L4.9 18c-.7 1.1 0 2.2 1.2 2.2h11.8c1.2 0 1.9-1.1 1.2-2.2l-5.3-8.2v-6", "M7.8 15h8.4"] },
  base: { colour: "#9fb3c8", paths: ["M2.5 20V5h4.5v5.5h2.5V5h5v5.5H17V5h4.5V20z", "M12 20v-3.5"] },
  // Somebody who sells to his dealers (runtime/turf/suppliers.js): a crate.
  supplier: { colour: "#ffc04a", paths: ["M4 7.5h16v12H4z", "M4 11.5h16", "M9.5 7.5v4", "M14.5 7.5v4", "M9 4.5h6v3H9z"] },
  // Where his rockets leave from, and where what his Freighters bring lands (runtime/space/launchSite.js, age/port.js).
  launch: { colour: "#ffc04a", paths: ["M12 2.8c2.6 2.4 3.6 5.4 3.6 8.4v4.6H8.4v-4.6c0-3 1-6 3.6-8.4z", "M8.4 12 5 16v2.6l3.4-1.8", "M15.6 12 19 16v2.6l-3.4-1.8", "M12 18.2v3", "M12 8.6v1.6"] },
  port: { colour: "#ffc04a", paths: ["M12 2.8v9", "M8.4 8.4 12 12l3.6-3.6", "M3.5 14.5h17l-2 5.7h-13z", "M8.5 17.3h7"] },
  robots: { colour: "#9fb3c8", paths: ["M5 8.5h14V19.5H5z", "M12 8.5V4.5", "M9.3 12.8v2", "M14.7 12.8v2", "M2 12.5v3.5", "M22 12.5v3.5"] },
});

// A thing's icon: by its `look` where its record has one, else by its `kind`.
export const lifeIconOf = ({ look, kind } = {}) => LIFE_ICONS[look] || LIFE_ICONS[kind] || LIFE_ICONS.people;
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
