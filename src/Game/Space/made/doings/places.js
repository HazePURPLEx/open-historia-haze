/*! Open Historia — made worlds: the places of a city somebody goes to, when they are open, and which of them he stands at © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// Pure. A people's list says of each place:
//   id, kind, name     `kind`: one of kinds.js
//   at, turn           where he stands to use it, and where he then looks (0: to -z, as everywhere); `spots`: more such points, [[x, z, turn], …], where there are several
//   y                  how high the floor is there, where another lies over it
//   reach              how near he has to be, in metres (2.4 if not said)
//   open               [from, to] in hours of their day, over midnight too; left out: always
//   says               one line about it, for the map
//   keeper             { name, who, says: [lines] }: whom he speaks to there
//   sells              what is on the list there: ids the game's own rules know (runtime/space/age/cityGoods.js)
import { KINDS } from "./kinds.js";

export const REACH = 2.4;
export const openAt = ({ open }, hour) => { if (!open) return true; const [from, to] = open, h = ((hour % 24) + 24) % 24; return from <= to ? h >= from && h < to : h >= from || h < to; };
const clock = (h) => `${String(Math.floor(h) % 24).padStart(2, "0")}:${String(Math.round((h % 1) * 60)).padStart(2, "0")}`;
/** "Open until 05:00", "Opens at 18:00", "Always open". */
export const hoursSaid = (one, hour) => (!one.open ? "Always open" : openAt(one, hour) ? `Open until ${clock(one.open[1])}` : `Opens at ${clock(one.open[0])}`);
export const spotsOf = (one) => (one.spots ? one.spots.map(([x, z, turn = 0]) => ({ x, z, turn })) : [{ x: one.at[0], z: one.at[1], turn: one.turn ?? 0, ...(one.y === undefined ? {} : { y: one.y }) }]);

export const createPlaces = (list) => {
  const all = list.map((one, n) => ({ ...one, n, spots: undefined, stands: spotsOf(one) })), by = new Map(all.map((one) => [one.id, one]));
  for (const one of all) if (!KINDS[one.kind]) throw new Error(`No such kind of place: ${one.kind}`); if (by.size !== all.length) throw new Error("Two places have the same id");
  return {
    all, by: (id) => by.get(id) || null, of: (kind) => all.filter((one) => one.kind === kind),
    /** The place he can use where he stands and looks: { one, stand, far } or null. Of two it is the one more before him. */
    near(x, z, turn) {
      let best = null; for (const one of all) { if (!KINDS[one.kind].does) continue; for (const stand of one.stands) { const dx = stand.x - x, dz = stand.z - z, far = Math.hypot(dx, dz); if (far > (one.reach ?? REACH)) continue; const ahead = far < 0.6 ? 1 : (dx * Math.sin(turn) - dz * Math.cos(turn)) / far, worth = far - ahead * 1.5; if (!best || worth < best.worth) best = { one, stand, far, worth }; } }
      return best;
    },
    /** Of a kind, by how far: [{ one, far }]. */
    nearest: (kind, x, z) => all.filter((one) => one.kind === kind).map((one) => ({ one, far: Math.min(...one.stands.map((s) => Math.hypot(s.x - x, s.z - z))) })).sort((a, b) => a.far - b.far),
  };
};
