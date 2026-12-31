/*! Open Historia — London: Kingsland Road, ten to midnight, in the rain © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
import { createPlace } from "./place.js";
import { createRain, createSplashes } from "./rain.js";
import { createFireworks, createSky } from "./sky.js";

export const createStreet = async ({ renderer, base, bursts = [], at = [9.4, -20] }) => {
  const place = await createPlace({ renderer, base, file: "street.bin", bright: 1.35, shine: .12 }), { scene, all, say, unseen, pieces } = place, sky = createSky(all), show = createFireworks(all, bursts), rain = createRain(all, { many: 26000, ground: say.plane }); scene.add(sky, show.sparks, show.smoke, rain.drops);
  let seed = 21; const go = () => { seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0; return seed / 4294967296; }, spots = []; for (let n = 0; n < 900; n += 1) { const a = go() * 6.283, r = 10 * Math.sqrt(go()), x = at[0] + Math.cos(a) * r, z = at[1] + Math.sin(a) * r; if (x < 11.9 && x > -11.9) spots.push([x, (Math.abs(x) < 6.7 ? 0 : say.plane) + .002, z]); }
  const splashes = createSplashes(all, spots); scene.add(splashes.mesh); const clear = pieces.filter((one) => one.clear); unseen.ground.push(rain.drops, ...clear); unseen.round.push(rain.drops, splashes.mesh, ...clear);
  return { ...place, rain, splashes, fireworks: show, flows(v) { rain.uniforms.fall.value = v; splashes.uniforms.fall.value = v; all.stands.value = 1 - v; }, size(w, h) { place.size(w, h); show.uniforms.high.value = rain.uniforms.high.value = h; } };
};
