/*! Open Historia — made worlds: somebody in a suit who walks, wades and swims, seen from outside © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// The suit people wear in our cities (public/space-age/suits) on the scene maker's bones, moved by rows of numbers: arms/gait.js on land, strokes.js in water. Nobody else of the scene maker's is fetched for it.
import { Bone, Group, Matrix4, Mesh, MeshDepthMaterial, MeshStandardMaterial, RGBADepthPacking, SkinnedMesh, SphereGeometry } from "three";
import { Body, BONES, PARENT, SIZE } from "../../../../SceneMaker/js/move/rig.js";
import { v3 } from "../../../../SceneMaker/js/move/math.js";
import { PeopleSkeleton, skinned } from "../../../../SceneMaker/js/people/skeleton.js";
import { between, buildOf, goes, strideOf } from "../../arms/gait.js";
import { shaped, stuffOf } from "../../human/shaped.js";
import { swims, wades } from "./strokes.js";
import { clamp, mix } from "./wade.js";
import { wetting } from "./wetting.js";

const to = v3(), HEAD = [0, 1.764, 0.03], LEFT_OFF = ["mast", "belt-things"], SOLE = 0.03, CARRIES = "spine02";
/** How thick each part of a suit is, for the rig, which keeps hands out of it. */
const RADII = Object.freeze({ upperarm01: 0.07, lowerarm01: 0.062, lowerarm02: 0.056, upperleg01: 0.10, lowerleg01: 0.075, lowerleg02: 0.07 }), TRUNK = Object.freeze({ root: 0.17, spine05: 0.16, spine04: 0.16, spine03: 0.17, spine02: 0.17, spine01: 0.15, neck02: 0.08, head: 0.12 });
/** `base`: where public/ is; `dust`: the colour of the ground there. Gives { group, step(dt, me, on), dispose() }; `me`: walk/walker.js's, or anything with x, y, z, turn, vx, vz, depth, swims, way, stroke; `on`: { rounds: of both feet so far, seconds }. */
export const createSwimmer = async ({ made, base, dust = "#8a5a42", luck = 0.5 }) => {
  const suit = await shaped(base, "suits/suit"), { shape, joints, bones: names, parts } = suit.near, head = (n) => joints[n].slice(0, 3), rest = Object.fromEntries(Object.entries(joints).map(([n, v]) => [n, { head: v.slice(0, 3), tail: v.slice(3, 6) }])), bones = {};
  for (const [k, n] of BONES.entries()) { const bone = bones[n] = new Bone(), from = PARENT[k] < 0 ? null : BONES[PARENT[k]], a = head(n), b = from ? head(from) : [0, 0, 0]; bone.position.set(a[0] - b[0], a[1] - b[1], a[2] - b[2]); if (from) bones[from].add(bone); }
  const list = names.map((n) => bones[n]), skeleton = new PeopleSkeleton(list, names.map((n) => new Matrix4().makeTranslation(...head(n).map((v) => -v)))), root = bones[BONES[0]], radii = { ...TRUNK, ...Object.fromEntries(Object.entries(RADII).flatMap(([n, r]) => ["L", "R"].map((s) => [`${n}.${s}`, r]))) }, body = new Body("him").attach({ rest, bones, radii }), build = buildOf(body);
  // (The bones stay at 0 and the whole of it is put where he is: far from 0 the numbers on the graphics card are too coarse for a hand.)
  const g = shape.clone(), order = []; for (const [name, from, many] of parts) if (!LEFT_OFF.includes(name)) for (let e = from; e < from + many; e += 1) order.push(shape.index.getX(e)); g.setIndex(order);
  const cloth = wetting(stuffOf(suit.near, { plate: "#c2c7cb", dust, worn: 0.35, bent: skinned }), made.all), shade = new MeshDepthMaterial({ depthPacking: RGBADepthPacking }); shade.onBeforeCompile = (s) => skinned(s); shade.customProgramCacheKey = () => "swimmer-shade";
  const group = new Group(), him = new SkinnedMesh(g, cloth); him.bindMode = "detached"; him.skeleton = skeleton; him.bindMatrix.identity(); him.bindMatrixInverse.identity(); him.frustumCulled = false; him.castShadow = him.receiveShadow = true; him.customDepthMaterial = shade; group.add(him);
  const glass = wetting(new MeshStandardMaterial({ color: "#15181b", roughness: 0.12, metalness: 0.75 }), made.all), pane = new SphereGeometry(1, 40, 28, Math.PI / 2 - 1.45, 2.9, Math.PI / 2 - 0.70, 1.5).scale(0.160, 0.188, 0.184).translate(...HEAD.map((v, k) => v - head(CARRIES)[k])), visor = new Mesh(pane, glass); visor.matrixAutoUpdate = false; visor.castShadow = visor.receiveShadow = true; visor.frustumCulled = false; group.add(visor); made.scene.add(group);
  const row = new Float64Array(SIZE), other = new Float64Array(SIZE), out = new Float64Array(SIZE); let afloat = 0, flat = 0, crawl = 0;
  const pose = (x) => { body.x.set(x); body.trunk(); for (let k = 0; k < 2; k += 1) { body.handGoal(to, k); body.arm(k, to); body.leg(k); } body.write(); root.updateMatrixWorld(true); visor.matrix.copy(bones[CARRIES].matrixWorld); skeleton.update(); };
  return {
    group,
    step(dt, me, { rounds = 0, seconds = 0 } = {}) {
      const speed = Math.hypot(me.vx, me.vz), ease = (k) => 1 - Math.exp(-dt * k); afloat = clamp(afloat + (me.swims ? dt : -dt) / 0.45); flat += ((me.swims && me.way !== "tread" ? 1 : 0) - flat) * ease(2.6); crawl = clamp(crawl + (me.way === "crawl" ? dt : -dt) / 0.5);
      if (afloat < 1) { goes(row, { speed, step: rounds, seconds, luck }, build); wades(row, { depth: me.depth, step: rounds, speed, seconds }); }
      if (afloat > 0) { const how = { stroke: me.stroke, flat, seconds, luck }; swims(out, { ...how, way: crawl >= 1 ? "crawl" : "breast" }, build); if (crawl > 0 && crawl < 1) { swims(other, { ...how, way: "crawl" }, build); between(out, out.slice(), other, crawl * crawl * (3 - 2 * crawl)); } if (afloat < 1) between(row, row.slice(), out, afloat * afloat * (3 - 2 * afloat)); }
      pose(afloat >= 1 ? out : row); group.position.set(me.x, me.y + mix(SOLE, 0, afloat), me.z); group.rotation.y = Math.PI - me.turn; group.updateMatrixWorld(true);
    },
    /** Where his hands and feet are in the world, { hands: [[x, y, z], …], feet }, as they were posed last. */
    ends() { const c = Math.cos(group.rotation.y), s = Math.sin(group.rotation.y), { x, y, z } = group.position, at = (p) => [x + p[0] * c + p[2] * s, y + p[1], z - p[0] * s + p[2] * c]; return { hands: body.palmAt.map(at), feet: body.ball.map(at) }; },
    dispose() { group.removeFromParent(); skeleton.dispose(); for (const one of [g, cloth, shade, glass, pane]) one.dispose(); suit.done(); },
  };
};
export { strideOf };
