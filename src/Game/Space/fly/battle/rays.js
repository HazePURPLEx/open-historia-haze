/*! Open Historia — the shots of a people that fires light, drawn as beams © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// Only how they look. What flies, how quick, how far and what it does is battle.js's, the same for everybody: a ray's head is where the shot is, and it burns once the shot is there.
// All of them are one draw. A list is begun, filled and ended with every picture, as fire.js has it.
import * as THREE from "three";
import { ADDED } from "../../works/real/kit.js";
import { listOf } from "./listOf.js";

// How each kind of shot looks as light. `wide`: half across, with its glow, in lengths; `long`: how much of it there is at the most; `held`: it stands on the gun that sent it until it is as long as that; `stays`: how many seconds it burns on where it struck.
const LOOKS = Object.freeze({
  slug: { wide: 1.15, long: 235, held: true, stays: 0.26, bright: 1.15 },
  flak: { wide: 0.26, long: 17, held: false, stays: 0, bright: 0.8 },
  bolt: { wide: 0.36, long: 48, held: true, stays: 0.05, bright: 0.9 },
  // (It bends after what it is meant for: a row of short pieces, along where it has been.)
  missile: { wide: 0.62, long: 0, held: false, stays: 0, bright: 0.95, bends: 22, every: 0.045 },
});
const GOLD = [1, 0.7, 0.28], V = () => new THREE.Vector3();

/** `most`: how many pieces of light at once. `draw(state, dt, camera, sparks, lit)`: `lit(side)` is the colour of a side that fires light, or null. */
export const createRays = (all, most = 2400) => {
  const m = new THREE.ShaderMaterial({ ...ADDED, side: THREE.DoubleSide, uniforms: { seconds: all.seconds },
    // (A quad from one end to the other that always faces the eye. Far off it is kept as wide as a point or two, and dimmer for it.)
    vertexShader: `attribute vec4 from_, to_, hue, run; varying vec2 q; varying vec3 c; varying vec4 k; varying float far_;
      void main() { float up = position.y * .5 + .5, path = distance(from_.xyz, to_.xyz); c = hue.rgb; k = vec4(to_.w, hue.w, run.x + up * path, run.z);
        vec3 a = (viewMatrix * vec4(from_.xyz, 1.)).xyz, b = (viewMatrix * vec4(to_.xyz, 1.)).xyz; if (a.z > -.2 && b.z < -.2) a = mix(b, a, (b.z + .2) / (b.z - a.z)); else if (b.z > -.2 && a.z < -.2) b = mix(a, b, (a.z + .2) / (a.z - b.z));
        vec3 w = mix(a, b, up); float least = .0042 * -w.z, wide = max(from_.w, least); far_ = smoothstep(1., 5., wide / max(from_.w, 1e-3)); k.x *= mix(1., .62, far_); w += normalize(cross(b - a, w) + vec3(1e-6)) * position.x * wide; q = vec2(position.x, run.y > 0. ? mix(1., up, run.y) : 1.); gl_Position = projectionMatrix * vec4(w, 1.); }`,
    // k: how bright, its seed, how far from the gun this is, how much of the gun's gold it has.
    fragmentShader: `precision highp float; varying vec2 q; varying vec3 c; varying vec4 k; varying float far_; uniform float seconds;
      void main() { float d = abs(q.x), edge = 1. - smoothstep(.72, 1., d), along = k.z, beat = .5 + .5 * sin(along * .42 - seconds * 71. + k.y), quick = .5 + .5 * sin(along * .17 - seconds * 43. + k.y * 3.);
        float heart = exp(-d * d * mix(210., 26., far_)), sheath = exp(-d * mix(10.5, 5., far_)) * (.72 + .5 * beat * quick), veil = exp(-d * 3.6) * .2;
        vec3 tint = mix(c, vec3(${GOLD.join()}), k.w * exp(-along * .055)); float tail = q.y * q.y;
        gl_FragColor = vec4((mix(vec3(1.), tint, .12) * heart * 2.3 + tint * (sheath * 1.25 + veil)) * edge * k.x * tail, 0.); }` });
  const list = listOf(new THREE.PlaneGeometry(2, 2), m, { from_: 4, to_: 4, hue: 4, run: 4 }, most); list.mesh.renderOrder = 9;
  const held = new Map(), burning = [], turn = new THREE.Quaternion(), at = V(), way = V(), end = V(); let picture = 0;
  // From one place to another: `far`: how far from the gun it begins, `tail`: 1 where it fades towards its beginning, `gold`: how much of the gun's own gold is in it.
  const put = (from, to, wide, bright, tint, seed, far, tail, gold) => list.add([from.x, from.y, from.z, wide], [to.x, to.y, to.z, bright], [tint[0], tint[1], tint[2], seed], [far, tail, gold, 0]);
  const gunOf = (state, one) => { const ship = state.byId.get(one.by); if (ship && !ship.gone && one.gun) one.from.copy(one.gun).applyQuaternion(ship.turn).add(ship.at); return one.from; };
  const begun = (state, shot, tint) => {
    const ship = state.byId.get(shot.by), from = V().copy(shot.at); if (shot.kind !== "missile") from.addScaledVector(shot.way, -(shot.lives - shot.left)); const one = { by: shot.by, kind: shot.kind, look: LOOKS[shot.kind], tint, seed: held.size * 2.4 + picture * 0.37, from, at: V().copy(shot.at), left: shot.left, went: 0, gun: null, seen: 0, bends: null, when: 0 };
    if (ship && one.look.held) one.gun = from.clone().sub(ship.at).applyQuaternion(turn.copy(ship.turn).invert()); if (one.look.bends) one.bends = [from.clone()]; return one;
  };
  const drawOne = (state, one, camera, sparks, dt) => {
    const { look, tint } = one, off = one.at.distanceTo(camera.position), near = Math.max(1, off / 90);
    if (look.bends) {
      one.when += dt; if (one.when > look.every) { one.when = 0; one.bends.push(one.at.clone()); if (one.bends.length > look.bends) one.bends.shift(); }
      const many = one.bends.length; for (let n = 0; n < many; n += 1) { const s = (n + 1) / many; put(one.bends[n], n + 1 < many ? one.bends[n + 1] : one.at, look.wide * (0.35 + 0.65 * s), look.bright * s * s, tint, one.seed, n * 5, 0, 0); } sparks.show(one.at, 0.9 * near, tint); sparks.show(one.at, 0.34 * near, [1, 1, 1]); return;
    }
    const gun = gunOf(state, one), long = gun.distanceTo(one.at), whole = look.held && long <= look.long; if (whole) at.copy(gun); else at.copy(one.at).addScaledVector(way.copy(gun).sub(one.at).normalize(), Math.min(long, look.long));
    put(at, one.at, look.wide, look.bright, tint, one.seed, whole ? 0 : long - look.long, whole ? 0 : 1, whole && one.kind === "slug" ? 0.85 : 0); if (one.kind !== "slug") return;
    sparks.show(one.at, 1.5 * near, tint.map((v) => v * 0.7)); if (whole) { const size = Math.max(1.5, gun.distanceTo(camera.position) * 0.008); sparks.show(gun, size * 1.6, tint.map((v) => v * 0.6)); sparks.show(gun, size * 0.7, GOLD); }
  };
  return {
    mesh: list.mesh, dispose: list.dispose, clear: () => { held.clear(); burning.length = 0; },
    draw: (state, dt, camera, sparks, lit) => {
      picture += 1; list.begin();
      for (const shot of state.shots) {
        const tint = shot.his ? null : lit(shot.side); if (!tint) continue; let one = held.get(shot);
        // (A shot that is over is used again for another: with more of its life before it than there was, it is a new one.)
        if (!one || shot.left > one.left || shot.by !== one.by || shot.kind !== one.kind) { if (one?.look.stays && dt > 0) burning.push({ one, left: one.look.stays }); one = begun(state, shot, tint); held.set(shot, one); }
        one.at.copy(shot.at); one.left = shot.left; one.seen = picture; drawOne(state, one, camera, sparks, dt);
      }
      for (const [shot, one] of held) if (one.seen !== picture) { held.delete(shot); if (shot.left <= one.left && shot.left > 0) one.at.copy(shot.at); if (one.look.stays && shot.left > 0) burning.push({ one, left: one.look.stays }); }
      // What has struck burns on for a moment, and thins away.
      for (let n = burning.length - 1; n >= 0; n -= 1) {
        const it = burning[n], { one } = it, { look, tint } = one; it.left -= dt; if (it.left <= 0) { burning.splice(n, 1); continue; } const s = it.left / look.stays, gun = gunOf(state, one), long = gun.distanceTo(one.at), whole = long <= look.long; end.copy(gun); if (!whole) end.copy(one.at).addScaledVector(way.copy(gun).sub(one.at).normalize(), look.long * s);
        put(end, one.at, look.wide * (0.3 + 0.7 * s), look.bright * (0.35 + 0.9 * s), tint, one.seed, whole ? 0 : long, whole ? 0 : 1, whole && one.kind === "slug" ? 0.85 : 0); if (one.kind !== "slug") continue; const near = Math.max(1, one.at.distanceTo(camera.position) / 90); sparks.show(one.at, (1.4 + 1.8 * s) * near, tint.map((v) => v * s)); sparks.show(one.at, 0.9 * near * s, [1, 0.97, 0.9]);
      }
      list.end();
    },
  };
};
