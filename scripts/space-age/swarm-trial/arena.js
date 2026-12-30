/*! Open Historia — where the trial battle against the swarm is fought © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
/** On the red planet: soft ground between dunes, with a table mountain close by. */
export const ARENA = { x: -215, z: 92, turn: 0.95, holes: [{ x: -191, z: 71, r: 2.1 }, { x: -179, z: 87, r: 1.6 }, { x: -210, z: 132, r: 2.3 }, { x: -239, z: 106, r: 1.7 }, { x: -254, z: 61, r: 2 }], turrets: [{ x: -219.5, z: 87.5, turn: 0.2 }, { x: -212.5, z: 98.5, turn: 2.2 }] };
/** Where they come over the edge, all round: in each direction a place he can't see from the middle, just behind the highest line he can, from which there is a way to him. */
export const edgesOf = (field, many = 28) => Array.from({ length: many }, (_, n) => {
  const a = (n / many) * Math.PI * 2, eye = field.at(field.midX, field.midZ) + 1.7, at = (r) => [field.midX + Math.sin(a) * r, field.midZ - Math.cos(a) * r]; let line = -9, best = null;
  for (let r = 6; r < 168; r += 2) { const [x, z] = at(r), y = field.at(x, z), lean = (y + 0.8 - eye) / r; if (r > 78 && lean < line - 0.004 && field.way(x, z).far < 340 && !field.blocked(x, z)) { const score = line * 260 - Math.abs(r - 118) * 0.4; if (!best || score > best.score) best = { score, x, z }; } line = Math.max(line, (y - eye) / r); }
  return best && [best.x, best.z];
}).filter(Boolean);
