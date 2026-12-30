/*! Open Historia — a ship of a battle in fewer triangles, for where it is small on the screen © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// A Cruiser is more than a hundred thousand triangles, and most of the time it is no longer on the screen than a finger is wide: then a great many of them fall on one point. Here corners that lie
// in the same small box and look the same way become one, and what has no width left is gone. The corners stay as they are, only the list of triangles is a new one, so nothing of the paint is lost.

/** Into how many boxes the length of a ship is cut, and up to how long it is drawn so, in points on the screen: each box is half a point then. The coarser one first. */
export const MIDDLES = Object.freeze([{ boxes: 200, small: 100 }, { boxes: 400, small: 200 }]);
// Below so many triangles there is nothing worth saving.
const LEAST = 8000;

const wayOf = (x, y, z) => { const a = Math.abs(x), b = Math.abs(y), c = Math.abs(z); return a > b && a > c ? (x > 0 ? 0 : 1) : b > c ? (y > 0 ? 2 : 3) : z > 0 ? 4 : 5; };
/** The new list for `places` and `normals` (three numbers each) and `corners` (three to a triangle), of a ship `long` lengths long, or null where it wouldn't be much shorter. */
export const fewer = ({ places, normals, corners, long, boxes = MIDDLES[0].boxes }) => {
  if (corners.length / 3 < LEAST) return null; const many = places.length / 3, box = long / boxes, room = 2 ** Math.ceil(Math.log2(many * 2)), held = new Int32Array(room).fill(-1), first = new Uint32Array(many), at = new Int32Array(many), out = new Uint32Array(corners.length); let used = 0;
  // Which box a corner is in, in ten bits each way, and which way it looks. (`held`: by that, the first corner there was of it.)
  for (let n = 0; n < many; n += 1) {
    const i = n * 3, id = (((Math.floor(places[i] / box) + 512) & 1023) << 20) | (((Math.floor(places[i + 1] / box) + 512) & 1023) << 10) | ((Math.floor(places[i + 2] / box) + 512) & 1023), way = wayOf(normals[i], normals[i + 1], normals[i + 2]); at[n] = id;
    let k = (Math.imul(id ^ (way << 27), 0x9e3779b1) >>> 0) & (room - 1); for (;;) { const had = held[k]; if (had < 0) { held[k] = n; first[n] = n; break; } if (at[had] === id && wayOf(normals[had * 3], normals[had * 3 + 1], normals[had * 3 + 2]) === way) { first[n] = had; break; } k = (k + 1) & (room - 1); }
  }
  for (let n = 0; n < corners.length; n += 3) { const a = first[corners[n]], b = first[corners[n + 1]], c = first[corners[n + 2]]; if (at[a] === at[b] || at[b] === at[c] || at[a] === at[c]) continue; out[used] = a; out[used + 1] = b; out[used + 2] = c; used += 3; }
  return used < corners.length * 0.6 ? out.slice(0, used) : null;
};
