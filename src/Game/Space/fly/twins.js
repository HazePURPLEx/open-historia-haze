/*! Open Historia — the other of two worlds that go round each other, as it hangs over the one he is at © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// The two always turn the same side to each other, so over any place of the one the other stands still in the sky. Where that is, how large it is beside this one and what it looks like is said here
// once: for the picture round his ship (places.js), for the sky over the ground he lands on (land/skies.js) and for a city he walks into (walk/Walk.jsx).
import { starOf, worldsRound } from "../../../runtime/space/age/stars.js";
import { isGone } from "../../../runtime/space/age/gone.js";
import { placeAt } from "../../../runtime/space/places.js";
import { withLand } from "../open/ordinary.js";
import { barsNow, worldLook } from "../world/worldLook.js";
import { loadMaps } from "../world/worldMaps.js";
import { skinning } from "../world/worldSkin.js";
import { typeOf } from "../world/worldTypes.js";
import { madeMaps } from "../zoom/madeMaps.js";

const RAD = Math.PI / 180, times = (at, much) => at.map((v) => v * much), dot = (a, b) => a.reduce((sum, v, n) => sum + v * b[n], 0), unit = (at) => times(at, 1 / Math.hypot(...at)), cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
const onBall = ({ lng, lat }) => { const a = lng * RAD, b = lat * RAD; return [Math.sin(a) * Math.cos(b), Math.sin(b), Math.cos(a) * Math.cos(b)]; };
const worked = async (work) => { for (;;) { const until = performance.now() + 24; let next; do next = work.next(); while (!next.done && performance.now() < until); if (next.done) return next.value; await new Promise((go) => { setTimeout(go); }); } };

/** The other of the two, a row of stars.js, or null where a place has none. */
export const twinOf = (place) => { const it = starOf(place) ? placeAt(place) : null; return !it || it.kind === "giant" ? null : worldsRound(starOf(place)).find((row) => row.key === it.twinOf || row.twinOf === it.key) || null; };
const CLEAR = 4 * RAD;
// How far over the ground's own level it has to be (1: as far up as on), for a ball `r` large, `far` from the middle of this one: from the ground it is nearer to the horizon than from the middle, by the size of this one.
const lifted = (r, far) => {
  let low = 0, high = 4;
  for (let n = 0; n < 30; n += 1) { const up = (low + high) / 2, long = Math.hypot(1.005, up), on = (far * 1.005) / long, over = (far * up) / long - 1; if (Math.atan2(over, on) - Math.asin(Math.min(1, r / Math.hypot(on, over))) < CLEAR) low = up; else high = up; }
  return high;
};
/** Whether the other of the two was destroyed: then it hangs in no sky of this one any more. `world`: the record of the game. */
export const twinGone = (world, place, date = "") => { const other = twinOf(place); return Boolean(other) && isGone(world, other.key, date); };
/** Where it stands, from the middle of the world he is at, and how large it is, both in the size of that one: as on the map (zoom/zoomView.js twinOf). `base`: { lng, lat } of his first place there. To the east of that one, so that he has it before him as he comes, and so high that from there the whole of it stands over a level horizon, its lower edge CLEAR above it. */
export const twinAt = (twin, { lng, lat }) => {
  const size = twin.twinOf ? 0.86 : 1 / 0.86, far = 2.5 * Math.max(1, size), up = onBall({ lng, lat }), east = [Math.cos(lng * RAD), 0.3 * Math.cos(lat * RAD), -Math.sin(lng * RAD)], fore = unit(east.map((v, n) => v - up[n] * dot(east, up))), right = cross(fore, up), high = lifted(size, far);
  return { at: times(unit(fore.map((v, n) => v + 0.1 * right[n] + high * up[n])), far), r: size };
};
const maps = new Map();
/** What it looks like, for planet.js createWorld: { maps, look, airless, seaTint }. */
export const twinLook = async (twin) => {
  const { key } = twin, bars = barsNow(twin.bars), airless = bars.air < 0.05 && bars.life < 0.05;
  if (!maps.has(key)) { const made = (async () => { const { clouds } = await loadMaps("mars"), its = { ...(await worked(madeMaps({ key, kind: twin.kind }, 1024, 512))), clouds }; return { maps: its }; })(); maps.clear(); maps.set(key, made); made.catch(() => maps.delete(key)); }
  return { ...(await maps.get(key)), look: withLand(worldLook(key, bars), key), airless, seaTint: typeOf(twin).sea || [1, 1, 1] };
};
/** The same for a sky where no ship draws it (walk/heavensOn.js): { skin (its whole ball, as globes.js has them), rim (the colour of its air, or null) }. */
export const twinSkin = async (twin) => {
  const bars = barsNow(twin.bars), { maps: its, airless } = await twinLook(twin), blue = Math.max(0, Math.min(1, (bars.air - 0.12) / 0.5));
  // (Thin air is full of dust, thick air blue: as planet.js has it.)
  return { skin: await worked(skinning(its, twin.key, bars, 2048, 1024)), rim: airless ? null : [[0.8, 0.3], [0.46, 0.52], [0.27, 1]].map(([dusty, clear]) => 255 * ((dusty + (clear - dusty) * blue) * bars.air ** 0.45) ** (1 / 2.2)) };
};
