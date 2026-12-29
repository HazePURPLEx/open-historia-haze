/*! Open Historia — cubes of salt that grow out of brine © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// For a world whose theme has `brine` (runtime/space/age/worldThemes.js). Where brine dries up its salt grows in cubes, one through the other, from the size of a thumb to that of a chest. They stand in patches, in the pans and along
// them; what stands under the brine is as rose as the brine over it is deep (open/brine.js), and what stands out of it is white.
import { BufferAttribute, BufferGeometry, Group, InstancedMesh, Matrix4, MeshStandardMaterial, Quaternion, Vector3 } from "three";
import { cloudy, hash, step } from "../ground/land.js";
import { FAR, SKY } from "./air.js";
import { createField } from "./strewn.js";

/** How many shapes there are, and how many of each are drawn at most. */
export const SHAPES = 4, ROOM = 900;
const V = (x = 0, y = 0, z = 0) => new Vector3(x, y, z), UP = V(0, 1, 0);
/** One heap, about one wide: cubes that grew through each other, most of them the same way round. */
const heap = (seed) => {
  const at = [], normal = [], tone = []; let n = 0; const dice = () => hash(n += 1, seed, 77), turn = new Quaternion(), p = V(), d = V();
  for (let k = 0; k < 11; k += 1) {
    const out = k ? 0.12 + 0.42 * dice() : 0, way = dice() * 6.283, half = (k ? 0.07 + 0.12 * dice() : 0.24) * (1.1 - out * 0.7), middle = V(Math.cos(way) * out, half * (0.25 + 0.7 * dice()), Math.sin(way) * out), lean = k % 3 === 2 ? 0.7 : 0.12, own = 0.86 + 0.14 * dice(); turn.setFromAxisAngle(d.set(dice() - 0.5, 0.35 * dice(), dice() - 0.5).normalize(), lean * (0.4 + dice()));
    for (const [x, y, z] of [[1, 0, 0], [-1, 0, 0], [0, 1, 0], [0, 0, 1], [0, 0, -1]]) { const u = V(y, z, x), v = V(z, x, y), a = V(x, y, z), corner = (s, t) => p.copy(a).addScaledVector(u, s).addScaledVector(v, t).multiplyScalar(half).applyQuaternion(turn).add(middle).clone(), four = [corner(-1, -1), corner(1, -1), corner(1, 1), corner(-1, 1)]; const flip = V().crossVectors(four[1].clone().sub(four[0]), four[2].clone().sub(four[0])).dot(d.copy(a).applyQuaternion(turn)) < 0; for (const i of flip ? [0, 2, 1, 0, 3, 2] : [0, 1, 2, 0, 2, 3]) { at.push(four[i].x, four[i].y, four[i].z); normal.push(d.x, d.y, d.z); tone.push(own * (0.62 + 0.38 * step(-0.02, 0.22, four[i].y))); } }
  }
  const shape = new BufferGeometry(); shape.setAttribute("position", new BufferAttribute(new Float32Array(at), 3)); shape.setAttribute("normal", new BufferAttribute(new Float32Array(normal), 3)); shape.setAttribute("tone", new BufferAttribute(new Float32Array(tone), 1)); return shape;
};
/** `level`: { value: how high the brine stands where he is }. */
const cubeStuff = (all, level) => {
  const m = new MeshStandardMaterial({ roughness: 0.32, metalness: 0 });
  m.onBeforeCompile = (s) => {
    Object.assign(s.uniforms, all, { level }); s.vertexShader = s.vertexShader.replace("#include <common>", "#include <common>\nattribute float tone;varying float vTone;varying vec3 vAt,vHere;").replace("#include <project_vertex>", "#include <project_vertex>\nvTone=tone;vHere=position;vAt=(modelMatrix*instanceMatrix*vec4(transformed,1.)).xyz;");
    s.fragmentShader = s.fragmentShader.replace("#include <common>", `#include <common>\nvarying float vTone;varying vec3 vAt,vHere;uniform float level;uniform sampler2D grain;${SKY}${FAR}`)
      .replace("#include <color_fragment>", `float deep_=max(0.,level-vAt.y),cloud_=texture2D(grain,vHere.xz*.7+vHere.y*.9).r;vec3 to_=normalize(vAt-cameraPosition);diffuseColor.rgb=mix(vec3(.80,.77,.75),vec3(.95,.935,.92),smoothstep(.35,.65,cloud_))*vTone*(.80+.40*texture2D(grain,vHere.xz*2.7+vHere.y*3.1+vTone).g);
        // (Just over the brine it is stained by it.)
        diffuseColor.rgb=mix(diffuseColor.rgb,diffuseColor.rgb*vec3(1.,.74,.74),.7*smoothstep(.05,.0,vAt.y-level));diffuseColor.rgb*=exp(-vec3(.26,1.36,.80)*deep_*1.15);`)
      .replace("#include <lights_fragment_end>", "#include <lights_fragment_end>\nreflectedLight.directSpecular*=step(level,vAt.y);reflectedLight.indirectSpecular*=step(level,vAt.y);")
      .replace("#include <opaque_fragment>", `outgoingLight+=diffuseColor.rgb*mix(sunTint,vec3(.92,.80,.88),.75*step(vAt.y,level))*(mix(.60,1.10,step(vAt.y,level))*exp(-max(toSun.y,0.)*3.)*smoothstep(-.06,.10,toSun.y))*(.7+.9*pow(max(dot(to_,toSun),0.),3.));outgoingLight=seenFar(outgoingLight,vAt,cameraPosition);\n#include <opaque_fragment>`);
  }; m.customProgramCacheKey = () => "salt-cubes"; return m;
};
/** `all`: what the rest of the picture is drawn with (scene.js). Put `group` in the scene, say whose ground it is with `from({ height, sea, keepOff, seed })` and call `near(x, z)` before each picture: as with the thorns of thorn.js. */
export const createCubes = (all) => {
  const group = new Group(), level = { value: 0 }, stuff = cubeStuff(all, level), shapes = Array.from({ length: SHAPES }, (_, k) => heap(k + 1)), made = shapes.map((shape) => { const mesh = new InstancedMesh(shape, stuff, ROOM); mesh.castShadow = false; mesh.receiveShadow = true; mesh.frustumCulled = false; mesh.count = 0; group.add(mesh); return mesh; }), put = new Matrix4(), turn = new Quaternion(), where = V(), big = V();
  let fields = [], sea = () => 0, last = null, busy = true, hole = null;
  const draw = (x, z) => {
    level.value = sea(x, z); const rows = made.map(() => []); for (const field of fields) for (const one of field.round(x, z)) if (!hole || Math.hypot(one.x - hole.x, one.z - hole.z) > hole.r + 0.3) rows[one.kind].push(one);
    made.forEach((mesh, k) => { mesh.count = Math.min(ROOM, rows[k].length); for (let n = 0; n < mesh.count; n += 1) { const one = rows[k][n]; mesh.setMatrixAt(n, put.compose(where.set(one.x, one.y, one.z), turn.setFromAxisAngle(UP, one.turn), big.set(one.size, one.size * one.tall, one.size))); } mesh.instanceMatrix.needsUpdate = true; });
  };
  return {
    group,
    from({ height, sea: its = 0, keepOff = () => 1e9, seed = 0 }) {
      last = null; busy = true; sea = typeof its === "function" ? its : () => its; const a = (seed % 977) * 0.37;
      // (They stand where the brine is a hand or two deep, and on the first steps of the shore.)
      const row = (salt, share, sizeOf) => (x, z, i, j) => {
        const patch = step(0.44, 0.60, cloudy(x / 5.5 + a, z / 5.5, 91, 3)) * (0.25 + 0.75 * step(0.42, 0.60, cloudy(x / 60 + a, z / 60, 92, 2))); if (hash(i, j, salt) > share * patch || keepOff(x, z) < 8) return null; const y = height(x, z), over = y - sea(x, z); if (over < -0.42 || over > 0.32) return null;
        const size = sizeOf(hash(i, j, salt + 1)) * (over > 0.1 ? 0.6 : 1); return { x, z, y: y - size * 0.06, size, tall: 0.75 + 0.5 * hash(i, j, salt + 2), turn: hash(i, j, salt + 3) * 6.283, kind: Math.floor(hash(i, j, salt + 4) * SHAPES) };
      };
      fields = [createField({ cell: 0.42, reach: 15, seed: 820, make: row(821, 0.85, (l) => 0.10 + 0.26 * l * l) }), createField({ cell: 1.7, reach: 55, seed: 830, make: row(831, 0.55, (l) => 0.28 + 0.42 * l ** 4) })];
    },
    /** Where nothing may stand: { x, z, r } under his ship, or null. */
    hole(one) { if (Boolean(one) !== Boolean(hole) || (one && Math.hypot(one.x - hole.x, one.z - hole.z) > 1)) last = null; hole = one; },
    /** He is at x, z. `now`: everything at once. Says whether something new was set down. */
    near(x, z, now = false) { const was = busy; busy = !fields.every((field) => field.work(x, z, now ? Infinity : performance.now() + 1.5, () => performance.now())); if (!(now || !last || (was && !busy) || Math.hypot(x - last.x, z - last.z) > 2.5)) return false; last = { x, z }; draw(x, z); return true; },
    dispose() { for (const mesh of made) mesh.dispose(); for (const shape of shapes) shape.dispose(); stuff.dispose(); },
  };
};
