/*! Open Historia — black six-sided columns along a shore, where lava met the sea © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// For a world whose theme has `isle` (runtime/space/age/worldThemes.js). They stand in fields along the water, shoulder to shoulder like the pipes of an organ, highest in the middle of a field and lowest where the sea works on them. Each is one shape, put down many times. All of it is counted from where ships come down, metres east and south.
import { BufferAttribute, Color, CylinderGeometry, Group, InstancedBufferAttribute, InstancedMesh, Matrix4, MeshStandardMaterial, Vector3 } from "three";
import { hash } from "../ground/land.js";
import { cliffAt, TOP } from "../open/isle.js";
import { FAR, SKY } from "./air.js";

/** How far apart they stand, and how far from where a ship comes down none do. */
export const APART = 1.06, OPEN = 34;
const soft = (x, z, seed) => { const i = Math.floor(x), j = Math.floor(z), f = x - i, g = z - j, a = f * f * (3 - 2 * f), b = g * g * (3 - 2 * g), m = (p, q, t) => p + (q - p) * t; return m(m(hash(i, j, seed), hash(i + 1, j, seed), a), m(hash(i, j + 1, seed), hash(i + 1, j + 1, seed), a), b); };
const smooth = (from, to, v) => { const t = Math.max(0, Math.min(1, (v - from) / (to - from))); return t * t * (3 - 2 * t); };
/** All of them within `reach` of the landing place: { x, z, foot: how high the ground lies there, top, r, turn, luck }. `land(e, s)`: { high: over the water, out: from its edge, under 0 on land }. */
export const columnsOf = function* (land, reach = 230) {
  const rows = [], many = Math.ceil(reach / (APART * 0.866));
  for (let j = -many; j <= many; j += 1) { if (j % 40 === 0) yield; for (let i = -many; i <= many; i += 1) {
    const x = (i + (j & 1) * 0.5) * APART, z = j * APART * 0.866, off = Math.hypot(x, z); if (off > reach || off < OPEN) continue;
    // (Along a cliff they are the cliff: from its edge down to the sea, step by step. Elsewhere they stand in fields.)
    const cliff = cliffAt(x, z), field = soft(x / 23 + 40, z / 23 + 40, 91) * 0.72 + soft(x / 8 + 40, z / 8 + 40, 92) * 0.28; if (field < 0.56 && cliff < 0.25) continue; const { high, out } = land(x, z); if (out > 15 || out < -36) continue; const luck = hash(i, j, 93); let tall = 0;
    if (field >= 0.56) { const up = smooth(0.56, 0.78, field) * smooth(-36, -20, out) * smooth(OPEN, OPEN + 16, off); tall = 5.2 * up ** 1.25 * smooth(12, -9, out) + (luck - 0.42) * (0.25 + 0.9 * up); }
    if (cliff > 0.25 && out > -15) { const edge = out + 7 * (soft(x / 9 + 40, z / 9 + 40, 96) - 0.2) + 1.6 * luck, step = smooth(13, -9, edge); tall = Math.max(tall, (TOP - 0.3) * step ** 0.85 * cliff - hash(i, j, 97) * (0.3 + 3.4 * step * (1 - step)) - high); }
    if (tall < 0.14 || high + tall < 0.12) continue; // (What doesn't come out of the water isn't seen.)
    rows.push({ x, z, foot: high, top: high + tall, r: APART * (0.56 + 0.03 * hash(i, j, 94)), turn: (hash(i, j, 95) - 0.5) * 0.16, luck });
  } }
  return rows;
};
// (Nobody sees one from below.)
const withoutFoot = (shape) => { shape.clearGroups(); shape.setDrawRange(0, Infinity); for (const [name, its] of Object.entries(shape.attributes)) shape.setAttribute(name, new BufferAttribute(its.array.slice(0, 54 * its.itemSize), its.itemSize)); return shape; };
/** `all`: what the rest of the picture is drawn with. It is made a piece at a time. Put `group` where the landing place is, at the height of the sea. */
export const createColumns = function* (all, land) {
  const rows = yield* columnsOf(land); yield; const group = new Group(), shape = withoutFoot(new CylinderGeometry(1, 1, 1, 6, 1).toNonIndexed()); shape.computeVertexNormals(); shape.translate(0, -0.5, 0);
  const stuff = new MeshStandardMaterial({ color: new Color(0.115, 0.134, 0.156), roughness: 0.42, metalness: 0 });
  stuff.onBeforeCompile = (s) => {
    Object.assign(s.uniforms, all); s.vertexShader = s.vertexShader.replace("#include <common>", "#include <common>\nattribute vec2 its;varying vec3 vAt,vOut,vIn;varying vec2 vIts;").replace("#include <project_vertex>", "#include <project_vertex>\n{vec4 q=instanceMatrix*vec4(transformed,1.);vAt=(modelMatrix*q).xyz;vOut=normalize(mat3(modelMatrix)*mat3(instanceMatrix)*(objectNormal/vec3(dot(instanceMatrix[0].xyz,instanceMatrix[0].xyz),dot(instanceMatrix[1].xyz,instanceMatrix[1].xyz),dot(instanceMatrix[2].xyz,instanceMatrix[2].xyz))));vIn=vec3(transformed.xz,q.y);vIts=its;}");
    s.fragmentShader = s.fragmentShader.replace("#include <common>", `#include <common>\nuniform sampler2D grain;varying vec3 vAt,vOut,vIn;varying vec2 vIts;${SKY}${FAR}\nfloat wet_;vec3 lean_;`)
      .replace("#include <color_fragment>", `vec3 N=normalize(vOut);bool flat_=N.y>.7;vec2 g=flat_?vAt.xz:vec2(dot(vAt.xz,normalize(vec2(-N.z,N.x)+1e-5)),vAt.y);float a=texture2D(grain,g*.11+vIts.x).r,b=texture2D(grain,g*.43+vIts.x*3.).g,off=length(vAt-cameraPosition),near_=smoothstep(60.,8.,off);
        // (Splashed low down, and in the hollows of their heads; pale salt where it has dried.)
        wet_=smoothstep(3.4,.4,vIn.z)*.75+.55*smoothstep(.46,.62,a)*(flat_?1.:.4);wet_=clamp(wet_,0.,1.);float rim_=flat_?smoothstep(.70,1.,length(vIn.xy)):0.,band=flat_?0.:smoothstep(.42,.5,abs(fract(vAt.y*1.35+vIts.x*7.+.12*a)-.5));
        diffuseColor.rgb*=(.65+.75*vIts.x)*(.62+.75*a*.6+.75*b*.5*near_)*(1.-.24*band)*(1.+.7*rim_)*mix(1.,.62,wet_);diffuseColor.rgb+=vec3(.05,.055,.06)*smoothstep(.60,.72,b)*(1.-wet_)*.5;
        // (Where two stand side by side it is dark between them.)
        if(!flat_)diffuseColor.rgb*=mix(.30,1.,smoothstep(0.,1.6,vIn.z-vIts.y));
        lean_=vec3((texture2D(grain,g*.19).ba-.5)*(flat_?.34:.22)*mix(1.,.35,wet_),0.);`)
      .replace("#include <roughnessmap_fragment>", "float roughnessFactor=mix(.86,.34,wet_);").replace("#include <normal_fragment_maps>", "vec3 n_=normalize(N+(abs(N.y)>.7?vec3(lean_.x,0.,lean_.y):vec3(-N.z*lean_.x,lean_.y,N.x*lean_.x)));normal=normalize((viewMatrix*vec4(n_,0.)).xyz);")
      .replace("#include <opaque_fragment>", "{vec3 v_=normalize(vAt-cameraPosition),r_=reflect(v_,n_);float f_=.04+.96*pow(1.-clamp(-dot(v_,n_),0.,1.),5.);outgoingLight+=skyBare(vec3(r_.x,abs(r_.y),r_.z))*f_*wet_*1.4*smoothstep(-.25,.35,r_.y);}outgoingLight*=smoothstep(-1.3,.1,vIn.z);/* (Under water it is soon dark.) */outgoingLight=seenFar(outgoingLight,vAt,cameraPosition);\n#include <opaque_fragment>");
  }; stuff.customProgramCacheKey = () => "shore-columns";
  const mesh = new InstancedMesh(shape, stuff, rows.length), put = new Matrix4(), its = new Float32Array(rows.length * 2), size = new Vector3(), squares = new Map(), keyOf = (x, z) => `${Math.floor(x / 4)}/${Math.floor(z / 4)}`;
  rows.forEach((one, n) => { const tall = one.top - one.foot + 1.6; mesh.setMatrixAt(n, put.makeRotationY(one.turn).scale(size.set(one.r, tall, one.r)).setPosition(one.x, one.top, one.z)); its[n * 2] = one.luck; its[n * 2 + 1] = one.foot; const key = keyOf(one.x, one.z); if (!squares.has(key)) squares.set(key, []); squares.get(key).push(one); });
  shape.setAttribute("its", new InstancedBufferAttribute(its, 2)); mesh.frustumCulled = false; mesh.castShadow = mesh.receiveShadow = true; group.add(mesh);
  /** How high one stands over the ground at e, s; 0 where none does. */
  const stands = (e, s) => { let up = 0; for (let b = -1; b < 2; b += 1) for (let a = -1; a < 2; a += 1) for (const one of squares.get(keyOf(e + a * 4, s + b * 4)) || []) if (Math.hypot(one.x - e, one.z - s) < one.r) up = Math.max(up, one.top - one.foot); return up; };
  /** How far somebody `size` wide has to be moved, east and south, so that he stands in none of them; null where he does already. */
  const clear = (e, s, size) => { let x = e, z = s, moved = false; for (let n = 0; n < 4; n += 1) { let hit = false; for (let b = -1; b < 2; b += 1) for (let a = -1; a < 2; a += 1) for (const one of squares.get(keyOf(x + a * 4, z + b * 4)) || []) { if (one.top - one.foot < 0.45) continue; const dx = x - one.x, dz = z - one.z, d = Math.hypot(dx, dz) || 0.01, need = one.r + size; if (d < need - 0.001) { x = one.x + (dx / d) * need; z = one.z + (dz / d) * need; hit = moved = true; } } if (!hit) break; } return moved ? [x - e, z - s] : null; };
  return { group, rows, stands, clear, dispose() { shape.dispose(); stuff.dispose(); mesh.dispose(); } };
};
