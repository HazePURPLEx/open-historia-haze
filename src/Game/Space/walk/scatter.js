/*! Open Historia — rocks, spires and towers of ice on ordinary worlds © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// What stands on a world without a theme of its own (open/ordinary.js says which two of these, how many and how large). They are shapes with their own pictures, kept as those of life/wild are, and take the colours of the world they stand on, so that
// a handful of them do for all worlds. Many of one kind are drawn in one go, near ones finely and far ones plainly. What stands where comes from strewn.js's squares, so it is the same each time.
import { Color, Group, InstancedMesh, Matrix4, Quaternion, Vector3 } from "three";
import { cloudy, hash, step } from "../ground/land.js";
import { bringThing } from "../life/wild/bring.js";
import { wildStuff } from "../life/wild/stuff.js";
import { createField } from "./strewn.js";

const V = (x = 0, y = 0, z = 0) => new Vector3(x, y, z), UP = V(0, 1, 0);
// (Deeper than this inside something, in metres, a step no longer brings him out of it by itself: walker.js.)
const DEEP = 0.4;
/** `file`: life/wild/bring.js; `wide`: from and to, in metres; one at most in a square `cell` wide; `reach`: how far off they are drawn; `part`: how many of the squares have one; `solid`: how much of its width nobody walks through; `sunk`: how deep, in its own width; `high`: how much taller, from and to;
    `own`: how much of its own colours it keeps, 0 to 1; `even`: how light its picture is about; `glows`: its light; `cold`: gone where it is warm; `lives`: a tree; `trunk`: how thick its trunk is, from its middle, in its own width, and `off` how far from the middle of the whole tree that stands: it stops who walks, not a ship that comes down, and nobody is stopped by the crown; `leans`: how far from upright some stand. */
export const THINGS = Object.freeze({
  mesa: { file: "mesa", wide: [14, 46], cell: 330, reach: 3600, part: 0.5, solid: 0.42, sunk: 0.06, high: [0.8, 1.5], own: 0.12, even: 0.2 },
  sandstone: { file: "sandstone", wide: [2, 9], cell: 34, reach: 800, part: 0.5, solid: 0.4, sunk: 0.04, high: [0.8, 1.25], own: 0.22, even: 0.24 },
  darkrock: { file: "darkrock", wide: [2.4, 17], cell: 52, reach: 1300, part: 0.5, solid: 0.4, sunk: 0.1, high: [0.7, 1.5], own: 0.3, even: 0.055, leans: 0.22 },
  spires: { file: "spires", wide: [2.6, 13], cell: 46, reach: 1100, part: 0.5, solid: 0.38, sunk: 0.05, high: [0.9, 1.7], own: 0.55, even: 0.045, glows: 11, leans: 0.1 },
  icefall: { file: "icefall", wide: [3, 15], cell: 58, reach: 1500, part: 0.5, solid: 0.36, sunk: 0.05, high: [0.8, 1.5], own: 0.8, even: 0.42, cold: true },
  salt: { file: "icefall", wide: [2, 9], cell: 50, reach: 1100, part: 0.5, solid: 0.36, sunk: 0.06, high: [0.5, 1.1], own: 0, even: 0.42 },
  crystals: { file: "crystals", wide: [1, 4.6], cell: 26, reach: 520, part: 0.5, solid: 0.4, sunk: 0.05, high: [0.9, 1.5], own: 0.7, even: 0.3, glows: 0.7, cold: true },
  // (Trees that never stood on the Earth, on green worlds: gone where little lives.)
  tcrown: { file: "tcrown", wide: [5, 17], cell: 27, reach: 900, part: 1.1, solid: 0, trunk: 0.1, sunk: 0.03, high: [0.85, 1.25], own: 0.86, even: 0.2, lives: true },
  tshell: { file: "tshell", wide: [5, 16], cell: 27, reach: 900, part: 1.1, solid: 0, trunk: 0.1, off: 0.04, sunk: 0.03, high: [0.85, 1.25], own: 0.86, even: 0.2, lives: true },
  tshelf: { file: "tshelf", wide: [4, 12], cell: 27, reach: 900, part: 1.1, solid: 0, trunk: 0.1, off: 0.03, sunk: 0.03, high: [0.95, 1.4], own: 0.86, even: 0.2, lives: true },
});
// How many of a kind are drawn finely, plainly and as hardly more than their outline, and up to where: how far off by how wide they are.
const ROOM = [4, 26, 240], FINE = [5, 26, 1e9];
const worn = (stuff, its, { cliff, dust, sand }) => {
  const was = stuff.onBeforeCompile, three = (c) => `vec3(${[c.r, c.g, c.b].map((v) => v.toFixed(4)).join()})`, key = stuff.customProgramCacheKey();
  stuff.onBeforeCompile = (s) => { was(s); s.fragmentShader = s.fragmentShader.replace("#include <color_fragment>", `#include <color_fragment>\n{float l_=dot(diffuseColor.rgb,vec3(.3,.55,.15))/${its.even.toFixed(3)};vec3 one_=mix(${three(cliff)}*.42,mix(${three(cliff)},${three(dust)},.5),smoothstep(.0,.9,l_));one_=mix(one_,${three(sand)},smoothstep(.9,2.6,l_)*.85);diffuseColor.rgb=mix(one_*(.72+.28*min(l_,1.8)),diffuseColor.rgb,${its.own.toFixed(2)}+(1.-${its.own.toFixed(2)})*(1.-own.a));}`); };
  stuff.customProgramCacheKey = () => `${key}-worn-${its.own}-${its.even}-${[cliff, dust, sand].map((c) => c.getHexString()).join()}`; return stuff;
};
/** `all`: what the rest of the picture is drawn with (scene.js); `things`: of open/ordinary.js; `soil`: ground/soils.js; `bars`. Put `group` in the scene, say whose ground it is with `from({ height, sea, seed, floor })` (`floor(x, z)`: how much of the ground is free of sand there, 0 to 1, or nothing) and call `near(x, z)` before each picture. */
export const createScatter = (all, { things, soil, bars }) => {
  const group = new Group(), night = { value: 0 }, colours = { cliff: new Color(soil.cliff), dust: new Color(soil.dust), sand: new Color(soil.sand) }, rows = things.map((one) => ({ ...THINGS[one.name], ...one })).filter(({ cold, lives }) => (!cold || bars.warmth < 0.45) && (!lives || bars.life > 0.25)).map((row) => ({ ...row, most: row.wide[1] * row.big * ((row.trunk || row.solid) + (row.off || 0)) })), kinds = [], held = [], put = new Matrix4(), turn = new Quaternion(), lean = new Quaternion(), where = V(), big = V(), side = V();
  let fields = null, last = null, busy = true, hole = null, gone = false, waits = rows.length;
  rows.forEach((row, k) => bringThing(row.file).then((it) => { waits -= 1; if (gone) return; const its = worn(wildStuff(all, it, { night, glows: row.glows || 0 }), row, colours), size = it.high.x - it.low.x; kinds[k] = { size, meshes: it.fine.map((shape, n) => { const mesh = new InstancedMesh(shape, its, ROOM[n]); mesh.castShadow = n < 2; mesh.receiveShadow = true; mesh.frustumCulled = false; mesh.count = 0; group.add(mesh); held.push(mesh); return mesh; }) }; held.push(its); last = null; }).catch((error) => { waits -= 1; console.warn("[scatter]", error); }));
  const free = (one) => !hole || Math.hypot(one.x - hole.x, one.z - hole.z) > hole.r + one.wide * 0.6;
  const draw = (x, z) => kinds.forEach(({ size, meshes }, k) => {
    for (const mesh of meshes) mesh.count = 0; const near = fields[k].round(x, z).filter(free).map((one) => [Math.hypot(one.x - x, one.z - z) / one.wide, one]).sort((a, b) => a[0] - b[0]);
    for (const [off, one] of near) { let n = FINE.findIndex((far) => off < far); while (n < 3 && meshes[n].count >= ROOM[n]) n += 1; if (n > 2) break; const mesh = meshes[n], wide = one.wide / size; turn.setFromAxisAngle(UP, one.turn); if (one.lean) turn.premultiply(lean.setFromAxisAngle(side.set(Math.cos(one.turn * 3), 0, Math.sin(one.turn * 3)), one.lean)); mesh.setMatrixAt(mesh.count, put.compose(where.set(one.x, one.y, one.z), turn, big.set(wide, wide * one.high, wide))); mesh.count += 1; }
    for (const mesh of meshes) { mesh.instanceMatrix.needsUpdate = true; mesh.visible = mesh.count > 0; }
  });
  const close = (x, z) => (fields ? fields.flatMap((field) => field.round(x, z, 40).filter((one) => free(one) && Math.hypot(one.x - x, one.z - z) < one.wide + 6)) : []);
  // What holds up somebody `size` across who wants to be at x, z: the first rock or trunk he would be in, and how deep; or null.
  const against = (x, z, size) => { if (fields) for (let k = 0; k < fields.length; k += 1) for (const one of fields[k].round(x, z, rows[k].most + size)) { const deep = one.holds + size - Math.hypot(x - one.midX, z - one.midZ); if (deep > 1e-9 && one.holds && free(one)) return { one, deep }; } return null; };
  return {
    group, /** Whether its shapes have come. */ get ready() { return waits === 0; },
    from({ height, sea, seed = 0, floor = null, keepOff = () => 1e9 }) {
      last = null; busy = true; const level = (x, z, y, by) => Math.max(Math.abs(height(x + by, z) - y), Math.abs(height(x, z + by) - y), Math.abs(height(x - by, z) - y), Math.abs(height(x, z - by) - y));
      // (They stand in groups, with open ground between: `lies` is where.)
      fields = rows.map((row, k) => createField({ cell: row.cell, reach: row.reach, seed: 900 + (seed % 97) + k * 13, make(x, z, i, j) {
        const lies = step(0.56, 0.7, cloudy(x / (row.cell * 4.4) + seed * 0.37, z / (row.cell * 4.4), 91 + k, 3)); if (hash(i, j, 902 + k) > row.part * row.much * (0.012 + 1.9 * lies)) return null; const wide = (row.wide[0] + (row.wide[1] - row.wide[0]) * hash(i, j, 903 + k) ** 2.4 * (0.45 + 0.55 * lies)) * row.big; if (keepOff(x, z) < 8 + wide) return null;
        const y = height(x, z), slope = level(x, z, y, wide * 0.4), spun = hash(i, j, 905 + k) * 6.283; if (y < sea(x, z) - wide * 0.12 || slope > wide * 0.24 || (floor && floor(x, z) < 0.45)) return null;
        return { x, z, y: y - wide * row.sunk - slope * 0.5, wide, solid: wide * row.solid, holds: wide * (row.trunk || row.solid), midX: x + Math.cos(spun) * wide * (row.off || 0), midZ: z - Math.sin(spun) * wide * (row.off || 0), high: row.high[0] + (row.high[1] - row.high[0]) * hash(i, j, 904 + k), turn: spun, lean: (row.leans || 0) * hash(i, j, 906 + k) ** 2 };
      } }));
    },
    /** Where nothing may stand: { x, z, r } under his ship, or null. */
    hole(one) { if (Boolean(one) !== Boolean(hole) || (one && Math.hypot(one.x - hole.x, one.z - hole.z) > 1)) last = null; hole = one; },
    /** He is at x, z. `now`: everything at once. Says whether something new was set down. */
    near(x, z, now = false) { if (!fields) return false; const was = busy, until = now ? Infinity : performance.now() + 1; busy = false; for (const one of fields) if (!one.work(x, z, until, () => performance.now())) { busy = true; break; } if (!(now || !last || (was && !busy) || Math.hypot(x - last.x, z - last.z) > 7)) return false; last = { x, z }; draw(x, z); return true; },
    /** How high something stands over the ground at x, z; and where somebody `size` across can be who wants to be at x, z. */
    stands: (x, z) => close(x, z).reduce((high, one) => (one.solid && Math.hypot(x - one.x, z - one.z) < one.solid + 6 ? Math.max(high, one.wide * one.high) : high), 0),
    // (Out of one he may come up against the next: a few times over, as rocks and trunks can stand close.)
    clear(x, z, size) { let to = { x, z }; for (let n = 0; n < 6; n += 1) { const hit = against(to.x, to.z, size); if (!hit) break; const { midX, midZ, holds } = hit.one, dx = to.x - midX, dz = to.z - midZ, off = Math.hypot(dx, dz), least = holds + size; to = off > 1e-6 ? { x: midX + (dx / off) * least, z: midZ + (dz / off) * least } : { x: midX + least, z: midZ }; } return to; },
    /** Whether somebody at x, z stands so deep in a rock or a trunk that he couldn't walk out of it: it was set down where he already was. */
    inside: (x, z, size) => (against(x, z, size)?.deep || 0) > DEEP,
    dispose() { gone = true; for (const one of held) one.dispose(); },
  };
};
