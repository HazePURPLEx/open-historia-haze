/*! Open Historia — a star like no other, in the sky round his ship © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// The pulsars, the red giants and the rest of runtime/space/age/oddStars.js are drawn by zoom/oddSuns.js on the map. This hangs that same drawing in the sky of a ship, where the star stands and as wide
// as it is seen from there. `sun`: { look, wide: half across, in radians } (walk/heavens.js); `to`: the way to it.
import * as THREE from "three";
import { createOddSuns, ODD_SUNS } from "../zoom/oddSuns.js";
import { fireOf } from "../zoom/sky.js";

// (Their light goes out much farther than they are wide, and one no wider than a city has to be seen at all.)
const LEAST = 0.009, FAR = 4000;
/** Half across, in radians, as it is drawn. */
export const wideOf = (sun) => Math.max(LEAST, sun.wide);
/** The same for a plain round star that isn't the Sun, `half` of it across in radians: the ball that boils as the map has it, in its own colours. */
export const createRound = (sun, to, half, order = -7.5) => {
  const it = fireOf(sun.look), wide = Math.tan(half), group = new THREE.Group(), way = to.clone().normalize().multiplyScalar(FAR); it.m.uniforms.solid.value = 1; it.m.uniforms.tint.value.setRGB(...sun.tint); it.mesh.renderOrder = order; group.add(it.mesh);
  return { group, set: ({ eye, seconds, tall, aspect, lens }) => { group.position.copy(eye).add(way); it.m.uniforms.seconds.value = seconds; it.size((wide / Math.tan(lens / 2)) * (tall / 2), tall * aspect, tall); }, dispose: () => it.dispose() };
};
/** Null for a star that is a plain round one. Gives { group, set({ eye, seconds, tall, aspect, lens }), place(to), dispose }. */
export const createStar = (sun, to, order = -7.5) => {
  if (!ODD_SUNS[sun?.look]) return null; const suns = createOddSuns(order), wide = Math.tan(wideOf(sun)), way = to.clone().normalize().multiplyScalar(FAR);
  return {
    group: suns.group, /** The way to it is another now. */ place: (now) => { way.copy(now).normalize().multiplyScalar(FAR); },
    set: ({ eye, seconds, tall, aspect, lens }) => { suns.group.position.copy(eye).add(way); suns.draw({ look: sun.look, x: 0, y: 0, px: (wide / Math.tan(lens / 2)) * (tall / 2), w: tall * aspect, h: tall, much: 1, seconds }); },
    dispose: () => suns.dispose(),
  };
};
