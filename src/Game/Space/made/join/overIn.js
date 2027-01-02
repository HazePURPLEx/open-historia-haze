/*! Open Historia — made worlds in the game: what only the special worlds have over them © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// The pieces that were torn out of a broken world and hang still over it, and curtains of light (made/special/overhead.js). Neither touches the ground, and nobody can reach them on foot.
import { Group, InstancedBufferGeometry, InstancedInterleavedBuffer, InterleavedBufferAttribute, Mesh } from "three";
import { rgb } from "../noise.js";
import { sharedOf, thingLook } from "../look.js";
import { ROW } from "../spread.js";
import { curtains } from "../special/overhead.js";
import { specialKit } from "../special/kit.js";
import { specialOf } from "../special/index.js";
import { madeGrain, madeLeaves, madeSkins } from "./surfaces.js";
import { lit } from "./things.js";

// (They hang over the whole world: what hangs over his first place is there three times round it, and again after so many metres. From how high up nothing of it is drawn any more.)
const AGAIN = 16000, ROUND = 3, HIGHEST = 20000, TURN = Math.PI * 2, wrap = (v) => v - AGAIN * Math.round(v / AGAIN);
/** `all`: walk/scene.js; `say`: which.js. Null where nothing is over it. */
export const createOver = (all, say) => {
  const { finds, start, over, base } = specialOf(say.place), hung = finds.filter((one) => one.y !== undefined && /^shard/.test(one.shape)), group = new Group(), held = [], sets = []; if (!hung.length && !over) return null;
  const light = over && curtains({ ...all }, over); if (light) { held.push(light.geometry, light.material); group.add(light); }
  if (hung.length) {
    const own = { ...sharedOf(say, madeGrain()), skins: madeSkins(), leaves: { value: madeLeaves() }, art: { value: madeLeaves() }, lamps: { value: 0 }, lavaUp: { value: 0 }, toSun: all.toSun, seconds: all.seconds }, kinds = specialKit(), look = lit(thingLook(own, null, { value: { x: -2, y: 1e6, isVector2: true } }), all); held.push(look);
    for (const name of new Set(hung.map((one) => one.shape))) {
      const shape = new InstancedBufferGeometry(), made = kinds[name][0](0.5), rows = hung.filter((one) => one.shape === name).flatMap((one) => Array.from({ length: ROUND }, (_, n) => { const a = (n * TURN) / ROUND, x = one.at[0] - start.x, z = one.at[1] - start.z; return { ...one, x: x * Math.cos(a) - z * Math.sin(a), z: x * Math.sin(a) + z * Math.cos(a), up: one.y - base, way: ((one.turn ?? 0) * Math.PI) / 180 + a }; })), list = new Float32Array(rows.length * ROW), buffer = new InstancedInterleavedBuffer(list, ROW);
      for (const [key, one] of Object.entries(made.attributes)) shape.setAttribute(key, one); shape.setIndex(made.index); shape.setAttribute("dyeAt", new InterleavedBufferAttribute(buffer, 4, 0)); shape.setAttribute("sizes", new InterleavedBufferAttribute(buffer, 2, 4)); shape.setAttribute("dyes", new InterleavedBufferAttribute(buffer, 4, 6)); shape.instanceCount = rows.length;
      rows.forEach((one, n) => list.set([one.x, one.up, one.z, one.way, one.size, one.size * (one.tall ?? 1), ...(one.tint ? rgb(one.tint) : [1, 1, 1]), 0.5], n * ROW)); const mesh = new Mesh(shape, look); mesh.frustumCulled = false; mesh.renderOrder = 6; held.push(shape); group.add(mesh); sets.push({ rows, list, buffer });
    }
  }
  const last = { x: 1e9, z: 1e9 };
  return {
    group,
    /** Where he looks on from, where the place lies that they are counted from, and how high over the ground he is. */
    near(eye, from, high) {
      group.visible = high < HIGHEST; if (light) light.material.uniforms.fades.value = 1 - Math.min(1, Math.max(0, high / HIGHEST)); if (!sets.length || Math.hypot(eye.x - last.x, eye.z - last.z) < 40) return; last.x = eye.x; last.z = eye.z;
      for (const { rows, list, buffer } of sets) { rows.forEach((one, n) => { list[n * ROW] = eye.x + wrap(from.x + one.x - eye.x); list[n * ROW + 2] = eye.z + wrap(from.z + one.z - eye.z); }); buffer.needsUpdate = true; }
    },
    dispose() { for (const one of held) one.dispose(); },
  };
};
