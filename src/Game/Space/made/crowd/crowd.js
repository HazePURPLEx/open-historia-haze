/*! Open Historia — made worlds, crowds: a people in a place, as one thing © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// For any made world: a place says where one can walk and what there is to do (place.js), a description says who they are and how they spend a day (peoples/), and this puts them there.
import { createFigures } from "./figures.js";
import { createMind } from "./mind.js";
import { createNear } from "./near.js";
import { readPack } from "./pack.js";
import { createPlace } from "./place.js";
import { createRiders } from "./riders.js";

/** How much nearer to him people get plainer, by the graphics he has set. */
const PLAINER = { low: 0.7, medium: 0.8 };
/** `made`: made/scene.js's world, drawn by a renderer with a stencil; `place` may still be on its way (a promise); `file`: what `people.pack` names, as an ArrayBuffer; `most`: how many there can be; `hour`: of the day, 0 to 24; `folk`: arms/people.js createPeople's, if whoever is close to him shall be one of the game's whole models, `whole` of them at most, of `kept` looks made beforehand (near.js), `same` of each; `trains`: { line, tram, seats, floor }, so that somebody sits in them (riders.js); `tell`: how far those are, 0 to 1. */
export const createCrowd = async ({ made, place, people, file, most = 1000, seed = 1, hour = 13, folk = null, whole = 8, kept = 0, same = 1, trains = null, tell = () => {} }) => {
  const pack = await readPack(file), near = folk ? createNear({ folk, all: made.all, pack, most: whole, kept, same, rowOf: people.body }) : null, early = near && kept ? near.ready([], null, tell) : null; /* (They are made while the place is still being worked out.) */
  const got = await place, here = got.paved ? got : createPlace(got), mind = createMind({ place: here, people, looks: pack.looks, most, seed, hour, clocked: () => made.all.seconds.value }), lots = [trains].flat().filter(Boolean).map((one, n) => createRiders({ ...one, people, looks: pack.looks, first: 10000 * (n + 1) })), riders = lots.length ? { list: lots.flatMap((one) => one.list), step(...how) { for (const one of lots) one.step(...how); } } : null, figures = createFigures({ made, pack, most: most + (riders?.list.length || 0), arm: people.arm }), all = () => (riders ? [...mind.list, ...riders.list] : mind.list); await early;
  return {
    mind, place: here, pack, figures, near, riders, /** `many(n, him)`: so many of them; in a huge place round about him, { x, z, turn }. */ many: mind.many, /** He comes out somewhere else at once (a beam, a train): it fills round about there. */ comes: mind.comes, /** Who says what just now: [{ one, text, until }]. */ get spoken() { return mind.spoken; }, /** People are solid: clear(to, r, y), before what the walls have to say (mind.js). */ clear: mind.clear,
    /** `him`: where he stands, { x, y, z }, or null while nobody is there to see. */
    step(dt, him = null) { mind.step(dt, him, made.camera.position); }, /** Before each picture. */ show(dt, fine = PLAINER[made.tier] ?? 1) { riders?.step(dt, made.camera.position, made.all.seconds.value, mind.seconds); const list = all(); near?.step(dt, list, made.camera, mind.seconds); figures.show(list, dt, fine); },
    dispose() { near?.dispose(); figures.dispose(); pack.dispose(); },
  };
};
