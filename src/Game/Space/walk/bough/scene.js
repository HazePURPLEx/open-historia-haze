/*! Open Historia — the town of the green Liss in the branches, drawn to walk through © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// Opened by Game/Space/cities/. It gives what ../scene.js createWalk gives. Under the crowns it is never bright: `hourAt` goes from a gold afternoon to a night of small lamps.
import { AmbientLight, Color, DirectionalLight, DoubleSide, FrontSide, Matrix4, Mesh, MeshDepthMaterial, PCFShadowMap, PerspectiveCamera, PlaneGeometry, RGBADepthPacking, Scene, ShaderChunk, Vector3, WebGLRenderer } from "three";
import { breath, inSteps } from "../breath.js";
import { hash } from "../../ground/land.js";
import { lookOf } from "../../talk/night.js";
import { airOf } from "../air.js";
import { createCrowd } from "../deep/crowd.js";
import { createAround } from "../around.js";
import { createFinish } from "../finish.js";
import { builder } from "../shapes.js";
import { railed } from "../rails.js";
import { createSolid } from "../solid.js";
import { createGrain, createStuff } from "../stuff.js";
import { beamsOver, createBeyond, createShine } from "./light.js";
import { barkOf, HUES, WOODEN } from "./look.js";
import { galleries, greatTree, house, plant, spray, sprout, townSteps, tress } from "./parts.js";
import { groundOf, GROUND, HOUSES, WOOD } from "./plan.js";

const put = ({ x, y = 0, z, turn, s = 1 }) => new Matrix4().makeRotationY(-turn).scale(new Vector3(s, s, s)).setPosition(x, y, z), moved = (one, { x, y = 0, z, turn, s = 1 }) => { const c = Math.cos(-turn) * s, e = Math.sin(-turn) * s; return [x + one[0] * c + one[2] * e, y + one[1] * s, z - one[0] * e + one[2] * c]; }, lit = (light, one) => { const [x, y, z] = moved([light.x, light.y, light.z], one); return { ...light, x, y, z }; };
/** `sun`: which way the light comes from, in degrees round from the north, and how high it stands. */
export const createGreen = async ({ canvas, samples = 4, sun = [318, 34] }) => {
  const renderer = new WebGLRenderer({ canvas, antialias: false, powerPreference: "high-performance", preserveDrawingBuffer: true }); renderer.shadowMap.enabled = true; renderer.shadowMap.type = PCFShadowMap; renderer.shadowMap.autoUpdate = false; renderer.info.autoReset = false;
  const scene = new Scene(), camera = new PerspectiveCamera(65, 1, 0.12, 4000), finish = createFinish(renderer, { samples, fades: [35, 110] }), grain = { value: createGrain() }, high = (sun[1] * Math.PI) / 180, way = (sun[0] * Math.PI) / 180, to = new Vector3(Math.cos(high) * Math.sin(way), Math.sin(high), -Math.cos(high) * Math.cos(way)); finish.last.uniforms.white.value = new Vector3(1.03, 1.01, 0.96);
  const barks = barkOf(), all = { ...airOf({ air: 0.7, warmth: 0.6, water: 0.6, life: 1 }, { sand: HUES.moss }), grain, soil: { value: new Color(HUES.moss) }, sandy: { value: 0 }, indoors: { value: 0.3 }, lamps: { value: 0.5 }, dusted: { value: 0 }, mirrors: { value: 0 }, dusk: { value: 0 }, barks: barks.held }; all.toSun.value = to.clone();
  const stuff = createStuff(all, { extra: WOODEN }), beyond = createBeyond(all), held = [stuff, beyond.far, beyond.mesh.geometry, grain.value], light = new DirectionalLight(new Color(1, 0.76, 0.42), 1), dim = new AmbientLight(new Color(0.62, 0.78, 0.52), 0.3); scene.add(beyond.mesh, light, light.target, dim);
  // (What faces the sun throws the shadow: from the back of it light came through along sharp folds.)
  stuff.shadowSide = FrontSide;
  // (A card of leaves is seen from both sides, and lit the same on both.)
  const leafy = createStuff(all, { extra: { ...WOODEN, key: `${WOODEN.key}-leaves` } }), lay = leafy.onBeforeCompile; leafy.side = DoubleSide; leafy.onBeforeCompile = (s) => { s.fragmentShader = s.fragmentShader.replace("#include <normal_fragment_begin>", ShaderChunk.normal_fragment_begin.replace("gl_FrontFacing ? 1.0 : - 1.0", "1.0")); lay(s); }; held.push(leafy);
  // (Leaves throw the shadow of leaves, not of the cards they are drawn on.)
  const cast = new MeshDepthMaterial({ depthPacking: RGBADepthPacking }); cast.onBeforeCompile = (s) => { s.uniforms.grain = grain; s.vertexShader = s.vertexShader.replace("#include <common>", "#include <common>\nattribute vec4 stuff;varying vec4 vStuff;").replace("#include <begin_vertex>", "#include <begin_vertex>\nvStuff=stuff;"); s.fragmentShader = s.fragmentShader.replace("#include <common>", "#include <common>\nuniform sampler2D grain;varying vec4 vStuff;").replace("#include <map_fragment>", "float luck=floor(vStuff.y*4096.+.5)/4096.,half_=floor(luck)*.25,own=fract(luck);vec2 q=vStuff.zw;float edge_=.55*texture2D(grain,q*.075+own*7.).r+.45*texture2D(grain,q*.21+own*3.).g;if(length(q)/half_>.52+.95*edge_||texture2D(grain,q*.62+own*5.).r>.56)discard;"); }; held.push(cast);
  light.castShadow = true; light.shadow.mapSize.set(4096, 4096); light.shadow.bias = -0.0004; const side = new Vector3(0, 1, 0).cross(to).normalize(), over = to.clone().cross(side), middle = new Vector3(); let reach = 105, last = null, near = null, env = null, asked = -1;
  const shed = createAround(), hourAt = (hour) => { const much = 1 - Math.min(1, lookOf(hour).sky * 1.1); if (Math.abs(much - asked) < 0.01) return; asked = much; all.dusk.value = much; all.lamps.value = 0.4 + 0.5 * much; light.intensity = 6.4 * (1 - much) + 0.10; light.color.setRGB(1, 0.76 + 0.1 * much, 0.42 + 0.58 * much); dim.intensity = 0.62 * (1 - 0.8 * much); scene.environmentIntensity = 1.7; beyond.far.uniforms.ball.value = 0; env?.dispose(); env = shed.of(renderer, beyond.mesh, 0.02); beyond.far.uniforms.ball.value = 1; scene.environment = env.texture; }; hourAt(15);
  await breath(); const { shapes, lights, tops, hangs, lamps, plants } = await inSteps(townSteps()), walls = [...shapes]; for (const shape of shapes) { const mesh = new Mesh(shape, stuff); mesh.castShadow = mesh.receiveShadow = true; scene.add(mesh); held.push(shape); }
  const crowd = createCrowd(scene), leaves = tops.map(([x, y, z, s, a]) => ({ x, y, z, s, a }));
  for (const [n, one] of HOUSES.entries()) { if (n % 4 === 0) await breath(); const made = house(n, one.R, one.h); for (const shape of made.shapes) { const mesh = new Mesh(shape.applyMatrix4(put(one)), stuff); mesh.castShadow = mesh.receiveShadow = true; scene.add(mesh); held.push(shape); walls.push(shape); } lights.push(...made.lights.map((each) => lit(each, one))); for (const [x, y, z, s, a] of made.tops) { const [px, py, pz] = moved([x, y, z], one); leaves.push({ x: px, y: py, z: pz, s, a: a - one.turn }); } for (const [which, x, y, z, s, a] of made.plants) { const [px, py, pz] = moved([x, y, z], one); plants.push([which, px, py, pz, s, a]); } }
  { const rows = [[], [], [], []]; for (const [which, x, y, z, s, a] of plants) rows[which].push({ x, y, z, s, a }); rows.forEach((row, n) => crowd.add([plant(n), plant(n, true)], row, n < 2 ? leafy : stuff, [24, 130])); }
  { const levels = [sprout(false), sprout(true)]; crowd.add(levels.map((made) => made.shapes), lamps.map((one) => ({ y: 0, ...one, a: -one.turn })), stuff, [26, 240]); for (const one of lamps) { lights.push(...levels[0].lights.map((each) => lit(each, one))); for (const shape of levels[1].shapes) walls.push(shape.clone().applyMatrix4(put(one))); } }
  // What throws light round it: every lamp beside a way and every door.
  const shines = [...lamps.map((one) => [...moved([0, 2.45, -1.25], one), 11, 13, 6]), ...HOUSES.map((one) => [...moved([0, 1.7, -one.R * 1.17 - 1.9], one), 9, 13, 6]), [0, 3.4, 18.6, 60, 28, 13]].map(([x, y, z, power, reach_, pool]) => ({ x, y, z, tint: "#ffc891", power, reach: reach_, pool, bright: 0.05 }));
  // The wood round it, each kind of tree made once: whole where he could look at it closely, plain further off.
  { const far = [[], [], []], lived = ({ x, z }) => Math.hypot(x, z - 60) < 330 && hash(Math.round(x), Math.round(z), 256) > 0.35; for (let kind = 0; kind < 3; kind += 1) { await breath(); const own = WOOD.filter((one) => one.kind === kind), made = [1, 2].map((low) => { const b = builder(), { tops: ends } = greatTree(b, { R: 7, high: 118, seed: 31 + kind * 5, low }); return { shapes: [b.done()], ends }; }); const plain = own.filter((one) => !lived(one)), some = own.filter(lived), row = ({ x, z, R, a }) => ({ x, y: 0, z, a, s: R / 7 }); crowd.add(made.map((one) => one.shapes), plain.map(row), stuff, [190, 1e9]);
    // (In some of them people live.)
    { const b = builder(), glows = [], tree = greatTree(b, { R: 7, high: 118, seed: 31 + kind * 5, low: 1 }); galleries(b, glows, tree, Array.from({ length: 9 }, (_, n) => [n * 2.2 + kind, -14 + 8.2 * n + 3 * hash(n, kind, 260), 4.6 + 3 * hash(n, kind, 261), 2.3 + 1.4 * hash(n, kind, 262)]), kind + 80, true); crowd.add([[b.done()]], some.map(row), stuff, [1e9]); for (const one of some) lights.push(...glows.map((each) => { const s = one.R / 7, [x, y, z] = moved([each.x, each.y, each.z], { ...one, turn: -one.a, s }); return { ...each, x, y, z, big: each.big * s, much: each.much * 1.6 }; })); }
    for (const { x, z, R, a } of own) { const s = R / 7, near_ = Math.hypot(x, z - 60) < 260; for (const [tx, ty, tz, ts, ta] of made[near_ ? 0 : 1].ends) { const [px, py, pz] = moved([tx, ty, tz], { x, z, turn: -a, s }); far[kind].push({ x: px, y: py, z: pz, s: ts * s * (near_ ? 1 : 1.7), a: ta + a }); } } } leaves.push(...far.flat()); }
  // (Lower trees, whose crowns come out of the mist far below.)
  for (let n = 0; n < 620; n += 1) { const r = 500 * Math.sqrt(hash(n, 1, 259)), a = 6.2832 * hash(n, 2, 259); leaves.push({ x: Math.sin(a) * r, y: -58 + 24 * hash(n, 3, 259) ** 1.6, z: 40 - Math.cos(a) * r, s: 1.0 + 0.9 * hash(n, 4, 259), a: 6.2832 * hash(n, 5, 259) }); }
  await breath(); const kinds = [[], [], [], []]; leaves.forEach((one, n) => kinds[n % 4].push(one)); kinds.forEach((rows, n) => crowd.add([0, 1, 2].map((low) => spray(n + 1, low)), rows, leafy, [45, 130, 1e9])); { const rows = [[], []]; hangs.forEach(([x, y, z, s, a], n) => rows[n % 2].push({ x, y, z, s, a })); rows.forEach((row, n) => crowd.add([tress(n + 1)], row, leafy, [400])); }
  scene.traverse((mesh) => { if (mesh.isMesh && mesh.geometry.userData.leaves) mesh.customDepthMaterial = cast; });
  { const ground = new PlaneGeometry(2600, 2600, 1, 1); ground.rotateX(-Math.PI / 2); ground.translate(0, GROUND, 0); const b = builder(); b.quad([[-1300, GROUND, 1300], [1300, GROUND, 1300], [1300, GROUND, -1300], [-1300, GROUND, -1300]], 45, HUES.moss); ground.dispose(); const shape = b.done(), mesh = new Mesh(shape, stuff); scene.add(mesh); held.push(shape); }
  const shine = createShine(scene, all, lights, beamsOver([to.x, to.y, to.z]));
  return {
    /** When the scan of bark is there. */ ready: barks.ready,
    follow(x, z, now = false) {
      if (now || !near || Math.hypot(x - near.x, z - near.z) > 3) { near = { x, z }; crowd.follow(x, z); }
      if (!now && last && Math.hypot(x - last.x, z - last.z) < 14) return false; last = { x, z }; const square = (2 * reach) / light.shadow.mapSize.x, on = (w) => Math.round((x * w.x + z * w.z) / square) * square, s = light.shadow.camera;
      middle.copy(side).multiplyScalar(on(side)).addScaledVector(over, on(over)).addScaledVector(to, x * to.x + z * to.z); light.target.position.copy(middle); light.position.copy(middle).addScaledVector(to, 400); light.target.updateMatrixWorld(); Object.assign(s, { left: -reach, right: reach, top: reach, bottom: -reach * 0.8, near: 60, far: 800 }); s.updateProjectionMatrix(); light.shadow.normalBias = 0.06; renderer.shadowMap.needsUpdate = true; return true;
    },
    solid() { const made = createSolid(); for (const shape of walls) made.add({ position: shape.attributes.position.array, stuff: shape.attributes.stuff.array, index: shape.index.array }); return railed(made, groundOf); },
    set({ full }) { finish.set({ samples: full ? 4 : 0, shade: full }); light.shadow.mapSize.setScalar(full ? 4096 : 2048); light.shadow.map?.dispose(); light.shadow.map = null; reach = full ? 105 : 75; last = null; },
    size(w, h, ratio = 1) { renderer.setPixelRatio(ratio); renderer.setSize(w, h, false); camera.aspect = w / h; camera.updateProjectionMatrix(); shine.tall = h * ratio; },
    hourAt, ground: groundOf, sea: -Infinity, edge: 190, lamps: shines, lights: [], renderer, scene, camera, light, dim, all, stuff, finish,
    render(open = 1) { renderer.info.reset(); beyond.mesh.position.copy(camera.position); finish.render(scene, camera, open); return { calls: renderer.info.render.calls, triangles: renderer.info.render.triangles }; },
    dispose() { shine.dispose(); crowd.dispose(); for (const one of held) one.dispose(); barks.held.value.dispose(); env?.dispose(); shed.dispose(); finish.dispose(); renderer.dispose(); renderer.forceContextLoss(); },
  };
};
