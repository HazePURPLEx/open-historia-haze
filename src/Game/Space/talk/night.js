/*! Open Historia — evening and night in a city he walks through © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// The city is drawn by walk/scene.js, whose street lamps are only bright spots. Here the sun goes down, the windows are lit and the lamps nearest to him throw
// light: a graphics card can't have hundreds of them, so a few lights go along with him from lamp to lamp.
import { BufferAttribute, BufferGeometry, Color, Points, PointsMaterial, PointLight } from "three";
import { partOfDay } from "../../../runtime/talk/where.js";
import { hash, step } from "../ground/land.js";

// `sun`: how high and which way (by night it is a moon). `sky`: how bright the sky is, `around`: what comes from it, `beam`: the sun or moon, `inside`: daylight in the rooms, `lamps`: how bright lamps and lit windows are, `throws`: how much light they throw.
const LIGHT = Object.freeze({
  day: { sun: [40, 140], sky: 1, around: 1, beam: 1, tint: null, inside: 0.55, lamps: 0, throws: 0 },
  evening: { sun: [8, 250], sky: 0.3, around: 0.34, beam: 0.42, tint: [1, 0.52, 0.26], inside: 0.16, lamps: 0.6, throws: 0.7 },
  night: { sun: [42, 160], sky: 0.014, around: 0.075, beam: 0.012, tint: [0.62, 0.74, 1], inside: 0.012, lamps: 0.75, throws: 1 },
});
/** Which way the light comes from at an hour: `sun` of createWalk. */
export const sunAt = (hour) => LIGHT[partOfDay(hour)].sun;
const MANY = 8, NEAR = 26, FAR_OFF = 44, STARS = 1400;

/** `lamps`: [{ x, y, z }] of the streets. `own`: other lights, always lit near him: [{ x, y, z, tint, power, reach }]. */
export const createNight = (walk, { hour, lamps }) => {
  const look = LIGHT[partOfDay(hour)], { all, light, scene } = walk, lit = [], sources = lamps.map((one) => ({ ...one, tint: "#ffcf94", power: 60, reach: 24 }));
  all.airy.value.y *= look.sky; all.indoors.value = look.inside; all.lamps.value = look.lamps; scene.environmentIntensity *= look.around; light.intensity *= look.beam;
  if (look.tint) { const tint = new Color(...look.tint); light.color.copy(tint); all.sunTint.value.copy(tint).multiplyScalar(look.beam); }
  let stars = null;
  if (partOfDay(hour) === "night") {
    const at = new Float32Array(STARS * 3), shade = new Float32Array(STARS * 3); for (let n = 0; n < STARS; n += 1) { const a = hash(n, 1, 11) * 6.283, y = 0.03 + 0.97 * hash(n, 2, 11), r = Math.sqrt(1 - y * y), k = 0.25 + 1.1 * hash(n, 3, 11) ** 6; at.set([Math.cos(a) * r * 6000, y * 6000, Math.sin(a) * r * 6000], n * 3); shade.set([k, k * 0.96, k * 0.9], n * 3); }
    const shape = new BufferGeometry(); shape.setAttribute("position", new BufferAttribute(at, 3)); shape.setAttribute("color", new BufferAttribute(shade, 3)); stars = new Points(shape, new PointsMaterial({ size: 1.6, sizeAttenuation: false, vertexColors: true, depthWrite: false })); stars.frustumCulled = false; stars.renderOrder = -9; scene.add(stars);
  }
  if (look.throws) for (let n = 0; n < MANY; n += 1) { const one = new PointLight("#ffffff", 0, 1, 2); scene.add(one); lit.push(one); }
  return {
    add(more) { sources.push(...more); },
    /** He stands at x, z and looks along `turn`: the lights nearest to him, those ahead before those behind, are the ones that shine. */
    follow(x, z, turn = 0) {
      if (stars) stars.position.set(x, 0, z); if (!lit.length) return;
      const s = Math.sin(turn), c = -Math.cos(turn), near = sources.map((one) => { const dx = one.x - x, dz = one.z - z, far = Math.hypot(dx, dz); return { one, far, by: far - (dx * s + dz * c) * 0.35 }; }).filter((row) => row.far < FAR_OFF).sort((a, b) => a.by - b.by);
      lit.forEach((shines, n) => { const row = near[n]; if (!row) { shines.intensity = 0; return; } const { one, far } = row; shines.position.set(one.x, one.y, one.z); shines.color.set(one.tint); shines.distance = one.reach; shines.intensity = one.power * look.throws * (1 - step(NEAR, FAR_OFF, far)); });
    },
    dispose() { for (const one of lit) one.removeFromParent(); if (stars) { stars.removeFromParent(); stars.geometry.dispose(); stars.material.dispose(); } },
  };
};
