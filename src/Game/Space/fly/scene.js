/*! Open Historia — the picture round a ship you fly yourself © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// Draws what flight.js works out: the world he is at (places.js) and the sky, his ship with a camera behind it, the rocks, and every shot. It knows no keys: whoever
// shows it gives `frame` what is held down and where the pointer is, and gets back what to write and mark over the picture.
import * as THREE from "three";
import { nextTask } from "../../../runtime/nextTask.js";
import { NOISE } from "../works/real/kit.js";
import { joinsReady, screenReady } from "../zoom/madeReady.js";
import { lumpOf, STONE } from "../zoom/rocks.js";
import { createBeam } from "./beam.js";
import { createBehind, fallsBack } from "./behind.js";
import { createDeed } from "./deed.js";
import { boltSeen, createEyes, firstPerson } from "./firstPerson.js";
import { bowOver, createArms } from "./arms.js";
import { createBeside } from "./beside.js";
import { createBlast, WHEN } from "./blast.js";
import { createEarth, createSky } from "./earth.js";
import { changeShip, createFlight, EARTH, groundAt, MOST_ROCKS, nearest, ROCKS, SHIPS, step } from "./flight.js";
import { overWorld } from "../seat/seat.js";
import { createGuard } from "../races/guard.js";
import { createStation } from "../stations/look.js";
import { berthOf, bodyOf, clearOf, createGlide, halfOf, hangs, keepOff, overOf, REACH, seesTo } from "../stations/near.js";
import { METRES } from "../../../runtime/space/shipSizes.js";
import { createGazing } from "./gaze.js";
import { createVeined } from "./mine/look.js";
import { createGiant, createWorld } from "./planet.js";
import { LOOKS, lookNow } from "../lighter.js";
import { createShip } from "./ships.js";
import { trailOf } from "./shots.js";
import { createSparks } from "./sparks.js";
import { createDive } from "../made/travel/dive.js";
import { createRush } from "./trip.js";
import { createStream } from "./system/stream.js";
import { across, createGate, createView, frameOf } from "./gate/gate.js";

const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z), LENS = 52, DRAWN = 11, STAYS = 27, SHAPES = 5, ease = (rate, dt) => 1 - Math.exp(-rate * dt), TINT = { bolt: [1, 0.62, 0.22], slug: [0.45, 0.72, 1], missile: [1, 0.7, 0.4] };
const createRocks = (all) => {
  const material = new THREE.ShaderMaterial({ uniforms: all, vertexShader: "attribute float tone; varying vec3 q, n, p; varying float t; void main() { q = position; t = tone; n = normalize(mat3(instanceMatrix) * normal); vec4 w = instanceMatrix * vec4(position, 1.); p = w.xyz; gl_Position = projectionMatrix * viewMatrix * w; }",
    fragmentShader: `precision highp float; varying vec3 q, n, p; varying float t; uniform vec3 sun, eye, earth, below; ${NOISE} ${STONE} void main() { vec3 f = normalize(n), o = q * 4. + t * 50.; float far = length(fwidth(o)), fine = 1. - smoothstep(.12, .6, far), h = .5, g = .5; if (fine > .01) { h = mix(.5, cloudy(o, 6), fine); g = mix(.5, cloudy(o * 4.1, 4), fine); vec3 bump = vec3(cloudy(o + vec3(.18, 0., 0.), 5), cloudy(o + vec3(0., .18, 0.), 5), cloudy(o + vec3(0., 0., .18), 5)) - cloudy(o, 5); f = normalize(f - bump * 2.6 * fine); }
      float lit = max(0., dot(f, sun)) * smoothstep(-.05, .2, dot(normalize(n), sun)); vec3 c = stone(t) * (.35 + 1.05 * h) * (.7 + .6 * g); vec3 light = c * (vec3(1., .95, .86) * lit * 2. + below * .71 * max(0., dot(f, earth) * .8 + .2) * .55 + .012); gl_FragColor = vec4(1. - exp(-light * 1.6), 1.); }` });
  const kinds = Array.from({ length: SHAPES }, (_, n) => { const shape = lumpOf(n, 11), tone = new THREE.InstancedBufferAttribute(new Float32Array(MOST_ROCKS + 40), 1); shape.setAttribute("tone", tone); const mesh = new THREE.InstancedMesh(shape, material, MOST_ROCKS + 40); mesh.frustumCulled = false; return { mesh, tone }; }), group = new THREE.Group(), put = new THREE.Matrix4(), size = V();
  for (const { mesh } of kinds) group.add(mesh);
  return { group, set: (rows) => { for (const { mesh } of kinds) mesh.count = 0; for (const one of rows) { const { mesh, tone } = kinds[one.shape % SHAPES], n = mesh.count; if (n >= MOST_ROCKS + 40) continue; mesh.count += 1; tone.setX(n, one.tone); mesh.setMatrixAt(n, put.compose(one.at, one.turn, size.setScalar(one.r * Math.min(1, one.age / 1.2)))); } for (const { mesh, tone } of kinds) { mesh.instanceMatrix.needsUpdate = true; tone.needsUpdate = true; } }, dispose: () => { for (const { mesh } of kinds) { mesh.geometry.dispose(); mesh.dispose(); } material.dispose(); } };
};

// Where on a world a place is, for what he can land at.
const placeOf = (lng, lat, r) => { const a = (lng * Math.PI) / 180, b = (lat * Math.PI) / 180; return V(Math.sin(a) * Math.cos(b), Math.sin(b), Math.cos(a) * Math.cos(b)).multiplyScalar(r); };
// How many seconds a world that burst takes to let go of him (flight.js slowAt).
const FREES = 20;
// How full of power a superweapon he steers is before it asks to fire, in the seconds of blast.js.
const FULL = WHEN.fires - 0.1;
// How near he has to come to one before he can land there.
const NEAR = 75;
// How far before him the ships are that keep watch over the home of a people.
const AHEAD = 160;
// How near his bow has to point to a star for a weapon that does something to it.
const STAR = 0.12;

// One of the four ships as this takes it: { key, row (as in flight.js SHIPS), make: gives what ships.js createShip does }.
export const craftOf = (key) => ({ key, row: SHIPS[key], make: () => createShip(key) });
// `place`: all there is of the world he is at (places.js); `calm`: he asked for less motion; `under`: he is on his way already, so the light of it lies over all from the first picture; `heavens`: { group, set, dispose }, a sky in place of its own (land/skies.js); a place may bring one, by the same name. `hear(one, { side, far })`:
// told of everything that happens (flight.js `events`), with how far to one side of the picture it is, -1 to 1, and how far off.
export const createFly = (canvas, { place: first_, calm = false, craft: first = craftOf("kestrel"), under = false, hear = () => {}, hum = () => {}, on = null, heavens = null } = {}) => {
  const renderer = on || new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: "high-performance" }); renderer.outputColorSpace = THREE.LinearSRGBColorSpace; renderer.setClearColor(0, 1); renderer.autoClear = false;
  const far = new THREE.Scene(), scene = new THREE.Scene(), camera = new THREE.PerspectiveCamera(LENS, 1, 0.12, 24000), SUN = V(1, 0, 0), BELOW = V(), lit = { sun: { value: SUN }, eye: { value: V() }, earth: { value: V(0, -1, 0) }, below: { value: BELOW } }, rocks = createRocks(lit), sparks = createSparks(), beam = createBeam(), rush = createRush(), stream = createStream(), dust = Array.from({ length: 170 }, () => V(9e9)), chips = [], veined = createVeined(lit); let mine = null;
  // All there is of the place he is at: it is put aside for the next one as he goes on.
  let ended = false, dive = null, place = null, balls = [], worlds = [], sky = null, beside = null, arms = null, lands = [], begin = {}, stations = [], glide = null, watch = null, goings = null, docks = null; const gate = createGate();
  const skyOver = ({ wonders }, sky_) => wonders?.sky?.(renderer, sky_) || sky_;
  const madeOf = (next) => {
    // (The whole solar system is a place too, whose worlds he goes to himself: system/picture.js.)
    if (next.system) return { place: next, balls: next.balls, sun: V(...next.sun), worlds: [next.system.look], sky: next.system.sky(renderer), beside: null };
    const its = next.balls.map((one) => ({ ...one, at: V(...(one.at || [0, 0, 0])) })), sun = V(...next.sun).normalize();
    return { place: next, balls: its, sun, worlds: [next.earth ? createEarth(next.earth.maps, next.earth.towns, EARTH) : createWorld({ ...next.world, sunny: next.sunny }, its[0].r), ...(next.giant ? [createGiant({ ...next.giant, sunny: next.sunny }, its[1].r, its[1].at)] : next.twin ? [createWorld({ ...next.twin, sunny: next.sunny }, its[1].r, its[1].at)] : [])], sky: next.heavens || heavens || skyOver(next, createSky(renderer, sun, { size: next.sunSize, ours: Boolean(next.earth), star: next.star, balls: its })), beside: next.beside ? createBeside(next.beside, its) : null, arms: next.arms?.length ? createArms(next.arms, { r: its[0].r, begin: next.begin, sun: next.sun }) : null };
  };
  // A world that is blown up before him (blast.js): `blast` stands among what is far off, and its fire lights his ship. The game's own balls are left as they are: these are this place's.
  // (`pulls`: the place of the world that the superweapon he steers gathers its power for: `trigger`.)
  let blast = null, pulls = "", fireLit = false; const unlit = V(), FIRELIGHT = V(1, 0.52, 0.2), COLD = V(0.12, 0.5, 1), shaken = V();
  // (Of a place by itself that is its first world; in a whole system the one he is by, `armed`, which may stand anywhere and be turned any way: `stand`.)
  let armed = null, knew = "", came = null, due = false; const stand = { by: V(), turn: new THREE.Quaternion() }, still = new THREE.Quaternion(), ballOf = () => (place.system ? armed : balls[0]);
  const unwatched = () => { if (watch) { scene.remove(watch.guard.group); watch.guard.dispose(); } watch = null; };
  const letGoOfBlast = () => { if (!blast) return; far.remove(blast.group); if (blast.weapon) far.remove(blast.weapon); blast.dispose(); blast = null; pulls = ""; if (place.system) { place.system.lookOf(armed)?.cracked?.(V(0, 1, 0), 0); return; } for (const ball of balls) if (ball.whole) ball.r = ball.whole; worlds[0]?.cracked?.(V(0, 1, 0), 0); if (worlds[0]) worlds[0].solid.visible = true; BELOW.copy(unlit); };
  const breakUp = (next) => { letGoOfBlast(); if (!next) return; blast = next; unlit.copy(BELOW); if (!place.system) for (const ball of balls) ball.whole = ball.r; far.add(blast.group); if (blast.weapon) far.add(blast.weapon); };
  const putAside = () => { letGoOfBlast(); for (const one of worlds) { far.remove(one.shell); scene.remove(one.solid); one.dispose(); } for (const { look: its, guard } of stations) { scene.remove(its.group); its.dispose(); if (guard) { scene.remove(guard.group); guard.dispose(); } } stations = []; glide = null; unwatched(); if (sky) { far.remove(sky.group); sky.dispose(); } if (beside) { far.remove(beside.group); beside.dispose(); } if (arms) { far.remove(arms.group); arms.dispose(); } arms = null; armed = null; knew = ""; if (docks) { docks.group.removeFromParent(); docks.dispose(); docks = null; } if (goings) { far.remove(goings.far); scene.remove(goings.group); goings.dispose(); goings = null; } };
  const take = (made) => {
    deed.drop(); putAside(); ({ place, balls, worlds, sky, beside, arms = null } = made); if (arms) far.add(arms.group); if (beside) far.add(beside.group); SUN.copy(made.sun); BELOW.set(...(place.below || [0.14, 0.24, 0.42])); begin = { at: place.begin.at, ahead: place.begin.ahead, level: place.begin.level, balls }; far.add(sky.group, ...worlds.map((one) => one.shell)); scene.add(...worlds.map((one) => one.solid));
    // (A world destroyed: `gone` is "now" where it goes before his eyes, or what is left of it is there.)
    if (place.gone && place.world) { const by = arms?.all.find(({ kind }) => kind === "sunderer"); breakUp(createBlast({ world: place.world, r: balls[0].r, from: by ? by.out.toArray() : begin.at, aside: begin.ahead, stands: by?.facing, high: by ? bowOver(balls[0].r) : 1.8, calm })); blast.begin(place.gone === "now" ? 0 : WHEN.bursts + 60); if (by && place.gone === "now") blast.by = by; }
    by = near = undefined; lands = []; his(begin); leftOut();
    // (What goes on round him out there: wonder/index.js.)
    if (place.docks && !place.gone) { docks = made.docks || hang(place, balls); scene.add(docks.group); const { solid, group } = docks; if (solid) { docks.was = V(NaN, 0, 0); docks.space = { at: group.position, turn: group.quaternion, half: balls[0].r * (solid.half + 0.1), room: ({ x, y, z }) => solid.off(x, y, z) }; } }
    goings = place.wonders || null; if (goings) { far.add(goings.far); scene.add(goings.group); } gate.take(docks?.gate || null, Boolean(made.view));
  };
  // (What a people built round a world. The portal opens for him as well: gate/.)
  const hang = (its, [ball]) => { const made = its.docks({ size: ball.r, light: lookNow() !== LOOKS[0], metres: METRES, his: gate.his, openWhen: its.wonders ? (now) => goings?.doorAt(now)?.open || 0 : undefined }); made.group.position.copy(ball.at); return made; };
  // The world on the other side of a portal, made ready beside the game while he is still on his way to it: { next, made, view }, and then he sees it through the door. `through` puts it round him.
  let other = null, asks = 0; const letGoOfOther = () => { firsts = null; if (!other) return; const { made, view } = other; other = null; gate.seen = null; for (const one of made.worlds) one.dispose(); made.sky?.dispose(); made.beside?.dispose(); made.arms?.dispose(); made.docks?.dispose(); view.dispose(); };
  // (The first time a thing is drawn on to the screen the graphics card stops to make ready for it, however well it knows it. So each is drawn once into a single dot, one with every picture, under the picture that is painted over it. `out`: from where he will see them.)
  let firsts = null; const firstOf = (rooms, { at, turn }, drawn) => {
    const eye = new THREE.PerspectiveCamera(60, 1, 1, 24000), rows = rooms.flatMap((room) => { const all = []; room.traverse((one) => { if (one.isMesh || one.isPoints || one.isLine) all.push(one); }); return all.map((one) => [room, one, all]); }); eye.position.copy(at); eye.quaternion.copy(turn); eye.updateMatrixWorld(true);
    return () => { const row = rows.shift(); if (!row) { drawn(); return null; } const [room, one, all] = row, culled = one.frustumCulled; for (const each of all) if (each !== one) each.layers.disable(0); one.frustumCulled = false; renderer.setScissor(0, 0, 1, 1); renderer.setScissorTest(true); renderer.render(room, eye); renderer.setScissorTest(false); for (const each of all) if (each !== one) each.layers.enable(0); one.frustumCulled = culled; return firsts; };
  };
  const prepare = async (next) => {
    letGoOfOther(); const mine = (asks += 1), gone = () => ended || asks !== mine, made = madeOf(next); await nextTask(); made.docks = next.docks && !next.gone ? hang(next, made.balls) : null; if (!made.docks?.gate) { made.docks?.dispose(); return false; }
    const off = new THREE.Scene(), by_ = new THREE.Scene(), out = frameOf(made.docks.gate), set = (eye, tall, looks) => { const seen = { tall, aspect: 1, lens: Math.PI / 2, seconds, eye }; for (const one of made.worlds) { one.set({ ...seen, sun: made.sun }); one.shell.visible = true; } made.sky.set({ ...seen, ratio: 1, drawn: 0 }); made.docks.set({ renderer, camera: looks, sun: made.sun, seconds, tall }); made.docks.gate.door.visible = false; }, view = createView(renderer, [off, by_], out.at, set); other = { next, made, view };
    off.add(made.sky.group, ...made.worlds.map((one) => one.shell)); by_.add(made.docks.group, ...made.worlds.map((one) => one.solid)); await nextTask();
    await Promise.all([made.sky.ready?.(), ...[off, by_].map((one) => screenReady(renderer, one, camera, { pictures: true, gone }))]); if (gone()) return false;
    while (made.docks.solid && !made.docks.solid.ready) { made.docks.solid.work(3); await nextTask(); if (gone()) return false; }
    while (view.next()) { await nextTask(); if (gone()) return false; }
    await new Promise((drawn) => { firsts = firstOf([off, by_], out, drawn); }); if (gone()) return false;
    made.view = view; gate.seen = { texture: view.texture, turn: out.turn }; return true;
  };
  // (He has just left a station: he is before its harbour, on his way out.)
  const leftOut = () => { const left = stations.find(({ key }) => key === place.from); if (left) begin = { ...begin, at: berthOf(left.size, 0).out.divideScalar(METRES).applyQuaternion(left.turn).add(left.at).toArray(), ahead: V(0, 0, -1).applyQuaternion(left.turn).toArray() }; else clearOfRock(); };
  // (A rock kilometres wide hangs where one would come out: the flight begins before its mouth instead, with the whole of it in sight.)
  const clearOfRock = () => { const rock = stations.find((one) => one.size === "lair" && one.at.distanceTo(V(...begin.at)) < halfOf("lair") * 1.6); if (rock) begin = { ...begin, at: V(0, 260, -5200).divideScalar(METRES).applyQuaternion(rock.turn).add(rock.at).toArray(), ahead: V(0, -0.05, 1).normalize().applyQuaternion(rock.turn).toArray() }; };
  // (Nor does one look out from inside of it: the camera behind his ship is kept out of the rock as the ship is.)
  // (Where a wall of a station comes between, it looks from before the wall, and falls back again little by little. `least`: never nearer than that to his ship.)
  let holds = 1; const seesOut = (dt = 0, least = 0) => {
    let to = 1; for (const one of stations) if (one.size === "lair") keepOff(one, { at: camera.position, way: V() }, 14, seconds); else to = Math.min(to, seesTo(one, state.at, camera.position, seconds)); if (ringed()) to = Math.min(to, seesTo(docks, state.at, camera.position, seconds)); if (docks?.ships && docks.group.visible) for (const one of docks.ships.near(state.at, docks.group.position)) to = Math.min(to, seesTo(one, state.at, camera.position, seconds));
    holds = Math.min(to, holds + (1 - holds) * ease(1.6, dt) + dt * 0.05); if (holds >= 1) return; const far = camera.position.distanceTo(state.at); camera.position.sub(state.at).setLength(Math.max(far * holds, Math.min(far, least))).add(state.at);
  };
  // What is solid of the stations here is worked out a little with every picture (solid.js), long before he is at one.
  const workedOut = () => { const one = stations.find(({ body }) => body && !body.ready); if (one) one.body.work(3); else if (docks?.solid && !docks.solid.ready) docks.solid.work(3); else if (docks?.ships && !docks.ships.ready) docks.ships.work(3); }, ringed = () => docks?.solid?.ready && docks.group.visible;
  // The stations of a world hang over it, as large beside his ship as they are, and go with it wherever it stands: `near` is the one he is by. One that hangs there already stays as it is.
  let near, by; const turned = new THREE.Quaternion();
  const follow = () => { for (const one of watch ? [...stations, watch] : stations) { const { at, turn } = hangs(placeOf(one.lng, one.lat, 1), near.r + near.low + overOf(one.size)); if (place.system) { place.system.drive.turned(near, turned); at.applyQuaternion(turned).add(near.at); turn.premultiply(turned); } one.at.copy(at); one.turn.copy(turn); if (one.look) { one.look.group.position.copy(at); one.look.group.quaternion.copy(turn); } } };
  // Where something keeps watch, as a place on the ground under it: before `from` ({ at, ahead }), as he comes in.
  const before = ({ at, ahead }) => { const middle = near.at ? V(...near.at) : V(), it = V(...at).sub(middle), r = it.length(); it.normalize(); const on = V(...ahead); on.addScaledVector(it, -on.dot(it)).normalize(); it.multiplyScalar(r).addScaledVector(on, AHEAD).normalize(); if (place.system) { place.system.drive.turned(near, turned); it.applyQuaternion(turned.clone().invert()); } return { lng: (Math.atan2(it.x, it.z) * 180) / Math.PI, lat: (Math.asin(it.y) * 180) / Math.PI }; };
  const hangUp = (marks, from) => {
    const had = stations; glide = null; stations = marks.filter((one) => one.dock).map(({ key, size = "outpost", look: wears = "", lng, lat, ships }) => { const was = had.find((one) => one.key === key && one.size === size && one.wears === wears), look = was?.look || createStation(size, { look: wears }), guard = was ? was.guard : ships?.length ? createGuard(ships, { joins: (part) => joins(part) }) : null; if (!look.group.parent) scene.add(look.group); if (guard && !guard.group.parent) scene.add(guard.group); return { key, size, wears, lng, lat, look, guard, body: bodyOf(size, wears), was: was?.was || V(NaN), at: V(), turn: new THREE.Quaternion() }; });
    for (const one of had) if (!stations.some(({ look: its }) => its === one.look)) { scene.remove(one.look.group); one.look.dispose(); if (one.guard) { scene.remove(one.guard.group); one.guard.dispose(); } }
    // (The ships of a people over a home of theirs that has no station: marks.js `watch`.)
    const over = marks.find((one) => one.watch); if (watch && (watch.key !== over?.key || watch.ships !== over.watch)) unwatched(); if (over && !watch) { watch = { key: over.key, ships: over.watch, ...before(from), guard: createGuard(over.watch, { joins: (part) => joins(part) }), at: V(), turn: new THREE.Quaternion() }; scene.add(watch.guard.group); } follow();
  };
  // (A place he can land at stands on the ground of its world, and a station over it.)
  const landsAt = (marks, ball) => marks.map((one) => { const station = one.dock && stations.find(({ key }) => key === one.key); return { ...one, station, at: station ? station.at : placeOf(one.lng, one.lat, ball.r), r: station ? halfOf(station.size) : 5 }; });
  // The world he is by: the first of a place; in a whole system the one he has come to, while he is not in the hyperdrive.
  const his = (from = { at: state.at, ahead: V(0, 0, -1).applyQuaternion(state.turn) }) => {
    const { drive } = place.system || {}, ball = !drive ? balls[0] : drive.held ? drive.anchor : null, is = drive ? drive.anchor : balls[0], marksOf = (one) => (!drive ? place.marks : one?.one.place && !one.one.giant ? place.system.marks(one.one.place) : []);
    if (is !== near) { near = is; hangUp(marksOf(is), from); } if (ball !== by) { by = ball; lands = ball ? landsAt(marksOf(ball), ball) : []; } return ball;
  };
  // In a whole system: the superweapons at the world he is by, and that world broken up where it was destroyed. (It goes before his eyes where it was whole when he last looked; `due`: something of it has changed.)
  // He comes to one out of the hyperdrive looking at the world, and to one he begins at looking past it: `came`, where that was.
  const tend = () => {
    const { system } = place, { drive } = system, near = drive.near || drive.anchor; if (near !== armed) { letGoOfBlast(); if (arms) { far.remove(arms.group); arms.dispose(); arms = null; } armed = near; knew = ""; due = true; came = null; }
    if (!armed) return; stand.by.copy(armed.at); drive.turned(armed, stand.turn); if (!due || !armed.one.place) return; const its = system.at(armed); if (!its.made) return; due = false;
    if (!came) { const back = stand.turn.clone().invert(), begins = drive.held && drive.anchor === armed && state.at.distanceTo(spot.set(...place.begin.at)) < 1; came = begins ? { at: place.begin.at, ahead: place.begin.ahead } : { at: state.at.clone().sub(armed.at).applyQuaternion(back).setLength(armed.r + drive.out(armed)).toArray(), ahead: V(0, 1, -0.4).applyQuaternion(state.turn).applyQuaternion(back).toArray(), round: 0.85 }; }
    const rows = JSON.stringify(its.arms); if (rows !== (knew || "[]")) { if (arms) { far.remove(arms.group); arms.dispose(); } arms = its.arms.length ? createArms(its.arms, { r: armed.whole, begin: came, sun: drive.sun.toArray() }) : null; if (arms) far.add(arms.group); } knew = rows;
    // (Taken back on the map, it is whole again before him too.)
    if (!its.gone && !pulls && (blast || armed.gone)) { letGoOfBlast(); system.breaks(armed, false); }
    if (its.gone && its.made.world && !blast) { const by = arms?.all.find(({ kind }) => kind === "sunderer"), now = !armed.gone && !its.was, own = now && !by && ship.strikes; breakUp(createBlast({ world: its.made.world, r: armed.whole, own, from: own ? outTo(armed) : by ? by.out.toArray() : came.at, aside: came.ahead, stands: by?.home.facing, high: by ? bowOver(armed.whole) : 1.8, calm })); blast.begin(now ? 0 : WHEN.bursts + 60); if (by && now) blast.by = by; }
  };
  // Which way he is from the middle of a world, on that world as it is turned.
  const outTo = (ball) => { const out = state.at.clone().sub(ball.at); return (place.system ? out.applyQuaternion(stand.turn.clone().invert()) : out).normalize().toArray(); };
  // The superweapon he steers, a Sunderer: the world he is at and his bow points to, or null. (On one of another star he is at its first ball.)
  // The others (`does`, weaponCraft.js) point to a world or to a place on it, whether that can be broken up or not, and two of them to the star (`to`: which way on the picture that is). `way`: from the middle of the world, as it is turned, to where the bow points on it.
  const targeted = () => {
    const { does } = ship; if (!(ship.strikes || does) || much > 0.05 || quick > 0) return null; const { drive } = place.system || {}, bow = V(0, 0, -1).applyQuaternion(state.turn);
    if (does?.aims === "star") { const side = SUN.clone().transformDirection(camera.matrixWorldInverse); return { key: "star", star: true, on: bow.angleTo(SUN) < STAR, to: [side.x, -side.y] }; }
    const ball = drive ? (drive.held && drive.anchor === armed ? armed : null) : balls[0], itself = ball && (place.system ? ball.one.place : place.place), world = ball && !ball.gone && (place.system ? (itself ? system_(ball)?.world : null) : place.world); if (!(does ? itself && !ball.gone : world) || blast?.told.gone) return null;
    const from = bowAt(), to = spot.copy(ball.at).sub(from), far = to.length(), size = ball.whole || ball.r, turned = bow.angleTo(to), on = turned < Math.asin(Math.min(1, size / far)); /* (At a giant that is the moon one can live on: `name`.) */ const called = drive && ball.one.of && itself !== "moon" ? { name: ball.one.name } : {}; if (!does) return { ball, world, place: itself, on, ...called };
    const hit = on ? bow.multiplyScalar(far * Math.cos(turned) - Math.sqrt(Math.max(0, size ** 2 - (far * Math.sin(turned)) ** 2))).add(from).sub(ball.at) : null; if (hit && place.system) hit.applyQuaternion(stand.turn.clone().invert()); hit?.normalize();
    return { key: itself, ball, place: itself, on, ...called, ...(hit ? { way: hit.toArray(), lng: (Math.atan2(hit.x, hit.z) * 180) / Math.PI, lat: (Math.asin(hit.y) * 180) / Math.PI } : {}) };
  };
  // (What strikes one place on the ground strikes where the cross on the glass is: from his eyes, for on something kilometres long those are far from its middle.)
  const bowAt = () => (ship.does?.aims === "ground" && sits > 0.5 && !deed.acts ? ship.bridge.clone().applyQuaternion(state.turn).add(state.at) : state.at);
  const system_ = (ball) => place.system.at(ball).made;
  // It gathers its power while he holds the button (`held.power`), its bow drawn to the middle of the world, and loses it again when he lets go. Full, it asks `give(place)`, a promise: true, and the beam burns now; or else it only is aimed (runtime/space/age/weapons.js).
  // Gives whether he steers it meanwhile: not while it gathers or fires.
  const trigger = (held, give, dt) => {
    if (ship.does) return doing(held, give, dt); if (!ship.strikes) return true; const { told } = blast || {};
    if (!blast && held.power) { const it = targeted(); if (it?.on) { breakUp(createBlast({ world: it.world, r: it.ball.whole || it.ball.r, own: true, from: outTo(it.ball), aside: [0.2, 1, 0.1], calm })); blast.begin(0); pulls = it.place; asked = ""; } }
    if (pulls && blast) {
      const s = told?.seconds || 0; if (asked === "goes") pulls = ""; else if (asked === "no" || (!asked && !held.power)) { if (s - 4 * dt <= 0) { letGoOfBlast(); return true; } blast.begin(s - 4 * dt); }
      else if (s >= FULL) { blast.begin(FULL); if (!asked) { asked = "waits"; const its = blast; void Promise.resolve(give?.({ place: pulls })).catch(() => false).then((goes) => { if (blast === its) asked = goes ? "goes" : "no"; }); } }
    }
    if (!blast?.told.fires || blast.told.seconds > WHEN.bursts + 1) return true;
    const ball = ballOf(), up = V(0, 1, 0).applyQuaternion(state.turn); looks.lookAt(state.at, ball.at, up); state.turn.slerp(turned_.setFromRotationMatrix(looks), ease(blast.told.seconds > WHEN.fires - 0.6 ? 9 : 1.5, dt)); state.way.multiplyScalar(1 - ease(8, dt)); return false;
  };
  // The others do what they do here (deed.js). Meanwhile the weapon looks at the place it does it to, and a Long Stone falls on it, and he with it.
  const deed = createDeed(far);
  const doing = (held, give, dt) => {
    const { does } = ship; if (deed.acts?.ball && ballOf() !== deed.acts.ball) deed.drop(); deed.step(dt, { kind: does.kind, held: Boolean(held.power), it: targeted(), give, at: state.at }); const it = deed.aim; if (!it) return true;
    const up = V(0, 1, 0).applyQuaternion(state.turn);
    if (it.ball) { spot.set(...it.way); if (place.system) spot.applyQuaternion(stand.turn); looks.lookAt(bowAt(), spot.multiplyScalar(it.ball.whole || it.ball.r).add(it.ball.at), up); } else looks.lookAt(V(), SUN, up);
    state.turn.slerp(turned_.setFromRotationMatrix(looks), ease(1.5, dt)); state.way.multiplyScalar(1 - ease(8, dt));
    return !deed.busy;
  };
  // (And from the bridge of one whose bow lies under or beside his eyes he looks to the place it is done to, while it is.)
  let looksTo = 0; const looking = (dt) => { const it = deed.aim, sees = Boolean(it?.way) && Math.hypot(gazing.now.right, gazing.now.up) < 0.05; looksTo = Math.max(0, Math.min(1, looksTo + (sees ? dt : -dt) / 1.2)); if (!looksTo || !it?.way) return; spot.set(...it.way); if (place.system) spot.applyQuaternion(stand.turn); looks.lookAt(camera.position, spot.multiplyScalar(it.ball.whole || it.ball.r).add(it.ball.at), afar.set(0, 1, 0).applyQuaternion(camera.quaternion)); camera.quaternion.slerp(turned_.setFromRotationMatrix(looks), sits * looksTo * looksTo * (3 - 2 * looksTo)); };
  const falling = () => {
    if (deed.acts?.kind === "winter") ship.group.visible = false;
    const { falls } = deed; if (falls) { const { ball, way } = deed.acts; spot.set(...way); if (place.system) spot.applyQuaternion(stand.turn); spot.multiplyScalar((ball.whole || ball.r) + 6).add(ball.at); if (falls.gone) { ship.group.visible = false; state.at.copy(deed.from); } else state.at.copy(deed.from).lerp(spot, falls.much); state.way.set(0, 0, 0); }
  };
  const guns = (seen) => { if (place.system) tend(); arms?.set({ ...seen, sun: SUN, ...(place.system ? stand : {}) }); };
  // Everything that flies about, and he himself, turned about 0 and then moved: the worlds of a whole system stand round another point from now on.
  const shift = (turn, by) => { const over = (one) => { one.at.applyQuaternion(turn).add(by); one.way?.applyQuaternion(turn); one.turn?.premultiply(turn); }; over(state); look.premultiply(turn); for (const one of [...state.targets, ...state.shots, ...chips]) over(one); for (const one of dust) one.applyQuaternion(turn).add(by); sparks.shift(turn, by); mine?.shift(turn, by); };
  // The hyperdrive of a whole system carries him on; what he shoots at is not there on the way, and comes back as it stops.
  // (Whoever plays something by this flight, as a job, is told by it being another one from there on.)
  const carried = (dt) => {
    const { drive, below } = place.system, quick = drive.quick; if (drive.on && !quick) state = { ...state }; drive.step(dt, state, shift); SUN.copy(drive.sun); BELOW.copy(below); his(); follow(); if (drive.quick > 0) { state.targets.length = 0; state.shots.length = 0; state.waits.length = 0; state.beam = null; } else if (quick > 0 && !state.row.bare) for (let n = 0; n < ROCKS; n += 1) state.waits.push({ kind: "rock", at: state.seconds + 0.05 * n });
    return drive.quick;
  };
  take(madeOf(first_)); far.add(rush.mesh, stream.mesh); scene.add(rocks.group, sparks.mesh, beam.mesh, veined.group);
  // (What he mines with: mine/mine.js, for a flight that has it. The rocks with ore in them are drawn by a program of their own, as soon as that is ready.)
  let much = under ? 0.99 : 0, there = false, state = createFlight({ ship: first.key, row: first.row, ...begin }), ship = first.make(), width = 1, height = 1, ratio = 1, seconds = 0, round = 0.6; scene.add(ship.group);
  // First person (firstPerson.js). `sits`: how far his eyes have come from behind his ship to the place on it, 0 to 1.
  let sits = 0; const eyes = createEyes({ calm }), stepIn = (dt) => { sits = eyes.step(dt, { eye: camera.position, turn: camera.quaternion, ship, at: state.at, way: state.turn, bank: state.bank, gazing, /* (A Long Winter opens so wide round him that he sees it only from outside.) */ can: deed.acts?.kind !== "winter" }); };
  const leant = new THREE.Quaternion(), look = state.turn.clone(), gazing = createGazing(), behind = createBehind(), ray = new THREE.Raycaster(), spot = V(), down = V(), dice = Math.random;
  const spray = (at, many, quick, tint, { way = null, size = 0.07, lives = 0.6 } = {}) => { for (let n = 0; n < many; n += 1) { const v = V(dice() - 0.5, dice() - 0.5, dice() - 0.5).normalize().multiplyScalar(quick * (0.25 + dice())); if (way) v.add(way); sparks.add({ kind: 1, at: at.clone(), way: v, lives: lives * (0.4 + dice()), size, tint, streak: 0.06 }); } };
  const heard = {
    shot: ({ what, at, way }, dt) => { if (what === "missile") return; /* (What flies about has moved on by the time it is drawn: this is at the gun then.) */ sparks.add({ at: at.clone().addScaledVector(state.way, -dt), way: state.way.clone(), lives: what === "slug" ? 0.22 : 0.06, size: what === "slug" ? 1.5 : 0.32, tint: TINT[what] }); if (what === "slug") spray(at, 16, 26, TINT.slug, { way: way.clone().multiplyScalar(30).add(state.way), size: 0.03, lives: 0.3 }); },
    hit: ({ at, what, much }) => { const far = Math.max(1, at.distanceTo(camera.position) / 90); sparks.add({ at: at.clone(), lives: 0.12, size: 0.9 * far, tint: [1, 0.7, 0.35] }); if (much > 1 || dice() < 0.5) spray(at, 4, 22, [1, 0.62, 0.25], { size: 0.05 * far, lives: 0.45 }); if (what === "rock" && dice() < 0.5) chip(at, 0.25, 9, dice(), V()); },
    blast: ({ at, wide }) => { sparks.add({ kind: 2, at: at.clone(), lives: 0.7, size: wide * 0.18, to: wide * 0.75, tint: [1, 1, 1] }); sparks.add({ at: at.clone(), lives: 0.25, size: wide * 1.8, tint: [1, 0.75, 0.45] }); spray(at, 34, 60, [1, 0.6, 0.25], { size: 0.12 }); },
    bump: ({ at }) => { sparks.add({ at: at.clone(), lives: 0.15, size: 1.2, tint: [1, 0.75, 0.45] }); spray(at, 22, 14, [1, 0.7, 0.35], { size: 0.03, way: state.way }); },
    burst: ({ at, way, r, tone }) => { sparks.add({ at: at.clone(), lives: 0.35, size: r * 3.4, tint: [1, 0.78, 0.5] }); for (let n = 0; n < 4; n += 1) sparks.add({ kind: 2, at: at.clone().add(V(dice() - 0.5, dice() - 0.5, dice() - 0.5).multiplyScalar(r * 0.7)), way: way.clone(), lives: 0.7 + dice() * 0.8, size: r * 0.25, to: r * (0.7 + dice() * 0.5), tint: [1, 1, 1] }); spray(at, 46, r * 7, [1, 0.6, 0.25], { way, size: 0.03 * r, lives: 1 }); for (let n = 0; n < 9; n += 1) chip(at, r * (0.05 + 0.13 * dice()), 6 + r * 1.6, tone, way); },
  };
  // Small pieces that only fly off and are gone: nothing hits them.
  const chip = (at, r, quick, tone, way) => { if (chips.length > 60) chips.shift(); chips.push({ at: at.clone(), way: V(dice() - 0.5, dice() - 0.5, dice() - 0.5).normalize().multiplyScalar(quick * (0.4 + dice())).add(way), r, tone, shape: Math.floor(dice() * SHAPES), turn: new THREE.Quaternion(), axis: V(dice() - 0.5, dice() - 0.5, dice() - 0.5).normalize(), age: 9, left: 1.5 + 2 * dice() }); };

  // When a world bursts that he stands close to, the view draws back from his ship to where the whole of it is seen to come apart, and stays there till its fire has burnt out, for he may stand in the middle of that. Then it returns to him slowly; sooner, and for good, if he flies, shoots or looks round. (Not with Reduce motion.)
  let drawn = 0, takes = false, /* (It was drawn back for one of deed.js.) */ drawnFor = false, asked = ""; const afar = V(), turned_ = new THREE.Quaternion(), looks = new THREE.Matrix4();
  const drawBack = (held, dt) => {
    const { acts } = deed, s = acts ? WHEN.bursts : blast?.told.seconds ?? -1, ball = acts ? acts.ball : ballOf(), busy = ["ahead", "back", "left", "right", "fire", "eyes"].some((key) => held[key]), wants = !calm && !busy && !sits && !takes && (acts ? Boolean(ball) && acts.s < acts.look.lasts - 1.5 : blast?.running && s > WHEN.bursts - 1.6 && s < WHEN.bursts + STAYS); if (acts) drawnFor = true; else if (drawn <= 0 || blast) drawnFor = false; if (s < WHEN.bursts - 1.6 && !drawnFor) takes = false; else if (busy && drawn > 0) takes = true; drawn = wants ? Math.min(1, drawn + dt / 1.7) : Math.max(0, drawn - dt / (takes ? 2 : 6)); if (drawn <= 0 || !ball) return;
    const whole = ball.whole || ball.r, k = drawn * drawn * (3 - 2 * drawn), high = afar.copy(camera.position).sub(ball.at).length(), to = whole * (acts || drawnFor ? 3.4 : 4 + 2 * Math.min(1, Math.max(0, s - WHEN.bursts) / DRAWN)); if (high >= to && !drawnFor) return; /* (A Long Winter is so long that he looks at it from further off than that: then the view comes nearer.) */
    afar.multiplyScalar((high * (to / high) ** k) / high).add(ball.at); looks.lookAt(afar, ball.at, spot.set(0, 1, 0).applyQuaternion(camera.quaternion)); camera.position.copy(afar); camera.quaternion.slerp(turned_.setFromRotationMatrix(looks), k);
  };
  const blow = (dt) => {
    if (!blast) return; const had = blast.told.gone, ball = ballOf(), told = blast.set({ eye: camera.position, sun: SUN, dt, seconds, ...(place.system ? stand : {}) });
    if (place.system) { place.system.lookOf(ball).cracked?.(blast.up, told.crack, told.pool, told.ring); place.system.breaks(ball, told.gone, told.left); unlit.copy(place.system.below); }
    else { worlds[0].cracked(blast.up, told.crack, told.pool, told.ring); worlds[0].solid.visible = !told.gone; worlds[0].shell.visible = !told.gone; ball.r = ball.whole * told.left; }
    // (Of a giant he sees a moon from near by, and the giant behind it: both go.)
    if (place.giant && worlds[1]) { worlds[1].solid.visible = worlds[1].shell.visible = worlds[1].shell.visible && !told.gone; balls[1].r = balls[1].whole * told.left; } BELOW.copy(unlit).addScaledVector(FIRELIGHT, told.light).addScaledVector(COLD, told.cold);
    // (The weapon that did it is the blast's own until the fire of it has thinned, and then stands there as before.)
    ball.freed = told.gone ? Math.min(1, (told.seconds - WHEN.bursts) / FREES) : 1;
    if (blast.by) blast.by.shown = told.seconds - WHEN.bursts < WHEN.rests ? 0 : 1;
    // (Pieces of it come by his ship: rocks like any other out here, but quick.)
    if (told.gone && !had && told.seconds < WHEN.bursts + 5) hear({ kind: "burst" }, { side: 0, far: 0 });
    if (told.gone && !had && !state.row.bare && told.seconds < WHEN.bursts + 5) for (let n = 0; n < 34; n += 1) { const at = V(dice() - 0.5, dice() - 0.5, dice() - 0.5).multiplyScalar(1.1).addScaledVector(camera.position.clone().normalize(), 1).normalize(), start = at.clone().multiplyScalar(ball.whole * (0.95 + 0.4 * dice())); state.targets.push({ id: (state.last += 1), kind: "rock", at: start, way: at.multiplyScalar(ball.whole * (0.1 + 0.16 * dice())), r: 3 + 16 * dice() ** 2, holds: 20, shape: Math.floor(dice() * SHAPES), tone: dice(), turn: new THREE.Quaternion(), axis: V(dice() - 0.5, dice() - 0.5, dice() - 0.5).normalize(), spin: 0.3 + dice(), age: 0, piece: true }); }
  };
  const burns = () => { if (!deed.acts) { if (fireLit) { fireLit = false; BELOW.copy(place.system ? place.system.below : unlit); } return; } const { ball } = deed.acts; if (!ball && !fireLit) { fireLit = true; unlit.copy(BELOW); } const light = deed.draw({ eye: camera.position, sun: SUN, seconds, by: ball ? ball.at : V(), turned: place.system ? stand.turn : still, r: ball ? ball.whole || ball.r : 1, at: ship.muzzles[0].clone().applyQuaternion(state.turn).add(state.at), long: ship.long }); if (!ball) BELOW.copy(unlit).addScaledVector(FIRELIGHT, light * 1.4); };
  const kept = (dt) => { workedOut(); if (ringed()) { const r = ship.long * METRES * 0.5; keepOff(docks, state, Math.min(r, 180), seconds, { last: docks.was }); for (const each of state.targets) keepOff(docks, each, Math.min(each.r * METRES, 180), seconds); } if (docks?.ships && docks.group.visible) docks.ships.keepOff(state, ship.long * METRES * 0.5, docks.group.position); for (const one of stations) { keepOff(one, state, ship.long * METRES * 0.5, seconds, { last: one.was }); one.guard?.keepOff(state, ship.long * 0.5); for (const each of state.targets) if (each.kind === "rock") clearOf(one, each); else if (keepOff(one, each, each.r * METRES, seconds) && each.way.lengthSq() < 4) each.way.setLength(2); } if (arms) for (const each of state.targets) if (each.kind === "rock") arms.clear(each); watch?.guard.keepOff(state, ship.long * 0.5); if (goings?.keepOff) { goings.keepOff(state, ship.long * 0.5); for (const each of state.targets) if (each.kind === "rock") goings.keepOff(each, each.r); } return dt; };
  // In the hyperdrive the dust goes by as long thin lines, the longer the quicker he goes: far slower than he does, or nothing of it could be seen. Near a world there is none of it, and none ever lies over one.
  const NONE = 1.3, ALL = 8, clear = (one, wide) => { let k = 1; spot.copy(one).sub(camera.position).normalize(); for (const [to, half] of wide) k = Math.min(k, Math.max(0, Math.min(1, (spot.angleTo(to) - half) / 0.02))); return k; };
  let quick = 0, free = 0; const rushing = (dt) => {
    const front = V(0, 0, -1).applyQuaternion(state.turn), flow = 60 + 75 * Math.log10(1 + quick / 60), reach = 90, wide = balls.map((ball) => { const to = V().copy(ball.at).sub(camera.position), far = to.length(); return [to.divideScalar(far), Math.asin(Math.min(1, ball.r / far)) * (ball.one?.key === "saturn" ? 1.5 : 1)]; }).filter(([, half]) => half > 0.004);
    for (const one of dust) { one.addScaledVector(front, -flow * dt); spot.copy(one).sub(state.at); const on = spot.dot(front), off = spot.addScaledVector(front, -on).length(); if (on < -20 || on > reach * 1.4 || off > reach * 0.6) { const a = dice() * Math.PI * 2, far = 5 + reach * 0.45 * Math.sqrt(dice()); one.set(Math.cos(a) * far, Math.sin(a) * far, -reach * (0.2 + 1.1 * dice())).applyQuaternion(state.turn).add(state.at); continue; } const much = 0.42 * free * Math.min(1, quick / 2000) * Math.min(1, (reach * 1.4 - on) / 40) * (wide.length ? clear(one, wide) : 1); if (much > 0.01) sparks.show(one, 0.11, [0.7 * much, 0.84 * much, much], 1, front.clone().multiplyScalar(-flow * (calm ? 0.01 : 0.075))); }
  };
  // (What is far off is drawn with an eye that sees nothing nearer than a few metres: so there are steps enough in the distance to tell the plates of a weapon from what lies under them.)
  // The ring of docks round the Liss' world hangs among what is near, for he flies close by it; from the ground it is as far off as the sky.
  const dock = (where) => { if (!docks) return; if (docks.group.parent !== where) where.add(docks.group); docks.group.visible = !blast?.told?.gone; docks.set({ renderer, camera, sun: SUN, seconds, tall: height * ratio }); };
  const paintFar = () => { const { near: own } = camera; camera.near = 1; camera.updateProjectionMatrix(); renderer.clear(); renderer.render(far, camera); camera.near = own; camera.updateProjectionMatrix(); };
  const joins = ({ far: off, group, inside = [] }) => Promise.all([[off, far], [group, scene], ...inside].map(([things, to]) => things && joinsReady(renderer, to, camera, things, { gone: () => ended })));
  const draw = (flying, dt) => {
    const { burn, open, charge } = state; if (blast?.told.shake > 0.004) { const k = blast.told.shake * state.row.long * (0.16 - 0.145 * sits); /* (Less from the bridge, or his eyes would be thrown into the ship's own hull.) */ camera.position.add(shaken.set(Math.sin(seconds * 41) + Math.sin(seconds * 67 + 1), Math.sin(seconds * 53 + 2) + Math.sin(seconds * 31), 0).multiplyScalar(k * 0.5).applyQuaternion(camera.quaternion)); } camera.updateMatrixWorld(true); lit.eye.value.copy(camera.position); down.copy(nearest(state, state.at).ball.at).sub(state.at).normalize(); lit.earth.value.copy(down);
    ship.group.position.copy(state.at); ship.group.quaternion.copy(state.turn).multiply(flying ? leant.setFromAxisAngle(V(0, 0, 1), state.bank) : leant.setFromAxisAngle(V(0, 1, 0), Math.PI)); const doneTo = ship.does && (deed.acts || deed.power > 0 || ship.works) ? { power: deed.power, s: deed.acts ? deed.acts.s : null, ...((ball) => (ball ? { ground: Math.max(1, state.at.distanceTo(ball.at) - (ball.whole || ball.r)), r: ball.whole || ball.r } : {}))(deed.aim?.ball || targeted()?.ball) } : null; ship.set({ deed: doneTo, fires: blast?.told.fires || null, ends: blast ? state.at.distanceTo(ballOf().at) - (ballOf().whole || ballOf().r) * 0.99 : 0, burn: flying ? burn : 0.45, far: sits > 0.5 ? 1 : behind.far, aim: flying ? state.goal : null, open, charge, sun: SUN, eye: camera.position, earth: goings?.sheds?.way || down, below: goings?.sheds?.tint || BELOW, seconds, camera });
    // (Whichever is nearer lies over the other.)
    if (worlds[1]) worlds[1].shell.renderOrder = nearest(state, camera.position).ball === balls[1] ? -4 : -6;
    { const { ball, high } = nearest(state, state.at), much = Math.max(0, Math.min(1, (high / ball.r - NONE) / (ALL - NONE))); free = much * much * (3 - 2 * much); } stream.set({ want: flying && quick > 0 ? free * Math.min(1, quick / 2000) : 0, turn: state.turn, back: place.system?.drive.back || state.turn, eye: camera.position, dt, calm });
    const seen = { tall: height * ratio, aspect: camera.aspect, lens: (camera.fov * Math.PI) / 180, seconds }; for (const one of worlds) one.set({ ...seen, eye: camera.position, sun: SUN }); sky.set({ eye: camera.position, ratio, drawn: stream.much, ...seen }); beside?.set({ camera, sun: SUN, seconds, much: much < 0.995 ? 1 : 0 }); guns({ eye: camera.position, seconds, much: much < 0.995 ? 1 : 0 }); rush.set({ much, turn: state.turn, eye: camera.position, seconds, calm }); for (const one of worlds) one.shell.visible = much < 0.995; blow(dt); burns();
    for (const one of stations) { one.look.set({ seconds, sun: SUN, eye: camera.position, earth: down, below: BELOW }); one.guard?.set({ station: one, seconds, sun: SUN, eye: camera.position, earth: down, below: BELOW, camera }); }
    watch?.guard.set({ station: watch, seconds, sun: SUN, eye: camera.position, earth: down, below: BELOW, camera });
    // (What comes between his eyes and his ship shrinks away: from as far behind it as he looks before a large world, a rock there would fill the picture.)
    { const clear = behind.far > 1.05 && sits < 0.5 ? camera.position.distanceTo(state.at) : 0; const seen_ = (one) => (clear ? { ...one, r: one.r * THREE.MathUtils.smoothstep(one.at.distanceTo(camera.position) - one.r, clear * 0.4, clear * 0.8) } : one), dug = (one) => Boolean(mine && one.ore && veined.ready); rocks.set([...state.targets.filter((one) => !dug(one)), ...chips].map(seen_)); sparks.begin(dt); if (mine && veined.ready) veined.set(state.targets.filter(dug).map(seen_), mine, { sparks, eye: camera.position, seconds, dt }); }
    for (const one of state.shots) { const far = Math.max(1, one.at.distanceTo(camera.position) / 60), quick = one.way.length(); if (one.kind === "missile") { sparks.show(one.at, 0.55 * far, TINT.missile); sparks.show(one.at.clone().addScaledVector(one.way, -1.6 / quick), 0.07 * far, [0.8, 0.8, 0.85], 1, one.way.clone().multiplyScalar(1.6 / quick)); if (dt > 0) sparks.add({ kind: 1, at: one.at.clone().addScaledVector(one.way, -2.2 * dt), along: one.way.clone().multiplyScalar(2.2 * dt), lives: 0.8, size: 0.07 * far, to: 0.32 * far, tint: [0.42, 0.33, 0.27] }); } else { const { wide, long: whole, head } = one.kind === "slug" ? { wide: 0.34, long: 14, head: 1.6 } : boltSeen(sits), long = trailOf(whole, quick, dt, (state.row.shot.lives - one.left) * quick); sparks.show(one.at.clone().addScaledVector(one.way, -long / quick), wide * far, TINT[one.kind], 1, one.way.clone().multiplyScalar(long / quick)); sparks.show(one.at, head * far, TINT[one.kind]); } }
    beam.set(flying ? state.beam : null, seconds); if (state.beam?.hit) { const far = Math.max(1, state.beam.to.distanceTo(camera.position) / 60); sparks.show(state.beam.to, 2.2 * far, [1, 0.6, 0.25]); }
    // Dust that hangs in space: it shows how fast he goes.
    if (flying && quick > 0) rushing(dt); else if (flying) { const reach = 46, quick = state.way.length(), streak = state.way.clone().multiplyScalar(calm ? 0 : 0.02); for (const one of dust) { spot.copy(one).sub(state.at); if (spot.lengthSq() > reach * reach * 1.2) { one.set(dice() - 0.5, dice() - 0.5, dice() - 0.5).normalize().multiplyScalar(reach * (0.35 + 0.65 * dice())).addScaledVector(state.way, 0.12).add(state.at); continue; } const much = Math.min(1, quick / 60) * 0.3 * Math.min(1, spot.length() / 8); if (much > 0.01) sparks.show(one, 0.02 + spot.length() * 0.0006, [0.75 * much, 0.85 * much, much], quick > 20 && !calm ? 1 : 0, streak); } }
    goings?.set({ joins, camera, sun: SUN, seconds, dt, ratio, tall: height * ratio, lens: (camera.fov * Math.PI) / 180, ahead: V(0, 0, -1).applyQuaternion(state.turn), at: state.at, still: much >= 0.995, busy: Boolean(glide), balls, sparks, down, below: BELOW });
    sparks.end(); // (What is far off is a picture of its own, laid down first: three draws all that is see-through after all that is solid, and stars would lie over the ship.)
    for (const one of stations) if (one.at.distanceTo(camera.position) < halfOf(one.size) * 5) one.look.shade(renderer);
    dock(scene); ship.shade(renderer); if (firsts) firsts = firsts(); paintFar(); renderer.clearDepth(); renderer.render(scene, camera);
  };
  // How far he is from the nearest thing built up there.
  const besides = () => Math.min(Infinity, ...stations.map((one) => one.at.distanceTo(state.at) - halfOf(one.size)), ...(watch ? [watch.at.distanceTo(state.at)] : []));
  const markOf = (one) => { spot.copy(one.at).project(camera); const front = V().copy(one.at).sub(camera.position).dot(camera.getWorldDirection(V())) > 0; const side = V().copy(one.at).applyMatrix4(camera.matrixWorldInverse); return { to: [side.x, -side.y], x: ((spot.x + 1) / 2) * width, y: ((1 - spot.y) / 2) * height, front, wide: (one.r / one.at.distanceTo(camera.position)) * (height / 2 / Math.tan((camera.fov * Math.PI) / 360)), far: one.at.distanceTo(state.at) * balls[0].km }; };
  const hides = (at, less = 0) => { const to = at.clone().sub(camera.position), far = to.length(), met = groundAt(state, camera.position, to.divideScalar(far)); return met !== null && met < far - less; };
  return {
    get renderer() { return renderer; }, get state() { return state; }, get ship() { return ship; }, get look() { return look; }, gazing, behind, get lit() { return { sun: SUN, below: BELOW }; },
    // For the way down to the ground (land/scene.js), which has a camera of its own. The world, the sky, and what flies about there, `left` of it (1 to 0) as he leaves it behind.
    /** The ball beside the world he is at, by itself as it is seen from `at`, into `target`: for the sky over the ground (land/skies.js). Gives which ways its right and its top are, and `near`: 1 over how wide it is, from its middle to its side. */
    portrait: (at, target) => {
      const ball = balls[1], look = worlds[1], eye = new THREE.PerspectiveCamera(), wide = Math.asin(Math.min(0.99, (ball.r * 1.06) / at.distanceTo(ball.at))), alone = new THREE.Scene(), mesh = new THREE.Mesh(look.shell.geometry, look.shell.material), was = renderer.getRenderTarget(); eye.fov = (wide * 360) / Math.PI; eye.near = 1; eye.far = 24000; eye.updateProjectionMatrix(); eye.position.copy(at); eye.lookAt(ball.at); eye.updateMatrixWorld(true);
      mesh.position.copy(look.shell.position); mesh.scale.copy(look.shell.scale); mesh.frustumCulled = false; alone.add(mesh); look.set({ eye: at, sun: SUN, tall: target.height, aspect: 1, lens: wide * 2, seconds }); const clear = renderer.getClearAlpha(); renderer.setClearAlpha(0); renderer.setRenderTarget(target); renderer.clear(); renderer.render(alone, eye); renderer.setRenderTarget(was); renderer.setClearAlpha(clear);
      return { right: V(1, 0, 0).applyQuaternion(eye.quaternion), above: V(0, 1, 0).applyQuaternion(eye.quaternion), near: 1 / Math.tan(wide) };
    },
    beyond: ({ at, turn, fov, left = 0, dt = 0, open = 1, cast = null, bared = 0, over = null }) => {
      seconds += dt; place.system?.drive.stay(at); camera.position.copy(at); camera.quaternion.copy(turn); camera.fov = fov; camera.updateProjectionMatrix(); camera.updateMatrixWorld(true); lit.eye.value.copy(at);
      const seen = { tall: height * ratio, aspect: camera.aspect, lens: (fov * Math.PI) / 180, seconds }; for (const [n, one] of worlds.entries()) { one.set({ ...seen, eye: at, sun: SUN, over, ...(n ? {} : { open, cast, bared }) }); /* (What hangs beside it is out in space, in the same light as ever.) */ one.shell.visible = true; } blow(dt); sky.set({ eye: at, ratio, ...seen }); beside?.set({ camera, sun: SUN, seconds, much: 1 }); guns({ eye: at, seconds }); rush.mesh.visible = false; stream.mesh.visible = false; dock(far); paintFar(); if (left <= 0) return;
      state.shots.length = 0; for (const one of state.targets) one.at.addScaledVector(one.way, dt); rocks.set(state.targets.map((one) => ({ ...one, r: one.r * left }))); sparks.begin(dt); sparks.end(); beam.mesh.visible = false; renderer.clearDepth(); renderer.render(scene, camera);
    },
    // He comes up out of the air again there, with everything round him new.
    rise: ({ at, turn, way, eyes = turn, burn = 1, boost = false }) => { state = createFlight({ ship: state.ship, row: state.row, seed: state.seed + 1, ...begin, at: at.toArray(), hits: state.hits }); state.turn.copy(turn); state.way.copy(way); state.burn = burn; state.boost = boost; look.copy(eyes); sparks.clear(); chips.length = 0; for (const one of dust) one.setScalar(9e9); ship.group.visible = true; ship.group.scale.setScalar(1); scene.add(ship.group); },
    // The world he is at is to be blown up: `next` is a blast (blast.js), which begins when it is told to; null puts all back as it was.
    /** Whether he looks out from his ship (first person) or at it from behind. It stays so for the next ship he takes. */
    get within() { return firstPerson.on; }, set within(on) { firstPerson.on = Boolean(on); },
    /** What he mines with, or null: then all rocks are plain ones. */ get veinedReady() { return veined.ready; },
    set mine(next) { mine = next; if (mine && !veined.ready) void veined.make(renderer, scene, camera).catch((error) => console.warn("[mine]", error)); }, get mine() { return mine; },
    set blast(next) { breakUp(next); }, get blast() { return blast; }, get eye() { return camera.position; }, get arms() { return arms?.all || []; },
    size: (w, h, dots) => { width = w; height = h; ratio = dots; renderer.setPixelRatio(dots); renderer.setSize(w, h, false); camera.aspect = w / h; camera.updateProjectionMatrix(); },
    choose: (craft) => { if (craft.key === state.ship) { state.row = craft.row; return; } ship.dispose(); ship = craft.make(); scene.add(ship.group); changeShip(state, craft.key, craft.row); },
    /** Settles once all that stands round him can be drawn without a stop: the graphics card makes it ready beside the game. */
    ready: async () => { const gone = () => ended; await Promise.all([sky.ready?.(), ship.shadeReady?.(renderer, gone), ...[far, scene].map((one) => screenReady(renderer, one, camera, { pictures: true, gone }))]); },
    // The ship by itself, seen from all round, before he flies: nothing else moves. (It is turned to face the Sun, so that its front is lit.)
    show: (dt) => {
      seconds += dt; round += dt * (calm ? 0 : 0.16); const up = state.at.clone().sub(nearest(state, state.at).ball.at).normalize(), away = ship.long * 2.15 * Math.max(1, 1.45 / camera.aspect); state.way.set(0, 0, 0); state.open += ((state.row.shot.kind === "beam" && !calm ? 0.5 - 0.5 * Math.cos(seconds * 0.7) : 0) - state.open) * ease(4, dt); state.charge = state.open * 0.8; state.bank = 0;
      camera.up.copy(up); camera.fov = 34; camera.updateProjectionMatrix(); camera.position.copy(V(-Math.sin(round) * away, away * 0.3, Math.cos(round) * away).applyQuaternion(state.turn).add(state.at)); camera.lookAt(state.at); camera.translateY(-away * 0.056 * Math.max(1, 1.8 / camera.aspect)); draw(false, dt);
    },
    // Back where he began, with the same count of what he has hit: there the light is good to look at a ship by.
    home: () => { state = createFlight({ ship: state.ship, row: state.row, seed: state.seed + 1, ...begin, hits: state.hits }); sparks.clear(); chips.length = 0; round = 0.6; },
    begin: () => { state.open = 0; state.charge = 0; behind.far = 1; look.copy(state.turn); sparks.clear(); for (const one of dust) one.setScalar(9e9); },
    // On the way to another world: his ship straight ahead, and the light rushing by. (Gives how far that has come over all else, 0 to 1. What flies about in the next world is there already for its last pictures.)
    trip: (dt) => {
      seconds += dt; much = Math.min(1, much + dt / 1.5); const { long } = state.row; state.shots.length = 0; if (!there) state.targets.length = 0; state.beam = null; state.open += (0 - state.open) * ease(3, dt); state.charge = 0; state.bank += (0 - state.bank) * ease(3, dt); state.burn += (1.2 - state.burn) * ease(4, dt); state.yaw = 0; state.pitch = 0;
      state.way.lerp(V(0, 0, -1).applyQuaternion(state.turn).multiplyScalar(much < 1 ? state.row.boost : 0), ease(3, dt)); if (nearest(state, state.at).high > nearest(state, state.at).ball.low) state.at.addScaledVector(state.way, dt);
      look.slerp(state.turn, ease(5, dt)); behind.step(1, dt); camera.quaternion.copy(look); camera.position.copy(behind.from(long).applyQuaternion(look).add(state.at)); camera.rotateX(-0.03); camera.fov += ((calm ? LENS : LENS + 16) - camera.fov) * ease(2, dt); camera.updateProjectionMatrix(); draw(true, dt); return much;
    },
    // He is there: the next world in the place of the last, made ready behind the light.
    arrive: async (next) => {
      if (next === place) { by = near = undefined; letGoOfBlast(); if (arms) { far.remove(arms.group); arms.dispose(); arms = null; } armed = null; begin = { ...begin, at: place.begin.at, ahead: place.begin.ahead, level: place.begin.level }; unwatched(); his(begin); leftOut(); quick = 0; there = true; state = createFlight({ ship: state.ship, row: state.row, seed: state.seed + 1, ...begin, hits: state.hits }); state.burn = 1; look.copy(state.turn); sparks.clear(); chips.length = 0; for (const one of dust) one.setScalar(9e9); return; }
      const made = madeOf(next), wait = new THREE.Scene(); wait.add(...made.worlds.map((one) => one.shell)); await renderer.compileAsync(wait, camera);
      there = true; take(made); state = createFlight({ ship: state.ship, row: state.row, seed: state.seed + 1, ...begin, hits: state.hits }); state.burn = 1; look.copy(state.turn); sparks.clear(); chips.length = 0; for (const one of dust) one.setScalar(9e9);
    },
    /** The great portal he is by: `gate.open`: whether it lets him through; `prepare(place)`: the world on the other side, null for none; `through()`: he comes out there; `back()`: he doesn't, after all. */
    gate: { get open() { return gate.open; }, set open(on) { gate.open = on; }, prepare: (next) => { if (next) return prepare(next); asks += 1; letGoOfOther(); return Promise.resolve(false); }, back: () => gate.back(state),
      through: () => {
        if (!other?.made.view || !gate.passed || !docks) return false; const { made, view } = other, to = across(frameOf(docks.gate), frameOf(made.docks.gate), gate.passed), was = state, at = to.place(was.at), turn = to.turn(was.turn), eyes_ = to.turn(look), eye = to.place(camera.position), seen = to.turn(camera.quaternion); other = null; asks += 1;
        take(made); begin = { ...begin, at: at.toArray(), ahead: V(0, 0, -1).applyQuaternion(turn).toArray() }; state = createFlight({ ship: was.ship, row: was.row, seed: was.seed + 1, ...begin, hits: was.hits });
        for (const key of ["yaw", "pitch", "bank", "burn", "boost", "open", "charge", "cool", "side"]) state[key] = was[key]; state.turn.copy(turn); state.way.copy(to.way(was.way)); look.copy(eyes_); camera.position.copy(eye); camera.quaternion.copy(seen); sparks.clear(); chips.length = 0; for (const one of dust) one.setScalar(9e9); view.dispose(); return true;
      } },
    // Where he is over the first of its worlds; and the same place again as it is by now, with him where he was.
    where: () => { const ball = his(); return ball && !ball.one?.giant && ball.r > 0 ? overWorld(state.at, ball.r) : null; },
    renew: (next) => { if (next === place) { by = near = undefined; due = true; his(); return; } take(madeOf(next)); state.balls = balls; },
    // One picture while he flies. `held`: { ahead, back, left, right, boost, fire, eyes (gaze.js) }; `pointer`: { x, y }, -1 to 1 from the middle, y up.
    // (`held.power`, `give`: a superweapon he steers, as `trigger` has it.)
    frame: (dt, was, at, give = null) => {
      there = false; const steers = trigger(was, give, dt), held = steers ? was : { eyes: was.eyes }, /* (While the view is drawn back from a burst he sees neither his nose nor where it goes: the pointer turns nothing then, and he is where he was as it comes back.) */ pointer = steers && drawn <= 0 ? at : { x: 0, y: 0 };
      seconds += dt; much = Math.max(0, much - dt / 1.1); const { long } = state.row, wide = camera.aspect, mid = 0.07, soft = (v) => { const a = Math.max(0, Math.abs(v) - mid) / (1 - mid); return Math.sign(v) * a ** 1.35; };
      // (He aims from near his ship, however far behind it he looks from: not at what lies between.)
      ray.setFromCamera(pointer, camera); step(state, { ...held, x: soft(pointer.x * Math.min(1, wide / 1.4)), y: soft(pointer.y), aim: { from: ray.ray.at(camera.position.distanceTo(state.at) * (1 - 1 / behind.far), V()), way: ray.ray.direction.clone() }, muzzles: ship.muzzles }, dt); if (mine) { if (quick > 0) mine.clear(); else mine.step(dt, state, { held: Boolean(held.mine), aim: { from: ray.ray.at(camera.position.distanceTo(state.at) * (1 - 1 / behind.far), V()), way: ray.ray.direction.clone() }, muzzle: V(0, -0.12, -state.row.long * 0.42).applyQuaternion(state.turn).add(state.at) }); } kept(dt); gate.moved(state, dt); arms?.stop(state.at, state.way); hum(deed.acts ? 0.7 : deed.power > 0 ? 0.3 + 0.4 * deed.power : blast?.running && !blast.told.gone ? Math.max(0.35, blast.told.crack) : arms?.near(state.at) || 0); for (const one of state.events.splice(0)) { heard[one.kind](one, dt); spot.copy(one.at).applyMatrix4(camera.matrixWorldInverse); const away = spot.length(); hear(one, { side: away ? spot.x / away : 0, far: away }); }
      for (let n = chips.length - 1; n >= 0; n -= 1) { const one = chips[n]; one.left -= dt; if (one.left <= 0) { chips.splice(n, 1); continue; } one.at.addScaledVector(one.way, dt); one.turn.multiply(leant.setFromAxisAngle(one.axis, 3 * dt)); one.r *= one.left < 0.6 ? 1 - dt * 3 : 1; }
      if (place.system) { quick = carried(dt); if (quick > 0) for (const one of dust) one.add(place.system.drive.by); }
      falling();
      look.slerp(state.turn, ease(7, dt)); gazing.step(held.eyes, dt); camera.quaternion.copy(gazing.turned(look)); behind.step(fallsBack({ balls: balls.map((one) => (one.whole > one.r ? { at: one.at, r: one.whole } : one)), at: state.at, beside: besides() }), dt); camera.position.copy(behind.from(long).applyQuaternion(camera.quaternion).add(state.at)); seesOut(dt, long * 0.8); { const { ball, high } = nearest(state, camera.position), least = Math.min(12, ball.low * 0.6); if (high < least) camera.position.sub(ball.at).setLength(ball.r + least).add(ball.at); } camera.rotateX(-0.03); stepIn(dt); looking(dt); drawBack(held, dt); { const held_ = gate.looks(camera.position); if (held_) { state.at.add(held_); camera.position.add(held_); } }
      const want = calm ? LENS : LENS + (quick > 0 ? 9 + 9 * Math.min(1, quick / 1e5) : state.boost ? 13 : 0); camera.fov += (want - camera.fov) * ease(3, dt); camera.updateProjectionMatrix(); draw(true, dt);
      const marks = state.targets.filter((one) => one === state.aimed).map((one) => ({ ...markOf(one), metres: one.at.distanceTo(state.at) * METRES, kind: one.kind, aimed: true, hidden: hides(one.at) })), main = his(), home = markOf({ at: V(), r: main?.r || 1 }), edge = main ? camera.getWorldDirection(V()).angleTo(V().sub(camera.position)) - Math.asin(Math.min(1, main.r / camera.position.length())) : -9, { ball, high } = nearest(state, state.at);
      const places = lands.map((one) => ({ ...markOf(one), key: one.key, name: one.name, land: one.land, lng: one.lng, lat: one.lat, dock: Boolean(one.dock), hidden: hides(one.at, 8), size: one.size, ...(one.station ? { metres: one.at.distanceTo(state.at) * METRES } : {}), near: one.at.distanceTo(state.at) - (one.station ? one.r + REACH - NEAR : main?.low || 0) })).sort((a, b) => a.near - b.near);
      const system = place.system && { ...place.system.drive, worlds: balls.map((one) => ({ ...markOf(one), key: one.one.key, place: one.one.place, name: one.name, moon: Boolean(one.one.of), days: place.system.drive.daysTo(one, state.at), high: Math.max(0, one.at.distanceTo(state.at) - one.r) * one.km, /* (No star stands before another: they are so far off that it couldn't be reckoned anyway.) */ hidden: !place.system.stars && hides(one.at, one.r * 1.01) })) };
      // (Right beside a station his speed is told as its size is, in metres. Further off it goes by the world's scale, like the height beside it.)
      const metres = !quick && lands.some((one) => one.station && (one.at.distanceTo(state.at) - one.r) * METRES < 400) ? state.way.length() * METRES : null;
      return { gate: gate.told(state, V(0, 0, -1).applyQuaternion(state.turn)), mined: mine?.on ? { ...markOf(mine.on), rock: mine.on, metres: (mine.on.at.distanceTo(state.at) - mine.on.r) * METRES } : null, target: (({ ball: _ball, world: _world, ...it } = {}) => (it.place || it.star ? it : null))(targeted() || undefined), firing: Boolean(blast?.told.fires || (ship.does && deed.busy)), power: deed.power, done: deed.done, system, speed: (state.way.length() + quick) * ball.km, metres, high: high * ball.km, over: ball.gone || (blast?.told.gone && !place.system) ? "" : ball.name || place.name, low: state.low, clear: much < 0.05 && drawn < 0.1, places, land: places[0]?.near < NEAR ? places[0] : null, hits: state.hits, ready: state.charge, marks, home: { ...home, seen: Boolean(blast?.told.gone) || edge < ((camera.fov * Math.PI) / 360) * 1.05 } };
    },
    // His ship brings itself into a station's harbour, seen from behind it: how far that has come, 0 to 1.
    dockAt: (key, dt) => {
      const station = stations.find((one) => one.key === key); if (!station) return 1; seconds += dt; much = Math.max(0, much - dt / 1.1); glide ||= createGlide(station, { at: state.at, turn: state.turn, way: state.way, long: ship.long }); const was = state.at.clone(), { long } = state.row, { at, turn, done, slow } = glide(dt);
      state.at.copy(at); station.guard?.keepOff(state, ship.long * 0.5); goings?.keepOff?.(state, ship.long * 0.5); state.turn.copy(turn); state.way.copy(at).sub(was).divideScalar(Math.max(dt, 1e-3)); state.shots.length = 0; state.beam = null; state.aimed = null; state.open += (0 - state.open) * ease(4, dt); state.charge = 0; state.boost = false; state.bank += (0 - state.bank) * ease(3, dt); state.burn += ((slow > 0 ? 0.25 * (1 - slow) : 0.8) - state.burn) * ease(4, dt);
      look.slerp(state.turn, ease(4, dt)); behind.step(1, dt); camera.quaternion.copy(look); camera.position.copy(behind.from(long).applyQuaternion(look).add(state.at)); seesOut(dt, long * 0.8); camera.rotateX(-0.03); camera.fov += (LENS - camera.fov) * ease(3, dt); camera.updateProjectionMatrix(); draw(true, dt); return done;
    },
    // He flies down to a place on the world he is by, `spot`: { lng, lat }, round it if he must, till the clouds have closed (made/travel/dive.js). `waits`: what covers it isn't ready yet, so he comes no nearer than that needs. Gives how many seconds it still is until the air begins to glow, or null where he can't.
    diveTo: (spot, dt, waits = false) => {
      if (!near || !(near.r > 0) || blast || quick > 0) return null; if (!dive) { const back = place.system ? place.system.drive.turned(near, turned) && turned.clone() : new THREE.Quaternion(), to = placeOf(spot.lng, spot.lat, 1).applyQuaternion(back); dive = { ...createDive({ at: state.at.clone().sub(near.at), turn: state.turn, r: near.r, to }), t: 0 }; }
      seconds += dt; much = Math.max(0, much - dt / 1.1); dive.t += dt * (waits ? Math.max(0, Math.min(1, (dive.lead - 0.15 - dive.t) * 1.5)) : 1); const { long } = state.row, was = state.at.clone(), { at, turn } = dive.now(dive.t);
      state.at.copy(at).add(near.at); state.turn.copy(turn); state.way.copy(state.at).sub(was).divideScalar(Math.max(dt, 1e-3)).clampLength(0, 200); state.shots.length = 0; state.targets.length = 0; state.beam = null; state.aimed = null; state.open += (0 - state.open) * ease(4, dt); state.charge = 0; state.boost = false; state.bank += (0 - state.bank) * ease(3, dt); state.burn += (1.1 - state.burn) * ease(3, dt);
      look.slerp(state.turn, ease(5, dt)); behind.step(dive.t > dive.lead ? 1 : 1.35, dt); camera.quaternion.copy(look); camera.position.copy(behind.from(long).applyQuaternion(look).add(state.at)); camera.rotateX(-0.03); camera.fov += (LENS - camera.fov) * ease(3, dt); camera.updateProjectionMatrix(); draw(true, dt); return dive.lead - dive.t;
    },
    letGo: () => { glide = null; dive = null; },
    dispose: () => { ended = true; deed.drop(); ship.dispose(); letGoOfOther(); putAside(); rush.dispose(); stream.dispose(); rocks.dispose(); sparks.dispose(); beam.dispose(); veined.dispose(); if (on) return; renderer.dispose(); renderer.forceContextLoss(); },
  };
};
