/*! Open Historia — the floating town of the Velune, drawn to walk through © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// Opened by Game/Space/cities/. It gives what ../scene.js createWalk gives. Their world stands still before its sun, so it is always dusk: the hour only makes it a little earlier or
// later (`hourAt`). The lamps always burn, so Game/Space/talk/night.js is made with `own: false` and told dark(1).
import { AmbientLight, Color, DirectionalLight, Matrix4, Mesh, PCFShadowMap, PerspectiveCamera, PointLight, Scene, Vector3, WebGLRenderer } from "three";
import { breath } from "../breath.js";
import { lookOf } from "../../talk/night.js";
import { airOf } from "../air.js";
import { createCrowd } from "../deep/crowd.js";
import { createAround } from "../around.js";
import { createFinish } from "../finish.js";
import { railed } from "../rails.js";
import { createSolid } from "../solid.js";
import { createGrain, createStuff } from "../stuff.js";
import { createDusk, createGrove } from "./grove.js";
import { DUSK, HUES, VELUNE } from "./look.js";
import { houses, island, townParts, wayLamp } from "./parts.js";
import { EDGE, groundOf, HOUSES, ISLANDS, LAMP, LAMPS } from "./plan.js";

const put = ({ x, y = 0, z, turn, s = 1 }) => new Matrix4().makeRotationY(-turn).scale(new Vector3(s, s, s)).setPosition(x, y, z), moved = (light, one) => { const k = one.s || 1, c = Math.cos(-one.turn) * k, s = Math.sin(-one.turn) * k; return { ...light, big: light.big * k, x: one.x + light.x * c + light.z * s, y: light.y * k + (one.y || 0), z: one.z - light.x * s + light.z * c }; };
/** `sun`: which way the last light comes from, in degrees round from the north. */
export const createVelune = async ({ canvas, samples = 4, sun = 236 }) => {
  const renderer = new WebGLRenderer({ canvas, antialias: false, powerPreference: "high-performance", preserveDrawingBuffer: true }); renderer.shadowMap.enabled = true; renderer.shadowMap.type = PCFShadowMap; renderer.shadowMap.autoUpdate = false; renderer.info.autoReset = false;
  const scene = new Scene(), camera = new PerspectiveCamera(65, 1, 0.12, 4000), finish = createFinish(renderer, { samples }), grain = { value: createGrain() }, high = (9 * Math.PI) / 180, way = (sun * Math.PI) / 180, to = new Vector3(Math.cos(high) * Math.sin(way), Math.sin(high), -Math.cos(high) * Math.cos(way)); finish.last.uniforms.white.value = new Vector3(1.02, 1, 0.98);
  const all = { ...airOf({ air: 0.4, warmth: 0.6, water: 0.5, life: 1 }, { sand: HUES.moss }), grain, soil: { value: new Color(HUES.moss) }, sandy: { value: 0 }, indoors: { value: 0.3 }, lamps: { value: 0.5 }, dusted: { value: 0 }, mirrors: { value: 0 }, dusk: { value: 0.4 } }; all.toSun.value = to.clone();
  const stuff = createStuff(all, { extra: VELUNE }), soft = createStuff(all, { extra: { ...VELUNE, key: "dusk-soft" } }), lay = soft.onBeforeCompile;
  // (Strands and grass move in the wind, moths beat their wings.)
  soft.onBeforeCompile = (s) => { lay(s); s.vertexShader = s.vertexShader.replace("#include <common>", "#include <common>\nuniform float seconds;").replace("#include <begin_vertex>", `#include <begin_vertex>\nif(abs(stuff.x-${DUSK.strand}.)<.5){vec3 at_=instanceMatrix[3].xyz;float w=position.y>1.?stuff.w*.16:position.y*position.y*.12;transformed.x+=w*sin(seconds*.9+at_.x*.3+position.x+stuff.w*2.);transformed.z+=w*.7*sin(seconds*.7+at_.z*.3+position.z);}if(abs(stuff.x-${DUSK.moth}.)<.5)transformed.y+=abs(position.x)*(.25+.95*sin(seconds*9.+instanceMatrix[3].x*3.+instanceMatrix[3].z*2.));`); };
  const dusk = createDusk(all); scene.add(dusk.mesh); const held = [stuff, soft, dusk.far, dusk.mesh.geometry, grain.value], light = new DirectionalLight(new Color(1, 0.56, 0.30), 1), dim = new AmbientLight(new Color(0.60, 0.50, 0.82), 0.5), heart = new PointLight(new Color("#ff9d3c"), 3200, 150, 2), foot = new PointLight(new Color("#ff9d3c"), 420, 60, 2); heart.position.set(LAMP[0], LAMP[1] + 13, LAMP[2]); foot.position.set(0, 16.5, 0); scene.add(light, light.target, dim, heart, foot);
  light.castShadow = true; light.shadow.mapSize.set(4096, 4096); light.shadow.bias = -0.0003; const side = new Vector3(0, 1, 0).cross(to).normalize(), over = to.clone().cross(side), middle = new Vector3(); let reach = 110, last = null, near = null, env = null, asked = -1;
  const shed = createAround(), hourAt = (hour) => { const much = 1 - 0.92 * Math.min(1, lookOf(hour).sky * 1.1); if (Math.abs(much - asked) < 0.01) return; asked = much; all.dusk.value = much; light.intensity = 1.7 * (1 - 0.86 * much); dim.intensity = 0.20 - 0.10 * much; scene.environmentIntensity = 1.15; dusk.far.uniforms.ball.value = 0; env?.dispose(); env = shed.of(renderer, dusk.mesh, 0.02); dusk.far.uniforms.ball.value = 1; scene.environment = env.texture; }; hourAt(11);
  await breath(); const { shapes, lamps, lights } = townParts(), walls = [...shapes]; for (const shape of shapes) { const mesh = new Mesh(shape, stuff); mesh.castShadow = mesh.receiveShadow = true; scene.add(mesh); held.push(shape); }
  const crowd = createCrowd(scene), set = (levels, rows, far, stands = true) => { crowd.add(levels.map((made) => made.shapes), rows.map((one) => ({ y: 0, ...one, a: -one.turn })), stuff, far); for (const one of rows) { lights.push(...levels[0].lights.map((shine) => moved(shine, one))); if (stands) for (const shape of levels[0].shapes) walls.push(shape.clone().applyMatrix4(put(one))); } };
  await breath(); const fine = houses(false); await breath(); const rough = houses(true); fine.forEach((made, k) => set([made, rough[k]], HOUSES.filter(({ kind }) => kind === k), [42, 1e9])); set([wayLamp(false), wayLamp(true)], LAMPS, [22, 260]); set([island()], ISLANDS, [1e9], false);
  await breath(); const grove = createGrove(scene, all, soft, stuff, lights, crowd);
  return {
    follow(x, z, now = false) {
      if (now || !near || Math.hypot(x - near.x, z - near.z) > 3) { near = { x, z }; crowd.follow(x, z); }
      if (!now && last && Math.hypot(x - last.x, z - last.z) < 14) return false; last = { x, z }; const square = (2 * reach) / light.shadow.mapSize.x, on = (w) => Math.round((x * w.x + z * w.z) / square) * square, s = light.shadow.camera;
      middle.copy(side).multiplyScalar(on(side)).addScaledVector(over, on(over)).addScaledVector(to, x * to.x + z * to.z); light.target.position.copy(middle); light.position.copy(middle).addScaledVector(to, 400); light.target.updateMatrixWorld(); Object.assign(s, { left: -reach, right: reach, top: reach * 0.7, bottom: -reach * 0.35, near: 100, far: 800 }); s.updateProjectionMatrix(); light.shadow.normalBias = 0.06; renderer.shadowMap.needsUpdate = true; return true;
    },
    solid() { const made = createSolid(); for (const shape of walls) made.add({ position: shape.attributes.position.array, stuff: shape.attributes.stuff.array, index: shape.index.array }); return railed(made, groundOf); },
    set({ full }) { finish.set({ samples: full ? 4 : 0, shade: full }); light.shadow.mapSize.setScalar(full ? 4096 : 2048); light.shadow.map?.dispose(); light.shadow.map = null; reach = full ? 110 : 80; last = null; },
    size(w, h, ratio = 1) { renderer.setPixelRatio(ratio); renderer.setSize(w, h, false); camera.aspect = w / h; camera.updateProjectionMatrix(); grove.tall = h * ratio; },
    hourAt, ground: groundOf, sea: -Infinity, edge: EDGE, lamps, lights: [], renderer, scene, camera, light, dim, all, stuff, finish,
    render(open = 1) { renderer.info.reset(); grove.fly(all.seconds.value); dusk.mesh.position.copy(camera.position); finish.render(scene, camera, open); return { calls: renderer.info.render.calls, triangles: renderer.info.render.triangles }; },
    dispose() { grove.dispose(); crowd.dispose(); for (const one of held) one.dispose(); env?.dispose(); shed.dispose(); finish.dispose(); renderer.dispose(); renderer.forceContextLoss(); },
  };
};
