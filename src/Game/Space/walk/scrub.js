/*! Open Historia — what stands on the hard floor between dunes: heaps of banded sandstone, worn towers of it, and sagebrush © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// For a world whose theme has `scrub` (runtime/space/age/worldThemes.js), 0 to 1: how thick the sagebrush grows. Nothing of it stands on sand that moves, so all of it is on the level floor (open/dunes.js), and where a dune came close it stands half in it. The rocks are shapes with their own pictures, kept as those of
// life/wild are; a bush is six flat pictures of one bush, seen from three sides, set into each other. What stands where comes from strewn.js's squares, so it is the same each time.
import { BufferAttribute, BufferGeometry, DoubleSide, Group, InstancedMesh, Matrix4, MeshStandardMaterial, Quaternion, SRGBColorSpace, TextureLoader, Vector3 } from "three";
import { cloudy, hash, step } from "../ground/land.js";
import { bringThing } from "../life/wild/bring.js";
import { wildStuff } from "../life/wild/stuff.js";
import { FAR, SKY } from "./air.js";
import { createField } from "./strewn.js";

const V = (x = 0, y = 0, z = 0) => new Vector3(x, y, z), UP = V(0, 1, 0), BASE = `${import.meta.env?.BASE_URL || "/"}space-age/wild/`;
/** The rocks: how wide they are, from and to, in metres; one at most in a square so wide; how far off they are drawn; how many of the squares have one; how much of its width nobody walks through; how deep it is sunk in, in its own width. */
export const ROCKS = Object.freeze({
  sandstone: { wide: [2.2, 8], cell: 31, reach: 900, part: 0.5, solid: 0.4, sunk: 0.03 },
  mesa: { wide: [16, 44], cell: 380, reach: 5200, part: 0.5, solid: 0.42, sunk: 0.05 },
});
const BUSHES = 1500, SEEN = 210, FINE = [60, 320, 1e9], ROOM = [14, 60, 420];
const bushShape = () => {
  const at = [], normal = [], uv = [], index = []; for (let k = 0; k < 6; k += 1) { const a = (k * Math.PI) / 6, c = Math.cos(a), s = Math.sin(a), o = 0.13 * (k % 2 ? 1 : -1) * (1 + (k >> 1) * 0.5), n = at.length / 3; for (const [u, v] of [[-0.5, 0], [0.5, 0], [0.5, 1], [-0.5, 1]]) { at.push(u * 1.84 * c - s * o, v, u * 1.84 * s + c * o); normal.push(-s, 0, c); uv.push(k > 2 ? 0.5 - u : u + 0.5, ((k % 3) + 1 - v) / 3); } index.push(n, n + 1, n + 2, n, n + 2, n + 3); }
  const shape = new BufferGeometry(); for (const [name, rows, size] of [["position", at, 3], ["normal", normal, 3], ["uv", uv, 2]]) shape.setAttribute(name, new BufferAttribute(new Float32Array(rows), size)); shape.setIndex(index); return shape;
};
const picture = (file, colour) => { const map = new TextureLoader().load(`${BASE}${file}.webp`); map.flipY = false; map.anisotropy = 4; if (colour) map.colorSpace = SRGBColorSpace; return map; };
const bushStuff = (all, map, leans) => {
  const m = new MeshStandardMaterial({ map, alphaTest: 0.45, side: DoubleSide, roughness: 0.95 });
  m.onBeforeCompile = (s) => {
    Object.assign(s.uniforms, all, { leans: { value: leans } });
    s.vertexShader = s.vertexShader.replace("#include <common>", "#include <common>\nvarying vec3 vAt,vRight,vOut;varying float vUp,vLuck;uniform float seconds;").replace("#include <begin_vertex>", "#include <begin_vertex>\n{float k=instanceMatrix[3].x*.7+instanceMatrix[3].z*.9,h=max(0.,transformed.y);transformed.xz+=vec2(.86,.51)*h*h*(.03*sin(seconds*4.1+k)+.018*sin(seconds*11.+k*3.));vUp=h;vLuck=fract(k*.37);vOut=mat3(instanceMatrix)*normal;vRight=mat3(instanceMatrix)*vec3(normal.z,0.,-normal.x);}").replace("#include <project_vertex>", "#include <project_vertex>\nvAt=(modelMatrix*instanceMatrix*vec4(transformed,1.)).xyz;");
    s.fragmentShader = s.fragmentShader.replace("#include <common>", `#include <common>\nvarying vec3 vAt,vRight,vOut;varying float vUp,vLuck;uniform sampler2D grain,leans;${SKY}${FAR}`)
      // (Seen edge on a picture would be a line: it goes before that. And the smaller it is on the screen, the more of its thin twigs has to count.)
      .replace("#include <map_fragment>", "#include <map_fragment>\n{vec2 a=dFdx(vMapUv)*vec2(640.,1041.),b=dFdy(vMapUv)*vec2(640.,1041.);float l=.5*log2(max(max(dot(a,a),dot(b,b)),1.)),edge=abs(dot(normalize(vOut),normalize(cameraPosition-vAt)));diffuseColor.a=min(1.,diffuseColor.a*(1.+l*.22))*smoothstep(.16,.50,edge);diffuseColor.rgb*=mix(vec3(1.),vec3(1.12,1.,.84),vLuck*.8)*vec3(.80,.96,1.12)*mix(.60,1.15,smoothstep(0.,.55,vUp))*1.12;}")
      .replace("#include <normal_fragment_begin>", "vec3 way_=texture2D(leans,vMapUv).rgb*2.-1.,face_=normalize(vOut);if(dot(face_,cameraPosition-vAt)<0.)face_=-face_;vec3 normal=normalize((viewMatrix*vec4(normalize(vRight)*way_.x+vec3(0.,way_.y+.35,0.)+face_*max(.15,way_.z),0.)).xyz);vec3 nonPerturbedNormal=normal;float faceDirection=1.;")
      .replace("#include <opaque_fragment>", "outgoingLight-=reflectedLight.directSpecular*.9;outgoingLight=seenFar(outgoingLight,vAt,cameraPosition);\n#include <opaque_fragment>");
  }; m.customProgramCacheKey = () => "sagebrush"; return m;
};
/** `all`: what the rest of the picture is drawn with (scene.js); `theme`. Put `group` in the scene, say whose ground it is with `from({ height, floor, seed })` (`floor(x, z)`: how much of the hard floor is free of sand there, 0 to 1) and call `near(x, z)` before each picture. */
export const createScrub = (all, theme) => {
  const group = new Group(), night = { value: 0 }, shape = bushShape(), stuff = bushStuff(all, picture("sagebrush", true), picture("sagebrush-slopes", false)), bushes = new InstancedMesh(shape, stuff, BUSHES), kinds = {}, held = [shape, stuff, bushes]; bushes.frustumCulled = false; bushes.count = 0; bushes.castShadow = true; bushes.receiveShadow = true; group.add(bushes);
  const put = new Matrix4(), turn = new Quaternion(), where = V(), big = V(); let fields = null, last = null, busy = true, hole = null, gone = false, waits = Object.keys(ROCKS).length;
  for (const name of Object.keys(ROCKS)) bringThing(name).then((it) => { waits -= 1; if (gone) return; const its = wildStuff(all, it, { night, glows: 0 }), size = it.high.x - it.low.x; kinds[name] = { size, meshes: it.fine.map((one, n) => { const mesh = new InstancedMesh(one, its, ROOM[n]); mesh.castShadow = n < 2; mesh.receiveShadow = true; mesh.frustumCulled = false; mesh.count = 0; group.add(mesh); held.push(mesh); return mesh; }) }; held.push(its); last = null; }).catch((error) => { waits -= 1; console.warn("[scrub]", error); });
  const free = (one) => !hole || Math.hypot(one.x - hole.x, one.z - hole.z) > hole.r + (one.wide || 1);
  const draw = (x, z) => {
    const rows = fields.bushes.round(x, z).filter(free).slice(0, BUSHES); bushes.count = rows.length; rows.forEach((one, n) => bushes.setMatrixAt(n, put.compose(where.set(one.x, one.y, one.z), turn.setFromAxisAngle(UP, one.turn), big.set(one.tall * one.broad, one.tall, one.tall * one.broad)))); bushes.instanceMatrix.needsUpdate = true;
    for (const [name, { size, meshes }] of Object.entries(kinds)) { for (const mesh of meshes) mesh.count = 0; for (const one of fields[name].round(x, z)) { if (!free(one)) continue; const off = Math.hypot(one.x - x, one.z - z) / Math.max(1, one.wide / 6), mesh = meshes[off < FINE[0] ? 0 : off < FINE[1] ? 1 : 2]; if (mesh.count >= mesh.instanceMatrix.count) continue; const k = one.wide / size; mesh.setMatrixAt(mesh.count, put.compose(where.set(one.x, one.y, one.z), turn.setFromAxisAngle(UP, one.turn), big.set(k, k * one.high, k))); mesh.count += 1; } for (const mesh of meshes) mesh.instanceMatrix.needsUpdate = true; }
  };
  const near = (x, z) => (fields ? Object.keys(ROCKS).flatMap((name) => fields[name].round(x, z).filter((one) => Math.hypot(one.x - x, one.z - z) < one.wide)) : []);
  return {
    group, /** Whether its shapes have come. */ get ready() { return waits === 0; },
    from({ height, floor, seed = 0 }) {
      last = null; busy = true; const level = (x, z, y, by) => Math.max(Math.abs(height(x + by, z) - y), Math.abs(height(x, z + by) - y), Math.abs(height(x - by, z) - y), Math.abs(height(x, z - by) - y));
      fields = { bushes: createField({ cell: 3.4, reach: SEEN, seed: 830 + (seed % 97), make(x, z, i, j) {
        const stands = step(0.47, 0.66, cloudy(x / 58 + seed * 0.71, z / 58, 83, 3)); if (hash(i, j, 832) > theme.scrub * (0.05 + 0.6 * stands)) return null; const y = height(x, z); if (floor(x, z) < 0.35 || level(x, z, y, 1.5) > 0.7) return null;
        return { x, z, y: y - 0.05, tall: 0.35 + 0.95 * hash(i, j, 833) ** 1.6, broad: 0.85 + 0.45 * hash(i, j, 834), turn: hash(i, j, 835) * 6.283 };
      } }) };
      for (const [name, its] of Object.entries(ROCKS)) fields[name] = createField({ cell: its.cell, reach: its.reach, seed: 840 + (seed % 97) + its.cell, make(x, z, i, j) {
        if (hash(i, j, 842) > its.part) return null; const wide = its.wide[0] + (its.wide[1] - its.wide[0]) * hash(i, j, 843) ** 2.2, y = height(x, z); if (floor(x, z) < 0.5 || level(x, z, y, wide * 0.5) > wide * 0.12) return null;
        return { x, z, y: y - wide * its.sunk, wide, solid: wide * its.solid, high: 0.85 + 0.4 * hash(i, j, 844), turn: hash(i, j, 845) * 6.283 };
      } });
    },
    /** Where nothing may stand: { x, z, r } under his ship, or null. */
    hole(one) { if (Boolean(one) !== Boolean(hole) || (one && Math.hypot(one.x - hole.x, one.z - hole.z) > 1)) last = null; hole = one; },
    /** He is at x, z. `now`: everything at once. Says whether something new was set down. */
    near(x, z, now = false) { if (!fields) return false; const was = busy, until = now ? Infinity : performance.now() + 1; busy = false; for (const one of Object.values(fields)) if (!one.work(x, z, until, () => performance.now())) { busy = true; break; } if (!(now || !last || (was && !busy) || Math.hypot(x - last.x, z - last.z) > 7)) return false; last = { x, z }; draw(x, z); return true; },
    /** How high a rock stands over the ground at x, z; and where somebody `size` across can be who wants to be at x, z. */
    stands: (x, z) => near(x, z).reduce((high, one) => (Math.hypot(x - one.x, z - one.z) < one.solid + 6 ? Math.max(high, one.wide * 0.75) : high), 0),
    clear(x, z, size) { for (const one of near(x, z)) { const dx = x - one.x, dz = z - one.z, off = Math.hypot(dx, dz), least = one.solid + size; if (off < least) { const k = least / Math.max(off, 1e-6); return { x: one.x + dx * k, z: one.z + dz * k }; } } return { x, z }; },
    dispose() { gone = true; for (const one of held) one.dispose(); for (const map of [stuff.map]) map.dispose(); },
  };
};
