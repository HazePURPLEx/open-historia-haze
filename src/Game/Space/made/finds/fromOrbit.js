/*! Open Historia — the storms of a planet as they are seen from space, and the signal of what there is to find © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// fly/planet.js lays the stormy regions of runtime/space/age/weather.js over the ground it draws, by a small map of where they are: `createStormMap`. It is drawn anew when they have gone on a little, and only for a world that is being looked at.
// `createSignal` says where the thing to find lies, and how long it is until the next storm reaches it.
import { DataTexture, LinearFilter, LinearMipmapLinearFilter, RedFormat, RepeatWrapping, UnsignedByteType } from "three";

const WIDE = 720, TALL = 360, RAD = Math.PI / 180, /* (How much of an hour goes by before it is drawn again.) */ ON = 0.25;
/** The map itself, a byte for each half a degree: `regions`: weather.js `seen`. Pure. */
export const stormsOn = (regions, data = new Uint8Array(WIDE * TALL)) => {
  data.fill(0); for (const { up: [x, y, z], wide, much } of regions) {
    const lat = Math.asin(Math.max(-1, Math.min(1, y))), lng = Math.atan2(x, z), from = Math.max(0, Math.floor(((Math.PI / 2 - lat - wide) / Math.PI) * TALL)), to = Math.min(TALL - 1, Math.ceil(((Math.PI / 2 - lat + wide) / Math.PI) * TALL));
    for (let j = from; j <= to; j += 1) { const b = (0.5 - (j + 0.5) / TALL) * Math.PI, c = Math.cos(b), s = Math.sin(b), half = Math.min(WIDE / 2, Math.ceil((wide / Math.max(0.02, c) / (2 * Math.PI)) * WIDE) + 1), middle = Math.floor((lng / (2 * Math.PI) + 0.5) * WIDE); for (let n = -half; n < half; n += 1) { const i = (((middle + n) % WIDE) + WIDE) % WIDE, a = ((i + 0.5) / WIDE - 0.5) * 2 * Math.PI, d = Math.acos(Math.max(-1, Math.min(1, Math.sin(a) * c * x + s * y + Math.cos(a) * c * z))) / wide; if (d >= 1) continue; const t = Math.min(1, (1 - d) / 0.6), k = Math.round(255 * much * t * t * (3 - 2 * t)); if (k > data[j * WIDE + i]) data[j * WIDE + i] = k; } }
  } return data;
};
/** `weather`: weatherOn's; `hour()`: hourOf's. Gives { texture, step(): it has gone on }. */
export const createStormMap = ({ weather, hour }) => {
  const data = new Uint8Array(WIDE * TALL), texture = new DataTexture(data, WIDE, TALL, RedFormat, UnsignedByteType); Object.assign(texture, { wrapS: RepeatWrapping, magFilter: LinearFilter, minFilter: LinearMipmapLinearFilter, generateMipmaps: true }); let drawn = null; const step = () => { const now = hour(); if (drawn !== null && Math.abs(now - drawn) < ON) return; drawn = now; stormsOn(weather.seen(now), data); texture.needsUpdate = true; }; step();
  return { texture, step };
};
// How often the next storm is asked for, in milliseconds, and how far ahead, in hours.
const ASKS = 4000, AHEAD = 168;
const inHours = (due) => (due === null ? "No storm on its way this week" : due <= 0 ? "In a storm now" : due < 1.5 ? "Storm in about an hour" : due < 40 ? `Storm in about ${Math.round(due)} hours` : `Storm in about ${Math.round(due / 24)} days`);
/** `at`: outings.js placeOfFinds'. Gives { at, name, says(): what the weather does there }. */
export const createSignal = ({ weather, hour, at }) => { const a = at.lng * RAD, b = at.lat * RAD, up = [Math.sin(a) * Math.cos(b), Math.sin(b), Math.cos(a) * Math.cos(b)]; let said = "", asked = -Infinity; return { at, name: "Unknown signal", says() { const now = performance.now(); if (now - asked > ASKS) { asked = now; said = inHours(weather.due(up, hour(), AHEAD)); } return said; } }; };
