/*! Open Historia — the weeping trees at the Velune's lake © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// For a world whose theme has `weepers` (runtime/space/age/worldThemes.js), 0 to 1: how thick they stand. Pale twisted trunks (wtrunk.bin, kept as the plants of life/wild are) with long strands of flowers hanging from them: six flat pictures, seen from three sides, set into each other round the trunk
// (scripts/space-age/velune/wisteria.py). They stand in groves on the level land; where he first comes down some stand along the shore, and nothing on the place itself. Of one far off the trunk is a plain post.
import { BufferAttribute, BufferGeometry, CylinderGeometry, DoubleSide, Group, InstancedMesh, Matrix4, MeshStandardMaterial, Quaternion, SRGBColorSpace, TextureLoader, Vector3 } from "three";
import { cloudy, hash, step } from "../ground/land.js";
import { bringThing } from "../life/wild/bring.js";
import { wildStuff } from "../life/wild/stuff.js";
import { FAR, SKY } from "./air.js";
import { createField } from "./strewn.js";

const V = (x = 0, y = 0, z = 0) => new Vector3(x, y, z), UP = V(0, 1, 0), DEG = Math.PI / 180, BASE = `${import.meta.env?.BASE_URL || "/"}space-age/wild/`;
const TREES = 900, SEEN = 1300, FINE = [26, 110], ROOM = [10, 90], CLEAR = 25, SOLID = 0.075;
/** Those along the shore where he first comes down: metres east and south of it, how high, how far turned. */
export const FIRST = Object.freeze([[-11, 27, 15, 0.6], [-39, -2, 13, 2.1], [-32, -17, 16, 4.0], [11, 36, 14, 1.2], [11, 57, 12, 3.3], [36, -22, 17, 5.1], [44, 8, 13, 0.2], [30, -46, 14, 1.7], [12, 52, 13, 2.8]].map(Object.freeze));
// (The two pictures as they lie on the trunk, in its own measure: from `low` to `high` over the ground, half as wide to each side.)
const LOW = 0.418, HIGH = 1.912, HALF = 0.56;
const crownShape = () => {
  const at = [], normal = [], uv = [], index = []; for (let k = 0; k < 6; k += 1) { const a = ((k >> 1) * Math.PI) / 3 + (k & 1) * 0.42, c = Math.cos(a), s = Math.sin(a), o = k & 1 ? -0.09 : 0.11, n = at.length / 3, back = k > 2; for (const [u, v] of [[-1, 0], [1, 0], [1, 1], [-1, 1]]) { const x = u * HALF - 0.05 * (back ? -1 : 1); at.push(x * c - s * o, LOW + (HIGH - LOW) * v, x * s + c * o); normal.push(-s, 0, c); uv.push((back ? -u : u) * 0.5 + 0.5, ((k & 1) + 1 - v) / 2); } index.push(n, n + 1, n + 2, n, n + 2, n + 3); }
  const shape = new BufferGeometry(); for (const [name, rows, size] of [["position", at, 3], ["normal", normal, 3], ["uv", uv, 2]]) shape.setAttribute(name, new BufferAttribute(new Float32Array(rows), size)); shape.setIndex(index); return shape;
};
const picture = (file, colour) => { const map = new TextureLoader().load(`${BASE}${file}.webp`); map.flipY = false; map.anisotropy = 4; if (colour) map.colorSpace = SRGBColorSpace; return map; };
const crownStuff = (all, map, leans) => {
  const m = new MeshStandardMaterial({ map, alphaTest: 0.42, side: DoubleSide, roughness: 0.95 });
  m.onBeforeCompile = (s) => {
    Object.assign(s.uniforms, all, { leans: { value: leans } });
    // (The longer a strand hangs, the more a breath of wind swings its end.)
    s.vertexShader = s.vertexShader.replace("#include <common>", "#include <common>\nvarying vec3 vAt,vRight,vOut;varying float vUp,vLuck;uniform float seconds;").replace("#include <begin_vertex>", `#include <begin_vertex>\n{float k=instanceMatrix[3].x*.31+instanceMatrix[3].z*.23,h=clamp((${HIGH.toFixed(3)}-transformed.y)/${(HIGH - LOW).toFixed(3)},0.,1.);transformed.xz+=h*h*(vec2(.022,.013)*sin(seconds*.62+k)+vec2(-.007,.011)*sin(seconds*1.43+k*2.7+position.x*3.));vUp=1.-h;vLuck=fract(k*1.7);vOut=mat3(instanceMatrix)*normal;vRight=mat3(instanceMatrix)*vec3(normal.z,0.,-normal.x);}`).replace("#include <project_vertex>", "#include <project_vertex>\nvAt=(modelMatrix*instanceMatrix*vec4(transformed,1.)).xyz;");
    s.fragmentShader = s.fragmentShader.replace("#include <common>", `#include <common>\nvarying vec3 vAt,vRight,vOut;varying float vUp,vLuck;uniform sampler2D grain,leans;${SKY}${FAR}`)
      .replace("#include <map_fragment>", "#include <map_fragment>\n{vec2 a=dFdx(vMapUv)*vec2(768.,2048.),b=dFdy(vMapUv)*vec2(768.,2048.);float l=.5*log2(max(max(dot(a,a),dot(b,b)),1.)),edge=abs(dot(normalize(vOut),normalize(cameraPosition-vAt)));diffuseColor.a=min(1.,diffuseColor.a*(1.+l*.20))*smoothstep(.14,.46,edge);diffuseColor.rgb*=mix(vec3(1.06,1.,.96),vec3(.90,.92,1.05),vLuck)*mix(1.35,1.,smoothstep(.72,1.,vUp));}")
      .replace("#include <normal_fragment_begin>", "vec3 way_=texture2D(leans,vMapUv).rgb*2.-1.,face_=normalize(vOut);if(dot(face_,cameraPosition-vAt)<0.)face_=-face_;vec3 normal=normalize((viewMatrix*vec4(normalize(vRight)*way_.x+vec3(0.,way_.y+.3,0.)+face_*max(.2,way_.z),0.)).xyz);vec3 nonPerturbedNormal=normal;float faceDirection=1.;")
      // (Petals let the low sun through.)
      .replace("#include <opaque_fragment>", "{float t=pow(max(0.,dot(normalize(vAt-cameraPosition),toSun)),4.);outgoingLight+=diffuseColor.rgb*(skyBare(normalize(vec3(vOut.x,.35,vOut.z)))*.62+vec3(1.,.56,.34)*1.1*t);outgoingLight-=reflectedLight.directSpecular*.9;}outgoingLight=seenFar(outgoingLight,vAt,cameraPosition);\n#include <opaque_fragment>");
  }; m.customProgramCacheKey = () => "weeper"; return m;
};
/** `all`: what the rest of the picture is drawn with (scene.js); `theme`. Put `group` in the scene, say whose ground it is with `from({ height, sea, seed, site })` and call `near(x, z)` before each picture. */
export const createWeepers = (all, theme) => {
  const group = new Group(), night = { value: 0 }, shape = crownShape(), stuff = crownStuff(all, picture("wisteria", true), picture("wisteria-slopes", false)), post = new CylinderGeometry(0.05, 0.085, 1.35, 5, 1, true).translate(0.02, 0.675, 0), plain = new MeshStandardMaterial({ color: "#b8a89c", roughness: 1 }), held = [shape, stuff, post, plain];
  plain.onBeforeCompile = (s) => { Object.assign(s.uniforms, all); s.vertexShader = s.vertexShader.replace("#include <common>", "#include <common>\nvarying vec3 vAt;").replace("#include <project_vertex>", "#include <project_vertex>\nvAt=(modelMatrix*instanceMatrix*vec4(transformed,1.)).xyz;"); s.fragmentShader = s.fragmentShader.replace("#include <common>", `#include <common>\nvarying vec3 vAt;${SKY}${FAR}`).replace("#include <opaque_fragment>", "outgoingLight=seenFar(outgoingLight,vAt,cameraPosition);\n#include <opaque_fragment>"); }; plain.customProgramCacheKey = () => "weeper-post";
  const mesh = (its, of, room, shade) => { const one = new InstancedMesh(its, of, room); one.frustumCulled = false; one.count = 0; one.castShadow = shade; one.receiveShadow = true; group.add(one); held.push(one); return one; }, crowns = mesh(shape, stuff, TREES, true), posts = mesh(post, plain, TREES, false); let trunks = [], waits = 1, gone = false;
  bringThing("wtrunk").then((it) => { waits = 0; if (gone) return; const its = wildStuff(all, it, { night, glows: 0, bark: 0.8 }); held.push(its); trunks = ROOM.map((room, n) => mesh(it.fine[n], its, room, n < 1)); last = null; }).catch((error) => { waits = 0; console.warn("[weepers]", error); });
  const put = new Matrix4(), turn = new Quaternion(), where = V(), big = V(); let field = null, first = [], last = null, busy = true, hole = null;
  const free = (one) => !hole || Math.hypot(one.x - hole.x, one.z - hole.z) > hole.r + 4, round = (x, z, far) => [...first.filter((one) => Math.hypot(one.x - x, one.z - z) < far), ...(field ? field.round(x, z, far) : [])];
  const draw = (x, z) => {
    for (const one of [crowns, posts, ...trunks]) one.count = 0;
    for (const one of round(x, z, SEEN)) { if (!free(one) || crowns.count >= TREES) continue; const off = Math.hypot(one.x - x, one.z - z), k = one.tall / HIGH; put.compose(where.set(one.x, one.y, one.z), turn.setFromAxisAngle(UP, one.turn), big.set(k * one.broad, k, k * one.broad)); crowns.setMatrixAt(crowns.count, put); crowns.count += 1; const n = off < FINE[0] ? 0 : off < FINE[1] ? 1 : 2, its = trunks[n]?.count < ROOM[n] ? trunks[n] : posts; its.setMatrixAt(its.count, put); its.count += 1; }
    for (const one of [crowns, posts, ...trunks]) one.instanceMatrix.needsUpdate = true;
  };
  const close = (x, z) => round(x, z, 12);
  return {
    group, /** Whether its shapes have come. */ get ready() { return waits === 0; },
    from({ height, sea, seed = 0, site }) {
      last = null; busy = true; const { float: at, mere } = theme, la = at.lat * DEG, lo = at.lng * DEG, back = site.turn.clone().invert(), up = V(Math.cos(la) * Math.sin(lo), Math.sin(la), Math.cos(la) * Math.cos(lo)).applyQuaternion(back), east = V(Math.cos(lo), 0, -Math.sin(lo)).applyQuaternion(back), south = V().crossVectors(east, up), here = up.clone().multiplyScalar(site.radius).addScaledVector(east, mere.shore[0]).addScaledVector(south, mere.shore[1]), seen = up.y > 0.9 && Math.hypot(here.x, here.z) < 40000;
      const stands = (x, z, tall) => { const y = height(x, z), by = 1.6; if (y - sea(x, z) < 0.3 || Math.max(Math.abs(height(x + by, z) - y), Math.abs(height(x - by, z) - y), Math.abs(height(x, z + by) - y), Math.abs(height(x, z - by) - y)) > 0.7) return null; return y - 0.02 * tall; };
      first = seen ? FIRST.flatMap(([e, s, tall, by]) => { const p = here.clone().addScaledVector(east, e).addScaledVector(south, s), y = stands(p.x, p.z, tall); return y === null ? [] : [{ x: p.x, z: p.z, y, tall, broad: 1.15, turn: by }]; }) : [];
      field = createField({ cell: 21, reach: SEEN, seed: 860 + (seed % 97), make(x, z, i, j) {
        const grove = step(0.50, 0.66, cloudy(x / 170 + seed * 0.37, z / 170, 87, 3)); if (hash(i, j, 862) > theme.weepers * (0.03 + 0.95 * grove) || (seen && Math.hypot(x - here.x, z - here.z) < CLEAR + 45)) return null; const tall = 8 + 10 * hash(i, j, 863) ** 1.3, y = stands(x, z, tall); if (y === null) return null;
        return { x, z, y, tall, broad: 0.95 + 0.4 * hash(i, j, 864), turn: hash(i, j, 865) * 6.283 };
      } });
    },
    /** How far x, z is from the trees along the shore where he first comes down: no boulder lies between them. */
    off: (x, z) => first.reduce((least, one) => Math.min(least, Math.hypot(x - one.x, z - one.z) - one.tall * SOLID), 1e9),
    /** Where nothing may stand: { x, z, r } under his ship, or null. */
    hole(one) { if (Boolean(one) !== Boolean(hole) || (one && Math.hypot(one.x - hole.x, one.z - hole.z) > 1)) last = null; hole = one; },
    /** He is at x, z. `now`: everything at once. Says whether something new was set down. */
    near(x, z, now = false) { if (!field) return false; const was = busy, until = now ? Infinity : performance.now() + 1; busy = !field.work(x, z, until, () => performance.now()); if (!(now || !last || (was && !busy) || Math.hypot(x - last.x, z - last.z) > 6)) return false; last = { x, z }; draw(x, z); return true; },
    /** How high a tree stands over the ground at x, z; and where somebody `size` across can be who wants to be at x, z. */
    stands: (x, z) => close(x, z).reduce((high, one) => (Math.hypot(x - one.x, z - one.z) < one.tall * 0.35 ? Math.max(high, one.tall) : high), 0),
    clear(x, z, size) { for (const one of close(x, z)) { const dx = x - one.x, dz = z - one.z, off = Math.hypot(dx, dz), least = one.tall * SOLID + size; if (off < least) { const k = least / Math.max(off, 1e-6); return { x: one.x + dx * k, z: one.z + dz * k }; } } return { x, z }; },
    dispose() { gone = true; for (const one of held) one.dispose(); stuff.map.dispose(); },
  };
};
