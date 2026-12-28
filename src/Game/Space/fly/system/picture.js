/*! Open Historia — the picture of the whole solar system round his ship © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// Hangs every world of worlds.js round him where drive.js says it stands, drawn by the same shaders as when he flies at that world alone (earth.js, planet.js, sun.js). A world that is too
// far off for them is a small bright dot, as planets are in the real sky. Each is made while he flies, whatever he points at or is near first; till then it is a plain ball in its colour.
// scene.js takes it as a place: `place.system`.
import * as THREE from "three";
import { asFound } from "../../../../runtime/space/age/green.js";
import { ADDED } from "../../works/real/kit.js";
import { barsNow } from "../../world/worldLook.js";
import { createEarth, createSky } from "../earth.js";
import { placeToFly } from "../places.js";
import { createGiant, createWorld } from "../planet.js";
import { createDrive } from "./drive.js";
import { createSun } from "./sun.js";

const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z), Q = () => new THREE.Quaternion(), clamp = (v, low, high) => Math.max(low, Math.min(high, v));
// The shaders look from no farther than this many times a world's size (a phone's worth of digits holds no more), and nothing is hung farther off than `HUNG`.
const FROM = 60, HUNG = 9000, DOTS = 4500;
const plainOf = (size, [r, g, b]) => {
  const uniforms = { eye: { value: V() }, sun: { value: V(1) } }, material = new THREE.ShaderMaterial({ side: THREE.BackSide, depthTest: false, depthWrite: false, uniforms, vertexShader: "varying vec3 to; uniform vec3 eye; void main() { to = position - eye; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }", fragmentShader: `precision highp float; varying vec3 to; uniform vec3 eye, sun; void main() { vec3 d = normalize(to); float b = dot(eye, d), hit = b * b - (dot(eye, eye) - 1.); if (hit < 0.) discard; vec3 n = normalize(eye + d * (-b - sqrt(hit))); gl_FragColor = vec4(vec3(${[r, g, b].map((v) => (v * 0.6).toFixed(3)).join(", ")}) * max(0., dot(n, sun)), 1.); }` }), shell = new THREE.Mesh(new THREE.SphereGeometry(1.02, 48, 32), material), solid = new THREE.Mesh(new THREE.SphereGeometry(size * 0.9985, 96, 60), new THREE.MeshBasicMaterial({ colorWrite: false })); shell.frustumCulled = false;
  return { shell, solid, set: ({ eye, sun }) => { uniforms.eye.value.copy(eye).divideScalar(size); uniforms.sun.value.copy(sun); }, dispose: () => { shell.geometry.dispose(); material.dispose(); solid.geometry.dispose(); solid.material.dispose(); } };
};

/** `date`, `part`, `engine`, `rule`: as in drive.js; `towns`: the Earth's, [[lng, lat, people]]. Gives a place for scene.js createFly, with `first`: a promise of when the Earth and the Moon are ready. */
export const createSystem = ({ towns = [], heavens = null, own = {}, ...how }) => {
  const drive = createDrive(how), { balls } = drive, all = new THREE.Group(), solids = new THREE.Group(), sun = createSun(balls[0].r), below = V(), eye = V(), to = V(), light = V(), way = V(), turned = Q(), undone = Q(), looks = new Map(); let sky = null, renderer = null, gone = false, first = null;
  const wear = (ball, look) => { const was = looks.get(ball); if (was) { all.remove(was.shell); solids.remove(was.solid); was.dispose(); } looks.set(ball, look); all.add(look.shell); solids.add(look.solid); };
  for (const ball of balls) { wear(ball, ball === balls[0] ? sun : own[ball.one.key]?.(ball.r) || plainOf(ball.r, ball.one.dot)); ball.ready = ball === balls[0]; ball.below = [0.09, 0.088, 0.085]; if (ball.one.giant) { ball.low = 60; ball.slow = 700; } } all.add(sun.fire, sun.shine);
  const g = new THREE.BufferGeometry(), spots = new Float32Array(balls.length * 3), hues = new Float32Array(balls.length * 3); g.setAttribute("position", new THREE.BufferAttribute(spots, 3)); g.setAttribute("hue", new THREE.BufferAttribute(hues, 3));
  const dots = new THREE.Points(g, new THREE.ShaderMaterial({ ...ADDED, depthTest: false, uniforms: { ratio: { value: 1 } }, vertexShader: "attribute vec3 hue; uniform float ratio; varying vec3 c; void main() { c = hue; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); gl_PointSize = 9. * ratio; }", fragmentShader: "varying vec3 c; void main() { float d = length(gl_PointCoord - .5) * 2.; if (d > 1.) discard; gl_FragColor = vec4(c * (smoothstep(.42, .16, d) * 1.1 + exp(-d * 4.5) * .55) * smoothstep(1., .6, d), 0.); }" })); dots.frustumCulled = false; dots.renderOrder = -8.5; all.add(dots);
  // The look of a world, and of the giant with it where it is the moon of one.
  const make = async (place) => {
    const its = await placeToFly({ place, bars: barsNow(asFound(place)), towns }), [giant, ball] = [true, false].map((big) => balls.find(({ one }) => one.place === place && Boolean(one.giant) === big)); if (gone) return; const made = [];
    if (its.earth) made.push([ball, createEarth(its.earth.maps, its.earth.towns, ball.r)]); else made.push([ball, createWorld({ ...its.world, sunny: its.sunny }, ball.r)]); if (giant) made.push([giant, createGiant({ ...its.giant, pole: [0, 1, 0], sunny: its.sunny }, giant.r, V())]);
    ball.low = its.balls[0].low; ball.below = its.below || [0.14, 0.24, 0.42]; if (giant) giant.below = its.giant.rim.map((v) => v * 0.3);
    for (const [one, look] of made) { if (renderer) { for (const { value } of Object.values(look.shell.material.uniforms)) if (value?.isTexture) { renderer.initTexture(value); await new Promise((done) => { setTimeout(done, 30); }); } const wait = new THREE.Scene(); wait.add(look.shell); await renderer.compileAsync(wait, new THREE.PerspectiveCamera()); if (gone) return; } wear(one, look); one.ready = true; }
  };
  const load = async () => { const left = [...new Set(balls.map(({ one }) => one.place).filter(Boolean))], next = () => { const wants = [drive.ahead, drive.near].map((ball) => ball?.one.place).find((key) => left.includes(key)); return left.splice(wants ? left.indexOf(wants) : 0, 1)[0]; }; await make(left.splice(left.indexOf("earth"), 1)[0]); await make(left.splice(left.indexOf("moon"), 1)[0]); return async (only = null) => { if (only) for (let n = left.length - 1; n >= 0; n -= 1) if (!only.includes(left[n])) left.splice(n, 1); while (left.length && !gone) await make(next()); }; };
  // He begins over the Earth's day side, looking to the Moon over the edge of it.
  const [earth, moon] = ["earth", "moon"].map((key) => balls.find(({ one }) => one.key === key)), begin = (() => { const m = moon.at.clone().normalize(), up = balls[0].at.clone().normalize(); up.addScaledVector(m, -up.dot(m)).normalize(); return { at: up.clone().multiplyScalar(earth.r + 120).toArray(), ahead: m.addScaledVector(up, -0.17).toArray() }; })();
  // Each as it is seen from where he looks: brought near enough for its shader, hung near enough for the camera, and turned as it is.
  const hang = ({ eye: from, tall, lens, aspect, seconds }) => {
    const points = tall / 2 / Math.tan(lens / 2), rows = balls.map((ball, n) => ({ ball, n, far: ball.at.distanceTo(from) })).sort((a, b) => b.far - a.far); eye.copy(from); let shade = 1; dots.position.copy(eye); light.copy(balls[0].at).sub(eye); const off = light.length(); light.divideScalar(off);
    for (const [at, { ball, n, far }] of rows.entries()) {
      const look = looks.get(ball), px = (ball.r / far) * points, seen = px > 0.7, dot = n === 0 ? 0 : clamp(1.6 - px * 0.5, 0, 1); look.shell.visible = seen; look.solid.visible = far - ball.r < 20000; way.copy(ball.at).sub(eye).divideScalar(far); way.toArray(spots, n * 3); for (let k = 0; k < 3; k += 1) { spots[n * 3 + k] *= DOTS; hues[n * 3 + k] = ball.one.dot[k] * dot * (ball.one.of ? 0.55 : 1); }
      if (n) { const near = way.angleTo(light) - Math.asin(Math.min(1, ball.r / far)); if (far < off) shade = Math.min(shade, clamp((near + 0.004) / 0.02, 0, 1)); }
      drive.turned(ball, turned); look.solid.position.copy(ball.at); if (!seen) continue;
      const reach = look.shell.geometry.boundingSphere?.radius || (look.shell.geometry.computeBoundingSphere(), look.shell.geometry.boundingSphere.radius), told = Math.min(far, ball.r * FROM), hung = Math.min(far, HUNG, 20000 / (1 + (ball.r / far) * reach)), size = (ball.r / far) * hung; undone.copy(turned).invert();
      look.shell.position.copy(eye).addScaledVector(way, hung); look.shell.quaternion.copy(turned); look.shell.scale.setScalar(size); look.shell.renderOrder = -7 + (at / rows.length) * 5; if (n === 0) sun.fire.renderOrder = look.shell.renderOrder + 0.01;
      look.set({ eye: to.copy(way).multiplyScalar(-told).applyQuaternion(undone), sun: way.copy(balls[0].at).sub(ball.at).normalize().applyQuaternion(undone), tall, aspect, lens: (lens * far) / told, seconds });
    }
    g.attributes.position.needsUpdate = true; g.attributes.hue.needsUpdate = true; sun.light({ eye, at: light, wide: Math.asin(Math.min(1, balls[0].r / off)), seconds, much: shade });
    if (drive.near) below.set(...drive.near.below).multiplyScalar(clamp(1.3 - drive.high / drive.near.r, 0.05, 1));
  };
  const place = {
    place: "system", name: "space", balls, marks: [], begin, sun: drive.sun.toArray(), below: [0.14, 0.24, 0.42],
    system: {
      drive, below,
      // What scene.js hangs up: one thing for all the worlds, and the sky, which stands still while the frame turns.
      look: { shell: all, solid: solids, set: hang, dispose: () => { gone = true; for (const one of looks.values()) one.dispose(); g.dispose(); dots.material.dispose(); } },
      sky: (with_) => { renderer = with_; sky = heavens ? heavens(with_) : createSky(with_, V(1), { ours: false, bare: true, balls: [] }); return { group: sky.group, set: (seen) => { sky.set(seen); sky.group.quaternion.copy(drive.back); dots.material.uniforms.ratio.value = seen.ratio; }, dispose: sky.dispose }; },
    },
  };
  first = load().then((rest) => { place.rest = rest; }); place.first = first; return place;
};
