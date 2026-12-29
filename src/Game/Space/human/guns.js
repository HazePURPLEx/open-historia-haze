/*! Open Historia — the gun towers that stand guard over a garrison and a landing field © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// Five pieces of the owner's own model (public/space-age/parts/guns.bin, made by scripts/space-age/parts/make.mjs), set on each other: a foot, a ring that turns, a fork, a neck and the gun. They only stand there: nobody can use them, and they don't shoot. Metres.
const JOINT = 0.255;
/** What things.js draws of one: `x`, `y`, `z` where it stands, `turn` its foot, `aim` where the gun looks (0: along x, round y). */
export const gunTower = ({ x, y = 0, z, turn = 0, aim = turn }) => {
  const at = (up, dx = 0) => [x + Math.cos(aim) * dx, y + up, z - Math.sin(aim) * dx], row = (name, up, way, dx) => ({ set: "guns", name, at: at(up, dx), turn: way, ...(up ? { on: true } : {}) });
  return [row("gun-base", 0, turn), row("gun-ring", 0.5, turn), row("gun-fork", 0.79, aim), row("gun-neck", 1.12, aim), row("gun", 1.6, aim, -JOINT)];
};
