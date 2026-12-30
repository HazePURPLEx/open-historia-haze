/*! Open Historia — made worlds, crowds: a people in a place, as one thing © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// For any made world: a place says where one can walk and what there is to do (place.js), a description says who they are and how they spend a day (peoples/), and this puts them there.
import { createFigures } from "./figures.js";
import { createMind } from "./mind.js";
import { readPack } from "./pack.js";
import { createPlace } from "./place.js";

/** `made`: made/scene.js's world, drawn by a renderer with a stencil; `file`: what `people.pack` names, as an ArrayBuffer; `most`: how many there can be; `hour`: of the day, 0 to 24. */
export const createCrowd = async ({ made, place, people, file, most = 1000, seed = 1, hour = 13 }) => {
  const pack = await readPack(file), here = place.paved ? place : createPlace(place), mind = createMind({ place: here, people, looks: pack.looks, most, seed, hour }), figures = createFigures({ made, pack, most });
  return {
    mind, place: here, pack, figures, many: mind.many, /** Who says what just now: [{ one, text, until }]. */ get spoken() { return mind.spoken; },
    /** `him`: where he stands, { x, y, z }, or null while nobody is there to see. */
    step(dt, him = null) { mind.step(dt, him, made.camera.position); }, /** Before each picture. */ show(dt, fine = 1) { figures.show(mind.list, dt, fine); },
    dispose() { figures.dispose(); pack.dispose(); },
  };
};
