/*! Open Historia — London: the room over the shop, ten to midnight © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
import { Group } from "three";
import { handed, lights, posed } from "./bridge.js";
import { createFolk } from "./folk.js";
import { createPlace } from "./place.js";
import { createRain } from "./rain.js";
import { createFireworks, createSky } from "./sky.js";

export const createFlat = async ({ renderer, base, people: assets, rows = [], bursts = [], less = null }) => {
  const place = await createPlace({ renderer, base, file: "flat.bin", bright: 2.75, shine: .07 }), { scene, all, say, unseen, pieces } = place, sky = createSky(all), show = createFireworks(all, bursts), rain = createRain(all, { many: 20000, ground: say.plane }); scene.add(sky, show.sparks, show.smoke, rain.drops);
  // (Who celebrates down in the street.)
  if (rows.length) { let seed = 5; const go = () => { seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0; return seed / 4294967296; }, folk = createFolk({ scene, base: assets, all, ground: say.plane + .12, less }), held = new Group(); scene.add(held); await folk.fill(rows.map((row) => ({ ...row, pose: posed }))); const { hold, middle } = handed({ folk, held, solid: place.solid, clear: place.clear, all, go }); lights({ folk, all, scene, held, solid: place.solid, small: place.small, hold, middle, time: show.uniforms }); place.folk = folk; }
  // (The wet street mirrors the houses, not the room; what one looks through isn't in what is seen all round.)
  unseen.ground.push(rain.drops, ...pieces.filter((one) => one.zone === 0 || one.clear)); unseen.round.push(rain.drops, ...pieces.filter((one) => one.clear));
  return { ...place, rain, fireworks: show, flows(v) { rain.uniforms.fall.value = v; all.stands.value = 1 - v; }, size(w, h) { place.size(w, h); show.uniforms.high.value = rain.uniforms.high.value = h; } };
};
