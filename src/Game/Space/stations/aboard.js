/*! Open Historia — on foot in a station: the harbour with his ship in it, the lift, and the street © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// Everything StationWalk.jsx puts a screen round. Two kinds of rooms, one at a time: the harbour (hall.js) and a street (inside.js); he goes between them by the lift. He walks
// on flat ground in both (walk/walker.js, walk/solid.js), and the street is only drawn bent. It reads and writes no save.
import { Group, Vector3 } from "three";
import { newcomer } from "../../../SceneMaker/js/people/newcomer.js";
import { createPeople } from "../arms/people.js";
import { onBeat, wayFor } from "../races/beat.js";
import { createLair } from "../hideout/rooms.js";
import { atOnce, between } from "../ground/laidOut.js";
import { createSolid } from "../walk/solid.js";
import { createWalker, EYE } from "../walk/walker.js";
import { makeHall } from "./hall.js";
import { atWork, createHands } from "./hands.js";
import { createHouse, makeInside } from "./inside.js";
import { createOfficers } from "./officers.js";
import { FRONT, usesBy } from "./street.js";
import { STATIONS } from "./look.js";
import { lightUp } from "../races/lightUp.js";
import { wordsAt } from "../races/wordsAt.js";
import { sceneReady } from "../zoom/madeReady.js";

export const SEES = 65; const TALKS = 42, NEAR = 3.4, ROOM = 0.55, FACES = 1.45, HOP = 9.81, half = (v) => Math.max(-1, Math.min(1, v));
// How far its street is from the axis, how far along it one can go, and where the lifts of its spokes come down (as look.js draws them).
const RINGS = Object.freeze({ wheel: { r: 131, reach: 128, streets: 1 }, twin: { r: 250, reach: 154, streets: 2 }, lair: { r: 0, reach: 0, streets: 1 } });
/** What each counter is called over its door, and which of them stand in which street. */
export const COUNTERS = Object.freeze({ bar: "Bar", market: "Market", mend: "Workshop", bed: "Rooms", yard: "Yard" });
export const streetsOf = (size, does) => { const has = Object.keys(COUNTERS).filter((one) => does.includes(one)); return RINGS[size].streets < 2 ? [has] : [has.filter((one) => one !== "yard"), has.filter((one) => ["yard", "market", "bar"].includes(one)).sort((a) => (a === "yard" ? -1 : 0))]; };

const NOBODY = Object.freeze({ door: [], beat: [], hunter: null });
// How much more of the light round them people take in the stations that are dark inside, by their look.
const LIGHTS = Object.freeze({ trench: 2.4, green: 3.2, iron: 2.6, maw: 2.2, sum: 1.4 });
/** `does`: what can be done there (runtime/space/age/stations.js); `craft`: his ship if it lies here, or null; `beyond`: beyond.js's, or null; `folk(street)`: who is about in a street, stationFolk.js's; `board`: [[what, what it pays]]; `police`: they have gone through his ship today; `duty`: who else of them is there, runtime/space/age/onDuty.js; `looks(one)`: how somebody looks; `base`: where the scene maker keeps its people. */
export const createAboard = ({ canvas, size, look = "", does, craft = null, beyond = null, folk = () => [], board = [], looks = () => null, police = false, duty = NOBODY, base, calm = false, keep = false }) => {
  const house = createHouse({ canvas, keep }), { camera } = house, ring = RINGS[size], lift = -ring.r * (Math.PI / 6), rooms = new Map(), streets = streetsOf(size, does); let room = null, walker = null, held_ = {}, talks = null, sees = SEES, seconds = 0, gone = false, shadows = 0; const flat = { matrixWorld: { elements: new Float64Array(16) } }, head = new Vector3();
  const lit = (row) => lightUp(row.body.view.group, LIGHTS[look]);
  // --- The rooms, each made when he first comes to it, a step at a time
  const harbour = function* () {
    const hall = yield* makeHall({ house, size, craft, beyond: beyond?.mesh, calm, look }), solid = hall.into(createSolid(true)); yield* solid.work(); const { long, wide, ship } = hall, beside = ship ? Math.min(wide - 2, ship.half + 1.6) : 3, kept = { ...solid, clear: (...how) => { const { x, z } = solid.clear(...how); return { x: Math.max(1 - long / 2, Math.min(long / 2 - 3, x)), z: Math.max(0.6 - wide, Math.min(wide - 0.6, z)) }; } };
    const from = ship ? { x: Math.max(1.5 - long / 2, ship.x - ship.long * 0.5 - 4.5), z: beside, turn: Math.PI * 0.4 } : { x: 0, z: 3, turn: Math.PI / 2 };
    return { name: "harbour", draw: hall, solid, kept, officers: police ? () => createOfficers({ hall, solid, eye: from }) : null, hands: () => createHands({ house, hall, solid, folk: folk(-1).filter((one) => !one.stands).slice(0, 5), calm }).then((made) => ({ ...made, rows: [...(police ? [] : duty.door).map((row, n) => ({ ...row, stays: true, x: hall.lift.x - 1.2, z: n ? 3.7 : -3.7, turn: Math.PI * 1.5 })), ...made.rows] })), mids: [-long / 4, long / 4], from, back: { x: hall.lift.x - 1.6, z: 0, turn: -Math.PI / 2 }, spots: [{ what: "lift", x: hall.lift.x, z: 0, r: 6 }, ...(ship ? [{ what: "ship", x: ship.x, z: 0, r: ship.half + 1.9, along: ship.long / 2 }] : [])] };
  };
  // The job board stands by the lift, half-way between two lamp posts (street.js: one every 15 m).
  const postAt = Math.round((lift + 3.5) / 15) * 15 + 12.5;
  const street = function* (n) {
    const names = streets[n], uses = usesBy(lift, names.map((one) => COUNTERS[one])), inside = yield* makeInside({ house, size, r: ring.r, reach: ring.reach, second: n === 1, look, lifts: [lift, -lift], uses, boards: does.includes("jobs") ? [{ x: postAt, y: 1.75, z: 4.9, rows: board }] : [], beyond: beyond?.mesh, sun: beyond?.sun }), solid = createSolid(true), { shape, trees, houses } = inside.at;
    solid.add({ position: inside.flat, stuff: shape.attributes.stuff.array, index: shape.index.array }); for (const one of trees) if (one.y < 0.6) solid.post(one.x, one.z, one.bush ? Math.min(0.5, one.r * 0.6) : 0.28); yield* solid.work();
    const at = Object.fromEntries(names.map((key) => { const one = houses.find(({ use }) => use === COUNTERS[key]); return [key, { x: one.x + (key === "bar" ? 9.4 : 5.2), z: one.side * (FRONT - 1.2), side: one.side }]; }));
    // (Those who go about begin near the lift, so that he meets somebody as he comes out.)
    let going = 0; const rows = folk(n).map((one, k) => { if (one.stands) return { ...one, stays: true }; const own = at[one.keeps]; if (own) return { ...one, stays: true, x: own.x, z: own.z, turn: own.side > 0 ? Math.PI : 0 }; const table = inside.at.tables[(k * 2 + 1) % Math.max(1, inside.at.tables.length)], seated = k % 3 === 0 && table; return seated ? { ...one, stays: true, x: table.x + 0.2, z: table.z - Math.sign(table.z) * 1.15, turn: table.z > 0 ? 0.2 : Math.PI - 0.2 } : { ...one, x: lift + 14 + (going += 1) * 5, z: k % 2 ? 7.5 : -7.5, turn: k }; });
    // (The police walk the first street, where there is a straight way for them, and the hunter stands by the board, and sees who comes from the lift.)
    if (n === 0) {
      const free = (x, z, r) => { const to = solid.clear(x, z, r); return Math.hypot(to.x - x, to.z - z) < 1e-3 && Math.abs(x) < ring.reach - 6 && !rows.some((one) => one.stays && Math.hypot(one.x - x, one.z - z) < 1.2); }, starts = [16, 26, 36].flatMap((x) => [7.5, 6.5, 5.5, 4.5, 3.5, 2.5].flatMap((z) => [{ x: lift + x, z: -z }, { x: lift + x, z }])), way = duty.beat.length ? wayFor(free, starts, [0]) : null;
      // (Theirs are fetched first: there are few, and they are what is seen from the lift.)
      if (way) rows.unshift(...onBeat(duty.beat, way, 0.7)); if (duty.hunter && does.includes("jobs")) rows.unshift({ ...duty.hunter, stays: true, x: postAt - 1.3, z: 2.9, turn: Math.PI * 1.4 });
    }
    return { name: `street ${n}`, draw: inside, solid, rows, mids: [lift, lift + 50, 50 + lift + 60].filter((x) => x < ring.reach - 20), from: { x: lift + 6.4, z: 1.2, turn: Math.PI / 2 }, back: { x: lift + 6.4, z: 1.2, turn: Math.PI / 2 }, spots: [...[lift, -lift].map((x) => ({ what: "lift", x, z: 0, r: 8.4 })), ...(does.includes("jobs") ? [{ what: "jobs", x: postAt, z: 4.9, r: NEAR }] : []), ...names.map((what) => ({ what, x: at[what].x, z: at[what].z, r: NEAR }))] };
  };
  // Those who are about there. In the street each stands in a box of their own that is turned to where it bends.
  const peopled = (it) => {
    const domes = it.mids.map((x) => ({ x, z: 0, open: [] })), nearest = (x) => domes.reduce((best, one, n) => (Math.abs(one.x - x) < Math.abs(domes[best].x - x) ? n : best), 0), air = { domes, ways: [], under: (x) => nearest(x), airAt: () => 1, chokes: () => 0, pull: () => [0, 0], stopped: (_, x, z) => ({ x, z }) };
    const scene = { add: (group) => { const box = new Group(); box.add(group); it.draw.scene.add(box); } }; it.people = createPeople({ scene, base, city: { domes: [], ways: [], plots: [] }, air, solid: it.kept || it.solid, ready: it.draw.joins || null, looks: (row) => (row.works === undefined || row.race ? looks(row) : atWork(looks(row) || newcomer(row.drawn, row.name, { age: row.age }), row.works)) }); 
    // (Whoever works in the harbour comes once all that stands about is there, and so is in their way.)
    const guarded = async () => { const made = await it.officers?.().catch((e) => { console.warn("The police of the harbour:", e); return null; }); if (gone) { made?.dispose(); return; } it.guards = made; it.draw.fresh(); };
    // (They are made one after the other: whoever has a place of their own near the lift comes first.)
    it.filled = it.hands ? it.draw.ready.then(guarded).then(() => (gone ? { rows: [], blocks: [] } : it.hands())).then(({ rows, blocks }) => { if (gone) return null; it.blocks = blocks; it.draw.fresh(); return it.people.fill(rows, (row) => { lit(row); it.draw.fresh(); }); }) : Promise.all([it.people.fill([...it.rows].sort((a, b) => Number(Boolean(b.stands)) - Number(Boolean(a.stands))), lit), it.draw.ready]);
  };
  // (The pirates' hideout is one picture with both of its rooms, and there is more of it to fetch: hideout/rooms.js.)
  let lair = null; const ready = size !== "lair" ? Promise.resolve() : createLair({ house, craft, beyond, folk: (many) => folk(0, many), board, base, calm }).then((made) => { if (gone) { made.dispose(); return; } lair = made; rooms.set("harbour", made.harbour); rooms.set("street 0", made.street); });
  const making = (name) => (name === "harbour" ? harbour() : street(Number(name.split(" ")[1])));
  // (All of it but the people, so that nothing stands still as he comes in: what is fetched for it, what stands in his way there, and what the graphics card needs.)
  const readies = async (name) => {
    let made = rooms.get(name); const { renderer } = house; if (made?.shown) return; if (!made) { made = await between(making(name)); if (gone) { made.draw.dispose(); return; } await made.draw.ready; if (gone) { made.draw.dispose(); return; } await between(made.solid.work()); }
    if (!gone) await sceneReady(renderer, made.draw.scene, camera, { more: beyond ? [beyond.mesh] : [], gone: () => gone }); if (!gone) await house.finish.ready(); if (gone) { if (!rooms.has(name)) made.draw.dispose(); return; } made.shown = true; if (!rooms.has(name)) { rooms.set(name, made); peopled(made); }
  };
  // (Asked for twice, it is made once.)
  const making_ = new Map(), readied = (name) => { if (!making_.has(name)) making_.set(name, readies(name).finally(() => making_.delete(name))); return making_.get(name); };
  const into = (name, back = false) => {
    if (!rooms.has(name)) { const made = atOnce(making(name)); rooms.set(name, made); peopled(made); } room = rooms.get(name); if (room.fill) room.filled = room.fill();
    const barred = { ...room.solid, clear: (x, z, ...how) => { const to = room.solid.clear(x, z, ...how); if (walker) for (const one of [...room.people.all, ...(room.blocks || [])]) { const dx = to.x - one.x, dz = to.z - one.z, far = Math.hypot(dx, dz), wide = one.r || ROOM; if (far < wide && far > 1e-4 && Math.hypot(walker.me.x - one.x, walker.me.z - one.z) > far) { to.x = one.x + (dx / far) * wide; to.z = one.z + (dz / far) * wide; } } return to; } };
    walker = null; walker = createWalker({ ...(back ? room.back : room.from), solid: barred, gravity: HOP, ...(room.ground ? { ground: room.ground } : {}) }); held_ = {}; shadows = 0; return room;
  };
  const eyeOf = () => { const { me } = walker, bob = calm || me.air ? 0 : Math.sin(me.steps * 4.4) * 0.018 * Math.min(1, Math.hypot(me.vx, me.vz)); return [me.x, me.y + EYE + bob, me.z]; };
  return {
    /** Before he comes to the first room. */ ready, house, streets, get room() { return room?.name || ""; }, get walker() { return walker; }, get people() { return room?.people.all || []; }, get ship() { return room?.draw.ship || null; }, get talks() { return talks; }, get filled() { return room?.filled; }, /** Those of a room he isn't in yet. */ filledIn: (name) => rooms.get(name)?.filled, get spots() { return room?.spots || []; },
    /** Makes a room beside the game, before he comes to it. */ readied, /** He comes to a room: "harbour", or "street 0". `back`: by the lift. */ into,
    /** What he can press E at: { what, one }, the nearest of a counter (whoever keeps it stands there), the lift, his ship ("ship") or somebody ("person"); null. */
    see() {
      if (!room || talks) return null; const { me } = walker, fx = Math.sin(me.turn), fz = -Math.cos(me.turn); let best = null, most = -Infinity;
      const offer = (what, x, z, r, one = null, edge = 0) => { const dx = x - me.x, dz = z - me.z, far = Math.hypot(dx, dz); if (far > r) return; const front = far < 0.4 ? 1 : (dx * fx + dz * fz) / far; if (front < 0.25 && far > 1.2) return; const worth = front * 2 - Math.max(0, far - edge) / 3; if (worth > most) { most = worth; best = { what, one }; } };
      for (const one of room.people.all) if (!one.row.keeps) offer("person", one.x, one.z, 2.4, one.row); for (const one of room.spots) { const x = one.along ? one.x + Math.max(-one.along, Math.min(one.along, me.x - one.x)) : one.x; offer(one.what, x, one.z, one.r, null, one.what === "ship" ? one.r : one.what === "lift" ? 4 : 0); } return best;
    },
    /** The job board has other work on it: [[what, what it pays]]. */
    write(rows) { board = rows; for (const one of rooms.values()) one.draw.board?.(rows); },
    /** He talks to one of them, or to nobody any more. */
    talk(one) { if (talks?.body) talks.body.talks = null; talks = one; if (one?.body) one.body.talks = walker.me; },
    /** Where on the picture something over somebody's head goes: [across, down], 0 to 1. */
    over(one) { head.set(...room.draw.bend([one.body.x, wordsAt(one.body), one.body.z])).project(camera); return [(half(head.x) + 1) / 2, (1 - half(head.y)) / 2]; },
    look(right, up) { walker.look(right, up); },
    /** One moment. `held`: walker.js's keys. */
    step(dt, held = {}) {
      if (!room) return; held_ = talks ? {} : held; seconds += dt; if (!calm) house.all.seconds.value += dt; room.guards?.step(dt); const { me } = walker; walker.step(dt, held_);
      if (talks?.body) { const to = Math.atan2(talks.body.x - me.x, me.z - talks.body.z) - me.turn; me.turn += Math.atan2(Math.sin(to), Math.cos(to)) * (1 - Math.exp(-dt * 5)); const tall = wordsAt(talks.body), apart = FACES * (tall / 2.05); me.up += (Math.atan2(tall - 2.05, apart) - me.up) * (1 - Math.exp(-dt * 4));
        // (Whoever came too near to be looked in the face: he takes a step back, a longer one from somebody tall, and looks up at them.)
        const dx = me.x - talks.body.x, dz = me.z - talks.body.z, far = Math.hypot(dx, dz); if (far > 1e-3 && far < apart) { const by = Math.min(apart - far, dt * 1.4) / far, back = (room.kept || room.solid).clear(me.x + dx * by, me.z + dz * by, 0.36); me.x = back.x; me.z = back.z; } }
      sees += ((talks ? TALKS : SEES) - sees) * (1 - Math.exp(-dt * 5)); camera.fov = sees; camera.updateProjectionMatrix(); const eye = eyeOf(); room.draw.see(eye, me.turn, me.up);
      // (The people are moved as if all were flat, so they are told where he is in the same way.)
      const e = flat.matrixWorld.elements; e[12] = eye[0]; e[13] = eye[1]; e[14] = eye[2]; e[8] = -Math.sin(me.turn); e[9] = 0; e[10] = Math.cos(me.turn); for (const one of room.people.all) room.draw.stand(one.view.group.parent, one.x); room.people.step(dt, { threat: null, camera: flat, reach: 70 });
    },
    draw() { shadows += 1; return room.draw.render(calm || !STATIONS[size]?.turns ? 0 : seconds * (Math.PI * 2 / STATIONS[size].turns), shadows % 3 === 1); },
    size: (w, h, dots) => house.size(w, h, dots), get gone() { return gone; },
    dispose() { gone = true; for (const one of rooms.values()) { one.guards?.dispose(); one.people.dispose(); one.draw.dispose(); } rooms.clear(); lair?.dispose(); beyond?.dispose(); house.dispose(); },
  };
};
