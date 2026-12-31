/*! Open Historia — made worlds: a part of a room, plainer the farther off © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// Pure; the worker runs it. A hall has a quarter of a million triangles and is all there as far as one sees into it. So each of its parts has plainer orders of the same points: all points of one sheet that lie in one
// small cube and look the same way become one (the picture on them and their light stay whole, because no two sheets are ever joined). seen.js picks among them.
const CUBES = [0.02, 0.04, 0.08, 0.16], LESS = 0.88;
/** `body`: the points, 32 bytes each (insides.js pointsOf); `faces`: three to a triangle; `grain`: how many steps a metre has. Gives { rows: { index }, steps: [[from, how many, cube], …], lo, hi }: `index`: all orders one after the other, the finest first. */
export const plainerRoom = (body, faces, grain) => {
  const at = new Int16Array(body), way = new Int8Array(body), many = body.byteLength / 32, sheet = new Uint32Array(many).map((_, n) => n), whole = (a) => { let n = a; while (sheet[n] !== n) { sheet[n] = sheet[sheet[n]]; n = sheet[n]; } return n; }, lo = [Infinity, Infinity, Infinity], hi = [-Infinity, -Infinity, -Infinity];
  for (let t = 0; t < faces.length; t += 3) { const a = whole(faces[t]); sheet[whole(faces[t + 1])] = a; sheet[whole(faces[t + 2])] = a; }
  for (let n = 0; n < many; n += 1) for (let k = 0; k < 3; k += 1) { const v = at[n * 16 + k] / grain; if (v < lo[k]) lo[k] = v; if (v > hi[k]) hi[k] = v; }
  const out = [faces], steps = [[0, faces.length, 0]], first = new Uint32Array(many); let sum = faces.length, last = faces.length;
  for (const cube of CUBES) {
    const known = new Map(), wide = cube * grain, ny = Math.ceil((hi[1] - lo[1]) / cube) + 2, nz = Math.ceil((hi[2] - lo[2]) / cube) + 2, [x0, y0, z0] = lo.map((v) => Math.floor(v / cube));
    for (let n = 0; n < many; n += 1) {
      const x = Math.floor(at[n * 16] / wide) - x0, y = Math.floor(at[n * 16 + 1] / wide) - y0, z = Math.floor(at[n * 16 + 2] / wide) - z0, a = way[n * 32 + 8], b = way[n * 32 + 9], c = way[n * 32 + 10], l = Math.abs(a), h = Math.abs(b), d = Math.abs(c), side = l > h && l > d ? (a > 0 ? 0 : 1) : h > d ? (b > 0 ? 2 : 3) : c > 0 ? 4 : 5;
      const key = (((x * ny + y) * nz + z) * 6 + side) * 65536 + (whole(n) % 65521), had = known.get(key); if (had === undefined) { known.set(key, n); first[n] = n; } else first[n] = had;
    }
    const order = new Uint32Array(faces.length); let put = 0; for (let t = 0; t < faces.length; t += 3) { const a = first[faces[t]], b = first[faces[t + 1]], c = first[faces[t + 2]]; if (a !== b && b !== c && a !== c) { order[put] = a; order[put + 1] = b; order[put + 2] = c; put += 3; } }
    if (!put || put > last * LESS) continue; out.push(order.subarray(0, put)); steps.push([sum, put, cube]); sum += put; last = put;
  }
  const index = new Uint32Array(sum); let from = 0; for (const one of out) { index.set(one, from); from += one.length; } return { rows: { index }, steps, lo, hi };
};
