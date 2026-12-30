/*! Open Historia — trial of the made worlds: the game's own people, for a place in one © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// Not part of the game. They stay as they are; what the bright ground throws back at them (`airy`) and the world's air (life.js) are this world's. `dressed(row)`: another look for some of them.
export const residents = (it, base = "/", dressed = null) => async () => {
  const [{ createPeople }, { lookOfRace }] = await Promise.all([import("../../../src/Game/Space/arms/people.js"), import("../../../src/Game/Space/races/looks.js")]);
  return createPeople({ scene: it.scene, base: `${base}scene-maker/assets/`, city: { domes: [], ways: [], plots: [] }, air: { domes: [{ x: 0, z: 0, open: [] }], ways: [], under: () => 0, airAt: () => 1, chokes: () => 0, pull: () => [0, 0], stopped: (_, x, z) => ({ x, z }) }, solid: { clear: (x, z) => ({ x, z }) }, toSun: it.all.toSun, airy: { value: { x: 1, y: 0.2, z: 0, w: 0, isVector4: true } }, looks: (row) => (dressed && dressed(row)) || lookOfRace(row.kind, row, base) });
};
