/*! Open Historia — the test page for the animals of other worlds: any of them on real ground © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// Not part of the game: meet.mjs draws with it. The ground, the sky and the light are the game's own (scripts/space-age/land-test), and so are the animals (src/Game/Space/life/wild).
import * as THREE from "three";
import "../../../land-test/page.js";
import { bringThing } from "../../../../../src/Game/Space/life/wild/bring.js";
import { createGait } from "../../../../../src/Game/Space/life/wild/gait.js";
import { wildStuff } from "../../../../../src/Game/Space/life/wild/stuff.js";

const beasts = new Map(); let ground = null;
/** Lands somewhere, as stand.mjs does: { place, bars, base, sun, off }. */
export const goThere = async ({ place, bars, base, sun, off }) => {
  const { land } = window, age = { ...land.AGES[2066], bars }; await land.build({ place, bars, city: land.cityOf(age), base, sun }); while (!land.landing.ready) { land.landing.prepare(20); await new Promise((go) => { setTimeout(go, 0); }); }
  const { landing } = land, { from } = landing.wild; landing.wild.from = (its) => { ground = its; from(its); }; land.now.stage = "down"; landing.stand({ lng: off[0], lat: off[1], turn: off[2] || 0 }); land.picture(0.001); if (!landing.goOut()) return `nowhere to land: ${landing.state.stage}`; for (let n = 0; n < 30 && landing.mode !== "foot"; n += 1) land.picture(0.4);
  (landing.walk.last || landing.walk.finish?.last).uniforms.suit = { get value() { return 0; }, set value(v) {} }; window.door = { ...landing.walker.me }; return "there";   // (No visor before the picture.)
};
export const settle = async () => { const { landing } = window.land; for (let n = 0; n < 400 && landing.open.wanted; n += 1) { const { me } = landing.walker; landing.open.round({ x: me.x, y: me.y + 1.7, z: me.z }, 2, 40); await new Promise((go) => { setTimeout(go, 5); }); } };
export const height = (x, z) => ground.height(x, z);
/** One animal, so many metres long: { put({ x, z, over, turn, tilt, roll }, dt, how) }. */
export const bringBeast = async (name, long, id = name) => {
  if (beasts.has(id)) return beasts.get(id); const { landing } = window.land, it = await bringThing(name), size = it.high.clone().sub(it.low), k = long / size.z, holds = new THREE.Group(), stuff = wildStuff(landing.walk.all, it, { night: { value: 0 }, kind: name, many: false }), gait = createGait(name, it.bones), mesh = new THREE.SkinnedMesh(it.fine[0], stuff);
  holds.rotation.order = "YXZ"; holds.scale.setScalar(k); holds.add(gait.root, mesh); holds.updateMatrixWorld(true); mesh.bind(new THREE.Skeleton(gait.bones), mesh.matrixWorld); mesh.frustumCulled = false; mesh.castShadow = mesh.receiveShadow = true; landing.walk.scene.add(holds);
  const one = { k, holds, mesh, gait, at: { x: 0, z: 0, over: 0, turn: 0 }, put(at, dt, how = {}) {
    Object.assign(one.at, at); const { x, z, over, turn, tilt = 0, roll = 0 } = one.at, y = height(x, z), c = Math.cos(turn), s = Math.sin(turn); holds.position.set(x, y + over - it.low.y * k * (over ? 0 : 1), z); holds.rotation.set(tilt, turn, roll); holds.updateMatrixWorld(true);
    gait.pose(dt, { ...how, speed: (how.speed || 0) / k, ground: (a, b) => (height(x + (a * c + b * s) * k, z + (b * c - a * s) * k) - y) / k }); window.land.renderer.shadowMap.needsUpdate = true;
  } }; beasts.set(id, one); return one;
};
Object.assign(window, { goThere, settle, height, bringBeast, beasts });
/** His eyes at `eye`, looking at `to`: both { x, y, z }, y above the ground there. */
window.look = (eye, to) => { const { me } = window.land.landing.walker, ey = height(eye.x, eye.z) + eye.y, ty = height(to.x, to.z) + to.y, dx = to.x - eye.x, dz = to.z - eye.z; Object.assign(me, { x: eye.x, z: eye.z, y: ey - 1.7, vx: 0, vz: 0, air: true, turn: Math.atan2(dx, -dz), up: Math.atan2(ty - ey, Math.hypot(dx, dz)) }); };
