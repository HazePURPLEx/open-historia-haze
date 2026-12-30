/*! Open Historia — ironthorn: a low black shrub, bent by the wind © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// For a world whose theme has `thorns` (runtime/space/age/worldThemes.js), 0 to 1: how thick it stands. Stiff black stems that all lean the way the wind goes, with small leathery leaves of a dark blood red at their ends. It grows in loose
// companies on level dust, most of all where a cliff gives shelter, and never on rock. Its shapes are worked out once; what stands where comes from strewn.js's squares, so it is the same each time.
import { BufferAttribute, BufferGeometry, Color, Group, InstancedMesh, Matrix4, MeshStandardMaterial, Quaternion, Vector3 } from "three";
import { cloudy, hash, step } from "../ground/land.js";
import { FAR, SKY } from "./air.js";
import { createField } from "./strewn.js";

const NEAR = 160, FAR_OFF = 900, SHAPES = 3, WIND = new Vector3(0.86, 0, 0.51), UP = new Vector3(0, 1, 0), V = (x = 0, y = 0, z = 0) => new Vector3(x, y, z);
/** One shrub, about a metre high. `fine`: with all its twigs and leaves; else only what is seen of it from a street away. `less`: the same shrub, twig for twig, with half the leaves, each larger, and straighter stems. */
const shrub = (seed, fine, less = false) => {
  let n = 0; const dice = () => hash(n += 1, seed, 811), at = [], normal = [], hue = [], index = [], BARK = new Color("#241815"), PALE = new Color("#4a332a"), LEAF = [new Color("#6e2018"), new Color("#8c3420"), new Color("#4c1712")], a = V(), b = V(), c = V();
  const put = (p, d, tint) => { at.push(p.x, p.y, p.z); normal.push(d.x, d.y, d.z); hue.push(tint.r, tint.g, tint.b); return at.length / 3 - 1; };
  const leaf = (p, way, long, none) => { const tint = LEAF[Math.floor(dice() * 3)], side = a.set(dice() - 0.5, dice() - 0.5, dice() - 0.5).cross(way).normalize().multiplyScalar(long * 0.3).clone(), tip = b.copy(way).multiplyScalar(long).add(p).clone(), mid = p.clone().lerp(tip, 0.5), face = c.copy(side).cross(way).normalize(); if (face.y < 0) face.negate(); if (none) return; const d = face.clone().lerp(UP, 0.4).lerp(p.clone().setY(p.y - 0.3).normalize(), 0.5).normalize(), i = put(p, d, tint), j = put(mid.clone().add(side), d, tint), k = put(tip, d, tint), l = put(mid.sub(side), d, tint); index.push(i, j, k, i, k, l); };
  const stem = (from, way, long, thick, deep) => {
    const parts = fine ? 4 : 2, sides = fine ? 4 : 3; let p = from.clone(), d = way.clone().normalize(), last = null;
    for (let m = 0; m <= parts; m += 1) {
      const t = m / parts, r = thick * (1 - 0.72 * t), x = V(d.y, -d.x, 0.3).cross(d).normalize(), y = x.clone().cross(d), ring = [], none = less && m % 2 === 1; for (let s = 0; s < sides; s += 1) { if (none || (less && s === 3)) { dice(); continue; } const turn = (s / (less ? 3 : sides)) * 6.283, o = x.clone().multiplyScalar(Math.cos(turn)).addScaledVector(y, Math.sin(turn)); ring.push(put(p.clone().addScaledVector(o, r), o, BARK.clone().lerp(PALE, 0.5 * dice()))); }
      if (!none) { if (last) for (let s = 0; s < ring.length; s += 1) { const q = (s + 1) % ring.length; index.push(last[s], ring[s], last[q], last[q], ring[s], ring[q]); } last = ring; }
      if (m === parts) break; if (m > 0 && deep < (fine ? 2 : 1)) for (let k = 0; k < 2; k += 1) stem(p, d.clone().add(V(dice() - 0.5, 0.35 * dice(), dice() - 0.5).multiplyScalar(1.7)), long * (0.34 + 0.24 * dice()), thick * 0.5, deep + 1);
      // (Every stem gives way to the wind, the more the nearer it is to its end.)
      if (deep > 0 || m > 1) for (let k = 0; k < (fine ? 5 : 2); k += 1) leaf(p.clone().addScaledVector(d, (long / parts) * dice()), d.clone().add(V(dice() - 0.5, dice() - 0.3, dice() - 0.5).multiplyScalar(1.6)).normalize(), (fine ? (less ? 0.068 : 0.05) : 0.11) * (0.7 + 0.6 * dice()), less && k % 2 === 1);
      p = p.clone().addScaledVector(d, long / parts); d.addScaledVector(WIND, 0.17 + 0.16 * t).add(V(dice() - 0.5, 0, dice() - 0.5).multiplyScalar(0.24)).normalize();
    }
  };
  for (let k = 0; k < 7; k += 1) { const turn = k * 2.4 + dice(), out = 0.35 + 0.6 * dice(); stem(V(Math.cos(turn) * 0.06, -0.06, Math.sin(turn) * 0.06), V(Math.cos(turn) * out, 1, Math.sin(turn) * out), 0.75 + 0.45 * dice(), 0.021, 0); }
  const shape = new BufferGeometry(); shape.setAttribute("position", new BufferAttribute(new Float32Array(at), 3)); shape.setAttribute("normal", new BufferAttribute(new Float32Array(normal), 3)); shape.setAttribute("color", new BufferAttribute(new Float32Array(hue), 3)); shape.setIndex(index); return shape;
};
const thornStuff = (all) => {
  const m = new MeshStandardMaterial({ roughness: 0.85, vertexColors: true, side: 2 });
  m.onBeforeCompile = (s) => {
    Object.assign(s.uniforms, all); s.vertexShader = s.vertexShader.replace("#include <common>", "#include <common>\nvarying vec3 vAt;uniform float seconds;").replace("#include <begin_vertex>", `#include <begin_vertex>\n{float k=instanceMatrix[3].x*.7+instanceMatrix[3].z*.9,h=max(0.,transformed.y);transformed.xz+=vec2(${WIND.x},${WIND.z})*h*h*(.035*sin(seconds*5.3+k)+.022*sin(seconds*13.+k*3.+position.x*4.));}`).replace("#include <project_vertex>", "#include <project_vertex>\nvAt=(modelMatrix*instanceMatrix*vec4(transformed,1.)).xyz;");
    s.fragmentShader = s.fragmentShader.replace("#include <common>", `#include <common>\nvarying vec3 vAt;uniform sampler2D grain;${SKY}${FAR}`).replace("#include <opaque_fragment>", "outgoingLight=seenFar(outgoingLight,vAt,cameraPosition);\n#include <opaque_fragment>");
  }; m.customProgramCacheKey = () => "ironthorn"; return m;
};
/** `all`: what the rest of the picture is drawn with (scene.js); `theme`. Put `group` in the scene, say whose ground it is with `from({ height, keepOff, seed })` and call `near(x, z)` before each picture. */
export const createThorns = (all, theme) => {
  const group = new Group(), stuff = thornStuff(all), kinds = Array.from({ length: SHAPES }, (_, n) => [shrub(n + 1, true), shrub(n + 1, true, true), shrub(n + 1, false)]), made = kinds.map(([fine, less, plain]) => [[fine, NEAR, true], [less, NEAR, true], [plain, FAR_OFF, false]].map(([shape, room, shade]) => { const mesh = new InstancedMesh(shape, stuff, room); mesh.castShadow = shade; mesh.receiveShadow = true; mesh.frustumCulled = false; mesh.count = 0; group.add(mesh); return mesh; })), put = new Matrix4(), turn = new Quaternion(), where = V(), big = V();
  let field = null, last = null, busy = true, hole = null;
  const draw = (x, z) => {
    const rows_ = [0, 1, 2].map(() => made.map(() => [])); for (const one of field.round(x, z)) if (!hole || Math.hypot(one.x - hole.x, one.z - hole.z) > hole.r + 1) { const off = Math.hypot(one.x - x, one.z - z); rows_[off < 15 ? 0 : off < 34 ? 1 : 2][one.kind].push(one); }
    made.forEach((pair, k) => pair.forEach((mesh, n) => { const rows = rows_[n][k].slice(0, n === 2 ? FAR_OFF : NEAR); mesh.count = rows.length; rows.forEach((one, i) => mesh.setMatrixAt(i, put.compose(where.set(one.x, one.y, one.z), turn.setFromAxisAngle(UP, one.turn), big.set(one.tall * one.wide, one.tall, one.tall * one.wide)))); mesh.instanceMatrix.needsUpdate = true; }));
  };
  return {
    group,
    from({ height, keepOff = () => 1e9, seed = 0 }) {
      last = null; busy = true; field = createField({ cell: 4.6, reach: 260, seed: 810 + (seed % 97), make(x, z, i, j) {
        const y = height(x, z), stands = step(0.5, 0.68, cloudy(x / 74 + seed * 0.71, z / 74, 81, 3)); if (hash(i, j, 812) > theme.thorns * (0.035 + 0.62 * stands) || keepOff(x, z) < 6) return null; if (Math.hypot(height(x + 1.5, z) - y, height(x, z + 1.5) - y) / 1.5 > 0.3) return null;
        // (All of them lean the same way, so each is turned only a little.)
        return { x, z, y: y - 0.03, tall: 0.45 + 1.15 * hash(i, j, 813) ** 2, wide: 0.9 + 0.5 * hash(i, j, 814), turn: (hash(i, j, 815) - 0.5) * 0.9, kind: Math.floor(hash(i, j, 816) * SHAPES) };
      } });
    },
    /** Where nothing may stand: { x, z, r } under his ship, or null. */
    hole(one) { if (Boolean(one) !== Boolean(hole) || (one && Math.hypot(one.x - hole.x, one.z - hole.z) > 1)) last = null; hole = one; },
    /** He is at x, z. `now`: everything at once. Says whether something new was set down. */
    near(x, z, now = false) { if (!field) return false; const was = busy; busy = !field.work(x, z, now ? Infinity : performance.now() + 1, () => performance.now()); if (!(now || !last || (was && !busy) || Math.hypot(x - last.x, z - last.z) > 5)) return false; last = { x, z }; draw(x, z); return true; },
    dispose() { for (const pair of made) for (const mesh of pair) mesh.dispose(); for (const pair of kinds) for (const shape of pair) shape.dispose(); stuff.dispose(); },
  };
};
