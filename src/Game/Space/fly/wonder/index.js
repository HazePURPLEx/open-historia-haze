/*! Open Historia — what goes on round his ship out there: made as he comes near, put aside as he goes © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// Flight.jsx makes one of these for as long as he flies. Each thing here is a part that belongs to a world (or to a star he visits) and is only there while he is near enough to see it, one made at a time so that
// the picture never stops for it. What belongs to somebody is really in the save (seen.js); all the rest is only to look at: nothing here can be hit, does anything to him or changes a sum of the game.
import * as THREE from "three";
import { GLTFLoader } from "three/examples/jsm/loaders/GLTFLoader.js";
import { sameDice } from "../../../../runtime/space/age/galaxyShape.js";
import { seedOf } from "../../../../runtime/space/age/madeGround.js";
import { convoyReady, looksOfFleet } from "../convoy.js";
import { createMawWay, createSwarmWay, HOME as MAW_HOME, STORM, stormOff } from "./afar.js";
import { createSwarm } from "./beasts.js";
import { createDrones } from "./drones.js";
import { createMoon, createPlumes } from "./fountains.js";
import { createHeavens } from "./heavens.js";
import { createAurora, createStorms } from "./polar.js";
import { createComet, createFarFight, createFlare } from "./rare.js";
import { createMaw } from "./maw.js";
import { murkReady } from "./murk.js";
import { createRingIce } from "./rings.js";
import { createTraffic, createYard } from "./traffic.js";
import { calmReady } from "../battle/models.js";
import { createWeaver } from "./weaver.js";
import { createTravels } from "../traffic/index.js";

const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z), Q = () => new THREE.Quaternion(), NORTH = V(0, 1), BASE = import.meta.env?.BASE_URL || "/", clamp = (v, low = 0, high = 1) => Math.max(low, Math.min(high, v)), soft = (v) => { const t = clamp(v); return t * t * (3 - 2 * t); };
const models = new Map(), modelOf = (name) => { if (!models.has(name)) models.set(name, new GLTFLoader().loadAsync(`${BASE}space-age/wonders/${name}.glb`).catch((error) => { models.delete(name); throw error; })); return models.get(name); };
const across = (a, b) => a.clone().cross(b).normalize(), facing = (ahead, up) => { const back = ahead.clone().negate().normalize(), side = across(up, back); return Q().setFromRotationMatrix(new THREE.Matrix4().makeBasis(side, back.clone().cross(side), back)); };
// Any way out from the middle that is level where `up` is up.
const level = (up, near = NORTH) => { const one = near.clone().addScaledVector(up, -near.dot(up)); return one.lengthSq() > 1e-4 ? one.normalize() : across(up, V(1)); };
// The ships of his fleets that are drawn, those that count most first. And those of a navy that go round a world where people live, as his do.
const DRAWN = ["flagship", "cruiser", "ark", "freighter", "builder", "scout"], MOST = 12, ROUND = ["freighter", "cruiser", "scout"];

// Which stars have a sky full of gas, and which a swarm: the same always. The maw lives at one world of one star (afar.js HOME) and nowhere else.
const throwAt = (star) => (!star || star === "sun" ? 1 : sameDice(seedOf(star) + 415)());
export const gasAt = (star) => throwAt(star) < 0.22, livesAt = (star, place = "") => { if (star === MAW_HOME.star) return place === MAW_HOME.place ? "maw" : ""; const n = throwAt(star); return n >= 0.22 && n < 0.55 ? "swarm" : ""; };

/** `seen()`: seen.js seenOf for today; `design()`: the one his ships are built to, or null; `calm`: Reduce motion; `light`: a lighter picture for a slower computer. */
export const createWonders = ({ seen, design = () => null, calm = false, light = false }) => {
  // One that is turned with its world and as large: what it is told of the Sun and of him is then as that world's maps have it.
  const on = (ball, drive, made, size = 1) => { const q = Q(), back = Q(), eye = V(), sun = V(); return { ...made, set: (how) => { drive.turned(ball, q); back.copy(q).invert(); made.group.position.copy(ball.at); made.group.quaternion.copy(q); made.group.scale.setScalar(size); made.set({ ...how, eye: eye.copy(how.camera.position).sub(ball.at).applyQuaternion(back), sun: sun.copy(how.sun).applyQuaternion(back) }); } }; };
  // The same for a list of ships: each row of `rows(seconds)` in the world's own frame, brought to where the world is now.
  const shipsBy = (ball, drive, rows, looks, made) => { const q = Q(); return createTraffic((seconds) => { drive.turned(ball, q); return rows(seconds).map((one) => ({ ...one, at: one.at.applyQuaternion(q).add(ball.at), front: one.front.applyQuaternion(q), up: one.up.applyQuaternion(q) })); }, { looks, made }); };
  const nearHim = (ball, drive, how) => how.at.clone().sub(ball.at).applyQuaternion(drive.turned(ball, Q()).invert());
  // Ships on their way round a world, each on a great circle of its own, high enough to be over the air. Most of the way the world hides them, so none of them comes from nowhere.
  const traffic = async (ball, drive, homes) => {
    await convoyReady(design()); const its = looksOfFleet(ROUND, design()), dice = sameDice(seedOf(ball.one.key) + 7), many = Math.min(light ? 8 : 16, 4 + 2 * homes), LOOK = [its.look.freighter, "liner", its.look.freighter, its.look.cruiser, its.look.freighter, its.look.scout], rows = Array.from({ length: many }, (_, n) => { const z = dice() * 1.4 - 0.7, a = dice() * 6.283, r = Math.sqrt(1 - z * z), axis = V(r * Math.cos(a), z, r * Math.sin(a)), from = level(axis); return { look: LOOK[n % LOOK.length], from, to: across(axis, from), high: ball.r + ball.low + 75 + 150 * dice(), quick: 14 + 10 * dice(), off: dice() * 6.283 }; });
    await calmReady(Object.keys(its.how));
    return shipsBy(ball, drive, (seconds) => rows.map((one) => { const a = one.off + (seconds * one.quick) / one.high, up = one.from.clone().multiplyScalar(Math.cos(a)).addScaledVector(one.to, Math.sin(a)), front = one.from.clone().multiplyScalar(-Math.sin(a)).addScaledVector(one.to, Math.cos(a)); return { look: one.look, at: up.clone().multiplyScalar(one.high), front, up, burn: 0.7, mark: its.mark }; }), ["liner", ...Object.keys(its.how)], its.how);
  };
  // His own fleets that lie there: drawn up ahead of where he comes, a few of each.
  const fleet = async (ball, drive, all, how) => {
    await convoyReady(design()); const its = looksOfFleet(DRAWN.filter((key) => all.some(({ ships }) => ships?.[key])), design()), mine = nearHim(ball, drive, how), high = Math.max(ball.r + ball.low + 60, Math.min(mine.length() + 14, ball.r * 1.5 + 200)), front = level(mine.normalize(), V(0, 0, -1).applyQuaternion(how.turn).applyQuaternion(drive.turned(ball, Q()).invert())), rows = [], side = across(front, mine); await calmReady(Object.keys(its.how));
    all.slice(0, 4).forEach(({ ships }, f) => { const list = DRAWN.flatMap((key) => Array.from({ length: Math.min(MOST, ships?.[key] || 0) }, () => key)).slice(0, MOST); list.forEach((key, n) => { const row = Math.ceil(n / 2), part = n % 2 ? 1 : -1, at = mine.clone().multiplyScalar(high + 12 * (row % 3)).addScaledVector(front, 420 + f * 260 - row * 46).addScaledVector(side, 150 + f * 60 + part * row * 40); at.setLength(high + 12 * (row % 3)); rows.push({ look: its.look[key], at, up: at.clone().normalize() }); }); });
    return shipsBy(ball, drive, () => rows.map((one) => ({ look: one.look, at: one.at.clone(), front: level(one.up, front), up: one.up.clone(), burn: 0.25, mark: its.mark })), Object.keys(its.how), its.how);
  };
  // A station that was ordered and isn't open yet: as much of it as there is by now, with the drones that build it.
  const yard = (ball, drive, { size, done }, how, drone) => {
    const mine = nearHim(ball, drive, how), high = Math.max(ball.r + ball.low + 60, Math.min(mine.length() + 20, ball.r * 1.5 + 200)), front = level(mine.normalize(), V(0, 0, -1).applyQuaternion(how.turn).applyQuaternion(drive.turned(ball, Q()).invert())), side = across(front, mine), at = mine.clone().multiplyScalar(high).addScaledVector(front, 330).addScaledVector(side, -90).setLength(high), up = at.clone().normalize(), ahead = level(up, front), turn = facing(ahead.clone().negate().addScaledVector(side, -0.5).normalize(), up);
    const its = createYard({ at: V(), turn: Q(), key: size === "twin" ? "twin" : "wheel", open: 0.25 + 2.2 * (1 - done) }), q = Q(), spot = V(), rim = its.wide / 2, many = light ? 8 : 18, swarm = createDrones(drone, (seconds) => Array.from({ length: many }, (_, n) => { const a = n * 0.7 + seconds * 0.045 * (n % 2 ? 1 : -1), works = n % 3 > 0, r = rim * (works ? 1.02 : 0.55 + 0.3 * Math.sin(n + seconds * 0.05)), one = V(Math.cos(a) * r, Math.sin(a) * r, 3 * Math.sin(seconds * 0.4 + n) + (works ? 0 : 7)).applyQuaternion(its.group.quaternion).add(its.group.position); return { at: one, front: its.group.position.clone().sub(one), up: V(0, 0, 1).applyQuaternion(its.group.quaternion), sparks: works && !calm }; })), group = new THREE.Group(); group.add(its.group, swarm.group);
    return { group, set: (of) => { drive.turned(ball, q); its.group.position.copy(spot.copy(at).applyQuaternion(q)).add(ball.at); its.group.quaternion.copy(q).multiply(turn); its.group.updateMatrixWorld(true); its.set(of); swarm.set(of); }, dispose: () => { its.dispose(); swarm.dispose(); } };
  };
  // The one that lives in the storms of Jupiter. Where he flies low over the clouds, towards the night, a storm comes up over the edge of the sky far ahead of him; something in it uncoils, slowly, and goes down again, and the storm goes back to where it came from.
  // (`lights`: how much daylight there is on it. Out here days go by in moments: the light in its cloud follows slowly.)
  const weaver = (ball, drive, model) => {
    const beast = createWeaver(model, { r: ball.r, steps: light ? 70 : 140, scale: light ? 0.34 : 0.5, calm }), GATHERS = 9, LONG = 78, q = Q(), up = V(), front = V(), dice = sameDice(3); let begun = -1, waits = 1, home = null, from = null, his = null, was = 0, lights = -1; beast.group.visible = false;
    return { group: beast.group, inside: beast.inside, set: (how) => {
      const dt = Math.min(0.1, how.seconds - was); was = how.seconds; const high = how.at.distanceTo(ball.at) - ball.r, sunward = up.copy(how.at).sub(ball.at).normalize().dot(how.sun); if (begun < 0 && high < 1400 && sunward < 0.35) waits -= dt;
      if (begun < 0 && waits <= 0) { const mine = nearHim(ball, drive, how), ahead = level(mine.clone().normalize(), how.ahead.clone().applyQuaternion(drive.turned(ball, Q()).invert())); his = ahead.clone().negate(); from = mine.clone().normalize(); home = ahead.clone().addScaledVector(across(ahead, mine), 0.27 * (dice() < 0.5 ? 1 : -1)).normalize(); begun = how.seconds; }
      if (begun < 0) return; const t = how.seconds - begun; if (t > LONG + GATHERS) { begun = -1; waits = 44 + 60 * dice(); beast.group.visible = false; return; }
      drive.turned(ball, q); { const a = stormOff(t, LONG + GATHERS); up.copy(from).multiplyScalar(Math.cos(a)).addScaledVector(home, Math.sin(a)).applyQuaternion(q); } { const now = soft((up.dot(how.sun) + 0.16) / 0.5); lights = lights < 0 ? now : lights + (now - lights) * Math.min(1, dt * 0.4); } beast.put({ middle: ball.at, up, ahead: front.copy(his).applyQuaternion(q), rise: soft((t - STORM.comes) / 20) * soft((LONG - STORM.comes + 6 - t) / 16), t, much: soft(t / GATHERS) * soft((LONG + GATHERS - t) / GATHERS), day: 0.55 * lights }); beast.set(how);
    }, dispose: beast.dispose };
  };
  // The maw: where it is and which way it looks is afar.js. Its cloud is lit from inside; nearer by, light falls on the creature from two sides as well.
  const maw = (model) => {
    const beast = createMaw(model, { steps: light ? 48 : 90, scale: light ? 0.34 : 0.5 }), way = createMawWay(), go = V(), side = V(); beast.group.visible = false;
    return { group: beast.group, inside: beast.inside, keepOff: way.keepOff, set: (how) => {
      const its = way.step(how.dt, how.seconds, { at: how.at, balls: how.balls }); if (its.seen <= 0.002) { beast.group.visible = false; return; }
      const { at, heart, up } = its, close = clamp((2100 - at.distanceTo(how.at)) / 1300), beat = calm ? 0.9 : 0.8 + 0.2 * Math.sin(how.seconds * 0.5); go.copy(at).sub(how.at).normalize(); side.copy(go).cross(up).normalize();
      beast.put({ at, up, front: its.front, heart, trail: its.trail, open: its.open, gas: its.seen, balls: how.balls, lights: [{ at: its.lit, tint: [1, 0.36, 0.17], much: 2.2 * beat, wide: 760 }, { at: heart.clone().addScaledVector(its.side, -820).addScaledVector(up, 420), tint: [0.75, 0.32, 0.42], much: 0.06, wide: 1100 }, { at: at.clone().addScaledVector(up, 260).addScaledVector(side, -380).addScaledVector(go, 430), tint: [1, 0.4, 0.22], much: 2.3 * close, wide: 330 }, { at: at.clone().addScaledVector(side, -620).addScaledVector(up, 420).addScaledVector(go, -120), tint: [0.72, 0.42, 0.55], much: 0.6 * close * close, wide: 560 }] }); beast.set(how);
    }, dispose: beast.dispose };
  };
  // A swarm that drifts across his way (afar.js). Where he has left it behind it goes, and that was the one of this visit.
  const swarm = () => {
    const its = createSwarm({ many: light ? 20 : 56, fine: light ? 0.6 : 1 }), way = createSwarmWay();
    return { group: its.group, get sheds() { return its.sheds; }, set: (how) => { const { on: comes, at, up, since } = way.step(how.dt * (calm ? 0.4 : 1), { at: how.at, ahead: how.ahead, up: how.camera.up, balls: how.balls }); its.group.visible = comes; if (!comes) return; its.put({ at, up, since }); its.set(how); }, dispose: its.dispose };
  };
  // What scene.js hangs up: `rows`: [{ near(how): whether he is near enough, make(how): the part or a promise of it }].
  const holder = (rows) => {
    const far = new THREE.Group(), group = new THREE.Group(), parts = new Map(); let gone = false, busy = false; const put = (one) => { const part = parts.get(one); parts.delete(one); if (!part) return; if (part.far) far.remove(part.far); if (part.group) group.remove(part.group); part.dispose(); };
    // (`how.joins(part)`: settles once the graphics card has what draws it; until then it isn't there yet.)
    // (`keepOff(one, r)`: whoever flies into something of it goes round, as at a station. `doorAt(seconds)`: how far a door through space has to stand open for the ships that travel, or null where none do.)
    // (`sheds`: the light one of them throws on his ship, { way, tint }, where it is more than what a world throws on it.)
    return { far, group, get sheds() { for (const part of parts.values()) if (part.sheds) return part.sheds; return null; }, keepOff: (one, r) => { for (const part of parts.values()) part.keepOff?.(one, r); }, doorAt: (seconds) => { for (const part of parts.values()) if (part.doorAt) return part.doorAt(seconds); return null; }, parts, set: (how) => {
      if (how.still) return; for (const one of rows) { const near = one.near(how); if (!near) { if (parts.has(one)) put(one); one.failed = false; continue; } if (parts.has(one) || busy || one.failed) continue;
        busy = true; Promise.resolve().then(() => one.make(how)).then(async (part) => { if (part && !gone) await how.joins?.(part); if (gone || !part) { part?.dispose(); if (!part) one.failed = true; return; } parts.set(one, part); if (part.far) far.add(part.far); if (part.group) group.add(part.group); }).catch((error) => { one.failed = true; console.warn("[wonders]", error); }).finally(() => { busy = false; }); }
      for (const part of parts.values()) part.set(how);
    }, dispose: () => { gone = true; for (const one of [...parts.keys()]) put(one); } };
  };
  const round = (drive) => {
    const rows = [], by = (key) => drive.balls.find(({ one }) => one.key === key), off = (ball, how) => how.camera.position.distanceTo(ball.at), within = (ball, many) => (how) => !ball.gone && off(ball, how) < ball.r * many, add = (key, many, make) => { const ball = by(key); if (ball) rows.push({ near: within(ball, many), make: (how) => make(ball, how) }); };
    add("earth", 14, (ball) => on(ball, drive, createAurora({ much: 1.5, wide: 0.42, pole: [0.05, 0.995, -0.08], folds: light ? 1 : 3 }), ball.r)); add("jupiter", 5, (ball) => on(ball, drive, createAurora({ wide: 0.24, low: 1.004, high: 1.02, much: 1.2, tints: [[0.6, 0.35, 0.6], [0.35, 0.55, 1], [0.3, 0.3, 0.9]], folds: light ? 1 : 3 }), ball.r)); add("saturn", 5, (ball) => on(ball, drive, createAurora({ wide: 0.2, low: 1.004, high: 1.02, much: 1.1, folds: light ? 1 : 2 }), ball.r));
    // (Lightning flickers: not under Reduce motion.)
    if (!calm) { add("earth", 14, (ball) => on(ball, drive, createStorms({ many: light ? 90 : 260, band: 1, wide: 0.012 }), ball.r)); add("jupiter", 5, (ball) => on(ball, drive, createStorms({ many: light ? 120 : 420, band: 0.9, wide: 0.012, up: 1.0008 }), ball.r)); add("saturn", 5, (ball) => on(ball, drive, createStorms({ many: 90, band: 0.7, wide: 0.012, up: 1.0008 }), ball.r)); }
    add("io", 40, (ball) => on(ball, drive, createPlumes("io", ball.r))); add("enceladus", 60, (ball) => on(ball, drive, createPlumes("ice", ball.r)));
    add("saturn", 4, (ball) => { const ice = createRingIce({ from: ball.r * 1.24, to: ball.r * 2.27, ...(light ? { many: 700, grit: 1600, mist: 14000 } : {}) }), up = V(), q = Q(); return { ...ice, set: (how) => ice.set({ ...how, eye: how.camera.position, middle: ball.at, up: up.copy(NORTH).applyQuaternion(drive.turned(ball, q)), r: ball.r }) }; });
    add("jupiter", 1.6, async (ball) => { await murkReady(); return weaver(ball, drive, await modelOf("stormweaver")); });
    { const ball = by("sun"); if (ball) rows.push({ near: within(ball, 30), make: () => { const flare = createFlare(); return { ...flare, set: (how) => flare.set({ ...how, star: ball }) }; } }); }
    // The comets: each a lump with its tails, brought near enough for the camera and made as much smaller. From far off a tail is seen long before its head.
    for (const ball of drive.balls.filter(({ one }) => one.comet)) rows.push({ near: (how) => ball.one.tail > 0.02 && off(ball, how) < 6e7, make: () => {
      const its = createComet({ size: ball.r }), to = V(), away = V(), bend = V(), HUNG = 6000; return { ...its, set: (how) => { to.copy(ball.at).sub(how.camera.position); const far = to.length(), much = Math.min(1, HUNG / far); away.copy(ball.at).sub(by("sun").at).normalize(); bend.copy(NORTH).applyQuaternion(drive.back).cross(away).normalize().multiplyScalar(-1); its.place({ at: to.multiplyScalar(much).add(how.camera.position), size: ball.r * much, long: Math.min(3000 + far * 0.9, 5e6 * ball.one.tail) * much, away, bend }); its.set(how); } }; } });
    // What is somebody's, as the save has it when he comes near.
    for (const ball of drive.balls.filter(({ one }) => one.place && !one.comet)) { const { place, giant } = ball.one; if (giant) continue; const near = within(ball, 9);
      rows.push({ near, make: () => { const many = seen().homes[place]; return many ? traffic(ball, drive, many) : null; } }, { near, make: (how) => { const all = seen().fleets[place]; return all?.some(({ ships }) => DRAWN.some((key) => ships?.[key])) ? fleet(ball, drive, all, { ...how, at: how.at.clone(), turn: how.camera.quaternion.clone() }) : null; } }, { near, make: async (how) => { const [one] = seen().building[place] || []; return one ? yard(ball, drive, one, { ...how, at: how.at.clone(), turn: how.camera.quaternion.clone() }, await modelOf("drone")) : null; } }); }
    return holder(rows);
  };
  /** At another star. `star`: its key; `place`: the world he comes to there (places.js), and `travel`: what of its people's ships goes about it (traffic/peoples.js travelAt), or null; `nth`: another number has them begin elsewhere on their ways. Gives { sky(renderer, had): the sky there instead of the one it had, or null } with what scene.js hangs up. */
  const elsewhere = (star, place = null, travel = null, nth = 0) => {
    const lives = livesAt(star, place?.place), always = () => true; if (lives === "maw") { void murkReady(); void modelOf("maw").catch(() => {}); }
    const rows = lives === "maw" ? [{ near: always, make: async () => { await murkReady(); return maw(await modelOf("maw")); } }] : lives === "swarm" ? [{ near: always, make: () => swarm() }] : [];
    // (Pirates that are at a place of his: their fight is seen from afar till he goes in.)
    if (!calm) rows.push({ near: always, make: (how) => { if (!seen().raid) return null; const side = across(how.ahead, how.camera.up); return createFarFight({ at: how.at.clone().addScaledVector(how.ahead, 2600).addScaledVector(side, 900).addScaledVector(how.camera.up, 420), across: side, up: how.camera.up.clone(), wide: 520 }); } });
    if (place && travel) { let from = null; const arrives = (how) => { from ??= how.seconds; return true; }; rows.unshift({ near: arrives, make: (how) => createTravels({ place, travel, light, calm, nth, from: from ?? how.seconds }) }); }
    const sky = !gasAt(star) ? null : (renderer, had) => { const gas = createHeavens(renderer, { side: light ? 768 : 1536, glory: 2.1, many: light ? 9000 : 26000 }); had.group.children[0].visible = false; had.group.children[1].visible = false; const group = new THREE.Group(); group.add(gas.group, had.group); return { group, set: (how) => { gas.set(how); had.set(how); }, dispose: () => { gas.dispose(); had.dispose(); } }; };
    return { ...holder(rows), sky };
  };
  return { heavens: (renderer) => createHeavens(renderer, { waits: true, ...(light ? { side: 768, many: 9000 } : {}) }), own: { io: (size) => createMoon("io", size), enceladus: (size) => createMoon("enceladus", size) }, round, elsewhere };
};
