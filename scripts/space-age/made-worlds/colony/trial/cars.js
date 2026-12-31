/*! Open Historia — the trial of a colony one walks in: the two cars that stand there © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// Not part of the game. They are the game's own (human/vehicles.js); they come after everything else, so that nobody waits for them.
import { fitted } from "../../../../../src/Game/Space/made/look.js";
import { vehicles } from "../../../../../src/Game/Space/human/vehicles.js";
import { level } from "./ground.js";

// (shaped.js puts what the car is made of before this light by itself.)
/** [kind, x, z, which way its front looks, half its length, half its width] */
const CARS = [["runabout", 11.6, 26.4, 2.5, 1.7, 0.8], ["loader", 16.9, 33.6, -1.9, 2.1, 1.0]];
/** What stops him at them: [x, z, r]. */
export const carStops = CARS.flatMap(([, x, z, turn, long, wide]) => [-1, -0.33, 0.33, 1].map((k) => [x + Math.sin(turn) * k * (long - wide), z + Math.cos(turn) * k * (long - wide), wide + 0.05]));
export const createCars = async ({ made, base = "" }) => {
  const all = await Promise.all(CARS.map(([kind, x, z, turn]) => vehicles(base, kind, [{ at: [x, level(x, z) - 0.02, z], turn }], { dust: "#8a4a2c", worn: 0.8, light: (one) => { one.onBeforeCompile = () => {}; fitted(one, made.all); } }))); for (const one of all) for (const mesh of one.meshes) made.scene.add(mesh);
  return { near(x, z) { for (const one of all) one.near(x, z, 160); }, dispose() { for (const one of all) one.dispose(); } };
};
