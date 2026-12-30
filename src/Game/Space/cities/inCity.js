/*! Open Historia — on foot in a city of one of the great peoples © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// Everything CityWalk.jsx puts a screen round: the city's picture (streets.js), its people (arms/people.js) and whoever walks there (walk/walker.js). It reads and writes no save.
import { Vector3 } from "three";
import { createPeople } from "../arms/people.js";
import { surfacesReady } from "../human/surfaces.js";
import { lightUp } from "../races/lightUp.js";
import { wordsAt } from "../races/wordsAt.js";
import { createNight } from "../talk/night.js";
import { breath } from "../walk/breath.js";
import { createWalker, EYE } from "../walk/walker.js";
import { joinsReady, lampsReady, sceneReady } from "../zoom/madeReady.js";
import { homesOf, looksAt, onFloor, placed, reachOf } from "./streets.js";

export const SEES = 65; const TALKS = 42, ROOM = 0.55, FACES = 1.45, NEAR = 2.4;

/** `streets`: one of streets.js; `folk`: greatCities.js's; `looks(one)`: how somebody looks; `hour()`: what the clock says; `pull`: how hard that world pulls; `base`: where the scene maker keeps its people. */
export const createInCity = async ({ canvas, streets, folk, looks, hour, pull, base, calm = false }) => {
  await surfacesReady(); const city = await streets.made({ canvas }); await breath(); const { camera, all } = city, solid = await city.solid(); await breath(); let lit = hour(), talks = null, sees = SEES, shots = 0, gone = false, drawn = false; const head = new Vector3(), { renderer, scene, fires = [] } = city, left = () => gone;
  // (Settles once the graphics card is making nothing any more: whoever takes away what it still makes has the game stand still until it is done.)
  const idle = async () => { while (renderer.info.programs.some((one) => !one.isReady())) await new Promise((done) => { setTimeout(done, 50); }); };
  // (With other lamps everything is drawn with something else: once he sees it they shine, or go out, when that is ready. Meanwhile he walks on as before.)
  const turn = (lamps, on) => { if (drawn) void lampsReady(renderer, scene, camera, lamps, on, { gone: left }); else for (const one of lamps) one.visible = on; };
  let burn = true; const burns = () => { const now = all.lamps.value < 0.55; if (now === burn || !fires.length) return; burn = now; turn(fires, now); };
  const night = createNight(city, { hour: lit, lamps: city.lamps, own: !streets.lit, turn }), light = () => { if (!streets.lit) { night.at(lit); return; } city.hourAt?.(lit); night.dark(streets.dark?.(city) ?? 1); }; light(); city.set({ full: true }); burns(); night.follow(streets.from.x, streets.from.z, streets.from.turn);
  const rows = placed(folk, streets), { domes, under } = homesOf(streets), there = onFloor({ ...solid, step: (x, z) => city.ground(x, z) }, (x, z) => city.ground(x, z), (x, z) => domes[under(x, z)], reachOf(streets, rows));
  const people = createPeople({ scene: city.scene, base, city: { domes: [], ways: [], plots: [] }, air: { domes, ways: [], under, airAt: () => 1, chokes: () => 0, pull: () => [0, 0], stopped: (_, x, z) => ({ x, z }) }, solid: there, looks,
    /** (More of the light round them first: with that they are drawn with something else.) */ ready: async (group) => { lightUp(group, streets.lights); await joinsReady(renderer, scene, camera, group, { gone: left }); if (gone) await idle(); } });
  const barred = { ...solid, clear: (x, z, ...how) => { const to = solid.clear(x, z, ...how), { me } = walker || {}; if (me) for (const one of people.all) { const dx = to.x - one.x, dz = to.z - one.z, far = Math.hypot(dx, dz); if (far < ROOM && far > 1e-4 && Math.hypot(me.x - one.x, me.z - one.z) > far) { to.x = one.x + (dx / far) * ROOM; to.z = one.z + (dz / far) * ROOM; } } return to; } };
  // (Those who stand in twos talk to each other. In a dark city its people take more of the light round them, or one would see only their outline.)
  const back = (row) => looksAt(rows, row), arrived = (row) => { back(row); if (row.other >= 0) back(rows[row.other]); };
  let walker = null; walker = createWalker({ ...streets.from, solid: barred, ground: city.ground, sea: city.sea, edge: city.edge, gravity: pull });
  return {
    city, walker, people, get talks() { return talks; },
    /** Fetched one after the other, those with a place of their own first; it goes on while he walks. */ filled: people.fill([...rows].sort((a, b) => Number(Boolean(b.stands)) - Number(Boolean(a.stands))), arrived),
    /** Settles once the graphics card has ready what the city is drawn with. It makes that beside the game: whoever draws before has the whole game stand still for it, on Windows for many seconds. */
    async ready() { await Promise.all([sceneReady(renderer, scene, camera, { gone: left }), city.finish.ready()]); drawn = true; },
    /** Whom he can press E at: one of `folk`, or null. */
    see() {
      if (talks) return null; const { me } = walker, fx = Math.sin(me.turn), fz = -Math.cos(me.turn); let best = null, most = -Infinity;
      for (const one of people.all) { const dx = one.x - me.x, dz = one.z - me.z, far = Math.hypot(dx, dz), front = far < 0.4 ? 1 : (dx * fx + dz * fz) / far; if (far > NEAR || (front < 0.25 && far > 1.2)) continue; const worth = front * 2 - far / 3; if (worth > most) { most = worth; best = one.row; } } return best;
    },
    /** He talks to one of them, or to nobody any more. */
    talk(one) { if (talks?.body) back(talks); talks = one; if (one?.body) one.body.talks = walker.me; },
    /** Where on the picture something over somebody's head goes: [across, down], 0 to 1. */
    over(one) { head.set(one.body.x, wordsAt(one.body) + city.ground(one.body.x, one.body.z), one.body.z).project(camera); return [(head.x + 1) / 2, (1 - head.y) / 2]; },
    look(right, up) { walker.look(right, up); },
    /** One moment. `held`: walker.js's keys. */
    step(dt, held = {}) {
      const { me } = walker, now = hour(); if (now !== lit) { lit = now; light(); burns(); } if (!calm) all.seconds.value += dt; walker.step(dt, talks ? {} : held);
      if (talks?.body) {
        const to = Math.atan2(talks.body.x - me.x, me.z - talks.body.z) - me.turn; me.turn += Math.atan2(Math.sin(to), Math.cos(to)) * (1 - Math.exp(-dt * 5)); const tall = wordsAt(talks.body), apart = FACES * (tall / 2.05); me.up += (Math.atan2(tall - 2.05, apart) - me.up) * (1 - Math.exp(-dt * 4));
        // (Whoever came too near to be looked in the face: he takes a step back, a longer one from somebody tall, and looks up at them.)
        const dx = me.x - talks.body.x, dz = me.z - talks.body.z, far = Math.hypot(dx, dz); if (far > 1e-3 && far < apart) { const by = Math.min(apart - far, dt * 1.4) / far, back = solid.clear(me.x + dx * by, me.z + dz * by, 0.36, me.y); me.x = back.x; me.z = back.z; }
      }
      sees += ((talks ? TALKS : SEES) - sees) * (1 - Math.exp(-dt * 5)); const bob = calm || me.air ? 0 : Math.sin(me.steps * 4.4) * 0.018 * Math.min(1, Math.hypot(me.vx, me.vz)), y = me.y + EYE + bob, level = Math.cos(me.up);
      camera.fov = sees; camera.updateProjectionMatrix(); camera.position.set(me.x, y, me.z); camera.lookAt(me.x + Math.sin(me.turn) * level, y + Math.sin(me.up), me.z - Math.cos(me.turn) * level); camera.updateMatrixWorld();
      people.step(dt, { threat: null, camera, reach: 70 }); night.follow(me.x, me.z, me.turn); shots += 1; if (!city.follow(me.x, me.z, shots === 1, me.y) && shots % 3 === 0) city.renderer.shadowMap.needsUpdate = true;
    },
    draw() { return city.render(night.eye); },
    size: (w, h, dots) => city.size(w, h, dots), get gone() { return gone; },
    dispose() { gone = true; people.dispose(); void idle().then(() => city.dispose()); },
  };
};
