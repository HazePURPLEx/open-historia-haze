/*! Open Historia — made worlds in the game: the ground round a colony somebody walks through © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// "Walk here" on the map takes him straight into the streets of a colony (walk/Walk.jsx), without his ship. On a world that is drawn from a description he then stands on the very ground he would have landed on:
// the same pieces, the same stones, each in the same place (land/scene.js), counted from the middle of his city. So it is one world, whichever way he came.
import { Vector3 } from "three";
import { overgrown } from "../../../../runtime/space/age/swampWorld.js";
import { themeFor } from "../special/quiet.js";
import { createOver } from "./overIn.js";
import { placeToFly } from "../../fly/places.js";
import { groundOf } from "../../fly/oddWorld.js";
import { landingsOn } from "../../fly/marks.js";
import { twinGone } from "../../fly/twins.js";
import { seaOf } from "../../ground/land.js";
import { soilOf } from "../../ground/soils.js";
import { lieOn } from "../../land/lie.js";
import { placesOn } from "../../land/way.js";
import { createCrew } from "../../open/crew.js";
import { pavedAt } from "../../open/height.js";
import { ordinaryOf } from "../../open/ordinary.js";
import { groundOfWorld } from "../../open/real.js";
import { createOpen } from "../../open/scene.js";
import { choose, createWaiting, finestOf } from "../../open/tiles.js";
import { townOn } from "../../open/town.js";
import { lookOf } from "../../walk/groundLook.js";
import { heightHere } from "../../walk/plan.js";
import { airsOf } from "./airs.js";
import { createBlown } from "./blown.js";
import { shared } from "./squares.js";
import { skinsReady } from "./surfaces.js";
import { createThings } from "./things.js";
import { madeOn } from "./which.js";

// (As far as he sees on foot over ground that goes on for ever, as land/scene.js has it.)
// (And its haze is thinner than that over a city that stands alone, and lies low.)
const HERE = Object.freeze({ x: 0, z: 0 });
const FAR = 60000, CLEARER = 0.4, HAZE = 1400, RAD = Math.PI / 180;
// (He waits until all of it is there, and nothing else goes on meanwhile: so more workers than on his way down, where he flies.)
const MANY = Math.max(1, Math.min(5, (globalThis.navigator?.hardwareConcurrency || 4) - 2));
/** The pieces of ground round the middle of a city, asked for while its houses are still being built: most of them are there by the time it stands. Gives what stands in for `crew` from then on. */
const ahead = (crew, seen) => {
  const had = new Map(), take = () => { for (let one; (one = crew.take());) had.set(one.name, one); }, next = () => { take(); const { want } = choose({ ...seen, has: (name) => had.has(name) }); crew.ask(want.sort((a, b) => b[1] - a[1]).map(([name]) => name)); }; let clock = setInterval(next, 40); next();
  const over = () => { if (!clock) return; clearInterval(clock); clock = 0; take(); }, ready = [];
  return { ask(names) { over(); crew.ask(names.filter((name) => { const one = had.get(name); if (!one) return true; had.delete(name); ready.push(one); return false; })); }, take: () => ready.shift() || crew.take(), get waiting() { return crew.waiting; }, dispose() { over(); had.clear(); crew.dispose(); } };
};
/** What the ground round the colony `id` on `place` is made from, or null where that world has no description: `world`: the save's; `city`: walk/plan.js cityOf; `start`: gives a worker (open/crew.js). A step at a time. */
export const landRound = async ({ world, date, id, place, city }) => {
  if (!madeOn(place, city.bars)) return null; const mark = landingsOn(world, place, date).find(({ key }) => key === id); if (!mark) return null; const its = await placeToFly({ place, bars: city.bars, marks: [mark], over: id, alone: twinGone(world, place, date) }); return its.world.made ? { ...its, mark } : null;
};
/** `from`: landRound's. Gives the land the city stands on, `town`, for walk/scene.js makeWalk (`open`), and `lay`, which puts the rest round it once that is made. */
export const createAfield = function* ({ from, city, seed = 0, near = "", start = undefined }) {
  const [ball] = from.balls, { place, mark } = from, { airless, seaTint, made } = from.world, { maps, look } = groundOf(from.world, null), radius = ball.r * ball.km * 1000, { bars } = city, world = { maps, look, radius, airless, seaTint, made }, plain = groundOfWorld(world), a = mark.lng * RAD, b = mark.lat * RAD, up = new Vector3(Math.sin(a) * Math.cos(b), Math.sin(b), Math.cos(a) * Math.cos(b)), levelAt = (at) => Math.max(plain.level(at.x, at.y, at.z), look.sea);
  const site = placesOn({ home: { lng: mark.lng, lat: mark.lat, high: pavedAt(levelAt(up), look.sea, heightHere(seaOf(bars))) }, ball, levelAt })(up, 0), airs = airsOf(made), its = { city, place, seed, near, lng: mark.lng, lat: mark.lat, radius, high: site.high }; yield;
  const town = yield* townOn(its), heights = groundOfWorld({ ...world, towns: [town] }), lie = lieOn({ site, heights, town }), waiting = createWaiting(), eye = new Vector3(), last = new Vector3(); let open = null, things = null, blown = null, above = null; const hands = shared(createCrew({ world: { ...world, towns: [its] }, many: MANY, ...(start ? { start } : {}) })), ground = ahead(hands.ground, { eye: up.clone().multiplyScalar(site.radius + 1.7).toArray(), over: 1.7, radius, cuts: finestOf(radius, themeFor(place, bars, made)), close: [] });
  return { /** What everything here is counted from (land/way.js). */ site,
    town, lie, /** Its air: walk/scene.js `airs`. */ airs,
    /** The ground, its stones and what the wind carries, into what walk/scene.js has made. */
    lay(walk, { calm = false } = {}) {
      const { all, scene, camera } = walk; all.thins.value.x = 1 / (airs?.haze || HAZE); all.airy.value.z *= CLEARER; open = createOpen({ made: heights, crew: ground, radius, all, look: lookOf(soilOf(place), overgrown(place, bars), 0, () => 9999), seaTint, theme: themeFor(place, bars, made), land: ordinaryOf(place) }); things = createThings({ all, heights, radius, crew: hands.things }); open.from(site, site.high); things.from({ site, keepOff: lie.keepOff }); blown = createBlown(all, made, { calm }); if (blown) { blown.from({ height: lie.ground, seed }); scene.add(blown.group); }
      scene.add(open.group, ...things.meshes); above = made.special ? createOver(all, made) : null; if (above) scene.add(above.group); camera.far = FAR; camera.updateProjectionMatrix(); walk.ground = lie.ground;
    },
    /** Out of the way of its rocks, as solid.js says it for the city. */
    clear: (x, z, r) => things.clear(x, z, r),
    /** The ground round him, who stands at x, z, before each picture; `most`: how many pieces are taken in at a time. */
    round(walk, x, z, most = 4) {
      eye.copy(walk.camera.position); if (!eye.lengthSq()) eye.set(x, lie.ground(x, z) + 1.7, z); const over = Math.max(0, eye.y - lie.ground(eye.x, eye.z)); open.round(eye, over, most); if (things.near(x, z) || last.distanceTo(eye) > 40) { last.copy(eye); walk.renderer.shadowMap.needsUpdate = true; } blown?.near(x, z, most > 4); above?.near(eye, HERE, over); things.before(walk.renderer, walk.scene, walk.camera); return over;
    },
    /** Waits until what he sees first is there. */
    async ready(walk, x, z, gone) { await skinsReady(); for (;;) { const over = this.round(walk, x, z, 400), missing = open.lacks(eye, over) + things.missing; if (gone() || missing < 1 || waiting.over(missing, heights.version, performance.now())) return; await new Promise((next) => { setTimeout(next, 30); }); } },
    dispose() { things?.dispose(); blown?.dispose(); above?.dispose(); if (open) open.dispose(); else ground.dispose(); },
  };
};
