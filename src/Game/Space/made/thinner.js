/*! Open Historia — made worlds: somebody drawn with fewer triangles from some way off © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// A body of the game has about 270,000 triangles, twice that with its shadow, which nobody sees from ten metres off. Its corners stay as they are, so it moves as before;
// only which of them are joined changes: corners that lie together are taken for one. Hair is made of locks and stays whole. Pure but for `thinned`, which hands it to somebody.
import { BufferAttribute } from "three";

/** The triangles of a shape (`at`, `way`: its corners and where they face, `from`: its triangles) with all corners closer than `cell` taken for one. `apart`: a number for each corner; only those with the same one are joined. */
export const joinedAt = (at, way, from, cell, apart = null) => {
  const many = at.length / 3, to = new Uint32Array(many), seen = new Map(), out = [], used = new Uint8Array(many); for (const n of from) used[n] = 1;   // (a corner no triangle has may lie anywhere)
  for (let n = 0; n < many; n += 1) {
    if (!used[n]) continue;
    const a = way[n * 3], b = way[n * 3 + 1], c = way[n * 3 + 2], x = Math.abs(a), y = Math.abs(b), z = Math.abs(c), side = y >= x && y >= z ? (b > 0 ? 0 : 1) : x >= z ? (a > 0 ? 2 : 3) : c > 0 ? 4 : 5;
    const key = (((Math.round(at[n * 3] / cell) + 512) * 1024 + Math.round(at[n * 3 + 1] / cell) + 512) * 1024 + Math.round(at[n * 3 + 2] / cell) + 512) * 6 + side + (apart ? apart[n] * 1e15 : 0); const had = seen.get(key); if (had === undefined) { seen.set(key, n); to[n] = n; } else to[n] = had;
  }
  for (let n = 0; n < from.length; n += 3) { const a = to[from[n]], b = to[from[n + 1]], c = to[from[n + 2]]; if (a !== b && b !== c && c !== a) out.push(a, b, c); }
  return many > 65535 ? new Uint32Array(out) : new Uint16Array(out);
};

const STEPS = [[0, 0], [5, 0.011], [12, 0.024]];
/** Gives somebody (`root`: three's group) simpler triangles for further off, a piece at a time so that the page doesn't stand still. Gives back `(far)`, which takes the ones that fit. */
export const thinned = async (root, rest = () => new Promise((go) => { setTimeout(go, 0); })) => {
  const all = []; root.traverse((mesh) => { if (mesh.isMesh && mesh.geometry.index) all.push(mesh); }); const shapes = new Map();
  for (const mesh of all) {
    const g = mesh.geometry, { position, normal, tan } = g.attributes; if (shapes.has(g) || !normal || tan || g.index.count < 4500) continue; const levels = [g.index], { lips } = g.attributes, apart = lips ? Uint8Array.from({ length: lips.count }, (_, n) => (lips.getZ(n) > 0.9 ? 2 : lips.getZ(n) > 0.1 ? 1 : 0)) : null;   // (What lies inside a mouth is put away while that is shut: heads.js.)
    shapes.set(g, levels);
    for (const [, cell] of STEPS.slice(1)) { await rest(); levels.push(new BufferAttribute(joinedAt(position.array, normal.array, levels.at(-1).array, cell, apart), 1)); }
  }
  let now = 0; return (far) => { let next = STEPS.length - 1; while (next > 0 && far < STEPS[next][0] + (now >= next ? -0.6 : 0.6)) next -= 1; if (next === now) return; now = next; for (const [g, levels] of shapes) g.setIndex(levels[now]); };
};
