/*! Open Historia — the picture of the whole solar system round his ship © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// Hangs every world of worlds.js round him where drive.js says it stands, drawn by the same shaders as when he flies at that world alone (earth.js, planet.js, sun.js). A world that is too
// far off for them is a small bright dot, as planets are in the real sky. Each is made while he flies (`fill`), whatever he points at or is near first; till then it is a plain ball in its colour.
// scene.js takes it as a place: `place.system`.
import * as THREE from "three";
import { asFound } from "../../../../runtime/space/age/green.js";
import { ADDED } from "../../works/real/kit.js";
import { barsNow } from "../../world/worldLook.js";
import { createEarth, createSky, earthAhead } from "../earth.js";
import { placeToFly } from "../places.js";
import { createGiant, createWorld } from "../planet.js";
import { createDrive } from "./drive.js";
import { LIGHT } from "../../zoom/sky.js";
import { bodiesRound } from "./farWorlds.js";
import { createWorlds } from "./worlds.js";
import { sunWay } from "../../talk/night.js";
import { skyAhead } from "../../walk/skySkins.js";
import { siteOn } from "../../land/way.js";
import { createSun } from "./sun.js";

const RAD = Math.PI / 180, onBall = (lng, lat) => new THREE.Vector3(Math.sin(lng * RAD) * Math.cos(lat * RAD), Math.sin(lat * RAD), Math.cos(lng * RAD) * Math.cos(lat * RAD));
const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z), Q = () => new THREE.Quaternion(), clamp = (v, low, high) => Math.max(low, Math.min(high, v));
// The shaders look from no farther than this many times a world's size (a phone's worth of digits holds no more), and nothing is hung farther off than `HUNG`.
const FROM = 60, HUNG = 9000, DOTS = 4500;
const plainOf = (size, [r, g, b]) => {
  const uniforms = { eye: { value: V() }, sun: { value: V(1) } }, material = new THREE.ShaderMaterial({ side: THREE.BackSide, depthTest: false, depthWrite: false, transparent: true, uniforms, vertexShader: "varying vec3 to; uniform vec3 eye; void main() { to = position - eye; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }", fragmentShader: `precision highp float; varying vec3 to; uniform vec3 eye, sun; void main() { vec3 d = normalize(to); float b = dot(eye, d), hit = b * b - (dot(eye, eye) - 1.); if (hit < 0.) discard; vec3 n = normalize(eye + d * (-b - sqrt(hit))); gl_FragColor = vec4(vec3(${[r, g, b].map((v) => (v * 0.6).toFixed(3)).join(", ")}) * max(0., dot(n, sun)), 1.); }` }), shell = new THREE.Mesh(new THREE.SphereGeometry(1.02, 48, 32), material), solid = new THREE.Mesh(new THREE.SphereGeometry(size * 0.9985, 96, 60), new THREE.MeshBasicMaterial({ colorWrite: false })); shell.frustumCulled = false;
  return { shell, solid, set: ({ eye, sun }) => { uniforms.eye.value.copy(eye).divideScalar(size); uniforms.sun.value.copy(sun); }, dispose: () => { shell.geometry.dispose(); material.dispose(); solid.geometry.dispose(); solid.material.dispose(); } };
};

// Worlds and stars too far off to be seen as balls: small bright dots, as planets are in the real sky.
export const createDots = (g) => new THREE.Points(g, new THREE.ShaderMaterial({ ...ADDED, depthTest: false, uniforms: { ratio: { value: 1 } }, vertexShader: "attribute vec3 hue; uniform float ratio; varying vec3 c; void main() { c = hue; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); gl_PointSize = 9. * ratio; }", fragmentShader: "varying vec3 c; void main() { float d = length(gl_PointCoord - .5) * 2.; if (d > 1.) discard; gl_FragColor = vec4(c * (smoothstep(.42, .16, d) * 1.1 + exp(-d * 4.5) * .55) * smoothstep(1., .6, d), 0.); }" }));
/** `star`: which star's worlds, "" for the Sun's; `date`, `part`, `engine`, `across`, `now`, `without`: as in drive.js; `looks(place)`: what places.js placeToFly takes of a world, { bars, marks, home, arms, gone }; `hour()`: the clock's, where the Sun stands by it over his
    places (land/inGame.js); `towns()`: a promise of the Earth's; `at`: { place, lng, lat }, where he begins, its place alone, or { place: where he goes, way: comeTo }; `heavens(renderer)`: the sky, as earth.js createSky gives one, and `own`: { key of BODIES: (size) → its look } (both of wonder/index.js). Gives a place for scene.js createFly, with `first`: a promise of when the world he begins at is ready. */
export const createSystem = ({ star = "", heavens = null, own: ownLooks = {}, towns = async () => [], looks: lookOf = (place) => ({ bars: barsNow(asFound(place)), marks: [], home: "" }), hour = null, at: begins = { place: "earth" }, ...how }) => {
  const drive = createDrive(star ? { ...how, worlds: createWorlds(how.date, how.without, bodiesRound(star)) } : how), { balls } = drive, all = new THREE.Group(), solids = new THREE.Group(), sunBall = createSun(balls[0].r, star ? LIGHT[balls[0].one.light] || LIGHT.yellow : undefined, star ? balls[0].one.light : undefined), below = V(), eye = V(), to = V(), light = V(), way = V(), turned = Q(), undone = Q(), looks = new Map(), made = new Map(), making = new Map(); let sky = null, renderer = null, gone = false;
  const wear = (ball, look) => { const was = looks.get(ball); if (was) { all.remove(was.shell); solids.remove(was.solid); was.dispose(); } looks.set(ball, look); all.add(look.shell); solids.add(look.solid); };
  for (const ball of balls) { wear(ball, ball === balls[0] ? sunBall : ownLooks[ball.one.key]?.(ball.r) || plainOf(ball.r, ball.one.dot)); ball.ready = ball === balls[0]; ball.below = [0.09, 0.088, 0.085]; if (ball.one.giant) { ball.low = 60; ball.slow = 700; } } all.add(sunBall.fire, sunBall.shine);
  const g = new THREE.BufferGeometry(), spots = new Float32Array(balls.length * 3), hues = new Float32Array(balls.length * 3); g.setAttribute("position", new THREE.BufferAttribute(spots, 3)); g.setAttribute("hue", new THREE.BufferAttribute(hues, 3));
  const dots = createDots(g); dots.frustumCulled = false; dots.renderOrder = -8.5; all.add(dots);
  // The ball of a place he can stand on, and the giant that moon goes round.
  const ballsOf = (place) => [false, true].map((big) => balls.find(({ one }) => one.place === place && Boolean(one.giant) === big));
  // The look of a world, and of the giant with it where it is the moon of one. (It is made again where he has changed the world. As large as it is whole: one that is destroyed can be taken back.)
  const make = async (place) => {
    const own = lookOf(place), its = await placeToFly({ place, ...own, date: how.date, towns: place === "earth" ? await towns() : [] }), [ball, giant] = ballsOf(place); const earth = its.earth && !gone ? await earthAhead(its.earth.maps) : null; if (gone) return; const pictures = [[ball, its.earth ? createEarth(its.earth.maps, its.earth.towns, ball.whole, earth) : createWorld({ ...its.world, sunny: its.sunny }, ball.whole)]];
    if (giant && !giant.ready) pictures.push([giant, createGiant({ ...its.giant, pole: [0, 1, 0], sunny: its.sunny }, giant.whole, V())]);
    const twin = its.twin && balls.find(({ one }) => one.of === place && !one.place); if (twin) pictures.push([twin, createWorld({ ...its.twin, sunny: its.sunny }, twin.whole)]);
    for (const [one, look] of pictures) { if (renderer) { for (const { value } of Object.values(look.shell.material.uniforms)) if (value?.isTexture) { renderer.initTexture(value); await new Promise((done) => { setTimeout(done, 30); }); } const wait = new THREE.Scene(); wait.add(look.shell); await renderer.compileAsync(wait, new THREE.PerspectiveCamera()); } if (gone) { look.dispose(); continue; } wear(one, look); one.ready = true; }
    ball.low = its.balls[0].low; ball.below = its.below || [0.14, 0.24, 0.42]; if (giant) giant.below = its.giant.rim.map((v) => v * 0.9); made.set(place, { its, as: JSON.stringify([own.bars, own.home]) });
    // (A world that always shows its star one side has it over that side.)
    if (star && !its.turns && !giant) ball.one.sunOn = () => V(...its.sun);
    // (Where his places are the Sun stands as their clock says, but over the Earth, where the clock is London's, it stands where it truly does; those marks are read afresh, for he may have built one since.)
    if (its.turns && hour && place !== "earth") ball.one.sunOn = (part) => { const marks = lookOf(place).marks.filter((one) => !one.dock), mark = marks.find(({ key }) => key !== place) || marks[0] || { lng: 0, lat: 0 }; return sunWay(part * 24).applyQuaternion(siteOn({ lng: mark.lng, lat: mark.lat, ...ball }).turn); };
    await skyAhead(its);
  };
  // (A world that was destroyed is not drawn: scene.js has what is left of it. The other of a moon and its giant goes with it.)
  const breaks = (ball, gone, left = 0.04) => { for (const one of ballsOf(ball.one.place)) if (one) { one.gone = gone; one.r = gone ? one.whole * left : one.whole; if (!gone) one.was = false; } };
  for (const place of new Set(balls.map(({ one }) => one.place).filter(Boolean))) if (lookOf(place).gone) { breaks(ballsOf(place)[0], true); ballsOf(place)[0].was = true; }
  const ready = (place) => { if (!making.has(place)) making.set(place, make(place).catch((error) => { making.delete(place); throw error; })); return making.get(place); };
  // One after the other, whatever he points at or is near first.
  let filling = null; const fill = async () => { for (;;) { const left = [...new Set(balls.map(({ one }) => one.place).filter((key) => key && !making.has(key)))]; if (!left.length || gone) return; await ready([drive.ahead, drive.near].map((ball) => ball?.one.place).find((key) => left.includes(key)) || left[0]); } };
  // Where he comes to at a world: over a place of his there, or the first of them, or its day side (`day`: there in any case, for ships that don't land); looking on past it. A moon he comes to by itself has its giant ahead of him.
  // Or, on a way he is on already (`way`: { from, to, share, at }, drive.js `between`), out there, looking at the world he goes to, a little to one side of his ship.
  const comeTo = ({ place, lng = null, lat = null, day = false, way: on = null }) => {
    if (on) { const [from, goal] = [on.from, on.to].map((key) => ballsOf(key)[0]), ahead = drive.between({ ...on, from: from || balls[0], to: goal }), side = V(0, 1, 0).cross(ahead).normalize(); return { at: [0, 0, 0], ahead: ahead.addScaledVector(side, 0.1).addScaledVector(V(0, 1, 0), -0.03).toArray(), level: [0, 1, 0] }; }
    const [ball] = ballsOf(place), marks = lookOf(place).marks, mark = day ? null : marks.find((one) => !one.dock); drive.put(ball); const up = Number.isFinite(lng) && Number.isFinite(lat) ? onBall(lng, lat) : mark ? onBall(mark.lng, mark.lat) : drive.sun.clone(); up.y = clamp(up.y, -0.88, 0.88); up.normalize();
    const giant = ball.one.of && ball.one.place !== "moon" && drive.ballOf(ball.one.of), east = giant ? giant.at.clone().normalize() : V(0, 1, 0).cross(up); east.addScaledVector(up, -east.dot(up)).normalize(); return { at: up.clone().multiplyScalar(ball.whole + (place === "earth" ? 105 : 34 + ball.whole * 0.09)).toArray(), ahead: east.addScaledVector(up, place === "earth" ? -0.2 : -0.36).toArray(), level: null };
  };
  // Each as it is seen from where he looks: brought near enough for its shader, hung near enough for the camera, and turned as it is.
  const hang = ({ eye: from, sun: shone, tall, lens, aspect, seconds, open = 1, cast = null, over = null }) => {
    const points = tall / 2 / Math.tan(lens / 2), rows = balls.map((ball, n) => ({ ball, n, far: ball.at.distanceTo(from) })).sort((a, b) => b.far - a.far); eye.copy(from); let shade = 1; dots.position.copy(eye); light.copy(balls[0].at).sub(eye); const off = light.length(); light.divideScalar(off);
    for (const [at, { ball, n, far }] of rows.entries()) {
      const look = looks.get(ball), px = (ball.r / far) * points, seen = px > 0.7 && !ball.gone, dot = n === 0 || ball.gone ? 0 : clamp(1.6 - px * 0.5, 0, 1); look.shell.visible = seen; look.solid.visible = !ball.gone && far - ball.r < 20000; way.copy(ball.at).sub(eye).divideScalar(far); way.toArray(spots, n * 3); for (let k = 0; k < 3; k += 1) { spots[n * 3 + k] *= DOTS; hues[n * 3 + k] = ball.one.dot[k] * dot * (ball.one.of ? 0.55 : 1); }
      if (n) { const near = way.angleTo(light) - Math.asin(Math.min(1, ball.r / far)); if (far < off) shade = Math.min(shade, clamp((near + 0.004) / 0.02, 0, 1)); }
      drive.turned(ball, turned); look.solid.position.copy(ball.at); if (!seen) continue;
      const reach = look.shell.geometry.boundingSphere?.radius || (look.shell.geometry.computeBoundingSphere(), look.shell.geometry.boundingSphere.radius), told = Math.min(far, ball.r * FROM), hung = Math.min(far, HUNG, 20000 / (1 + (ball.r / far) * reach)), size = (ball.r / far) * hung; undone.copy(turned).invert();
      look.shell.position.copy(eye).addScaledVector(way, hung); look.shell.quaternion.copy(turned); look.shell.scale.setScalar(size); look.shell.renderOrder = -7 + (at / rows.length) * 5; if (n === 0) sunBall.fire.renderOrder = look.shell.renderOrder + 0.01;
      look.set({ eye: to.copy(way).multiplyScalar(-told).applyQuaternion(undone), sun: (drive.held && ball === drive.anchor ? way.copy(shone) : way.copy(balls[0].at).sub(ball.at).normalize()).applyQuaternion(undone), tall, aspect, lens: (lens * far) / told, seconds, over, ...(ball === drive.anchor ? { open, cast } : {}) });
    }
    g.attributes.position.needsUpdate = true; g.attributes.hue.needsUpdate = true; sunBall.light({ eye, at: light, wide: Math.asin(Math.min(1, balls[0].r / off)), seconds, much: shade, tall, lens, aspect });
    if (drive.near) below.set(...drive.near.below).multiplyScalar(clamp(1.3 - drive.high / drive.near.r, 0.05, 1));
  };
  const its = {
    star, drive, below, ready, ballsOf, comeTo, get gone() { return gone; },
    // What scene.js hangs up: one thing for all the worlds, and the sky, which stands still while the frame turns.
    look: { shell: all, solid: solids, set: hang, dispose: () => { gone = true; for (const one of looks.values()) one.dispose(); g.dispose(); dots.material.dispose(); } },
    sky: (with_) => { renderer = with_; sky = heavens ? heavens(with_) : createSky(with_, V(1), { ours: false, bare: true, balls: [] }); return { group: sky.group, set: (seen) => { sky.set(seen); sky.group.quaternion.copy(drive.back); dots.material.uniforms.ratio.value = seen.ratio; }, ready: sky.ready, dispose: sky.dispose }; },
    /** For scene.js: how a world is drawn; what stands at it, { made: as places.js made it, arms, gone, was: it was gone before he came }; and that it breaks up. */
    lookOf: (ball) => looks.get(ball), at: (ball) => { const { arms = [], gone: went = "" } = lookOf(ball.one.place); return { made: made.get(ball.one.place)?.its || null, arms, gone: went, was: ballsOf(ball.one.place)[0].was }; }, breaks,
    /** What he can land at on a world, as marks.js has them. */
    marks: (place) => lookOf(place).marks,
    /** The world he is by, or one he is on his way to, as land/inGame.js takes one, at its real size and with the giant of a moon where it really stands; null where there is no ground to come down to, or it isn't made yet. */
    ground: (ball) => {
      const made_ = ball && !ball.one.giant && !ball.gone && made.get(ball.one.place); if (!made_?.its?.world) return null; const own = made_.its, giant = ballsOf(ball.one.place)[1], by = drive.held && drive.anchor === ball; if (!by && balls[0].one.look) return null;
      // (From afar: seen from its own middle, and as it is turned.)
      const back = ball.one.turn.clone().invert(), from = (other) => (by ? other.at.clone() : other.one.at.clone().sub(ball.one.at).applyQuaternion(back)), turned_ = (other) => (by ? drive.turned(other, Q()) : back.clone().multiply(other.one.turn));
      return { ...own, marks: lookOf(ball.one.place).marks, balls: [{ r: ball.r, low: ball.low, km: ball.km }, ...(giant ? [{ at: from(giant).toArray(), r: giant.r, low: giant.low, km: giant.km }] : [])], sun: (by ? drive.sun : from(balls[0]).normalize()).toArray(), ...(giant ? { giant: { ...own.giant, at: from(giant).toArray(), pole: V(0, 1, 0).applyQuaternion(turned_(giant)).toArray() }, /** Where that one is by now, for the sky over the ground (land/skies.js). */ besideNow: () => { const turn = drive.turned(giant, Q()); return { at: giant.at.clone(), r: giant.r, turn, pole: V(0, 1, 0).applyQuaternion(turn), lies: V(0, 1, 0) }; } } : {}) };
    },
    /** The rest of the worlds, one after the other. And those that he has changed meanwhile, made again. */
    fill: () => { filling ||= fill().finally(() => { filling = null; }); return filling; },
    refresh: async () => { for (const [place, { as }] of [...made]) { if (lookOf(place).gone) continue; const { bars, home } = lookOf(place); if (JSON.stringify([bars, home]) !== as) { making.delete(place); await ready(place); } } },
  };
  const first = ready(begins.place).then(() => { Object.assign(place.begin, comeTo(begins)); }), place = { place: "system", name: "space", balls, marks: [], begin: comeTo(begins), sun: drive.sun.toArray(), below: [0.14, 0.24, 0.42], first, system: its }; return place;
};
