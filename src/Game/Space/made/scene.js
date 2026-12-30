/*! Open Historia — a made world to walk through: everything out of one description © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// `say`: one of worlds.js. It gives what walk/scene.js createWalk gives, so that the same walker, people and page can use it. The land is cut into squares, small ones near
// by and large ones far off (tile.js); what stands on it comes square by square as well (spread.js). Both are worked out beside the page and join when they are ready.
import { Box3, BufferAttribute, BufferGeometry, Color, DirectionalLight, Frustum, HemisphereLight, InstancedBufferGeometry, InstancedInterleavedBuffer, InterleavedBuffer, InterleavedBufferAttribute, Matrix4, Mesh, HalfFloatType, PCFShadowMap, PerspectiveCamera, Scene, Sphere, Vector3, WebGLRenderer, WebGLRenderTarget } from "three";
import { paintArt } from "./art.js";
import { createAsker } from "./asked.js";
import { paintLeaves } from "./leaves.js";
import { heavensOn } from "./heavens.js";
import { AIR, cloudLook, domeOf, grainOf, landLook, noted, PARTS, refine, seaLook, sharedOf, skyLook, thingLook, thingShade } from "./look.js";
import { createClouds } from "./clouds.js";
import { KITS, shapesOf } from "./kit.js";
import { CITY, createLanes } from "./city.js";
import { createInsides } from "./inside/insides.js";
import { createLand } from "./land.js";
import { rgb } from "./noise.js";
import { lavaLook, ownOf } from "./ownLook.js";
import { prepared } from "./prepare.js";
import { evenSkins, loadSkins } from "./skins.js";
import { ROW } from "./spread.js";
import { createStops } from "./stops.js";
import { createFar } from "./far.js";
import { createFilm } from "./film.js";
import { layLights } from "./gleam.js";
import { MANY, pieces } from "./tile.js";
import { createWeather } from "./weather.js";

const PLANTS = /tree|green|kelp|bush|fern|grass|palm/, LEAST = 64, MOST = 8192, SPLIT = 1.05, SHADE = 120, KEEP = 260;
// The nets of squares things stand in: how wide a square is, and how far out they are asked for.
const NETS = { low: [32, 62], mid: [64, 200], tall: [128, 1000] };
const beside = () => new Worker(new URL("./landWorker.js", import.meta.url), { type: "module" });

/** The same world at another hour: `say.night` says what is otherwise then. */
export const atHour = (say, hour) => (hour === "night" && say.night ? { ...say, sky: { ...say.sky, ...say.night }, sea: say.sea && { ...say.sea, ...say.night.sea } } : say.night ? { ...say, lights: null } : say);

export const createMade = ({ canvas, say: given_, hour = "day", worker = beside, workers = 3, renderer: given = null, base = "/", skins = `${base}space-age/made/skins.webp`, shapes = null }) => {
  const say = atHour(given_, hour), renderer = given || new WebGLRenderer({ canvas, antialias: true, stencil: true, powerPreference: "high-performance", preserveDrawingBuffer: true }); renderer.shadowMap.enabled = true; renderer.shadowMap.type = PCFShadowMap; renderer.shadowMap.autoUpdate = true; renderer.info.autoReset = false;
  const scene = new Scene(), camera = new PerspectiveCamera(65, 1, 0.15, 16000), land = createLand(say), grain = grainOf(), all = sharedOf(say, grain), asker = createAsker(say, { many: workers, worker }), held = [grain], sun = all.toSun.value;
  const light = new DirectionalLight(new Color(...rgb(say.sky.light.colour)), say.sky.light.strong * (say.sky.light.dim ?? 1)); light.castShadow = true; light.shadow.autoUpdate = false; light.shadow.mapSize.set(2048, 2048); light.shadow.bias = -0.0006; light.shadow.radius = say.sky.airless ? 0.6 : 1.5; const from = new HemisphereLight(new Color(...rgb(say.sky.shade[0])), new Color(...rgb(say.sky.shade[1])), say.sky.shade[2]); scene.add(light, light.target, from);

  // What everything is covered with. Until it is there all is even.
  all.skins.value = evenSkins(); held.push({ dispose: () => all.skins.value.dispose() }); const skinned = loadSkins(skins).then((made) => { if (gone) { made.dispose(); return; } all.skins.value.dispose(); all.skins.value = made; }, (error) => console.warn("[made] the surfaces didn't come", error));
  all.leaves = { value: paintLeaves() }; held.push(all.leaves.value); if (say.art) { all.art.value = paintArt(say.art, say.seed); held.push(all.art.value); }
  // The sky's own light comes from straight above and throws a wide soft shadow: so it is dim under roofs and trees.
  const above = new DirectionalLight(new Color(...rgb(say.sky.shade[0])), say.sky.shade[2] * 1.15); above.castShadow = true; above.shadow.autoUpdate = false; above.shadow.mapSize.set(1024, 1024); above.shadow.bias = -0.0012; above.shadow.radius = 3.2; from.intensity = say.sky.shade[2] * 0.52; scene.add(above, above.target);

  if (say.lights) { const area = say.lights.over, laid_ = layLights(say.lights.all, area); all.mfPool.value = laid_; held.push(laid_); all.mfPoolAt.value.set(area[0], area[1], 1 / (area[2] - area[0]), 1 / (area[3] - area[1])); }

  // The sky.
  const heavens = say.sky.heavens ? heavensOn(say.sky, asker.ask) : null; if (heavens) { heavens.place(sun); held.push(heavens); } const dome = domeOf(), skyM = skyLook(all, heavens ? heavens.code : say.sky.hangs, heavens?.uniforms), sky = new Mesh(dome, skyM); sky.frustumCulled = false; sky.renderOrder = 5; scene.add(sky); held.push(dome, skyM); const cloudM = cloudLook(all), clouds = say.sky.clouds ? createClouds(say.sky.clouds, cloudM, say.seed) : null; held.push(cloudM); if (clouds) { scene.add(clouds.group); held.push(clouds); }

  if (say.weather || say.plumes) { const own = createWeather(say, all, AIR); for (const mesh of own.meshes) scene.add(mesh); held.push(own); }

  // The land: a square is cut in four when he is near. What isn't there yet is shown by the larger square it is part of.
  const landM = landLook(all, ownOf(say)), seaM = say.sea ? (say.sea.look === "lava" ? lavaLook(all, AIR) : seaLook(all)) : null, order = [1, 2, 8].map((each) => new BufferAttribute(pieces(each), 1)), squares = new Map(), eye = camera.position; held.push(landM); if (seaM) held.push(seaM); let turn = 0, stale = true;
  const joined = (it, out) => {
    const g = new BufferGeometry(), at = new InterleavedBuffer(out.pos, 4), to = new InterleavedBuffer(out.nor, 4); g.setAttribute("position", new InterleavedBufferAttribute(at, 3, 0)); g.setAttribute("low", new InterleavedBufferAttribute(at, 1, 3)); g.setAttribute("normal", new InterleavedBufferAttribute(to, 3, 0, true)); g.setAttribute("level", new InterleavedBufferAttribute(to, 1, 3)); g.setAttribute("dye", new BufferAttribute(out.tint, 4, true)); g.setAttribute("skin", new BufferAttribute(out.skin, 4, true)); g.setIndex(order[out.most < land.sea - 1 ? 1 : 0]);
    const high = (out.most - out.least) / 2 + 2; g.boundingSphere = new Sphere(new Vector3(it.size / 2, (out.most + out.least) / 2, it.size / 2), Math.hypot(it.size * 0.7072, high)); it.least = out.least; it.most = out.most; it.g = g; it.mesh = new Mesh(g, landM); it.mesh.userData.land = true; it.mesh.receiveShadow = true; it.mesh.castShadow = it.size <= 64; if (seaM && out.least < land.sea) { const flat = new BufferGeometry(); for (const key of ["position", "low", "normal"]) flat.setAttribute(key, g.attributes[key]); flat.setIndex(order[out.most < land.sea - 0.5 && it.size > LEAST ? 2 : 1]); flat.boundingSphere = g.boundingSphere; it.sea = new Mesh(flat, seaM); it.sea.renderOrder = 10; }
    for (const mesh of [it.mesh, it.sea]) if (mesh) { mesh.position.set(it.x, 0, it.z); mesh.updateMatrixWorld(); mesh.matrixAutoUpdate = false; mesh.visible = false; scene.add(mesh); }
  };
  const off = (it) => { const dx = Math.max(it.x - eye.x, 0, eye.x - it.x - it.size), dz = Math.max(it.z - eye.z, 0, eye.z - it.z - it.size), dy = Math.max(0, eye.y - (it.most ?? 60)); return Math.hypot(dx, dz, dy); };
  const square = (x, z, size) => { const key = `${size},${x},${z}`; let it = squares.get(key); if (!it) { it = { key, x, z, size, mesh: null, sea: null, seen: turn }; squares.set(key, it); const mine = it; asker.ask(["tile", x, z, size], off(it) / size + (size === MOST ? -9 : 0), () => mine.gone).then((out) => { if (out && !mine.gone && !gone) { joined(mine, out); stale = true; } }); } it.seen = turn; return it; };
  const show = (it) => { it.mesh.visible = true; if (it.sea) it.sea.visible = true; };
  /** Shows a square or its four quarters; false if something of it is not there. */
  const lay = (it) => {
    if (it.size > LEAST && off(it) < it.size * SPLIT) { const half = it.size / 2, four = [square(it.x, it.z, half), square(it.x + half, it.z, half), square(it.x, it.z + half, half), square(it.x + half, it.z + half, half)]; if (four.every((one) => one.mesh)) { for (const one of four) lay(one); return; } want += 1; }
    if (it.mesh) show(it); else want += 1;
  };
  let want = 0, laid = new Vector3(1e9, 0, 0), turns = 0, summed = 0;
  const layAll = () => {
    if (!stale && laid.distanceToSquared(eye) < 2.5) return; stale = false; laid.copy(eye); turn += 1; want = 0; for (const it of squares.values()) if (it.mesh) { it.mesh.visible = false; if (it.sea) it.sea.visible = false; }
    const i = Math.floor(eye.x / MOST), j = Math.floor(eye.z / MOST); for (let a = -1; a <= 1; a += 1) for (let b = -1; b <= 1; b += 1) lay(square((i + a) * MOST, (j + b) * MOST, MOST)); let sum = 0; for (const it of squares.values()) if (it.mesh?.visible) sum += it.mesh.id * 1.37 + 1; if (sum !== summed) { summed = sum; turns += 1; }
    if (squares.size > KEEP) for (const it of [...squares.values()].sort((a, b) => a.seen - b.seen).slice(0, squares.size - KEEP)) if (it.seen < turn - 3) { it.gone = true; squares.delete(it.key); if (it.mesh) { scene.remove(it.mesh); if (it.sea) scene.remove(it.sea); it.g.dispose(); } }
  };

  // What stands on it: one net of points for every shape and distance, drawn as often as it stands there.
  const shade = thingShade(all), rows = {}, looks = new Map(); held.push(shade);
  const lookFor = (a, b) => { const key = `${a},${b}`; if (!looks.has(key)) { const m = thingLook(all, { value: { x: a, y: b, isVector2: true } }); looks.set(key, m); held.push(m); } return looks.get(key); };
  for (const [name, [make, far, casts, block, water = false]] of Object.entries({ ...shapesOf(say.dyes), ...(say.kit ? KITS[say.kit]() : null), ...shapes })) rows[name] = { name, make, far, casts, block, water, nets: null };
  // (Four steps: near, middle, far, and as little as makes a tower on the horizon. A shape has as many as it has distances.)
  const FINE = [1, 0.5, 0.22, 0.1], stops = createStops(land, (name) => rows[name]?.block || 0);
  const netsOf = (row) => { if (!row.nets) row.nets = row.far.map((to, n) => { if (!to) return null; const own = row.make(FINE[n]), g = new InstancedBufferGeometry(); for (const [key, one] of Object.entries(own.attributes)) g.setAttribute(key, one); g.setIndex(own.index); const mesh = new Mesh(g, lookFor(n ? row.far[n - 1] : 0, to)); mesh.frustumCulled = false; mesh.matrixAutoUpdate = false; mesh.receiveShadow = true; mesh.castShadow = row.casts && n < 2; mesh.customDepthMaterial = shade; mesh.renderOrder = n; mesh.visible = false; scene.add(mesh); held.push(g); const it = { mesh, g, from: n ? row.far[n - 1] * 0.8 : 0, to, room: 0, many: 0, list: null, buffer: null }; grow(it, 16); return it; }); return row.nets; };
  const grow = (it, room) => { const list = new Float32Array(room * ROW); if (it.list) list.set(it.list.subarray(0, it.many * ROW)); it.list = list; it.room = room; it.buffer = new InstancedInterleavedBuffer(list, ROW); it.buffer.setUsage(35048); it.g.setAttribute("dyeAt", new InterleavedBufferAttribute(it.buffer, 4, 0)); it.g.setAttribute("sizes", new InterleavedBufferAttribute(it.buffer, 2, 4)); it.g.setAttribute("dyes", new InterleavedBufferAttribute(it.buffer, 4, 6)); };
  const cells = new Map(), lists = {}; say.grows.forEach((one) => { lists[one.net] = true; });
  const cell = (key, ask, x, z, r, first) => { let it = cells.get(key); if (!it) { it = { key, x, z, r, rows: null, seen: turn, low: 0, high: 0 }; cells.set(key, it); const mine = it; asker.ask(ask, first, () => mine.gone).then((out) => { if (out && !gone) { mine.rows = Object.entries(out.rows); if (!ask[1] || ask[1] !== "low") stops.add(key, mine.rows); filled = null; let low = 1e9, high = -1e9; for (const [, list] of mine.rows) for (let n = 0; n < list.length; n += ROW) { if (list[n + 1] < low) low = list[n + 1]; if (list[n + 1] + list[n + 5] * 12 > high) high = list[n + 1] + list[n + 5] * 12; } mine.low = low; mine.high = high; } }); } it.seen = turn; return it; };
  let spot = null, near = []; const reach = say.towns ? 7000 : 0;
  const around = () => {
    if (spot && Math.hypot(spot.x - eye.x, spot.z - eye.z) < 8 && Math.abs(spot.y - eye.y) < 40) return; spot = eye.clone(); near = [];
    for (const net of Object.keys(lists)) { const [size, far] = NETS[net]; if (eye.y > far * 1.2 + 60) continue; const i0 = Math.floor((eye.x - far) / size), i1 = Math.floor((eye.x + far) / size), j0 = Math.floor((eye.z - far) / size), j1 = Math.floor((eye.z + far) / size); for (let i = i0; i <= i1; i += 1) for (let j = j0; j <= j1; j += 1) { const x = (i + 0.5) * size, z = (j + 0.5) * size, d = Math.hypot(x - eye.x, z - eye.z); if (d < far + size * 0.7) near.push(cell(`${net},${i},${j}`, ["wild", net, i, j, size], x, z, size * 0.75, 1 + d / 60 + (net === "tall" ? 0 : 1))); } }
    if (say.finds || say.trails) near.push(cell("finds", ["finds"], 0, 0, 3000, 0.4)); if (reach) for (const town of land.towns.near(eye.x, eye.z, reach)) near.push(cell(`town,${town.i},${town.j}`, ["town", town.i, town.j], town.x, town.z, town.first ? 1600 : 1600, 0.5 + Math.hypot(town.x - eye.x, town.z - eye.z) / 900));
    if (say.city) { const far = Math.min(say.city.reach + 800, say.city.far ?? 9000), i0 = Math.floor((eye.x - far) / CITY), i1 = Math.floor((eye.x + far) / CITY), j0 = Math.floor((eye.z - far) / CITY), j1 = Math.floor((eye.z + far) / CITY); for (let i = i0; i <= i1; i += 1) for (let j = j0; j <= j1; j += 1) { const x = (i + 0.5) * CITY, z = (j + 0.5) * CITY, d = Math.hypot(x - eye.x, z - eye.z); if (d < far && Math.hypot(x, z) < say.city.reach + CITY) near.push(cell(`city,${i},${j}`, ["city", i, j], x, z, CITY * 0.75, 0.6 + d / 700)); } }
    if (cells.size > near.length + 400) for (const it of [...cells.values()].sort((a, b) => a.seen - b.seen).slice(0, cells.size - near.length - 200)) if (!near.includes(it)) { it.gone = true; cells.delete(it.key); if (it.rows) stops.drop(it.key, it.rows); } filled = null;
  };
  const box_ = new Box3(), seenIn = new Frustum(), both = new Matrix4(), ball = new Sphere(); let filled = null, filledAt = new Vector3();
  const fill = () => {
    const came = !filled; if (filled && filledAt.distanceToSquared(eye) < 0.25 && filled.every((v, n) => Math.abs(v - camera.matrixWorldInverse.elements[n]) < 0.004)) return; filled = camera.matrixWorldInverse.elements.slice(0, 11); filledAt.copy(eye); both.multiplyMatrices(camera.projectionMatrix, camera.matrixWorldInverse); seenIn.setFromProjectionMatrix(both);
    for (const row of Object.values(rows)) if (row.nets) for (const it of row.nets) if (it) it.many = 0;
    near.sort((a, b) => Math.hypot(a.x - eye.x, a.z - eye.z) - a.r - Math.hypot(b.x - eye.x, b.z - eye.z) + b.r); // (What is near is drawn first and hides the rest.)
    for (const it of near) {
      if (!it.rows) continue; const d = Math.hypot(it.x - eye.x, it.z - eye.z), close = d - it.r < SHADE, up = Math.max(0, eye.y - it.high); ball.center.set(it.x, (it.low + it.high) / 2, it.z); ball.radius = Math.hypot(it.r, (it.high - it.low) / 2) + 6; if (!close && !seenIn.intersectsSphere(ball)) continue; const d0 = Math.hypot(Math.max(0, d - it.r), up), d1 = Math.hypot(d + it.r, Math.max(Math.abs(eye.y - it.low), Math.abs(it.high - eye.y)));
      for (const [name, list] of it.rows) { const row = rows[name]; if (!row) continue; for (const net of netsOf(row)) { if (!net || d0 > net.to || d1 < net.from) continue; const all_ = d1 < net.to && d0 >= net.from; while (net.room < net.many + list.length / ROW) grow(net, net.room * 2); if (all_) { net.list.set(list, net.many * ROW); net.many += list.length / ROW; continue; } const a = net.from * net.from, b = net.to * net.to, to = net.list; let o = net.many * ROW; for (let n = 0; n < list.length; n += ROW) { const dx = list[n] - eye.x, dy = list[n + 1] - eye.y, dz = list[n + 2] - eye.z, dd = dx * dx + dy * dy + dz * dz; if (dd < a || dd > b) continue; if (dd > 62500) { ball.center.set(list[n], list[n + 1] + list[n + 5] * 0.5, list[n + 2]); ball.radius = list[n + 5] + list[n + 4] * 4 + 8; if (!seenIn.intersectsSphere(ball)) continue; } for (let k = 0; k < ROW; k += 1) to[o + k] = list[n + k]; o += ROW; } net.many = o / ROW; } }
    }
    for (const row of Object.values(rows)) if (row.nets) for (const it of row.nets) if (it) { it.mesh.visible = it.many > 0 && !(left.has("plants") && PLANTS.test(row.name)); it.g.instanceCount = it.many; if (it.many) { it.buffer.clearUpdateRanges(); it.buffer.addUpdateRange(0, it.many * ROW); it.buffer.needsUpdate = true; } } if (came) fresh = true;
  };

  // What moves: as many of a shape as one likes, put anew for every picture: moving("boat", 8)(rows, how many), each row as spread.js has them. `far`: beyond this none.
  const moving = (name) => { const own = rows[name], nets = own.far.map((to, n) => { if (!to) return null; const shape = own.make(FINE[n]), g = new InstancedBufferGeometry(); for (const [key, one] of Object.entries(shape.attributes)) g.setAttribute(key, one); g.setIndex(shape.index); const mesh = new Mesh(g, lookFor(n ? own.far[n - 1] : 0, to)); mesh.frustumCulled = false; mesh.matrixAutoUpdate = false; mesh.receiveShadow = true; mesh.castShadow = own.casts && n < 2; mesh.customDepthMaterial = shade; mesh.visible = false; scene.add(mesh); held.push(g); const it = { mesh, g, from: n ? own.far[n - 1] * 0.8 : 0, to, room: 0, many: 0, list: null, buffer: null }; grow(it, 16); return it; }).filter(Boolean); return (list, many) => { for (const it of nets) { while (it.room < many) grow(it, it.room * 2); let k = 0; for (let n = 0; n < many; n += 1) { const o = n * ROW, d = Math.hypot(list[o] - eye.x, list[o + 1] - eye.y, list[o + 2] - eye.z); if (d < it.from || d > it.to) continue; for (let q = 0; q < ROW; q += 1) it.list[k * ROW + q] = list[o + q]; k += 1; } it.many = k; it.mesh.visible = k > 0; it.g.instanceCount = k; if (k) { it.buffer.clearUpdateRanges(); it.buffer.addUpdateRange(0, k * ROW); it.buffer.needsUpdate = true; } } }; };
  // What flies, glides and swims in the lanes of a city: put anew for every picture, by the time alone.
  const lanes = say.city?.lanes?.length ? createLanes(say.city.lanes, say.seed) : null, laneOf = {}; let drives = true, within = null; const drive = () => { if (lanes) for (const [name, [list, many]] of Object.entries(lanes.rows(all.seconds.value))) { if (!drives) { laneOf[name]?.(list, 0); continue; } if (within && within.shape === name) { const o = within.k * ROW; list[o + 4] = list[o + 5] = 0; } (laneOf[name] ||= moving(name))(list, many); } };
  // Shops one can look into and walk into (inside/insides.js).
  const insides = say.insides ? createInsides({ say: say.insides, all, base, noted }) : null, ahead = new Vector3(); if (insides) { scene.add(insides.group); held.push(insides); }
  let gone = false, fresh = true, shone = null, asked = false, since = 9; const side = new Vector3(0, 1, 0).cross(sun).normalize(), over = sun.clone().cross(side), middle = new Vector3();
  const shine = (x, z, now) => { const y = Math.max(0, land.height(x, z)); if (!now && shone && Math.hypot(x - shone.x, z - shone.z) < 10 && !fresh) return false; fresh = false; shone = { x, z }; const cut = (2 * SHADE) / light.shadow.mapSize.x, on = (w) => Math.round((x * w.x + y * w.y + z * w.z) / cut) * cut, s = light.shadow.camera; middle.copy(side).multiplyScalar(on(side)).addScaledVector(over, on(over)).addScaledVector(sun, x * sun.x + y * sun.y + z * sun.z); light.target.position.copy(middle); light.position.copy(middle).addScaledVector(sun, 500); light.target.updateMatrixWorld(); Object.assign(s, { left: -SHADE, right: SHADE, top: SHADE, bottom: -SHADE, near: 60, far: 900 }); s.updateProjectionMatrix(); light.shadow.normalBias = 0.07; { const cut_ = (2 * SHADE) / 1024, ax = Math.round(x / cut_) * cut_, az = Math.round(z / cut_) * cut_, t = above.shadow.camera; above.target.position.set(ax, y, az); above.position.set(ax + 0.01, y + 400, az); above.target.updateMatrixWorld(); Object.assign(t, { left: -SHADE, right: SHADE, top: SHADE, bottom: -SHADE, near: 1, far: 520 }); t.updateProjectionMatrix(); above.shadow.normalBias = 0.25; } if (now === true || !left.has("shadows")) light.shadow.needsUpdate = above.shadow.needsUpdate = true; return true; };
  const moment = () => { camera.updateMatrixWorld(); all.eye.value.copy(eye); layAll(); around(); fill(); drive(); if (insides) insides.step(eye, camera.getWorldDirection(ahead).setY(0).normalize()); };
  const settled = async () => { for (let calm = 0; calm < 2 && !gone;) { moment(); calm = asker.waiting || want ? 0 : calm + 1; stale = true; filled = null; await new Promise((go) => { setTimeout(go, 8); }); } moment(); };
  // High graphics: the whole city once more for shade and reflections (far.js), the water's mirror, and the film (film.js). `graphics("light")` takes all of it away again.
  let far_ = null, film = null, mirror = null, twin = null; const seenWide = [1, 1], flip = new Matrix4(), sheets = say.sheets || (say.sea ? [{ at: say.sea.at }] : []);
  // (For the far shade: how often the squares of land have changed, or draws those that are there as `with_` for the lens `from`.)
  const hills = (from, with_) => {
    if (!from) return turns; const was = [scene.overrideMaterial, renderer.shadowMap.autoUpdate, renderer.shadowMap.needsUpdate], hidden = scene.children.filter((one) => one.visible && !one.userData.land); for (const one of hidden) one.visible = false; Object.assign(renderer.shadowMap, { autoUpdate: false, needsUpdate: false }); scene.overrideMaterial = with_;
    const clear = renderer.autoClear; renderer.autoClear = false; renderer.render(scene, from); renderer.autoClear = clear; for (const one of hidden) one.visible = true; [scene.overrideMaterial, renderer.shadowMap.autoUpdate, renderer.shadowMap.needsUpdate] = was; return turns;
  };
  // Each piece of high graphics can be left out by itself, to measure what it costs: `effect("mirror", false)`. NO_… are pieces of shader (fine.js): after those everything is made ready anew.
  const EFFECTS = { mirror: "the water's mirror", mirrorSmall: "the mirror at full size (left out: half as wide)", corners: "shade in corners", glow: "glow", smooth: "smooth edges, four samples (left out: one)", shadows: "shadows thrown anew with every picture", farShade: "shade of far towers", around: "reflections of the city around", rooms: "rooms behind windows", lamps: "light of the lamps", slabs: "stone slabs", plants: "trees and plants" }, left = new Set(), CODES = { farShade: "NO_FAR", around: "NO_AROUND", rooms: "NO_ROOMS", lamps: "NO_LAMPS", slabs: "NO_SLABS" };
  const effect = (name, on = true) => { if (!EFFECTS[name] || left.has(name) === !on) return; if (on) left.delete(name); else left.add(name); if (CODES[name]) refine(all, Boolean(film), [...left].map((one) => CODES[one]).filter(Boolean)); if (name === "mirrorSmall") fit(); apply(); filled = null; }, apply = () => { if (!film) return; film.no.hollow = left.has("corners"); film.no.glow = left.has("glow"); film.samples(left.has("smooth") ? 0 : tier === "medium" ? 2 : 4); };
  // "low", "medium" or "maximum": only how it looks, never what is there. ("light" and "high" are the older names of the first and the last.)
  let tier = "low"; const graphics = (how) => {
    const next = { light: "low", high: "maximum" }[how] || how, high = next !== "low"; if (next === tier) return; const was = tier; tier = next; if (high && was !== "low") { light.shadow.map?.dispose(); light.shadow.map = null; light.shadow.mapSize.setScalar(tier === "maximum" ? 4096 : 2048); fresh = true; fit(); apply(); return; } stale = true; fresh = true; light.shadow.map?.dispose(); light.shadow.map = null; light.shadow.mapSize.setScalar(tier === "maximum" ? 4096 : 2048); light.shadow.radius = say.sky.airless ? 0.6 : high ? 2.2 : 1.5; refine(all, high); all.mfSun.value = say.sky.light.strong; from.intensity = say.sky.shade[2] * (!high ? 0.52 : say.city ? 0.10 : 0.34); above.intensity = say.sky.shade[2] * (!high ? 1.15 : say.city ? 0.75 : 1.0);
    if (!high) { film.dispose(); far_.dispose(); mirror.dispose(); film = far_ = mirror = null; return; } film = createFilm({ renderer, ...say.sky.film }); far_ = createFar({ renderer, rows, cells: () => cells.values(), all, say, parts: PARTS, dome, skyM, clouds: clouds?.group, land: say.city ? null : hills }); mirror = new WebGLRenderTarget(8, 8, { type: HalfFloatType }); twin = new PerspectiveCamera(); twin.matrixAutoUpdate = twin.matrixWorldAutoUpdate = false; all.mfMirror.value = mirror.texture; fit(); apply();
  };
  const fit = () => { if (!film) return; const [w, h] = seenWide; film.size(w, h); const by = left.has("mirrorSmall") || tier === "medium" ? 2 : 1; mirror.setSize(Math.max(8, w >> by), Math.max(8, h >> by)); all.mfDots.value.set(w, h); };
  // (Small things, benches, goods and low plants, are left out of it: from the water the bank hides them.)
  // (The water shows the world itself, seen from as far under it as he is above: the canal while he is near it, else the sea.)
  const mirrored = () => {
    const seen_ = ({ at, over }) => { if (!over) return true; box_.min.set(over[0], at - 0.1, over[1]); box_.max.set(over[2], at + 0.1, over[3]); return seenIn.setFromProjectionMatrix(both.multiplyMatrices(camera.projectionMatrix, camera.matrixWorldInverse)).intersectsBox(box_); }, sheet = !left.has("mirror") && sheets.find((one) => eye.y > one.at && (!one.over || (eye.x > one.over[0] && eye.z > one.over[1] && eye.x < one.over[2] && eye.z < one.over[3]))); if (!sheet || !seen_(sheet)) { all.mfFlat.value = -1e4; return; } const at = sheet.at, was = renderer.getRenderTarget(), own = all.eye.value.clone(), hidden = []; all.mfFlat.value = at; all.mfMirror.value = null;
    flip.set(1, 0, 0, 0, 0, -1, 0, 2 * at, 0, 0, 1, 0, 0, 0, 0, 1); twin.matrixWorld.multiplyMatrices(flip, camera.matrixWorld); twin.matrixWorldInverse.copy(twin.matrixWorld).invert(); twin.projectionMatrix.copy(camera.projectionMatrix); twin.projectionMatrixInverse.copy(camera.projectionMatrixInverse); all.eye.value.y = 2 * at - own.y; all.mfOver.value = at + 0.02; sky.position.copy(all.eye.value);
    for (const it of squares.values()) if (it.sea?.visible) { it.sea.visible = false; hidden.push(it.sea); } for (const row of Object.values(rows)) if (row.nets && (row.water || row.far.at(-1) <= 700)) for (const net of row.nets) if (net?.mesh.visible) { net.mesh.visible = false; hidden.push(net.mesh); }
    renderer.setRenderTarget(mirror); renderer.clear(); renderer.render(scene, twin); renderer.setRenderTarget(was); for (const one of hidden) one.visible = true; all.mfMirror.value = mirror.texture; all.mfOver.value = -1e4; all.eye.value.copy(own); sky.position.copy(own);
  };
  const draw = () => { if (!film) { renderer.render(scene, camera); return; } far_.step(!far_.ready); mirrored(); film.render(camera, () => { renderer.clear(); renderer.render(scene, camera); }); };
  return {
    say, land, renderer, scene, camera, light, all, moving, graphics, /** What high graphics are made of, by name, and each of it on or off (for measuring). */ effects: EFFECTS, effect, get high() { return Boolean(film); }, get tier() { return tier; }, sea: land.sea, edge: 1e9, /** The sun's shadows are thrown anew with the next picture; with medium graphics with every third. */ shadows() { asked = true; }, settled, rows, /** What goes in the lanes left out, or there again (for measuring). */ traffic(on) { drives = on; }, /** He sits in one of what goes in the lanes, { shape, k }, and sees its inside instead (doings/): that one isn't drawn. Or null. */ aboard(one) { within = one; }, lamps: [], solid: () => stops, /** How many squares he should already see things in, but nothing has come yet. */ waits: () => near.reduce((n, it) => n + (!it.rows && Math.hypot(it.x - eye.x, it.z - eye.z) < 3000 ? 1 : 0), 0),
    /** The light goes with him. (What stands round him is worked out as the picture is made.) */ follow(x, z, now = false) { if (now) moment(); return shine(x, z, now); },
    /** How high he stands there: on what is paved or on stilts, else on the ground. */
    ground: (x, z, y = 0) => { const h = land.height(x, z); return land.besides(x, z) <= 0 && (y > -1.2 || h > -2.5) ? Math.max(0, h, land.city ? land.city.deck(x, z) : 0) : h; },
    size(w, h, ratio) { renderer.setPixelRatio(ratio); renderer.setSize(w, h, false); camera.aspect = w / h; camera.updateProjectionMatrix(); seenWide[0] = Math.round(w * ratio); seenWide[1] = Math.round(h * ratio); fit(); },
    /** Settles once all that is seen from here is there, and the graphics card has ready what it is drawn with. */
    async ready() { await skinned; await heavens?.ready; await insides?.ready(); await settled(); await renderer.compileAsync(scene, camera); },
    /** All that stands in the scene, seen or not, is made ready for the graphics card: programs, pictures and shapes (made/prepare.js), so that nothing stops the page when it is first seen. Again after `graphics`. `tell`: how far it is, 0 to 1. */
    prepare: (tell) => prepared({ renderer, scene, camera, screen: !film, first: () => { fresh = true; moment(); shine(eye.x, eye.z, true); draw(); }, gone: () => gone, tell }).then(() => { fresh = true; }),
    render() { renderer.info.reset(); moment(); since += 1; if (asked && (tier !== "medium" || since >= 3)) { light.shadow.needsUpdate = true; asked = false; since = 0; } if (fresh) shine(eye.x, eye.z, left.has("shadows") ? "no" : true); sky.position.copy(eye); draw(); const { calls, triangles } = renderer.info.render, { geometries: shapes, textures: pictures } = renderer.info.memory; return { calls, triangles, land: [...squares.values()].reduce((n, it) => n + (it.mesh?.visible ? it.g.index.count / 3 : 0), 0), shapes, pictures, squares: squares.size, cells: cells.size }; },
    dispose() { gone = true; graphics("light"); asker.dispose(); for (const it of squares.values()) it.g?.dispose(); for (const one of held) one.dispose(); if (!given) { renderer.dispose(); renderer.forceContextLoss(); } },
  };
};
export { MANY };
