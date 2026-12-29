/*! Open Historia — what a job adds to the picture round the ship © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// Draws what play.js moves: a dock with its lights, patrols with the beam they look with, a ship without power, somebody who runs. It is put into the flight's own
// scene (scene.js), beside the ship. `marks()` gives where each of them is on the picture, for what is written over it.
import * as THREE from "three";
import { createShip } from "../ships.js";
import { box, hullOf, tube } from "../shapes.js";
import { groundAt, nearest } from "../flight.js";
import { SHIP_METRES } from "../../../../runtime/space/shipSizes.js";

const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z), GREEN = [0.3, 1, 0.5], RED = [1, 0.22, 0.14], BLUE = [0.35, 0.6, 1], WHITE = [1, 0.93, 0.8];
const ring = (z, r, thick, sides = 40) => { const g = new THREE.TorusGeometry(r, thick, 10, sides); g.translate(0, 0, z); return g; };
// A small dock out by itself: a long spine, a ring to come in through, two holds and the lights that show the way in.
const dock = (the) => {
  the.add(tube(0, -2.1, -3.2, 3.2, 0.34, 0.34, 12), "grey"); for (const z of [-2.6, -1.3, 0, 1.3, 2.6]) the.add(ring(z, 0.36, 0.05, 20).translate(0, -2.1, 0), "steel");
  the.add(ring(0, 1.7, 0.13), "pale"); the.add(ring(0.28, 1.62, 0.07), "dark"); the.add(ring(-0.28, 1.62, 0.07), "dark"); the.add(box(0, -1.84, 0, 0.5, 0.42, 0.9), "dark2");
  for (const side of [1, -1]) { for (const z of [-2.1, 2.1]) { const hold = the.add(hullOf([{ z: z - 0.85, x: side * 1.15, y: -2.1, w: 0.48, top: 0.48, flat: 0.6, side: 0.16 }, { z: z + 0.85, x: side * 1.15, y: -2.1, w: 0.48, top: 0.48, flat: 0.6, side: 0.16 }]), "load"); the.studs(hold, 60, 0.05, () => true, "steel"); the.add(box(side * 0.5, -2.1, z, 0.5, 0.14, 0.2), "steel"); } the.add(box(side * 1.9, -2.1, 0, 2.4, 0.03, 1.1), "night"); the.add(box(side * 0.75, -2.1, 0, 0.6, 0.08, 0.08), "steel"); the.lamp(side * 3.1, -2.1, 0, 0.5, side > 0 ? GREEN : RED); }
  the.add(box(0, -2.5, 1.1, 0.5, 0.5, 1.2), "windows"); the.add(tube(0, -2.9, 2.7, 2.9, 0.42, 0.06, 20), "pale");
  for (let n = 0; n < 8; n += 1) { const a = (n * Math.PI) / 4; the.lamp(Math.cos(a) * 1.7, Math.sin(a) * 1.7, 0.18, 0.42, WHITE); } the.lamp(0, -2.1, -3.3, 0.7, GREEN); the.lamp(0, -2.1, 3.3, 0.7, GREEN); the.muzzle(0, 0, 0); return { long: 7 };
};
// The beam somebody looks with, seen from the side: strong at its lamp, nothing at its end.
const beamMaterial = () => new THREE.ShaderMaterial({ transparent: true, depthWrite: false, side: THREE.DoubleSide, blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneFactor, uniforms: { tint: { value: V(1, 0.92, 0.75) }, much: { value: 0 } },
  vertexShader: "varying vec3 n, e; varying float t; void main() { t = -position.z; vec4 v = modelViewMatrix * vec4(position, 1.); n = normalize(normalMatrix * normal); e = normalize(-v.xyz); gl_Position = projectionMatrix * v; }",
  fragmentShader: "varying vec3 n, e; varying float t; uniform vec3 tint; uniform float much; void main() { float face = pow(abs(dot(normalize(n), e)), 1.6); gl_FragColor = vec4(tint * face * pow(1. - t, 1.8) * much, 0.); }" });
const beamShape = (wide) => { const g = new THREE.ConeGeometry(Math.tan(wide), 1, 40, 12, true); g.rotateX(Math.PI / 2); g.translate(0, 0, -0.5); return g; };
const SIZE = { dock: 5, patrol: 2.1, wreck: 2.3, raider: SHIP_METRES.gunboat / SHIP_METRES.splinter }, MADE = { dock: ["dock", { make: dock }], patrol: ["bastion", {}], wreck: ["anvil", { make: (the) => { the.found("anvil", { dead: true }); the.muzzle(0, -0.05, -2.1719); return { long: 3.6 }; } }], raider: ["splinter", {}] };

export const createThings = (fly, canvas) => {
  const scene = fly.ship.group.parent, eye = V(), down = V(), spot = V(), had = new Map(), cone = beamShape(0.3); let camera = null, seconds = 0;
  // (The flight keeps its camera to itself: this sees which one it draws with.)
  const watch = new THREE.Mesh(new THREE.BufferGeometry().setFromPoints([V(), V(), V()]), new THREE.MeshBasicMaterial({ colorWrite: false, depthWrite: false })); watch.frustumCulled = false; watch.onBeforeRender = (_renderer, _scene, one) => { if (one.isPerspectiveCamera) camera = one; }; scene.add(watch);
  const drop = (one) => { one.ship.dispose(); if (one.beam) { one.beam.removeFromParent(); one.beam.material.dispose(); } };
  return {
    set: (play, dt) => {
      seconds += dt; if (camera) eye.copy(camera.position); const { sun, below } = fly.lit, now = play?.things || [];
      for (const [thing, one] of had) if (!now.includes(thing) || thing.gone) { drop(one); had.delete(thing); }
      for (const thing of now) {
        if (thing.gone) continue; let one = had.get(thing);
        if (!one) { const [key, more] = MADE[thing.role]; one = { ship: createShip(key, { shades: false, ...more }) }; one.ship.group.scale.setScalar(SIZE[thing.role]); scene.add(one.ship.group); if (thing.role === "patrol") { one.beam = new THREE.Mesh(cone, beamMaterial()); one.beam.frustumCulled = false; one.beam.renderOrder = 8; scene.add(one.beam); } had.set(thing, one); }
        const { group } = one.ship; group.position.copy(thing.at); group.quaternion.copy(thing.turn); down.copy(nearest(fly.state, thing.at).ball.at).sub(thing.at).normalize(); one.ship.set({ burn: thing.burn, open: thing.role === "raider" ? 0.2 : 0, charge: 0, sun, eye, earth: down, below, seconds });
        if (one.beam) { const { uniforms } = one.beam.material, seen = thing.after || thing.eyes > 0; one.beam.position.copy(thing.at); one.beam.quaternion.copy(thing.turn); one.beam.scale.setScalar(330); uniforms.much.value += ((seen ? 0.62 : 0.3) - uniforms.much.value) * Math.min(1, dt * 5); uniforms.tint.value.set(...(seen ? [1, 0.36, 0.22] : [1, 0.92, 0.75])); }
      }
    },
    // [{ role, x, y, front, wide, far, hidden, to }] of each, and of any other place given.
    marks: (play, places = []) => {
      if (!camera) return []; const { clientWidth: width, clientHeight: height } = canvas, tall = height / 2 / Math.tan((camera.fov * Math.PI) / 360), look = camera.getWorldDirection(V()), { balls } = fly.state;
      return [...play.things.filter(({ gone }) => !gone), ...places].map((one) => { spot.copy(one.at).project(camera); const side = V().copy(one.at).applyMatrix4(camera.matrixWorldInverse), way = one.at.clone().sub(camera.position), off = way.length(), front = way.dot(look) > 0, met = groundAt(fly.state, camera.position, way.divideScalar(off)); return { role: one.role, thing: one, x: ((spot.x + 1) / 2) * width, y: ((1 - spot.y) / 2) * height, front, wide: ((SIZE[one.role] || 2) * (one.role === "dock" ? 3 : 1.6) / off) * tall, far: one.at.distanceTo(fly.state.at) * balls[0].km, hidden: met !== null && met < off - 8, to: [side.x, -side.y] }; });
    },
    dispose: () => { for (const one of had.values()) drop(one); had.clear(); cone.dispose(); watch.removeFromParent(); watch.geometry.dispose(); watch.material.dispose(); },
  };
};
