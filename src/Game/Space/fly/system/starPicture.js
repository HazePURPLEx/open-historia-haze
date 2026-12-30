/*! Open Historia — the picture of the stars round his ship, on its way from one to another © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// What picture.js is for the planets: a place for scene.js with `place.system`. Every star of amongStars.js is a small bright dot in its own colour where it really stands, and the one he is by grows into a sun
// as he comes. No world of any is drawn here: he comes to one as he comes to its star (inGame.js).
import * as THREE from "three";
import { AU_KM } from "../../../../runtime/space/orbits.js";
import { LIGHT } from "../../zoom/sky.js";
import { KM } from "../flight.js";
import { createSky } from "../earth.js";
import { createStars, LIGHT_YEAR, starAt } from "./amongStars.js";
import { createDrive } from "./drive.js";
import { createDots } from "./picture.js";
import { createSun } from "./sun.js";

const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z), clamp = (v, low, high) => Math.max(low, Math.min(high, v));
// As in picture.js: how far off the dots and a ball are hung. And from where on a star is more than a dot.
const FROM = 60, HUNG = 9000, DOTS = 4500, SHINES = LIGHT_YEAR / 50, FULL = (12 * AU_KM) / KM;

/** `from`, `to`, `meant`: as in amongStars.js; `heavens(renderer)`: the sky; `at`: { way: { from, to, share } }, where on it he is; `dials(apart)`: as in drive.js, by how far the two are from each other; the rest as there. */
export const createAmongStars = ({ from, to, meant, heavens = null, dials, at: begins, ...how }) => {
  const stars = createStars({ from, to, meant }), drive = createDrive({ ...how, worlds: stars, dials: () => dials(stars.apart) }), { balls } = drive, all = new THREE.Group(), solids = new THREE.Group(), below = V(), eye = V(), way = V(), told = V(), suns = new Map(); let sky = null, gone = false, worn = null;
  const g = new THREE.BufferGeometry(), spots = new Float32Array(balls.length * 3), hues = new Float32Array(balls.length * 3); g.setAttribute("position", new THREE.BufferAttribute(spots, 3)); g.setAttribute("hue", new THREE.BufferAttribute(hues, 3)); const dots = createDots(g); dots.frustumCulled = false; dots.renderOrder = -8.5; all.add(dots);
  for (const ball of balls) { ball.ready = true; ball.below = [0, 0, 0]; }
  const colour = ({ one }) => (one.key === "sun" ? [1, 1, 1] : LIGHT[one.look] || LIGHT.yellow), ballsOf = (place) => balls.filter(({ one }) => one.key === starAt(place));
  const wear = (ball) => { if (worn === ball) return suns.get(ball); if (!suns.has(ball)) suns.set(ball, createSun(ball.r, colour(ball), ball.one.look)); const had = suns.get(worn); if (had) { all.remove(had.shell, had.fire, had.shine); solids.remove(had.solid); } worn = ball; const its = suns.get(ball); all.add(its.shell, its.fire, its.shine); solids.add(its.solid); return its; };
  const comeTo = ({ way: on }) => { const [a, b] = [on.from, on.to].map((key) => ballsOf(key)[0]), ahead = drive.between({ from: a, to: b, share: on.share, off: on.off }), side = V(0, 1, 0).cross(ahead).normalize(); return { at: [0, 0, 0], ahead: ahead.addScaledVector(side, 0.1).addScaledVector(V(0, 1, 0), -0.03).toArray(), level: [0, 1, 0] }; };
  const hang = ({ eye: looks, tall, lens, aspect, seconds }) => {
    eye.copy(looks); dots.position.copy(eye); let near = null, least = Infinity;
    for (const [n, ball] of balls.entries()) {
      const off = ball.at.distanceTo(eye); if (off < least) { near = ball; least = off; } way.copy(ball.at).sub(eye).divideScalar(off).toArray(spots, n * 3);
      // (The brighter it is from here, the brighter its dot; none so faint that he couldn't find it.)
      const much = clamp(0.75 + 0.22 * Math.log10(Math.max(1e-9, ball.one.bright / (off / LIGHT_YEAR) ** 2)), 0.3, 1), hue = colour(ball); for (let k = 0; k < 3; k += 1) { spots[n * 3 + k] *= DOTS; hues[n * 3 + k] = hue[k] * much; }
    }
    g.attributes.position.needsUpdate = true; g.attributes.hue.needsUpdate = true; const its = wear(near), size = near.r / least; way.copy(near.at).sub(eye).divideScalar(least); its.shell.visible = size * (tall / 2 / Math.tan(lens / 2)) > 0.7; its.solid.visible = least - near.r < 20000; its.solid.position.copy(near.at);
    const from_ = Math.min(least, near.r * FROM), hung = Math.min(least, HUNG); its.shell.position.copy(eye).addScaledVector(way, hung); its.shell.scale.setScalar(size * hung); its.shell.renderOrder = -7; its.fire.renderOrder = -6.99; its.set({ eye: told.copy(way).multiplyScalar(-from_), tall, aspect, lens: (lens * least) / from_, seconds });
    const shines = clamp(Math.log(SHINES / least) / Math.log(SHINES / FULL), 0, 1); its.light({ eye, at: way, wide: Math.asin(Math.min(1, size)), seconds, much: shines, tall, lens, aspect }); its.fire.visible = shines > 0;
  };
  const system = {
    stars: true, drive, below, ballsOf, comeTo, ready: async () => {}, get gone() { return gone; },
    look: { shell: all, solid: solids, set: hang, dispose: () => { gone = true; for (const one of suns.values()) one.dispose(); g.dispose(); dots.material.dispose(); } },
    sky: (renderer) => { sky = heavens ? heavens(renderer) : createSky(renderer, V(1), { ours: false, bare: true, balls: [] }); return { group: sky.group, set: (seen) => { sky.set(seen); sky.group.quaternion.copy(drive.back); dots.material.uniforms.ratio.value = seen.ratio; }, ready: sky.ready, dispose: sky.dispose }; },
    // (Nothing stands at a star here, and nothing breaks up: scene.js asks.)
    lookOf: () => null, at: () => ({ made: null, arms: [], gone: "", was: false }), breaks: () => {}, marks: () => [], ground: () => null, fill: async () => {}, refresh: async () => {},
  };
  return { place: "stars", name: "space", balls, marks: [], begin: comeTo(begins), sun: drive.sun.toArray(), below: [0, 0, 0], first: Promise.resolve(), system };
};
