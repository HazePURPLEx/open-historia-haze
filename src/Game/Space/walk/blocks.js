/*! Open Historia — the towers of a city that covers a whole world, seen from a street or from a ship © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// For a world whose theme has `streets` (open/streets.js says what lies where). They are the towers of the Ordin's own city (kept/built.js, kept/spire.js), in the same metal and with the same lights (kept/look.js). Near by they are whole, further off each is made of its largest parts, and beyond that
// a block is two boxes. Nobody can go into a block here: the city that he walks through is a scene of its own (Game/Space/cities/).
import { Group, InstancedMesh, Matrix4, Vector3 } from "three";
import { beginOf, BLOCK, lotOf, PITCH, TOWER } from "../open/streets.js";
import { faceAt, spotOn } from "../open/tiles.js";
import { KINDS, slabs } from "./kept/built.js";
import { HUES, KEPT_KIND, ORDIN } from "./kept/look.js";
import { marks, marksReady } from "./kept/marks.js";
import { HALF, HIGH, spire } from "./kept/spire.js";
import { createStuff } from "./stuff.js";

const smooth = (from, to, v) => { const t = Math.max(0, Math.min(1, (v - from) / (to - from))); return t * t * (3 - 2 * t); }, V = (x = 0, y = 0, z = 0) => new Vector3(x, y, z), { plate: PLATE, ribs: RIBS, slits: SLITS } = KEPT_KIND;
/** How far the towers are drawn whole, in their largest parts, and at all, in metres; and how high a block is over the street. */
export const WHOLE = 420, PARTS = 3400, SEEN = 11000, STEP = 5;
const TALL = Object.freeze({ split: 430, cross: 330, blade: 390, steps: 250, twin: 320, shaft: 230, low: 43, drums: 64 });
/** What stands on a block of that rank: [kind, along its front, behind it, how tall]. `pick`: which of the ways it is done there. */
export const standing = (rank, pick) => {
  if (rank >= 4) return [[pick % 2 ? "split" : "blade", 0, 0, 1.12 + 0.1 * (rank - 4)]]; if (rank === 3) return [[["split", "cross", "blade"][pick % 3], 0, -6, 1], ["low", -26, 27, 1], ["low", 26, 27, 1]];
  if (rank === 2) return pick % 2 ? [["blade", 0, -20, 0.92], ["steps", 23, 24, 0.9], ["low", -24, 26, 1]] : [["twin", 0, 0, 1]];
  if (rank === 1) return [[["steps", "cross", "twin", "steps"][pick % 4], pick % 4 === 2 ? 0 : -10, -14, 0.9], ["shaft", 32, 26, 1], ["low", -22, 28, 1]];
  return [["steps", -23, -24, 0.86], ["low", -24, 25, 1], [pick % 3 ? "shaft" : "drums", 24, 26, 1], ["low", 24, -25, 1]];
};
/** The largest parts of each kind, with as few corners as will do. */
const parts = (kind) => {
  const g = slabs(true), H = TALL[kind], up = (x, z, w, d, h, front, side, tilt = 0) => g.tower([[0, x, z, w, d], [h, x * 0.95, z * 0.95, w * 0.88, d * 0.86]], { cut: 1.6, front, side, back: front, tilt });
  if (kind === "split") { up(-15, 0, 12, 20, H * 0.955, PLATE, SLITS, 0.4); up(15, 0, 12, 20, H, PLATE, SLITS, -0.4); g.bar([0, H * 0.47, -12.6], [0.7, H * 0.45, 0.3], HUES.light, 0.9); g.bar([0, H * 0.47, 16.6], [0.7, H * 0.45, 0.3], HUES.light, 0.9); }
  else if (kind === "cross") { up(0, 0, 24, 9, H * 0.9, SLITS, RIBS); up(0, 0, 9, 24, H, RIBS, SLITS); }
  else if (kind === "blade") { up(0, 0, 23, 12, H, RIBS, SLITS, 0.55); up(-4, -14, 15, 5, H * 0.74, RIBS, PLATE, 0.5); g.bar([12, H * 0.40, -13.2], [0.5, H * 0.38, 0.3], HUES.light, 0.9); }
  else if (kind === "steps") { up(0, 2, 12, 13, H, SLITS, PLATE, 0.2); up(-13, -4, 9, 12, H * 0.72, RIBS, SLITS); up(12, 0, 9, 13, H * 0.5, SLITS, RIBS); }
  else if (kind === "twin") { up(-24, 0, 12, 16, H * 0.84, SLITS, RIBS, 0.5); up(24, 0, 12, 16, H, SLITS, RIBS, -0.5); up(0, 0, 14, 5, H * 0.24, SLITS, PLATE); }
  else if (kind === "shaft") up(0, 0, 10, 9, H, SLITS, RIBS, 0.4); else if (kind === "low") up(0, 0, 21, 19, 38, SLITS, RIBS); else up(0, 0, 18, 17, 56, RIBS, RIBS);
  return g.done();
};
/** The same shape without the faces that have no width. */
const bare = (shape) => { const at = shape.attributes.position.array, all = shape.index.array, left = [], same = (a, b) => at[a * 3] === at[b * 3] && at[a * 3 + 1] === at[b * 3 + 1] && at[a * 3 + 2] === at[b * 3 + 2]; for (let n = 0; n < all.length; n += 3) { const [a, b, c] = [all[n], all[n + 1], all[n + 2]]; if (!same(a, b) && !same(b, c) && !same(c, a)) left.push(a, b, c); } shape.setIndex(left); const way = shape.attributes.normal.array; for (let n = 0; n < way.length; n += 3) if (Math.hypot(way[n], way[n + 1], way[n + 2]) < 0.5) way[n + 1] = 1; /* (Without cut corners a roof can't tell by its first two which way it faces: up.) */ return shape; };
/** A whole block from far off: by its rank. (There are some twenty thousand of them, so their corners aren't cut: 20 triangles each and not 44.) */
export const block = (rank) => { const g = slabs(true), H = [215, 240, 330, 400, 440, 480][rank], [w, d] = [[14, 17], [20, 16], [24, 14], [25, 18], [24, 18], [26, 20]][rank], box = (x, z, a, b, h, front, side) => g.tower([[0, x, z, a, b], [h, x, z, a * 0.9, b * 0.88]], { cut: 0, front, side, back: front }); box(-6, -6, w, d, H, SLITS, RIBS); box(12, 12, 32, 30, H * 0.3, RIBS, SLITS); return bare(g.done()); };
/** The step a block stands on, with a line of light along its foot. */
const stepOf = () => { const g = slabs(), h = BLOCK / 2; g.tower([[-3, 0, 0, h, h], [STEP, 0, 0, h, h]], { cut: 3, front: PLATE, side: PLATE, lid: 0.5 }); for (const [x, z, w, d] of [[0, -h, h - 4, 0.08], [0, h, h - 4, 0.08], [-h, 0, 0.08, h - 4], [h, 0, 0.08, h - 4]]) g.bar([x, 0.5, z], [w, 0.07, d]); return g.done(); };

/** `all`: what the rest of the picture is drawn with (scene.js); `heights`: open/height.js; `theme`. Put `group` in the scene and say with `from({ site })` where everything is counted from (land/way.js siteOn). */
export const createBlocks = (all, heights, theme) => {
  const group = new Group(), begin = beginOf(theme.streets, heights.radius), none = { mirrorIn: { value: null }, mirrorAt: { value: new Matrix4() }, mirrored_: { value: 0 }, dayKept: { value: 1 } }, stuff = createStuff({ ...all, ...marks, ...none }, { extra: { ...ORDIN, key: "kept-far", plain: true, seen: "seenFar" } });
  { // (What the streets throw up on the feet of the towers, as in the city itself.)
    const lay = stuff.onBeforeCompile, key = stuff.customProgramCacheKey; stuff.onBeforeCompile = (s, renderer) => { lay(s, renderer); Object.assign(s.uniforms, marks, none); s.fragmentShader = s.fragmentShader.replace("#include <aomap_fragment>", "reflectedLight.indirectDiffuse+=material.diffuseContribution*thrown(vAt,N)*2.2;reflectedLight.directSpecular=min(reflectedLight.directSpecular*.45,vec3(.105,.125,.150));reflectedLight.indirectSpecular=min(reflectedLight.indirectSpecular,vec3(.42,.49,.57));"); }; stuff.customProgramCacheKey = () => `${key()}-blocks`; }
  const names = Object.keys(KINDS), held = [], meshOf = (shape, most, casts = false) => { const mesh = new InstancedMesh(shape, stuff, most); mesh.count = 0; mesh.frustumCulled = false; mesh.castShadow = casts; mesh.receiveShadow = casts; group.add(mesh); held.push(mesh, shape); return mesh; };
  const whole = Object.fromEntries(names.map((name) => [name, meshOf(KINDS[name](false).shapes[0], 90, true)])), large = Object.fromEntries(names.map((name) => [name, meshOf(parts(name), 5200)])), far = [0, 1, 2, 3, 4, 5].map((rank) => meshOf(block(rank), [9000, 9000, 5200, 2600, 1200, 1200][rank])), steps = meshOf(stepOf(), 420, true), great = meshOf(spire().shapes[0], 40);
  const put = new Matrix4(), own = new Matrix4(), x = V(), y = V(), z = V(), p = V(), q = V(), p3 = [0, 0, 0], tower = [0, 0, 0]; let back = null, down = 0, site = null, last = null, waits = 1, gone = false; marksReady().catch(() => {}).finally(() => { if (!gone) waits = 0; });
  const here = (face, a, b, out) => { spotOn(face, a, b, heights.radius, p3); return out.set(...p3).multiplyScalar(heights.radius).applyQuaternion(back).setY(out.y - down); };
  /** The place of block i, j as a matrix: its front to the avenue. (As the net is drawn in towards the corners of a face, so is what stands on it.) */
  const place = (face, i, j, u) => { const a = (i + 0.5) * PITCH, b = (j + 0.5) * PITCH, s = u > 0 ? 1 : -1; here(face, a, b, p); const wide = here(face, a, b + 50, x).sub(p).length() / 50; here(face, a + 50 * s, b, z).sub(p).divideScalar(50); y.copy(p); y.y += down; y.normalize(); x.crossVectors(y, z).normalize().multiplyScalar(wide); return put.makeBasis(x, y, z).setPosition(p); };
  const add = (mesh, matrix) => { if (mesh.count < mesh.instanceMatrix.count) { mesh.setMatrixAt(mesh.count, matrix); mesh.count += 1; } }, edge = (heights.radius * Math.PI) / 4 - PITCH * 0.6;
  // Where he is, as the net counts it: face, i, j and how far from the middle of that block.
  const cellOf = (px, pz) => { q.set(px, down, pz); q.y = Math.sqrt(Math.max(0, heights.radius ** 2 - px * px - pz * pz)); q.normalize().applyQuaternion(site.turn); faceAt(q.x, q.y, q.z, heights.radius, tower, true); return [tower[0], tower[1] / PITCH, tower[2] / PITCH]; };
  const solid = (px, pz, size) => { const [, a, b] = cellOf(px, pz), i = Math.floor(a), j = Math.floor(b), lot = lotOf(i, j, begin); if (lot.what === "tower") { const du = (a - i - 0.5 + lot.u) * PITCH, dv = (b - j - 0.5) * PITCH + (lot.v - TOWER) * PITCH, h = HALF + size; return Math.abs(du) < h && Math.abs(dv) < h ? { high: HIGH, du, dv, h, lot } : null; } if (lot.what !== "block") return null; const du = (a - i - 0.5) * PITCH, dv = (b - j - 0.5) * PITCH, h = BLOCK / 2 + size; return Math.abs(du) < h && Math.abs(dv) < h ? { high: STEP + Math.max(...standing(lot.rank, pickOf(lot)).map(([kind, , , tall]) => TALL[kind] * tall)), du, dv, h, lot } : null; };
  const pickOf = ({ u, v }) => (Math.abs(u) * 3 + Math.abs(v) * 5) % 7;
  return {
    group, get ready() { return waits === 0; },
    from(to) { ({ site } = to); back = site.turn.clone().invert(); down = site.radius; last = null; },
    /** He is at x, z, `over` metres up: what is drawn whole, in parts, and how far. */
    near(px, pz, over = 0) {
      if (last && Math.hypot(px - last.x, pz - last.z) < 90 && Math.abs(over - last.over) < 200 + over * 0.2) return false; last = { x: px, z: pz, over }; for (const mesh of held) if (mesh.isInstancedMesh) mesh.count = 0;
      const [face, a, b] = cellOf(px, pz), i0 = Math.floor(a), j0 = Math.floor(b), many = Math.ceil(SEEN / PITCH);
      for (let j = j0 - many; j <= j0 + many; j += 1) for (let i = i0 - many; i <= i0 + many; i += 1) {
        const off = Math.hypot(i + 0.5 - a, j + 0.5 - b) * PITCH; if (off > SEEN || Math.abs((i + 0.5) * PITCH) > edge || Math.abs((j + 0.5) * PITCH) > edge) continue; const lot = lotOf(i, j, begin); if (lot.what === "tower" && lot.heart) { add(great, place(face, i, j, 1)); continue; } if (lot.what !== "block") continue;
        place(face, i, j, lot.u); const away = Math.hypot(off, over); if (away > PARTS) { /* (Towards the edge of what is drawn they sink into the pattern of the ground.) */ add(far[lot.rank], own.makeScale(1, Math.max(0.02, 1 - smooth(SEEN * 0.62, SEEN, off)), 1).premultiply(put)); continue; } if (away < WHOLE * 1.6) add(steps, put); const to = away < WHOLE ? whole : large;
        for (const [kind, dx, dz, tall] of standing(lot.rank, pickOf(lot))) add(to[kind], own.makeScale(1, tall, 1).setPosition(dx, STEP, dz).premultiply(put));
      }
      for (const mesh of held) if (mesh.isInstancedMesh) mesh.instanceMatrix.needsUpdate = true; return true;
    },
    /** How high over the street anything stands at x, z; and where somebody `size` across can be who wants to be at x, z. */
    stands: (px, pz) => solid(px, pz, 0)?.high || 0,
    clear(px, pz, size) {
      const it = solid(px, pz, size); if (!it) return { x: px, z: pz };
      // (Out by the nearest side, along the net as it lies here.)
      const [face, a, b] = cellOf(px, pz), alongA = it.h - Math.abs(it.du) < it.h - Math.abs(it.dv), by = alongA ? (it.h - Math.abs(it.du) + 0.01) * Math.sign(it.du || 1) : (it.h - Math.abs(it.dv) + 0.01) * Math.sign(it.dv || 1), to = here(face, a * PITCH + (alongA ? by : 0), b * PITCH + (alongA ? 0 : by), p); return { x: to.x, z: to.z };
    },
    dispose() { gone = true; for (const one of held) one.dispose(); stuff.dispose(); },
  };
};
