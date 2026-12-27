// The lands of Mars and of the Moon, cut from their measured heights (public/mars and public/moon, heights.webp) into src/runtime/space/age/landsMars.js and
// landsMoon.js. These two are cut beforehand, for the bases of countries stand there by where they really are; any other world is cut as he looks at it.
//   node scripts/space-age/make-lands.mjs mars|moon [a picture to look at.png]
// Their names are the ones the astronomers' union keeps, and each seed is where that place really is, or near it.
import { writeFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import sharp from "sharp";
import { carveLands } from "../../src/runtime/space/age/carve.js";

const HERE = (path) => fileURLToPath(new URL(`../../${path}`, import.meta.url));
// (The first is the one with Jezero Crater, where a ship comes down that was told no more.) name, east, north, what it is good for, what is near it, and how many degrees it has before the others set out
const MARS = [
  ["Isidis", 87.5, 13, "flat", "crater", 4],
  ["Planum Boreum", 0, 88, "ice", "ice", -13], ["Planum Australe", 160, -86, "ice", "ice", -5], ["Vastitas Borealis", 165, 70, "ice", "ice", 0], ["Acidalia", -22, 46.7, "flat", "plain", 4], ["Arcadia", -168, 47, "ice", "ice", 4], ["Utopia", 118, 45, "ice", "plain", 8],
  ["Tempe", -71, 40, "view", "canyon", 0], ["Alba", -110, 40.5, "sun", "mountain", 4], ["Chryse", -40, 27, "flat", "plain", 0], ["Tharsis", -112, 1, "view", "mountain", 12], ["Olympus", -133.8, 18.65, "view", "mountain", 38], ["Amazonis", -163, 20, "flat", "plain", 2],
  ["Elysium", 148, 18, "sun", "mountain", 8], ["Syrtis", 67.1, 9.2, "metal", "mountain", 0], ["Arabia", 12, 22, "flat", "crater", 0], ["Lunae", -65, 11, "flat", "canyon", 0], ["Marineris", -66, -12, "view", "canyon", 22],
  ["Meridiani", -2.5, 0.2, "metal", "plain", 0], ["Margaritifer", -25, -8, "view", "canyon", 0], ["Noachis", -5, -45, "sun", "crater", 0], ["Sabaea", 45, -5, "sun", "crater", 0], ["Tyrrhena", 88, -14, "metal", "crater", 0], ["Hesperia", 112, -22, "flat", "plain", 0],
  ["Cimmeria", 148, -33, "metal", "crater", 0], ["Sirenum", -150, -38, "metal", "crater", 0], ["Daedalia", -127, -22, "sun", "plain", 0], ["Solis", -90, -26, "sun", "plain", 0], ["Aonia", -95, -60, "ice", "crater", 0], ["Argyre", -43, -49.7, "ice", "crater", 8],
  ["Hellas", 70.5, -42.4, "flat", "crater", 14], ["Promethei", 97, -64, "ice", "ice", 0],
];
const MOON = [
  ["Shackleton", 0, -88, "ice", "crater", -6],
  ["Peary", 33, 88, "ice", "crater", -10], ["Frigoris", 1.4, 58, "flat", "plain", 0], ["Imbrium", -15.6, 32.8, "flat", "plain", 8], ["Serenitatis", 17.5, 28, "flat", "plain", 4], ["Crisium", 59.1, 17, "flat", "plain", 4], ["Tranquility", 31.4, 6, "flat", "plain", 6],
  ["Procellarum", -57.4, 18.4, "metal", "canyon", 8], ["Copernicus", -20.1, 6, "view", "crater", 0], ["Nectaris", 42, -20, "sun", "crater", 0], ["Tycho", -11.2, -43.3, "view", "crater", 4], ["Orientale", -92.8, -19.4, "view", "mountain", 4],
  ["Moscoviense", 147.9, 27.3, "metal", "crater", 0], ["Mendeleev", 118, 0, "sun", "crater", 0], ["Korolev", -157, 4, "sun", "crater", 0], ["Aitken", -169, -53, "metal", "crater", 10],
];
// Heights as each picture keeps them (Game/Space/world/worldMaps.js heightAt).
const [which, picture] = process.argv.slice(2), LANDS = { mars: MARS, moon: MOON }[which], NAME = { mars: "Mars", moon: "the Moon" }[which]; if (!LANDS) throw new Error("mars or moon?");
const w = 1440, h = 720, { data, info } = await sharp(HERE(`public/${which}/heights.webp`)).raw().toBuffer({ resolveWithObject: true }), metres = new Float32Array(w * h);
for (let y = 0; y < h; y += 1) for (let x = 0; x < w; x += 1) { let sum = 0, n = 0; for (let v = Math.floor((y * info.height) / h); v < ((y + 1) * info.height) / h; v += 1) for (let u = Math.floor((x * info.width) / w); u < ((x + 1) * info.width) / w; u += 1) { const at = (v * info.width + u) * info.channels; sum += -8000 + 8 * (data[at] * 16 + data[at + 1] / 17); n += 1; } metres[y * w + x] = sum / n; }
const { arcs, rings, beside, whose } = carveLands({ w, h, metres, seeds: LANDS.map(([, lng, lat, , , lead]) => ({ lng, lat, lead })) });
if (rings.some((one) => one.length !== 1)) throw new Error(`A land in more than one piece, or with a hole: ${LANDS.filter((_, n) => rings[n].length !== 1).map(([name]) => name)}`);
// The middle of each: of all its ground, what is furthest from a border.
const RAD = Math.PI / 180, ball = (lng, lat) => [Math.cos(lat * RAD) * Math.cos(lng * RAD), Math.cos(lat * RAD) * Math.sin(lng * RAD), Math.sin(lat * RAD)];
const middles = LANDS.map((_, own) => { const edge = rings[own][0].flatMap((n) => { const arc = arcs[n < 0 ? -1 - n : n]; return Array.from({ length: arc.length / 2 }, (_, k) => ball(arc[k * 2], arc[k * 2 + 1])); }); let best = -1, at = null; for (let y = 4; y < h; y += 6) for (let x = 3; x < w; x += 6) { if (whose[y * w + x] !== own) continue; const lng = ((x + 0.5) / w - 0.5) * 360, lat = (0.5 - (y + 0.5) / h) * 180, p = ball(lng, lat); let least = 9; for (const q of edge) { const d = Math.hypot(p[0] - q[0], p[1] - q[1], p[2] - q[2]); if (d < least) least = d; } if (least > best) { best = least; at = [Math.round(lng * 10) / 10, Math.round(lat * 10) / 10]; } } return at; });
writeFileSync(HERE(`src/runtime/space/age/lands${which === "mars" ? "Mars" : "Moon"}.js`), `/*! Open Historia — the lands of ${NAME} © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// Made by scripts/space-age/make-lands.mjs from the heights of ${NAME}: change it there. How to read it: lands.js.
// (Heights: public/${which}/CREDITS.txt.)
export const LANDS = [
${LANDS.map(([name, , , good, near], n) => `  { id: ${JSON.stringify(name.toLowerCase().replace(/ /g, "-"))}, name: ${JSON.stringify(name)}, good: "${good}", near: "${near}", lng: ${middles[n][0]}, lat: ${middles[n][1]}, ring: [${rings[n][0].join(", ")}], beside: [${beside[n].join(", ")}] },`).join("\n")}
];
export const ARCS = [
${arcs.map((one) => `  [${one.join(",")}],`).join("\n")}
];
`);
console.log(LANDS.length, "lands,", arcs.length, "borders,", arcs.reduce((sum, one) => sum + one.length / 2, 0), "points");
if (picture) {
  const out = Buffer.alloc(w * h * 3); const paint = LANDS.map((_, n) => { const a = n * 2.399963; return [150 + 90 * Math.cos(a), 150 + 90 * Math.cos(a + 2.1), 150 + 90 * Math.cos(a + 4.2)]; });
  for (let n = 0; n < w * h; n += 1) { const shade = Math.max(0.2, Math.min(1.25, 0.62 + metres[n] / 14000 + (metres[n] - metres[Math.floor(n / w) * w + ((n + w - 1) % w)]) / 900)); for (let k = 0; k < 3; k += 1) out[n * 3 + k] = Math.min(255, paint[whose[n]][k] * shade); }
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}">${arcs.map((one) => { let d = "", last = null; for (let k = 0; k < one.length; k += 2) { const x = (one[k] / 360 + 0.5) * w, y = (0.5 - one[k + 1] / 180) * h; d += `${last === null || Math.abs(x - last) > w / 2 ? "M" : "L"}${x.toFixed(1)} ${y.toFixed(1)}`; last = x; } return `<path d="${d}" fill="none" stroke="#fff" stroke-width="1.6"/>`; }).join("")}${LANDS.map(([name], n) => `<text x="${(middles[n][0] / 360 + 0.5) * w}" y="${(0.5 - middles[n][1] / 180) * h}" font-size="17" text-anchor="middle" fill="#000" font-family="sans-serif" font-weight="bold">${name}</text>`).join("")}</svg>`;
  await sharp(out, { raw: { width: w, height: h, channels: 3 } }).composite([{ input: Buffer.from(svg) }]).png().toFile(picture);
}
