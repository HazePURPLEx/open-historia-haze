/*! Open Historia — everything he does on foot in a city of his © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// The one place where walking, the locks and his suit, the weapons he has with him and those who live there come together: Walk.jsx puts a screen round it, and whoever
// steps out of a ship gets the same. It is told what there is (hisCity.js, runtime/talk/about.js, runtime/carriedArms.js) and says what happens; it reads and writes no save.
import { Vector3 } from "three";
import { pullAt } from "../../../runtime/space/pull.js";
import { createFight } from "../arms/fight.js";
import { createAir, LEAK } from "../arms/leak.js";
import { createPeople } from "../arms/people.js";
import { createSounds } from "../arms/sounds.js";
import { onBeat, wayFor } from "../races/beat.js";
import { soilOf } from "../ground/soils.js";
import { suited } from "../human/suits.js";
import { lookOfRace } from "../races/looks.js";
import { createTown } from "../talk/town.js";
import { createDig } from "./dig/dig.js";
import { createKeepers } from "./keepers.js";
import { createLocks, needsSuit } from "./locks.js";
import { createMachines } from "./machines.js";
import { plotMiddle } from "./plan.js";
import { beforeDoors } from "./seatInside.js";
import { createWalker, EYE } from "./walker.js";
import { createWalkers } from "./walkers.js";
import { joinsReady } from "../zoom/madeReady.js";
import { createLife, homesOn, livesOn } from "../made/join/beastsIn.js";

/** How wide he sees, in degrees: going about, and while he talks to somebody. */
export const SEES = 65; const TALKS = 42, BESIDE = 6, ROOM = 0.55;
// The nearest place to x, z where somebody can stand and has air, by rings round it.
const roomBy = (free, x, z) => { for (let r = 0; r < 90; r += 0.8) for (let k = 0, many = Math.max(1, Math.round(r * 4)); k < many; k += 1) { const a = (k / many) * Math.PI * 2, to = { x: x + Math.cos(a) * r, z: z + Math.sin(a) * r }; if (free(to.x, to.z)) return to; } return { x, z }; };

// Where he begins with nobody and no dome about: a little off the middle of the first plot, and looks at what stands there.
const beforeIt = ({ x, z }) => ({ x, z: z + 40 });

// The two guard robots on their beat there: looks only. They speak to nobody, run from nothing and are nobody's name (races/looks.js `found`).
const FILES = import.meta.env?.BASE_URL || "/", GUARDS = Object.freeze([0, 1].map((n) => Object.freeze({ name: `guard ${n}`, drawn: "him", race: "found", body: "aurora", built: true })));

/** `walk`: scene.js createWalk of `city` (plan.js cityOf), its Sun as it stands at `hour` (talk/night.js sunAt; 11.5 is half past eleven); `place`: which world; `people`: everybodyNow's; `made`: the looks he saved; `looks(one)`: how one of them looks there, or null; `base`: where the scene maker keeps its people;
    `rules`, `airless`: what his glass and air go by, and the plots whose domes have none (runtime/space/age/onFoot.js); `solid`: walk.solid(), if somebody has it already; `at`: { x, z, turn }, where he steps out, or null for a street where somebody is; `off(x, z)`: how far off his town is; `dice`, `hours`: this game's own (runtime/space/age/fixedPlaces.js) and the hour by the game's clock (weather.js hourOf), for the animals, and `site()`: what everything is counted from (land/way.js); `outdoors`: { solid, ground, sea, edge, off, back } where the ground is somebody else's (land/; `back`: where he got out), and `rides(walker)`: he may drive there (land/rover.js); `guards`: whether two of the guard robots walk there; `calm`: Reduce motion; `mines`: { room, took } (dig/dig.js), where he can mine; `tell(what, more)`: fight.js's. */
export const createAfoot = (how) => { const work = makeAfoot(how); let now; do now = work.next(); while (!now.done); return now.value; };
/** The same, a piece at a time. */
export const makeAfoot = function* ({ walk, solid = walk.solid(), city, place, people = [], made = [], looks = () => null, guards = false, base, hour, rules = LEAK, airless = [], at = null, outdoors = null, calm = false, mines = null, off = undefined, dice = "", hours = 0, site = null, tell = () => {} }) {
  const { ground, sea, edge } = outdoors || walk, town = createTown({ walk, city, solid, people, hour, made, posts: false, light: !outdoors }); yield; const { folk } = town, air = createAir(city, rules, airless), sounds = createSounds();
  const taken = (x, z) => { const to = solid.clear(x, z, 1); return Math.hypot(to.x - x, to.z - z) > 1e-6; }, under = (x, z) => !city.domes.length || (air.under(x, z) >= 0 && air.airAt(x, z) > 0.9), breathes = (x, z) => (city.domes.length ? under(x, z) : !needsSuit(city));
  // (Nobody is where there is no air but in a suit: before the first dome stands on such a world all others are indoors.)
  folk.splice(0, folk.length, ...folk.filter((one) => one.suit || breathes(one.x, one.z)));
  const seat = city.homes.find((one) => one.kind === "seat"), square = seat && { x: seat.x + 4, z: seat.z + (seat.look ? 27 : -27) };
  // (In a grown city he begins on the square before the seat of the government, elsewhere beside somebody in the street.)
  const begins = at || (square && under(square.x, square.z) && { ...roomBy((x, z) => !taken(x, z) && under(x, z), square.x, square.z), turn: seat.look ? 0 : Math.PI }) || (() => {
    // (Of those in the street, whoever nothing stands before: he looks at them, and not at the back of a screen.)
    const by = (one) => { const x = one.x + Math.sin(one.turn) * BESIDE, z = one.z + Math.cos(one.turn) * BESIDE; return roomBy((a, b) => !taken(a, b) && under(a, b), x, z); }, sees = (one, to) => { for (let k = 1; k < 10; k += 1) if (taken(to.x + ((one.x - to.x) * k) / 11, to.z + ((one.z - to.z) * k) / 11)) return false; return true; };
    const rows = [...folk.filter(({ spot }) => spot?.at === "street"), ...folk.filter(({ spot }) => spot?.at === "park")], one = rows.find((row) => sees(row, by(row))) || rows[0] || folk[0]; if (one) { const to = by(one); return { ...to, turn: Math.atan2(one.x - to.x, to.z - one.z) }; }
    const from = air.domes.find((dome) => dome.air > 0.9) || beforeIt(plotMiddle(city.plots[0]?.at ?? 0)); return { ...roomBy((x, z) => !taken(x, z) && under(x, z), from.x, from.z), turn: 0 };
  })();
  yield; const ready = walk.renderer?.compile ? (group) => joinsReady(walk.renderer, walk.scene, walk.camera, group) : null, bodies = createPeople({ scene: walk.town, base, city, air, solid, looks: async (row) => (row.race ? lookOfRace(row.race, row, FILES) : row.suit ? suited(row, FILES, { role: row.suit, dust: soilOf(place).dust }, await looks(row)) : looks(row)), toSun: walk.all.toSun, airy: walk.all.airy, ready }), locks = createLocks(city, begins), machines = []; for (const make of [createMachines, createWalkers]) { yield; machines.push(make({ town: walk.town, city, solid, stuff: walk.stuff, trees: walk.trees, calm, light: walk.inAir })); } yield; const barred = { ...(outdoors?.solid || solid), clear: (x, z, ...how) => { const to = (outdoors?.solid || solid).clear(x, z, ...how); if (!walker) return to;
    // (Nobody is walked through. Whoever lies there is stepped over.)
    for (const one of bodies.all) { const dx = to.x - one.x, dz = to.z - one.z, far = Math.hypot(dx, dz); if (one.health > 0 && !one.awaits && far < ROOM && far > 1e-4 && Math.hypot(walker.me.x - one.x, walker.me.z - one.z) > far) { to.x = one.x + (dx / far) * ROOM; to.z = one.z + (dz / far) * ROOM; } }
    if (Math.hypot(walker.me.x - to.x, walker.me.z - to.z) > 1e-6) for (const one of dig ? [...machines, dig] : machines) Object.assign(to, one.clear(to.x, to.z)); return air.stopped(walker.me, to.x, to.z); } }; let walker = null, dig = null; walker = createWalker({ ...begins, solid: barred, air: locks ? locks.air : null, ground, sea, edge, gravity: pullAt(place) }); if (outdoors?.rides) walker = outdoors.rides(walker);
  yield; const keepers = walk.shops?.length ? createKeepers({ shops: walk.shops, scene: walk.town, base, city, toSun: walk.all.toSun, airy: walk.all.airy, ready }) : null;
  // What stops a shot: the houses and what stands between them, not the glass (arms/glass.js) and not the ground.
  const solids = []; walk.town.traverse((mesh) => { if (mesh.isMesh && mesh.castShadow && !mesh.isInstancedMesh && mesh.geometry.attributes.stuff) solids.push(mesh); }); walk.camera.near = 0.1;
  // (The animals of a world that has any: made/join/beastsIn.js. Whoever shoots one has killed nobody.)
  const since = performance.now(), life = livesOn(place, city.bars) ? createLife({ walk, walker, clear: (outdoors?.solid || solid).clear, ground, sea, off: outdoors?.off || off, back: () => outdoors?.back?.() || begins, ready, calm, bitten: () => { sounds.bite(); tell("bitten"); }, out: () => tell(outdoors ? "out" : "outHome"), ...(outdoors?.site || site ? { homes: homesOn({ place, dice, site: outdoors?.site || site }) } : {}), /* (An hour of theirs goes by in a minute of his.) */ clock: () => hours * 60 + (performance.now() - since) / 1000 }) : null, folk_ = life ? life.withThem(bodies) : bodies;
  const fight = createFight({ walk, walker, clear: barred.clear, solids, sounds, city, air, people: () => folk_, tell: life ? (what, more) => { if (what !== "man" || !life.his(more)) tell(what, more); } : tell, rocket: rules.rocket, blade: rules.blade }); if (mines) dig = createDig({ walk, walker, fight, sounds, place, soil: soilOf(place), at: begins, clear: (outdoors?.solid || solid).clear, sea, seed: 1 + Math.abs(Math.round(begins.x / 40) * 7919 + Math.round(begins.z / 40) * 104729) % 1000003, ready, calm, ...mines }); let talks = null, sees = SEES, shots = 0; const head = new Vector3();
  // Whoever goes home, and whoever comes instead of them, does it where he doesn't look.
  const seen = (one) => { const { me } = walker, dx = one.x - me.x, dz = one.z - me.z, far = Math.hypot(dx, dz); return far < 8 || (far < 70 && dx * Math.sin(me.turn) - dz * Math.cos(me.turn) > far * 0.35); }, sameWay = (a, b) => a.spot.at === b.spot.at || ["street", "park"].includes(a.spot.at) === ["street", "park"].includes(b.spot.at) && ["street", "park"].includes(a.spot.at); let coming = [], going = [], brings = false, waits = false;
  const change = () => {
    for (const row of going) if (row.body && row !== talks && row.body.health > 0 && !seen(row.body)) { bodies.leave(row); folk.splice(folk.indexOf(row), 1); } going = going.filter((row) => row.body && row.body.health > 0);
    waits = false; for (const body of bodies.all) if (body.awaits) { body.awaits = seen(body); waits ||= body.awaits; }
    if (brings) return; const next = coming.find((row) => !folk.some((one) => one.name === row.name)); if (!next) return; coming = coming.filter((row) => row !== next); brings = true; folk.push(next); void bodies.fill([next], () => { waits = true; }, { awaits: true }).catch((error) => { console.warn("[walk] somebody could not be fetched", error); folk.splice(folk.indexOf(next), 1); }).then(() => { brings = false; });
  };
  return {
    walk, walker, town, folk, fight, air, locks, sounds, bodies, dig, life,
    /** It is another hour: the light of it, where the sun isn't somebody else's. */
    light(now) { if (!outdoors) town.night.at(now); },
    /** Others are about now: `next` is everybodyNow's, for this hour. Those who stay do, and nobody goes or comes before his eyes. */
    about(next) { const rows = town.rows(next).filter((row) => row.suit || breathes(row.x, row.z)), stays = (one) => rows.find((row) => row.name === one.name && row.suit === one.suit && sameWay(row, one)); going = folk.filter((one) => one.body && !stays(one)); coming = rows.filter((row) => !folk.some((one) => one.name === row.name && !going.includes(one))); for (const one of folk) { const now = stays(one); if (now) one.says = now.says; } },
    /** Those who are about, one after the other; `each(one)` as somebody comes. `first()`: whoever he sees as he begins is there; the others come from then on, each where he doesn't look. */
    fill: async (each = () => {}, first = null) => {
      const near = (one) => Math.hypot(one.x - walker.me.x, one.z - walker.me.z), rows = first ? [...folk].sort((a, b) => near(a) - near(b)) : folk, sees_ = first ? rows.filter(seen) : rows, unseen = first ? { awaits: true } : {}, comes = (row, n) => { waits ||= Boolean(first); each(row, n); };
      await bodies.fill(sees_, each); first?.(); await bodies.fill(rows.filter((row) => !sees_.includes(row) && folk.includes(row)), comes, unseen); if (!guards) return; const free = (x, z, r) => { const to = solid.clear(x, z, r); return Math.hypot(to.x - x, to.z - z) < 1e-6 && under(x, z); }, starts = [6, 9, 13].flatMap((far) => [0, 1, 2, 3, 4, 5, 6, 7].map((n) => ({ x: begins.x + Math.sin((n * Math.PI) / 4) * far, z: begins.z + Math.cos((n * Math.PI) / 4) * far }))), way = wayFor(free, starts, [0, Math.PI / 2]);
      if (way) await bodies.fill(onBeat(GUARDS, way, 0.74), () => { waits ||= Boolean(first); }, unseen).catch((error) => console.warn("[walk] the guard robots could not be fetched", error));
    },
    /** Whom he could talk to, who says something as he goes by, and whether he stands before doors that stay shut (`shut`). Nobody who runs for their life. */
    see() { if (talks) return { near: null, passes: null, shut: false }; const it = town.see(walker.me), good = (one) => (one?.body && one.body.health > 0 && !one.body.awaits && !one.body.afraid ? one : null); return { near: good(it.near), passes: good(it.passes), shut: beforeDoors(city.homes, walker.me.x, walker.me.z) }; },
    /** He talks to one of them, or to nobody any more. */
    talk(one) { if (talks?.body) talks.body.talks = null; talks = one; if (!one) return; town.stepUp(walker.me, one); if (one.body) one.body.talks = walker.me; }, get talks() { return talks; },
    /** Where there was no air left for him: he comes to where there is some, as well as he was. */
    wake() { const { me } = walker, good = (x, z) => !taken(x, z) && under(x, z), from = air.domes.filter((one) => one.air > 0.9).sort((a, b) => Math.hypot(a.x - me.x, a.z - me.z) - Math.hypot(b.x - me.x, b.z - me.z))[0]; if (from) Object.assign(me, roomBy(good, from.x, from.z), { vx: 0, vz: 0 }); fight.mend(); },
    /** Where on the picture something over somebody's head goes: [across, down], 0 to 1. */
    over(one) { head.set(one.x, ground(one.x, one.z, 0) + one.eyes + 0.32, one.z).project(walk.camera); return [(head.x + 1) / 2, (1 - head.y) / 2]; },
    /** One moment: everything has moved, and the camera stands where his eyes are. `held`: walker.js's keys and { fire, aim, load }. */
    step(dt, held, { tall = 900, full = true } = {}) {
      const { me } = walker, { camera } = walk; if (going.length || coming.length || waits) change(); if (locks) walk.dressed(locks, locks.step(dt, me)); sees += ((talks ? TALKS : SEES) - sees) * (1 - Math.exp(-dt * 5));
      for (const one of folk) if (one.body) { one.x = one.body.x; one.z = one.body.z; }
      if (talks) { town.face(dt, me, talks); held = {}; } life?.step(dt, Boolean(talks || walker.rides)); fight.step(dt, held, { fov: sees, tall }); if (!fight.gun) { camera.fov = sees; if (calm) { camera.position.y = me.y + EYE; camera.updateMatrixWorld(); } camera.updateProjectionMatrix(); }
      if (outdoors?.rides) sounds.engine(walker.sound); dig?.step(dt, held, { fov: sees }); keepers?.step(dt, me, camera); for (const one of machines) one.step(dt, me, bodies.all); if (!calm) walk.all.seconds.value += dt; town.follow(me); shots += 1; walk.follow(me.x, me.z, shots % (full ? 2 : 4) === 0);
    },
    /** And its picture. */ draw() { life?.show(); walk.render(outdoors ? 1 : town.night.eye); },
    /** What he can see of himself: how much air there is where he stands, 0 to 1, and whether he has his suit on. */
    get breath() { return locks && locks.suit > 0.5 ? 1 : air.under(walker.me.x, walker.me.z) < 0 ? 1 : air.airAt(walker.me.x, walker.me.z); },
    dispose() { life?.dispose(); dig?.dispose(); bodies.dispose(); keepers?.dispose(); for (const one of machines) one.dispose(); sounds.dispose(); town.dispose(); fight.dispose(); },
  };
};
