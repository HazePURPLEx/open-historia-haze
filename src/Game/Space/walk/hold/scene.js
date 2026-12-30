/*! Open Historia — the canyon city of the Hurn, drawn to walk through © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// One walks here from the world's card or one's ship: ../../cities/. It gives what ../scene.js createWalk gives, so that the same walker, the same people and the same evening (Game/Space/talk/night.js) can use it.
import { AmbientLight, Color, DirectionalLight, Matrix4, Mesh, PCFShadowMap, PerspectiveCamera, PointLight, Scene, Vector3, WebGLRenderer } from "three";
import { breath, inSteps } from "../breath.js";
import { airOf, createSky } from "../air.js";
import { createFinish } from "../finish.js";
import { createMany, pieces } from "../many.js";
import { createGrain, createStuff } from "../stuff.js";
import { HUES, HURN, layMore } from "./look.js";
import { marksReady } from "./marks.js";
import { chainLinks, createFlames, createSparks, createSmoke } from "./many.js";
import { castsReady, rockOf } from "./casts.js";
import { addGuests, guestsReady, pointsOf } from "./guests.js";
import { boulders, CHAINS, cityParts, holdHouses, link, streetHouses, wayFire } from "./parts.js";
import { axis, EDGE, FIRES, groundOf, LEDGE_HOUSES, STREET_HOUSES } from "./plan.js";
import { fallen } from "./rock.js";
import { waySteps } from "./way.js";

// Dust blown over the rims in long streaks, brighter towards the sun.
const BLOWN = `vec3 beyond(vec3 c,vec3 w){float up=max(w.y,0.),s=max(0.,dot(w,toSun));vec2 p=w.xz/(up+.16);float n=texture2D(grain,vec2(p.x*.05+p.y*.012,p.y*.021)+vec2(seconds*.0006,seconds*.0011)).r*.6+texture2D(grain,vec2(p.x*.16,p.y*.055)+seconds*.0015).r*.4;float a=smoothstep(.34,.62,n)*smoothstep(.0,.10,up);return c*mix(1.10,.70,a)+vec3(.30,.17,.09)*a*airy.y*(.10+.9*pow(s,6.));}`;
const put = ({ x, y = 0, z, turn, s = 1 }) => new Matrix4().makeRotationY(-turn).scale(new Vector3(s, s, s)).setPosition(x, y, z), moved = (light, one) => { const c = Math.cos(-one.turn), s = Math.sin(-one.turn); return { ...light, x: one.x + light.x * c + light.z * s, z: one.z - light.x * s + light.z * c }; };
/** Fetches what the city is made of; `createHold` can only be called after it. */
export const holdReady = () => Promise.all([castsReady(), marksReady(), guestsReady()]);
/** `sun`: how high it stands and which way round from the north, in degrees. */
export const createHold = async ({ canvas, sun = [31, 192], samples = 4 }) => {
  const renderer = new WebGLRenderer({ canvas, antialias: false, powerPreference: "high-performance", preserveDrawingBuffer: true }); renderer.shadowMap.enabled = true; renderer.shadowMap.type = PCFShadowMap; renderer.info.autoReset = false;
  const scene = new Scene(), camera = new PerspectiveCamera(65, 1, 0.12, 9000), finish = createFinish(renderer, { samples }), toSun = new Vector3(), grain = { value: createGrain() };
  finish.last.uniforms.white.value = new Vector3(1, 0.985, 0.95); const all = { ...airOf({ air: 0.1, warmth: 0.6, water: 0, life: 0 }, { sand: HUES.sand }), grain, soil: { value: new Color(HUES.sand) }, sandy: { value: 0 }, indoors: { value: 0.3 }, lamps: { value: 0.4 }, dusted: { value: 0 }, mirrors: { value: 0 }, forge: { value: 1 } };
  all.toSun.value = toSun; all.dustLow.value.setRGB(1.22, 0.72, 0.40); all.dustHigh.value.setRGB(0.66, 0.35, 0.18); all.halo.value.setRGB(1.5, 1.05, 0.66); all.airy.value.z = 0.00021; all.sunTint.value.setRGB(1, 0.85, 0.66);
  marksReady(); const stuff = layMore(createStuff(all, { extra: HURN })), held = [stuff], light = new DirectionalLight(all.sunTint.value.clone(), 8.6), wide = new DirectionalLight("#000000", 0), dim = new AmbientLight(new Color(0.50, 0.30, 0.19), 0.8), sky = createSky(all, { beyond: BLOWN }); scene.add(light, light.target, wide, wide.target, dim, sky.mesh); scene.environmentIntensity = 0.85;
  for (const [one, px, bias] of [[light, 4096, -0.0002], [wide, 4096, -0.0004]]) { one.castShadow = true; one.shadow.mapSize.set(px, px); one.shadow.bias = bias; one.shadow.autoUpdate = false; } const side = new Vector3(), over = new Vector3(), middle = new Vector3(); let reach = 90, last = null, near = null, env = null;
  const cast = (one, x, y, z, far, depth) => { const square = (2 * far) / one.shadow.mapSize.x, on = (w) => Math.round((x * w.x + y * w.y + z * w.z) / square) * square, s = one.shadow.camera; middle.copy(side).multiplyScalar(on(side)).addScaledVector(over, on(over)).addScaledVector(toSun, x * toSun.x + y * toSun.y + z * toSun.z); one.target.position.copy(middle); one.position.copy(middle).addScaledVector(toSun, depth); one.target.updateMatrixWorld(); Object.assign(s, { left: -far, right: far, top: far, bottom: -far, near: 10, far: depth * 2 }); s.updateProjectionMatrix(); one.shadow.normalBias = square * 1.4; one.shadow.needsUpdate = true; };
  const sunAt = (way, late = 0) => { toSun.copy(way).normalize(); all.late.value = late; side.set(0, 1, 0).cross(toSun).normalize(); over.copy(toSun).cross(side); env?.dispose(); env = sky.around(renderer); scene.environment = env.texture; cast(wide, axis(20), 90, 30, 440, 900); last = null; };
  await breath(); const guests = addGuests(scene, all), { shapes, smokes, lights, flames, sparks } = cityParts(guests), rock = rockOf(), walls = [...shapes]; const stand = (shape, casts) => { const mesh = new Mesh(shape, stuff); mesh.castShadow = casts; mesh.receiveShadow = true; scene.add(mesh); held.push(shape); return mesh; }; for (const shape of shapes) { await breath(); held.push(shape); for (const one of pieces(shape, 60)) stand(one, true); } for (const shape of rock.far) stand(shape, false);
  // (The rock round the city: each piece finely where he is near.)
  await breath(); const cliffs = rock.near.map((levels) => ({ at: levels[0].boundingSphere, levels: levels.map((shape) => stand(shape, true)) }));
  const many = createMany(scene, stuff, { casts: [{ shadow: light.shadow, reach: () => reach }, { shadow: wide.shadow, reach: 1e9, level: 9 }] }), lamps = [...lights], set = (levels, rows, far) => { if (!rows.length) return; many.add(levels.map((made) => made.shapes), rows, far); for (const one of rows) { for (const shine of levels[0].lights || []) lamps.push(moved(shine, one)); for (const [x, y, z, r] of levels[0].smokes || []) { const at = new Vector3(x, y, z).applyMatrix4(put(one)); smokes.push([at.x, at.y, at.z, r * (one.s || 1)]); } for (const [x, y, z, r] of levels[0].flames || []) { const at = new Vector3(x, y, z).applyMatrix4(put(one)); flames.push([at.x, at.y, at.z, r * (one.s || 1)]); } for (const [x, y, z, r] of levels[0].sparks || []) { const at = new Vector3(x, y, z).applyMatrix4(put(one)); sparks.push([at.x, at.y, at.z, r]); } if (!one.y) for (const shape of levels[Math.min(1, levels.length - 1)].shapes) walls.push(shape.clone().applyMatrix4(put(one))); } };
  // (A house: whole, plainer, and as whoever looks at the city from afar sees it.)
  await breath(); const three = (make) => { const [a, b, c] = [make(0), make(1), make(2)]; return a.map((one, k) => [one, b[k], c[k]]); }; three(holdHouses).forEach((levels, k) => set(levels, LEDGE_HOUSES.filter(({ kind }) => kind === k), [55, 150])); await breath(); three(streetHouses).forEach((levels, k) => set(levels, STREET_HOUSES.filter(({ kind }) => kind === k), [45, 130])); await breath(); set([wayFire(0), wayFire(1)], FIRES, 40); boulders().forEach((made, k) => set([made], fallen().filter(({ kind }) => kind === k).map((one) => ({ ...one, y: one.y || 0.01 })), 1e9));
  // (By day the fires nearest to him throw light of their own, for in the canyon's shade they are seen; in the evening talk/night.js does it.)
  const near_ = Array.from({ length: 4 }, () => { const one = new PointLight("#ff8436", 0, 30, 2); scene.add(one); return one; }), burn = (x, y, z) => { const row = [...lamps].map((one) => [Math.hypot(one.x - x, one.y - y, one.z - z) / Math.sqrt(one.power), one]).sort((a, b) => a[0] - b[0]); near_.forEach((one, n) => { const from = row[n]?.[1]; if (!from) return; one.position.set(from.x, from.y, from.z); one.color.set(from.tint); one.distance = from.reach * 1.6; one.intensity = from.power * 1.9; }); };
  await breath(); const links = link(), chains = chainLinks(CHAINS, links, stuff), smoke = createSmoke(all, smokes), fires = createFlames(all, flames), spray = createSparks(all, sparks); scene.add(chains, smoke.mesh, fires.mesh, spray.mesh); held.push(links, chains, smoke, fires, spray);
  const high = (sun[0] * Math.PI) / 180, turn = (sun[1] * Math.PI) / 180; sunAt(new Vector3(Math.cos(high) * Math.sin(turn), Math.sin(high), -Math.cos(high) * Math.cos(turn)));
  return {
    follow(x, z, now = false, y = 0) {
      if (now || !near || Math.hypot(x - near.x, z - near.z) > 6) { near = { x, z }; many.follow(x, y, z); for (const { at, levels } of cliffs) { const fine = Math.hypot(at.center.x - x, at.center.z - z) - at.radius < 70; levels[0].visible = fine; levels[1].visible = !fine; } burn(x, y, z); if (now) wide.shadow.needsUpdate = true; }
      if (!now && last && Math.hypot(x - last.x, z - last.z) < 14) return false; last = { x, z }; cast(light, x, y, z, reach, 500); return true;
    },
    /** (In steps: a promise, unlike those of the other cities.) */
    solid() { const nets = walls.map((shape) => [shape.attributes.position.array, shape.index.array]); for (const [net, at] of guests.walls) { const own = net.clone().applyMatrix4(at); nets.push([pointsOf(own), own.index.array]); own.dispose(); } return inSteps(waySteps(nets, rock.near.map(([shape]) => shape.attributes.position.array))); },
    set({ full }) { finish.set({ samples: full ? 4 : 0, shade: full }); for (const one of [light, wide]) { one.shadow.mapSize.setScalar(full ? 4096 : 2048); one.shadow.map?.dispose(); one.shadow.map = null; one.shadow.needsUpdate = true; } reach = full ? 90 : 60; last = null; },
    size(w, h, ratio = 1) { renderer.setPixelRatio(ratio); renderer.setSize(w, h, false); camera.aspect = w / h; camera.updateProjectionMatrix(); },
    sunAt, ground: groundOf, sea: -Infinity, edge: EDGE, lamps, lights: [], /** Those that are out in the evening. */ fires: near_, renderer, scene, camera, light, dim, all, stuff, finish,
    render(open = 1) { renderer.info.reset(); for (const one of near_) one.visible = all.lamps.value < 0.55; sky.mesh.position.copy(camera.position); many.look(camera); finish.render(scene, camera, open); return { calls: renderer.info.render.calls, triangles: renderer.info.render.triangles }; },
    dispose() { many.dispose(); guests.dispose(); for (const one of held) one.dispose(); sky.dispose(); env?.dispose(); grain.value.dispose(); finish.dispose(); renderer.dispose(); renderer.forceContextLoss(); },
  };
};
