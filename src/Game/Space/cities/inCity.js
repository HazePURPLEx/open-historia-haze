/*! Open Historia — on foot in a city of one of the great peoples © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// Everything CityWalk.jsx puts a screen round: the city's picture (streets.js), its people (arms/people.js) and whoever walks there (walk/walker.js). It reads and writes no save.
import { Vector3 } from "three";
import { createPeople } from "../arms/people.js";
import { surfacesReady } from "../human/surfaces.js";
import { createNight } from "../talk/night.js";
import { createWalker, EYE } from "../walk/walker.js";
import { placed } from "./streets.js";

export const SEES = 65; const TALKS = 42, ROOM = 0.55, FACES = 1.45, NEAR = 2.4, RIM = 8;

/** `streets`: one of streets.js; `folk`: greatCities.js's; `looks(one)`: how somebody looks; `hour()`: what the clock says; `pull`: how hard that world pulls; `base`: where the scene maker keeps its people. */
export const createInCity = async ({ canvas, streets, folk, looks, hour, pull, base, calm = false }) => {
  await surfacesReady(); const city = await streets.made({ canvas }), { camera, all } = city, solid = city.solid(); let lit = hour(), talks = null, sees = SEES, shots = 0, gone = false; const head = new Vector3();
  const night = createNight(city, { hour: lit, lamps: city.lamps, own: !streets.lit }), light = () => { if (!streets.lit) { night.at(lit); return; } city.hourAt(lit); night.dark(streets.dark?.(city) ?? 1); }; light(); city.set({ full: true });
  // (Each goes about in the part of the city round them.)
  const [wide] = streets.rings, domes = [{ x: 0, z: 0, open: [] }, ...Array.from({ length: RIM }, (_, n) => { const a = Math.PI + (n / RIM) * Math.PI * 2; return { x: Math.sin(a) * wide, z: -Math.cos(a) * wide, open: [] }; }), ...(streets.spots || []).map(({ x, z }) => ({ x, z, open: [] }))], under = (x, z) => domes.reduce((best, one, n) => (Math.hypot(one.x - x, one.z - z) < Math.hypot(domes[best].x - x, domes[best].z - z) ? n : best), 0);
  const people = createPeople({ scene: city.scene, base, city: { domes: [], ways: [], plots: [] }, air: { domes, ways: [], under, airAt: () => 1, chokes: () => 0, pull: () => [0, 0], stopped: (_, x, z) => ({ x, z }) }, solid, looks });
  const barred = { ...solid, clear: (x, z, ...how) => { const to = solid.clear(x, z, ...how), { me } = walker || {}; if (me) for (const one of people.all) { const dx = to.x - one.x, dz = to.z - one.z, far = Math.hypot(dx, dz); if (far < ROOM && far > 1e-4 && Math.hypot(me.x - one.x, me.z - one.z) > far) { to.x = one.x + (dx / far) * ROOM; to.z = one.z + (dz / far) * ROOM; } } return to; } };
  // (Those who stand in twos talk to each other. In a dark city its people take more of the light round them, or one would see only their outline.)
  const rows = placed(folk, streets), back = (row) => { const to = rows[row.other]?.body; if (row.body) row.body.talks = to ? { x: to.x, z: to.z } : null; }, arrived = (row) => { back(row); if (row.other >= 0 && rows[row.other].body) back(rows[row.other]); if (!streets.lights) return; row.body.view.group.traverse((mesh) => { for (const m of [mesh.material].flat()) if (m && "envMapIntensity" in m) { m.userData.shone ??= m.envMapIntensity; m.envMapIntensity = m.userData.shone * streets.lights; } }); };
  let walker = null; walker = createWalker({ ...streets.from, solid: barred, ground: city.ground, sea: city.sea, edge: city.edge, gravity: pull });
  return {
    city, walker, people, get talks() { return talks; },
    /** Fetched one after the other; it goes on while he walks. */ filled: people.fill(rows, arrived),
    /** Whom he can press E at: one of `folk`, or null. */
    see() {
      if (talks) return null; const { me } = walker, fx = Math.sin(me.turn), fz = -Math.cos(me.turn); let best = null, most = -Infinity;
      for (const one of people.all) { const dx = one.x - me.x, dz = one.z - me.z, far = Math.hypot(dx, dz), front = far < 0.4 ? 1 : (dx * fx + dz * fz) / far; if (far > NEAR || (front < 0.25 && far > 1.2)) continue; const worth = front * 2 - far / 3; if (worth > most) { most = worth; best = one.row; } } return best;
    },
    /** He talks to one of them, or to nobody any more. */
    talk(one) { if (talks?.body) back(talks); talks = one; if (one?.body) one.body.talks = walker.me; },
    /** Where on the picture something over somebody's head goes: [across, down], 0 to 1. */
    over(one) { head.set(one.body.x, 2.05, one.body.z).project(camera); return [(head.x + 1) / 2, (1 - head.y) / 2]; },
    look(right, up) { walker.look(right, up); },
    /** One moment. `held`: walker.js's keys. */
    step(dt, held = {}) {
      const { me } = walker, now = hour(); if (now !== lit) { lit = now; light(); } if (!calm) all.seconds.value += dt; walker.step(dt, talks ? {} : held);
      if (talks?.body) {
        const to = Math.atan2(talks.body.x - me.x, me.z - talks.body.z) - me.turn; me.turn += Math.atan2(Math.sin(to), Math.cos(to)) * (1 - Math.exp(-dt * 5)); me.up += (0 - me.up) * (1 - Math.exp(-dt * 4));
        // (Whoever came too near to be looked in the face: he takes a step back.)
        const dx = me.x - talks.body.x, dz = me.z - talks.body.z, far = Math.hypot(dx, dz); if (far > 1e-3 && far < FACES) { const by = Math.min(FACES - far, dt * 1.4) / far, back = solid.clear(me.x + dx * by, me.z + dz * by, 0.36); me.x = back.x; me.z = back.z; }
      }
      sees += ((talks ? TALKS : SEES) - sees) * (1 - Math.exp(-dt * 5)); const bob = calm || me.air ? 0 : Math.sin(me.steps * 4.4) * 0.018 * Math.min(1, Math.hypot(me.vx, me.vz)), y = me.y + EYE + bob, level = Math.cos(me.up);
      camera.fov = sees; camera.updateProjectionMatrix(); camera.position.set(me.x, y, me.z); camera.lookAt(me.x + Math.sin(me.turn) * level, y + Math.sin(me.up), me.z - Math.cos(me.turn) * level); camera.updateMatrixWorld();
      people.step(dt, { threat: null, camera, reach: 70 }); night.follow(me.x, me.z, me.turn); shots += 1; if (!city.follow(me.x, me.z, shots === 1) && shots % 3 === 0) city.renderer.shadowMap.needsUpdate = true;
    },
    draw() { return city.render(night.eye); },
    size: (w, h, dots) => city.size(w, h, dots), get gone() { return gone; },
    dispose() { gone = true; people.dispose(); city.dispose(); },
  };
};
