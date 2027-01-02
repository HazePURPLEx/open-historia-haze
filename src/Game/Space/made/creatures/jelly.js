/*! Open Historia — creatures: a jelly that hops © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// A lump one sees into, with what floats in it: a core, bubbles, grit; it has no eyes. It has no legs: it gathers itself, leaps, is long in the air and flat when it lands, and wobbles till it stands still. grow.js and body.js hand over to this when a description has `jelly`, so it is used as every other creature is.
import { BackSide, Bone, FrontSide, Group, MeshStandardMaterial, Skeleton, SkinnedMesh, Vector3 } from "three";
import { clamp } from "./skinned.js";

const G = 9.8;
/** What the lump is drawn with: thin and clear where one looks straight into it, dense and bright at its rim. `inner`: its far wall. */
export const jellyCoat = (C, shared, inner = false) => {
  const m = new MeshStandardMaterial({ transparent: true, depthWrite: false, side: inner ? BackSide : FrontSide, metalness: 0, roughness: 0.07 }); const own = { jDeep: { value: new Vector3(...C.side) }, jRim: { value: new Vector3(...C.belly) }, jGlow: { value: new Vector3(...C.glow).multiplyScalar(C.glows ? 0.5 : 0) }, jTime: shared.seconds, jSun: shared.toSun, jLit: shared.sunlit };
  m.onBeforeCompile = (s) => { Object.assign(s.uniforms, own);
    s.vertexShader = s.vertexShader.replace("#include <common>", "#include <common>\nvarying vec3 jRest;").replace("#include <begin_vertex>", "#include <begin_vertex>\njRest=position;");
    s.fragmentShader = s.fragmentShader.replace("#include <common>", "#include <common>\nuniform vec3 jDeep,jRim,jGlow,jSun,jLit;uniform float jTime;varying vec3 jRest;")
      .replace("#include <normal_fragment_maps>", "{vec3 q=jRest*9.;normal=normalize(normal+.055*vec3(sin(q.y*1.7+q.x+jTime*1.3),sin(q.z*1.9+q.x*.7-jTime*1.1),sin(q.x*1.6+q.y+jTime*.9)));}")
      .replace("#include <color_fragment>", `vec3 jN=normalize(vNormal)*${inner ? "-1." : "1."},jV=normalize(vViewPosition);float jF=1.-clamp(abs(dot(jN,jV)),0.,1.),jE=jF*jF*jF,jA=${inner ? ".34+.30*jE" : "mix(.34,.93,smoothstep(.15,1.,jF))"};vec3 jS=normalize((viewMatrix*vec4(jSun,0.)).xyz),jR=(vec4(reflect(-jV,jN),0.)*viewMatrix).xyz;
/* (What shines on its wet skin: the sun as a small sharp spot, the sky as a soft window, and those are not seen through.) */
float jG=${inner ? "0." : "pow(max(0.,dot(jN,normalize(jV+jS))),260.)*1.6+smoothstep(.62,.95,jR.y)*.20"};jA=min(1.,jA+jG);diffuseColor=vec4(mix(jDeep,jRim,jE),jA);`)
      // (The light goes through it and gathers on the side away from the sun.)
      .replace("#include <emissivemap_fragment>", `{vec3 sun=normalize((viewMatrix*vec4(jSun,0.)).xyz);float through=pow(clamp(dot(-sun,jN)*.5+.55,0.,1.),2.);totalEmissiveRadiance+=jG*jLit;totalEmissiveRadiance+=mix(jDeep,jRim,.55)*jLit*(.10+.30*through)+jGlow*(.10+.25*(1.-jF))*${inner ? "1." : ".6"};}`); };
  m.customProgramCacheKey = () => `jelly${inner}`; return m;
};
/** One of them, as createBody gives: but `moves()` says how much of its way it makes just now: nothing on the ground, all of it in the air. `of`: body.js's kind, `shade`: the shade under it. */
export const createJelly = (of, shade) => {
  const object = new Group(), all = new Group(), bones = of.bones.map((row, n) => { const b = new Bone(); b.name = row.name; b.position.set(0, row.at[1] - (n ? of.bones[n - 1].at[1] : 0), 0); return b; }), high = of.size.high; bones[0].add(bones[1]); bones[1].add(bones[2]); all.add(bones[0]); object.add(all, shade.mesh); object.updateMatrixWorld(true); const skeleton = new Skeleton(bones); let now = -1;
  const meshes = of.shapes.map((shape, n) => [[of.coat, shape, true], [of.walls[0], of.skins[n], false], [of.walls[1], of.skins[n], false]].map(([coat, g, core], k) => { const mesh = new SkinnedMesh(g, coat); mesh.renderOrder = k; mesh.castShadow = k === 2; mesh.receiveShadow = core; mesh.visible = false; mesh.boundingSphere = shape.boundingSphere; all.add(mesh); mesh.bind(skeleton, mesh.matrixWorld.identity()); return mesh; }));
  const fine = (metres) => { const to = metres < high * 7 + 3 ? 0 : metres < high * 22 + 10 ? 1 : 2; if (to !== now) { for (const mesh of meshes[now] || []) mesh.visible = false; for (const mesh of meshes[to]) mesh.visible = true; now = to; } }; fine(0);
  const slow = Math.min(1.8, Math.max(0.35, 0.6 / high)); // (A big one wobbles slowly.)
  // (Where it stays it hops too, lower and now and then.) Its springs: how flat it is, and how far its top hangs behind, ahead (z) and to the side (x).
  let flat = 1, quick = 0, lag = [0, 0], runs = [0, 0], part = "rest", left = Math.random() * 0.6, air = 0, whole = 0, stays = false, time = Math.random() * 50, moved = 0, was = 0;
  return { object, kind: of.kind, size: of.size, fine, moves: () => moved,
    pose(dt, { speed = 0, turn = 0, floor = null, jaw = 0 } = {}) {
      time += dt; const goes = Math.abs(speed) > 0.06 || Math.abs(turn) > 0.25, flies = Math.min(1.1, Math.max(0.38, 0.60 * Math.sqrt(high / 0.5) * (0.85 + 0.25 * Math.abs(speed)))) * (goes ? 1 : 0.72), gather = 0.20, rests = 0.30; left -= dt; let to = 1 + 0.022 * Math.sin(time * 2.1), lift = 0;
      if (part === "rest" && (left <= 0 || (goes && stays))) { part = "gather"; left = gather; stays = false; } else if (part === "gather" && left <= 0) { part = "air"; air = 0; whole = flies; quick = 4.5; runs[1] -= 2.2 * Math.min(1, Math.abs(speed)); } else if (part === "air") { air += dt; if (air >= whole) { part = "rest"; stays = !goes; left = goes ? rests * (0.7 + 0.6 * Math.random()) : 0.8 + 2.4 * Math.random(); quick = -6.5; runs[1] += 2.6 * Math.min(1, Math.abs(speed)); runs[0] += (Math.random() - 0.5) * 1.5; } }
      if (part === "gather") to = 0.70; else if (part === "air") { const t = air / whole; lift = 0.5 * G * 0.75 * whole * whole * t * (1 - t); to = 1.10 + 0.16 * Math.abs(1 - 2 * t); } to += 0.12 * jaw;
      moved = part === "air" ? (whole + gather + rests) / whole : 0; quick += ((to - flat) * 190 * slow - quick * 9 * Math.sqrt(slow)) * dt; flat = clamp(flat + quick * dt, 0.58, 1.45);
      const bend = (speed * (moved ? 1 : 0) - was) * 0.35; was = speed * (moved ? 1 : 0); runs[1] -= bend * 3; runs[0] += -turn * dt * 2.2; for (const k of [0, 1]) { runs[k] += (-lag[k] * 120 * slow - runs[k] * 5.5 * Math.sqrt(slow)) * dt; lag[k] = clamp(lag[k] + runs[k] * dt, -0.5, 0.5); }
      const wide = 1 / Math.sqrt(flat), ripple = 0.5 * (flat - 1); all.position.y = lift; bones[0].scale.set(wide, flat, wide); for (const [n, k] of [[1, 0.45], [2, 0.6]]) { bones[n].position.x = lag[0] * high * k; bones[n].position.z = lag[1] * high * k; bones[n].rotation.set(lag[1] * 0.35, 0, -lag[0] * 0.35); } const q = 1 - ripple * 0.35 + 0.012 * Math.sin(time * 2.9); bones[1].scale.set(q, 1, q);
      if (now < 2 && floor) { object.updateWorldMatrix(true, false); { /* (It lies along the slope it stands on.) */ const e = object.matrixWorld.elements, d = of.size.long * 0.3, over = (k) => { const x = e[k], z = e[k + 2], n = Math.hypot(x, z) || 1; return Math.atan((floor(e[12] + x / n * d, e[14] + z / n * d) - floor(e[12] - x / n * d, e[14] - z / n * d)) / (2 * d)); }, soon = 1 - Math.exp(-9 * dt); all.rotation.x += (-over(8) - all.rotation.x) * soon; all.rotation.z += (over(0) - all.rotation.z) * soon; } shade.mesh.scale.setScalar(Math.max(0.45, wide * (1 - lift * 0.5))); shade.lay(object, floor); }
    },
    fresh() { part = "rest"; lag = [0, 0]; runs = [0, 0]; flat = 1; quick = 0; }, dispose() { skeleton.dispose(); shade.mesh.geometry.dispose(); object.removeFromParent(); } };
};
