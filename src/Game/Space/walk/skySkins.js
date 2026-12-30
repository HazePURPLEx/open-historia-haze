/*! Open Historia — what the moons and planets in a sky are painted with © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// A great one is half a million points of globes.js: a second or more in which nothing else goes on. So they are worked out ahead, a few rows at a time, while a world is made ready (fly/Flight.jsx, fly/system/picture.js),
// and the last few are kept: he often comes back to the same sky, and from space and on foot it is the same one.
import { skinOf } from "../globes.js";
import { heavensOf } from "./heavens.js";

const MOST = 12, kept = new Map(), large = (wide, fine) => (wide > 0.01 ? { w: fine, h: fine / 2 } : { w: 128, h: 64 }), named = (skin, { w }) => `${skin} ${w}`;
const keep = (name, made) => { kept.delete(name); kept.set(name, made); if (kept.size > MOST) kept.delete(kept.keys().next().value); return made; };
/** The skin of one of heavensOf()'s bodies: { w, h, data (rgb) }, not to be changed. `fine`: how many points round a great one has. */
export const skySkin = ({ skin, wide }, fine = 1024) => { const size = large(wide, fine), name = named(skin, size); return keep(name, kept.get(name) || skinOf(skin, size)); };
/** The same for all of them, ahead of it: work to be gone on with, a few rows each time. */
export function* skySkins(bodies, fine = 1024) {
  for (const { skin, wide } of bodies) { const size = large(wide, fine), name = named(skin, size); if (kept.has(name)) continue; const given = { ...size, data: new Uint8ClampedArray(size.w * size.h * 3) }; for (let row = 0; row < size.h; row += 4) { skinOf(skin, { given, row, end: row + 4, ...size }); yield; } keep(name, given); }
}
/** Works them out for the sky over `made` (what fly/places.js placeToFly gave), `ms` at a time. (A giant whose winds are known has a picture of its own: land/skies.js.) */
export const skyAhead = async ({ place, world, giant }, ms = 6) => {
  if (!world || place === "earth") return; const bodies = heavensOf(place, world.look.bars).bodies.slice(0, 3), work = skySkins(bodies.map((one, n) => (giant && !n ? { ...one, wide: 1 } : one)).slice(giant?.skin.winds ? 1 : 0));
  for (;;) { const until = performance.now() + ms; let next; do next = work.next(); while (!next.done && performance.now() < until); if (next.done) return; await new Promise((go) => { setTimeout(go); }); }
};
