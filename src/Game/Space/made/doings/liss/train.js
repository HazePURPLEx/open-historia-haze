/*! Open Historia — made worlds: where one sits in the Liss' trains © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// In a carriage's own measures: x across, z along it, -z ahead. The seats are shaped in scripts/space-age/made-worlds/inside/train.py `_carriage`; whatever moves there moves here too.
const END = 10.32, DOORS = [-6, 0, 6], EACH = 0.66, ACROSS = 1.44;
/** The seats between the doors, from the carriage's front wall at `z0` to its back wall: [x, z, turn]; they look to the aisle. */
const seatsFrom = (z0) => { const ends = [z0, ...DOORS.flatMap((d) => [d - 1, d + 1]), END], out = []; for (let k = 0; k < ends.length; k += 2) { const [a, b] = [ends[k], ends[k + 1]], many = b - a > 0.4 ? Math.floor((b - a - 0.5) / EACH) : 0; for (const side of [-1, 1]) for (let n = 0; n < many; n += 1) out.push([side * ACROSS, (a + b) / 2 + (n - (many - 1) / 2) * EACH, -side * Math.PI / 2]); } return out; };
export const SEATS = Object.freeze({ car0: seatsFrom(-7), car1: seatsFrom(-END) });
/** How high its floor is over its line. */
export const FLOOR = 1.02;
