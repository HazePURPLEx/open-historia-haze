/*! Open Historia — London: Kingsland Road, ten to midnight, in the rain © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
import { Group, Mesh, SphereGeometry } from "three";
import { createVehicles } from "../walk/vehicles.js";
import { handed, lights, posed } from "./bridge.js";
import { createFolk, wetted } from "./folk.js";
import { MADE } from "./look.js";
import { createPlace, solidOf } from "./place.js";
import { createRain, createSplashes } from "./rain.js";
import { createFireworks, createSky } from "./sky.js";

// Where a vehicle's lights sit: [how far out, how high, to the side, how large], in front and behind.
const LIGHTS = { cab: { front: [2.33, .735, .60, .062], back: [-2.40, .80, .72, .05] }, bus: { front: [5.24, .78, .98, .075], back: [-5.27, 1.02, 1.05, .07] }, hatch: { front: [2.03, .66, .66, .058], back: [-2.10, .82, .70, .052] }, saloon: { front: [2.26, .65, .68, .058], back: [-2.32, .82, .72, .052] }, van: { front: [2.45, .74, .74, .062], back: [-2.52, .90, .82, .055] } };

/** `whole`: drops land along the whole way instead of only round `at`. `rows`: who walks and stands there (folk.js; `walks`: { speed, step }); `drives`: [{ kind, at: [x, z], turn }], turn 0 looks to +x; `at`: where he is. */
export const createStreet = async ({ renderer, base, people: assets, rows = [], drives = [], bursts = [], at = [9.4, -20], whole = false, less = null }) => {
  const place = await createPlace({ renderer, base, file: "street.bin", bright: 1.35, shine: .12 }), { scene, all, solid, say, unseen, pieces } = place, sky = createSky(all), show = createFireworks(all, bursts), rain = createRain(all, { many: 26000, ground: say.plane }); scene.add(sky, show.sparks, show.smoke, rain.drops);
  let seed = 21; const go = () => { seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0; return seed / 4294967296; }, spots = []; for (let n = 0; n < 900; n += 1) { const a = go() * 6.283, r = 10 * Math.sqrt(go()), x = at[0] + Math.cos(a) * r, z = at[1] + Math.sin(a) * r; if (x < 11.9 && x > -11.9) spots.push([x, (Math.abs(x) < 6.7 ? 0 : say.plane) + .002, z]); }
  const splashes = createSplashes(all, whole ? spots.slice(0, 260) : spots); if (whole) splashes.uniforms.wraps.value.set(12, 12, 6.7, 0); scene.add(splashes.mesh); const clear = pieces.filter((one) => one.clear); unseen.ground.push(rain.drops, ...clear); unseen.round.push(rain.drops, splashes.mesh, ...clear);
  /* (Whoever walks here also has the light of all the windows together, which is more than the lamps nearest to them.) */ place.around = 3.3;
  if (rows.length) { const folk = createFolk({ scene, base: assets, all, ground: say.plane, less }), held = new Group(); scene.add(held); await folk.fill(rows.map((row) => ({ ...row, pose: posed }))); const { hold, middle } = handed({ folk, held, solid, clear: place.clear, all, go }); lights({ folk, all, scene, held, solid, small: place.small, hold, middle, time: show.uniforms }); place.folk = folk; }
  const cars = []; if (drives.length) {
    const fleet = createVehicles({ sharp: 2048 }), wet = { value: .8 };
    for (const { kind, at: [x, z], turn, colour } of drives) {
      const one = fleet.make(kind, colour); one.traverse((m) => { if (m.isMesh) wetted(m.material, all, wet); }); one.position.set(x, 0, z); one.rotation.y = turn; const { front, back } = LIGHTS[kind];
      for (const [[a, y, b, r], glow, way] of [[front, [30, 27, 21], 1], [back, [9, .35, .2], -1]]) for (const s of [-1, 1]) { const m = new Mesh(solidOf(new SphereGeometry(r, 16, 12).scale(.35, 1, 1), { mat: MADE.GLOW, glow }), solid); m.position.set(a + way * .012, y, s * b); one.add(m); }
      scene.add(one); cars.push(one);
    }
  }
  return { ...place, cars, rain, splashes, fireworks: show, flows(v) { rain.uniforms.fall.value = v; splashes.uniforms.fall.value = v; all.stands.value = 1 - v; }, size(w, h) { place.size(w, h); show.uniforms.high.value = rain.uniforms.high.value = h; } };
};
