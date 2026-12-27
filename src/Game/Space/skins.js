/*! Open Historia — the Earth's land, and the game's own pictures of the Moon and Mars, for their globes © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// The Earth on the Space screen has the land of the game's own map (public/maps/fate-provinces.json, already there for the flat map); the Moon and Mars
// wear the pictures their own maps are made of (public/moon, public/mars), once either comes near. Nothing is fetched from anywhere else.
import { latOf, lngOf, outlineOf, pointsOf, readShapes } from "../PoliticalMap/geometry.js";

const BASE = import.meta.env?.BASE_URL || "/";
const drawing = (w, h) => { const canvas = document.createElement("canvas"); canvas.width = w; canvas.height = h; return canvas.getContext("2d", { willReadFrequently: true }); };
const maskOf = (shapes, w, h) => {
  const g = drawing(w, h), rings = outlineOf(shapes, shapes.areas.keys()).map((ring) => pointsOf(shapes.far, ring));
  g.fillStyle = "#fff"; g.beginPath();
  for (const ring of rings) for (let at = 0; at < ring.length; at += 2) { const x = ((lngOf(ring[at]) + 180) / 360) * w, y = ((90 - latOf(ring[at + 1])) / 180) * h; if (at) g.lineTo(x, y); else g.moveTo(x, y); }
  g.fill("evenodd");
  // (The map ends short of the south pole: all of that is land.)
  g.fillRect(0, (h * 172) / 180, w, h);
  const { data } = g.getImageData(0, 0, w, h), out = new Uint8Array(w * h);
  for (let at = 0; at < out.length; at += 1) out[at] = data[at * 4 + 3];
  return out;
};
let land = null;
export const landMasks = () => (land ??= fetch(`${BASE}maps/fate-provinces.json`).then((answer) => (answer.ok ? answer.json() : Promise.reject(new Error(String(answer.status))))).then((file) => { const shapes = readShapes(file); return { fine: maskOf(shapes, 512, 256), small: maskOf(shapes, 128, 64) }; }).catch(() => { land = null; return null; }));

// A picture in the map's own projection, laid out evenly by latitude, as a globe's skin is.
const worn = new Map();
export const pictureSkin = (key) => {
  if (!["moon", "mars"].includes(key)) return Promise.resolve(null);
  if (!worn.has(key)) worn.set(key, new Promise((done) => {
    const image = new Image(); image.onerror = () => done(null);
    image.onload = () => {
      const size = 1024, w = 768, h = 384, g = drawing(size, size); g.drawImage(image, 0, 0, size, size);
      const from = g.getImageData(0, 0, size, size).data, data = new Uint8ClampedArray(w * h * 3);
      for (let row = 0; row < h; row += 1) {
        const lat = Math.max(-84.9, Math.min(84.9, 90 - ((row + 0.5) * 180) / h)), y = Math.min(size - 1, Math.max(0, Math.round((0.5 - Math.log(Math.tan(Math.PI / 4 + (lat * Math.PI) / 360)) / (2 * Math.PI)) * size)));
        for (let col = 0; col < w; col += 1) { const a = (y * size + Math.min(size - 1, Math.floor(((col + 0.5) * size) / w))) * 4, at = (row * w + col) * 3, lift = key === "moon" ? 1.25 : 1.1; data[at] = from[a] * lift; data[at + 1] = from[a + 1] * lift; data[at + 2] = from[a + 2] * lift; }
      }
      done({ w, h, data });
    };
    fetch(`${BASE}${key}/${key}.jpg`).then((answer) => answer.blob()).then((blob) => { image.src = URL.createObjectURL(blob); }).catch(() => done(null));
  }));
  return worn.get(key);
};
