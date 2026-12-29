/*! Open Historia — the city the Ordin keep, drawn to walk through © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// Nothing in the game opens this yet. It gives what ../scene.js createWalk gives. What the water and the polished ground show is drawn first, from under the ground, at half the size.
import { AmbientLight, Color, DirectionalLight, HalfFloatType, InstancedMesh, LinearMipmapLinearFilter, Matrix4, Mesh, PCFShadowMap, PerspectiveCamera, Scene, Vector3, WebGLRenderer, WebGLRenderTarget } from "three";
import { airOf, createSky } from "../air.js";
import { createFinish } from "../finish.js";
import { createMany } from "../hold/many.js";
import { builder } from "../shapes.js";
import { createSolid } from "../solid.js";
import { createGrain, createStuff } from "../stuff.js";
import { HUES, KEPT_KIND, layMore, ORDIN } from "./look.js";
import { lamp, towers, woods } from "./parts.js";
import { EDGE, groundOf, HEIGHTS, LAMPS, POSTS, SQUARES } from "./plan.js";

const put = ({ x, y = 0, z, turn = 0 }) => new Matrix4().makeRotationY(-turn).setPosition(x, y, z), rad = Math.PI / 180, REACH = 9000;
// A thin even cover, drawn out in long bands that run along the streets.
const COVER = "vec3 beyond(vec3 c,vec3 w){float up=max(w.y,0.);vec2 p=w.xz/(up+.10);float n=texture2D(grain,vec2(p.x*.10,p.y*.006)+vec2(0.,seconds*.0004)).r*.6+texture2D(grain,vec2(p.x*.31,p.y*.017)).r*.4;return c*(1.-.20*smoothstep(.35,.65,n)*smoothstep(.02,.2,up));}";
/** `sun`: how high it stands and which way round from the north, in degrees. */
export const createKept = ({ canvas, sun = [3.4, 0], samples = 4 }) => {
  const renderer = new WebGLRenderer({ canvas, antialias: false, powerPreference: "high-performance", preserveDrawingBuffer: true }); renderer.shadowMap.enabled = true; renderer.shadowMap.type = PCFShadowMap; renderer.info.autoReset = false;
  const scene = new Scene(), camera = new PerspectiveCamera(65, 1, 0.12, 12000), finish = createFinish(renderer, { samples }), grain = { value: createGrain() }, toSun = new Vector3(), seen = new WebGLRenderTarget(8, 8, { type: HalfFloatType, generateMipmaps: true, minFilter: LinearMipmapLinearFilter, samples: 0 }), below = new PerspectiveCamera(), half = new Matrix4().set(0.5, 0, 0, 0.5, 0, 0.5, 0, 0.5, 0, 0, 0.5, 0.5, 0, 0, 0, 1);
  finish.last.uniforms.white.value = new Vector3(1, 1, 1); const all = { ...airOf({ air: 0.1, warmth: 0.3, water: 0, life: 0 }, { sand: "#7c868b" }), grain, soil: { value: new Color(HUES.stone) }, sandy: { value: 0 }, indoors: { value: 0.3 }, lamps: { value: 1 }, dusted: { value: 0 }, mirrors: { value: 0 }, mirrorIn: { value: seen.texture }, mirrorAt: { value: new Matrix4() }, mirrorPx: { value: 1 } };
  all.toSun.value = toSun; all.dustLow.value.setRGB(0.235, 0.285, 0.315); all.dustHigh.value.setRGB(0.040, 0.060, 0.075); all.halo.value.setRGB(1.0, 0.98, 0.92); all.airy.value.z = 0.00019; all.sunTint.value.setRGB(1, 0.95, 0.86);
  const stuff = layMore(createStuff(all, { extra: ORDIN })), held = [stuff], light = new DirectionalLight(all.sunTint.value.clone(), 3.2), dim = new AmbientLight(new Color(0.46, 0.55, 0.62), 0.42), sky = createSky(all, { beyond: COVER }); scene.add(light, light.target, dim, sky.mesh); scene.environmentIntensity = 0.9;
  light.castShadow = true; light.shadow.bias = -0.0003; light.shadow.autoUpdate = false; const side = new Vector3(), over = new Vector3(), middle = new Vector3(); let reach = 150, last = null, near = null, env = null;
  const cast = (x, y, z) => { const square = (2 * reach) / light.shadow.mapSize.x, on = (w) => Math.round((x * w.x + y * w.y + z * w.z) / square) * square, s = light.shadow.camera; middle.copy(side).multiplyScalar(on(side)).addScaledVector(over, on(over)).addScaledVector(toSun, x * toSun.x + y * toSun.y + z * toSun.z); light.target.position.copy(middle); light.position.copy(middle).addScaledVector(toSun, 1600); light.target.updateMatrixWorld(); Object.assign(s, { left: -reach, right: reach, top: reach, bottom: -reach, near: 10, far: 3200 }); s.updateProjectionMatrix(); light.shadow.normalBias = square * 1.4; light.shadow.needsUpdate = true; };
  const sunAt = (way, late = 0) => { toSun.copy(way).normalize(); all.late.value = late; side.set(0, 1, 0).cross(toSun).normalize(); over.copy(toSun).cross(side); env?.dispose(); env = sky.around(renderer); scene.environment = env.texture; last = null; };
  const flat = builder().quad([[-REACH, 0, REACH], [REACH, 0, REACH], [REACH, 0, -REACH], [-REACH, 0, -REACH]], KEPT_KIND.ground, HUES.stone, {}).done(), ground = new Mesh(flat, stuff); ground.receiveShadow = true; ground.frustumCulled = false; scene.add(ground); held.push(flat);
  const many = createMany(scene, stuff), walls = [], set = (levels, rows, off) => { many.add(levels.map((made) => made.shapes), rows, off); for (const one of rows) if (Math.abs(one.x) < 400 && Math.abs(one.z) < 700) for (const shape of levels.at(-1).shapes) walls.push([shape, one]); };
  towers().forEach((levels, k) => set(levels, SQUARES.filter(({ what }) => what === k), 330)); set(woods(), SQUARES.filter(({ what }) => what === "wood"), 330); set([lamp(false), lamp(true)], LAMPS, 120);
  const high = sun[0] * rad, turn = sun[1] * rad; sunAt(new Vector3(Math.cos(high) * Math.sin(turn), Math.sin(high), -Math.cos(high) * Math.cos(turn)));
  const mirror = () => {
    ground.visible = false; const at = new Vector3(), way = new Vector3(); camera.getWorldPosition(at); camera.getWorldDirection(way); below.position.set(at.x, -at.y, at.z); below.up.set(0, 1, 0); below.lookAt(at.x + way.x, -(at.y + way.y), at.z + way.z); below.updateMatrixWorld(); below.projectionMatrix.copy(camera.projectionMatrix); below.projectionMatrixInverse.copy(camera.projectionMatrixInverse);
    all.mirrorAt.value.copy(half).multiply(below.projectionMatrix).multiply(below.matrixWorldInverse); all.mirrorIn.value = null; sky.mesh.position.copy(below.position); const was = renderer.getRenderTarget(); renderer.setRenderTarget(seen); renderer.clear(); renderer.render(scene, below); renderer.setRenderTarget(was); all.mirrorIn.value = seen.texture; ground.visible = true;
  };
  return {
    /** Puts the machines at their posts. `net`, `skin`: their body as it stands, feet at 0, facing −z. */
    posted(net, skin) { const mesh = new InstancedMesh(net, skin, POSTS.length); POSTS.forEach((one, n) => mesh.setMatrixAt(n, put(one))); mesh.frustumCulled = false; mesh.castShadow = mesh.receiveShadow = true; scene.add(mesh); held.push(mesh); },
    follow(x, z, now = false, y = 0) { if (now || !near || Math.hypot(x - near.x, z - near.z) > 6) { near = { x, z }; many.follow(x, y, z); } if (!now && last && Math.hypot(x - last.x, z - last.z) < 14) return false; last = { x, z }; cast(x, y, z); return true; },
    solid() { const made = createSolid(); for (const [shape, one] of walls) { const own = shape.clone().applyMatrix4(put(one)); made.add({ position: own.attributes.position.array, stuff: own.attributes.stuff.array, index: own.index.array }); own.dispose(); } return made; },
    set({ full, wide }) { finish.set({ samples: full ? 4 : 0, shade: full }); light.shadow.mapSize.setScalar(full ? 4096 : 2048); light.shadow.map?.dispose(); light.shadow.map = null; reach = wide || (full ? 150 : 90); last = null; },
    size(w, h, ratio = 1) { renderer.setPixelRatio(ratio); renderer.setSize(w, h, false); seen.setSize(Math.round((w * ratio) / 2), Math.round((h * ratio) / 2)); camera.aspect = w / h; camera.updateProjectionMatrix(); },
    sunAt, ground: groundOf, sea: -Infinity, edge: EDGE, lamps: LAMPS.map(({ x, z }) => ({ x, y: 8.4, z, r: 14, hex: HUES.light })), lights: [], renderer, scene, camera, light, dim, all, stuff, finish, heights: HEIGHTS,
    render(open = 1) { renderer.info.reset(); mirror(); sky.mesh.position.copy(camera.position); finish.render(scene, camera, open); return { calls: renderer.info.render.calls, triangles: renderer.info.render.triangles }; },
    dispose() { many.dispose(); for (const one of held) one.dispose(); seen.dispose(); sky.dispose(); env?.dispose(); grain.value.dispose(); finish.dispose(); renderer.dispose(); renderer.forceContextLoss(); },
  };
};
