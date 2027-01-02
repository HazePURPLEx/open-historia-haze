/*! Open Historia — a small red colony stood on any world, to see its buildings, roads and lamps in that world's own light © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// Only for pictures (shoot.mjs, "settled": [x, z] of a shot): no world of the game has it. Everything in it is kit "red" and made/roads.js.
import { ROOM } from "../../../../src/Game/Space/made/kitRed.js";
import { laidWays } from "../../../../src/Game/Space/made/roads.js";

// (Along the street: [shape, how far along, which side, from the street to its middle].)
const ROWS = [["red-homes", -62, 1, 17], ["red-small", -42, 1, 14], ["red-water", -20, 1, 18], ["red-round", 2, 1, 15], ["red-park", 26, 1, 20], ["red-tall", 50, 1, 16], ["red-mine", 74, 1, 18], ["red-long", -52, -1, 17], ["red-power", -30, -1, 18], ["red-ring", 16, -1, 18], ["red-works", 40, -1, 18], ["red-small", 62, -1, 14]];
const FAR = [["red-lab", -18, 78, -90], ["red-garrison", 22, 78, 90], ["red-air", -19, 108, -90], ["red-shipyard", 22, 108, 90], ["red-port", 0, 152, 180]];
/** `say` with the colony round [x, z]. */
export const settled = (say, [X, Z]) => {
  const at = (x, z) => [X + x, Z + z], street = (x) => 5 * Math.sin(x / 34), finds = [], ways = [{ along: [-110, -80, -50, -20, 10, 40, 70, 100].map((x) => at(x, street(x))) }, { along: [[-6, street(-6)], [-5, -20], [0, -50], [2, -92], [0, -138]].map(([x, z]) => at(x, z)) }];
  for (const [shape, x, side, off] of ROWS) { const [flat, door] = ROOM[shape]; const z = street(x) + side * off; finds.push({ shape, at: at(x, z), turn: side > 0 ? 0 : 180, flat }); ways.push({ kind: "path", along: [at(x, z - side * door), at(x, street(x))] }); }
  for (const [shape, x, z, turn] of FAR) finds.push({ shape, at: at(x, -z), turn, flat: ROOM[shape][0] });
  return laidWays({ ...say, kit: "red", dyes: { ...say.dyes, sand: [say.ground[0].colours[0]] }, finds: [...(say.finds || []), ...finds] }, ways);
};
