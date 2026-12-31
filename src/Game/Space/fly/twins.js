/*! Open Historia — the other of two worlds that go round each other, as it hangs over the one he is at © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// The two always turn the same side to each other, so over any place of the one the other stands still in the sky. Where that is, how large it is beside this one and what it looks like is said here
// once: for the picture round his ship (places.js), for the sky over the ground he lands on (land/skies.js) and for a city he walks into (walk/Walk.jsx).
import { starOf, worldsRound } from "../../../runtime/space/age/stars.js";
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
/** Where it stands, from the middle of the world he is at, and how large it is, both in the size of that one: as on the map (zoom/zoomView.js twinOf). `base`: { lng, lat } of his first place there. Low in the sky to the east of that one, so that he has it before him as he comes, and from the ground sees it over the hills. */
export const twinAt = (twin, { lng, lat }) => {
  const size = twin.twinOf ? 0.86 : 1 / 0.86, b = Math.max(-62, Math.min(62, lat)), up = onBall({ lng, lat: b }), east = [Math.cos(lng * RAD), 0.3 * Math.cos(b * RAD), -Math.sin(lng * RAD)], fore = unit(east.map((v, n) => v - up[n] * dot(east, up))), right = cross(fore, up);
  return { at: times(unit(fore.map((v, n) => v + 0.1 * right[n] + 0.35 * up[n])), 2.5 * Math.max(1, size)), r: size };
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
