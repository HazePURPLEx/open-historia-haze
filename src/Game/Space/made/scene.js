/*! Open Historia — a made world to walk through: everything out of one description © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// `say`: one of worlds.js. It gives what walk/scene.js createWalk gives, so that the same walker, people and page can use it. The land is cut into squares, small ones near
// by and large ones far off (tile.js); what stands on it comes square by square as well (spread.js). Both are worked out beside the page and join when they are ready.
import { Box3, BufferAttribute, BufferGeometry, Color, DirectionalLight, Frustum, Group, HemisphereLight, InterleavedBuffer, InterleavedBufferAttribute, Matrix4, Mesh, HalfFloatType, PCFShadowMap, PerspectiveCamera, Scene, Sphere, Vector3, WebGLRenderer, WebGLRenderTarget } from "three";
import { paintArt } from "./art.js";
import { createAsker } from "./asked.js";
import { paintLeaves } from "./leaves.js";
import { heavensOn } from "./heavens.js";
import { AIR, cloudLook, dir, domeOf, grainOf, landLook, noted, PARTS, refine, seaLook, sharedOf, skyLook, thingLook, thingShade } from "./look.js";
import { createClouds } from "./clouds.js";
import { KITS, shapesOf } from "./kit.js";
import { CITY, createLanes, doorsAt } from "./city.js";
import { createInsides, waterShows } from "./inside/insides.js";
import { LAID, laidThere, loadLaid } from "./street/laid.js";
import { stopsOf } from "./inside/stops.js";
import { createTimes, toneInto, toneOf } from "./hours.js";
import { createHeap, MIRROR, PICTURE, SHADOW } from "./heap.js";
import { createLand } from "./land.js";
import { rgb } from "./noise.js";
import { lavaLook, ownOf } from "./ownLook.js";
import { nextTask } from "../../../runtime/nextTask.js";
import { AIRS, docksIn, withDocks } from "./planet/ring/skyCode.js";
import { prepared } from "./prepare.js";
import { evenSkins, loadSkins } from "./skins.js";
import { loadRooms } from "./furnished.js";
import { ROW } from "./spread.js";
import { createStreet } from "./street/street.js";
import { SHIPS } from "./kitShips.js";
import { createShips, createTrails, TRAIL } from "./ships.js";
import { createShots } from "./shots.js";
import { createStops } from "./stops.js";
import { createFar } from "./far.js";
import { createFilm } from "./film.js";
import { layLamps, layLights } from "./gleam.js";
import { MANY, pieces } from "./tile.js";
import { createPanes } from "./panes.js";
import { createWeather } from "./weather.js";
import { createWildlife } from "./wildlife/wildlife.js";

const FILMED = { bright: 0.62, shine: 0.10 };
const DEG = Math.PI / 180, PLANTS = /tree|green|kelp|bush|fern|grass|palm/, LEAST = 64, MOST = 8192, SPLIT = 1.05, SHADE = 120, KEEP = 260;
// The nets of squares things stand in: how wide a square is, and how far out they are asked for.
const NETS = { low: [32, 62], mid: [64, 200], tall: [128, 1000] };
const beside = () => new Worker(new URL("./landWorker.js", import.meta.url), { type: "module" });

/** The same world at another hour, "night" or "dusk": `say.night` and `say.dusk` (dusk.js) say what is otherwise then. */
export const atHour = (say, hour) => (hour !== "day" && say[hour] ? { ...say, sky: { ...say.sky, ...say[hour] }, sea: say.sea && { ...say.sea, ...say[hour].sea } } : say.night || say.dusk ? { ...say, lights: /* (Lamps are out by day, but not in a cave.) */ say.lights?.byDay ? say.lights : null } : say);

/** `hour`: "day", "dusk" or "night", and the light stays so. `time`: what o'clock it is, 0 to 24; then the light goes with whatever is told later (`made.time = 17.5`), where the world has a night. */
export const createMade = ({ canvas, say: given_, hour: asked_ = "day", time = null, worker = beside, workers = 3, renderer: given = null, base = "/", skins = `${base}space-age/made/skins.webp`, shapes = null }) => {
  // (Where the light goes with the clock, all that any of its hours needs stands ready from the start. Not where the sky is made of true bodies, heavens.js, and not in a place whose light was worked out for one hour, street.js.)
  const goes = Number.isFinite(time) && Boolean(given_.night) && !given_.sky.heavens && !given_.street, hour = goes ? "day" : asked_, say = goes ? { ...given_ } : atHour(given_, hour), renderer = given || new WebGLRenderer({ canvas, antialias: true, stencil: true, powerPreference: "high-performance", preserveDrawingBuffer: true }); renderer.shadowMap.enabled = true; renderer.shadowMap.type = PCFShadowMap; renderer.shadowMap.autoUpdate = true; renderer.info.autoReset = false;
  const scene = new Scene(), camera = new PerspectiveCamera(65, 1, 0.15, 16000), land = createLand(say), grain = grainOf(), all = sharedOf(say, grain), asker = createAsker(say, { many: workers, worker }), held = [grain], sun = all.toSun.value;
  const light = new DirectionalLight(new Color(...rgb(say.sky.light.colour)), say.sky.light.strong * (say.sky.light.dim ?? 1)); light.castShadow = true; light.shadow.autoUpdate = false; light.shadow.mapSize.set(2048, 2048); light.shadow.bias = -0.0006; light.shadow.radius = say.sky.airless ? 0.6 : 1.5; const from = new HemisphereLight(new Color(...rgb(say.sky.shade[0])), new Color(...rgb(say.sky.shade[1])), say.sky.shade[2]); scene.add(light, light.target, from);

  // What everything is covered with. Until it is there all is even.
  all.skins.value = evenSkins(); held.push({ dispose: () => all.skins.value.dispose() }); const skinned = loadSkins(skins).then((made) => { if (gone) { made.dispose(); return; } all.skins.value.dispose(); all.skins.value = made; }, (error) => console.warn("[made] the surfaces didn't come", error));
  const furnished = say.insides?.rooms ? loadRooms(`${base}${say.insides.folder}${say.insides.rooms}.webp`).then((made) => { if (gone) { made.dispose(); return; } all.mfRooms.value = made; all.mfFurnished.value = 1; held.push(made); }, (error) => console.warn("[made] the rooms didn't come", error)) : null;
  all.leaves = { value: paintLeaves() }; held.push(all.leaves.value); if (say.art) { all.art.value = paintArt(say.art, say.seed); held.push(all.art.value); }
  // The sky's own light comes from straight above and throws a wide soft shadow: so it is dim under roofs and trees.
  const above = new DirectionalLight(new Color(...rgb(say.sky.shade[0])), say.sky.shade[2] * 1.15); above.castShadow = true; above.shadow.autoUpdate = false; above.shadow.mapSize.set(1024, 1024); above.shadow.bias = -0.0012; above.shadow.radius = 3.2; from.intensity = say.sky.shade[2] * 0.52; scene.add(above, above.target);

  // (Without its lamps a city has no light of theirs either.)
  const daily = (one, to) => { to.mfDay.value = one.night && !one.lights ? 1 : 0; if (given_.lights && !one.lights) { to.mfWarm.value.setScalar(0); if (goes) to.mfOn.value.set(0, 0); } if (!one.sky.clouds) to.cloudy.value = 0; return to; }; daily(goes ? atHour(given_, "day") : say, all);
  if (say.lights) { const area = given_.lights.over, laid_ = layLights(given_.lights.all, area), lamps_ = layLamps(given_.lights.all, area); all.mfPool.value = laid_; all.mfLampAt.value = lamps_; held.push(laid_, lamps_); all.mfPoolAt.value.set(area[0], area[1], 1 / (area[2] - area[0]), 1 / (area[3] - area[1])); }

  // One sky for each hour, and in each the ring as that hour lights it: a picture of its own, drawn once.
  const docksOf = (one, name) => {
    if (!one.sky.docks) return null; const into = docksIn(), { at } = one.sky.docks, { fill, sunny, tint, pale, air } = AIRS[name] || AIRS.day; let done = false, picture = null; into.dkTint.value.set(...tint); into.dkPale.value.set(...pale); into.dkAir.value.set(...air);
    const drawn = import("./planet/ring/onSky.js").then(({ drawDocks }) => (gone || done ? null : drawDocks({ renderer, into, at, sun: dir(one.sky.docksFrom || one.sky.light.from), fill, sunny, gone: () => gone || done }))).then((made) => { if (!made) return; if (gone || done) { made.dispose(); return; } picture = made; into.dkMuch.value = 1; }, (error) => console.warn("[made] the ring of docks didn't come", error));
    return { into, drawn, dispose: () => { done = true; picture?.dispose(); } };
  };
  const skyOf = (one, docks, heavens_ = null, own = null) => { const hangs = heavens_ ? heavens_.code : one.sky.hangs; return skyLook({ ...all, ...docks?.into, ...own }, docks ? withDocks(hangs) : hangs, heavens_?.uniforms, own?.over); };
  // The sky. (`sky.docks`: { at: where on the Liss' world this is }: their ring of docks stands in it, planet/ring/onSky.js. `docksFrom`: where the suns are by night, [height, way], when the light here is the moon's.)
  const heavens = say.sky.heavens ? heavensOn(say.sky, asker.ask) : null; if (heavens) { const at = say.sky.heavens.sun; heavens.place(at ? sharedOf({ ...say, sky: { ...say.sky, light: { ...say.sky.light, from: at } } }, grain).toSun.value : sun); held.push(heavens); } const dome = domeOf(), ringed = []; held.push(dome, { dispose: () => { for (const one of ringed) one.dispose(); } });
  const ringOf = (one, name) => { const docks = docksOf(one, name); if (docks) ringed.push(docks); return docks; };
  // (Where the light goes with the clock there are as many skies as hours, one laid over the other. Each has its own sun: that of the evening is still there while the night, over it, already has its moon.)
  const times = goes ? createTimes(Object.fromEntries(["day", "dusk", "night"].filter((name) => name === "day" || given_[name]).map((name) => { const one = atHour(given_, name); return [name, toneOf(one, daily(one, sharedOf(one, grain)), FILMED)]; }))) : null;
  const skies = goes ? ["day", "dusk", "night"].filter((name) => name === "day" || given_[name]).map((name) => { const one = atHour(given_, name), much = { value: 0 }; return { name, much, look: skyOf(one, ringOf(one, name), null, { over: much, toSun: { value: name === "night" ? times.moon : times.sun } }) }; }) : [{ name: hour, much: { value: 1 }, look: skyOf(say, ringOf(say, hour), heavens) }];
  const skyIn = (into) => skies.map((one) => { const mesh = new Mesh(dome, one.look); mesh.frustumCulled = false; mesh.renderOrder = goes ? -6 : 5; into.add(mesh); return mesh; }), sky = new Group(), layers = skyIn(sky); for (const one of skies) held.push(one.look); scene.add(sky); const cloudM = cloudLook(all), heaps = say.sky.clouds, clouds = heaps ? createClouds(heaps, cloudM, say.seed) : null; if (clouds) clouds.group.visible = Boolean(say.sky.clouds); held.push(cloudM); if (clouds) { scene.add(clouds.group); held.push(clouds); }

  if (say.weather || say.plumes) { const own = createWeather(say, all, AIR); for (const mesh of own.meshes) scene.add(mesh); held.push(own); }

  if (say.panes) { const own = createPanes(say, all, AIR); for (const mesh of own.meshes) scene.add(mesh); held.push(own); }

  // The land: a square is cut in four when he is near. What isn't there yet is shown by the larger square it is part of.
  const own_ = ownOf(say); held.push(...(own_?.held || [])); const landM = landLook(all, own_), seaM = say.sea ? (say.sea.look === "lava" ? lavaLook(all, AIR) : seaLook(all)) : null, order = [1, 2, 8].map((each) => new BufferAttribute(pieces(each), 1)), squares = new Map(), eye = camera.position; held.push(landM); if (seaM) held.push(seaM); let turn = 0, stale = true;
  // (The water of a square has a shape of its own over the same points, and would keep them on the graphics card. The order of the corners belongs to all squares, and stays.)
  const cleared = (it) => { for (const g of [it.g, it.sea?.geometry]) if (g) { g.setIndex(null); g.dispose(); } };
  const joined = (it, out) => {
    const g = new BufferGeometry(), at = new InterleavedBuffer(out.pos, 4), to = new InterleavedBuffer(out.nor, 4); g.setAttribute("position", new InterleavedBufferAttribute(at, 3, 0)); g.setAttribute("low", new InterleavedBufferAttribute(at, 1, 3)); g.setAttribute("normal", new InterleavedBufferAttribute(to, 3, 0, true)); g.setAttribute("level", new InterleavedBufferAttribute(to, 1, 3)); g.setAttribute("dye", new BufferAttribute(out.tint, 4, true)); g.setAttribute("skin", new BufferAttribute(out.skin, 4, true)); g.setIndex(order[out.most < land.sea - 1 ? 1 : 0]);
    const high = (out.most - out.least) / 2 + 2; g.boundingSphere = new Sphere(new Vector3(it.size / 2, (out.most + out.least) / 2, it.size / 2), Math.hypot(it.size * 0.7072, high)); it.least = out.least; it.most = out.most; it.g = g; it.mesh = new Mesh(g, landM); it.mesh.userData.land = true; it.mesh.receiveShadow = true; it.mesh.castShadow = it.size <= 64 && !(out.most < land.sea - 1); /* (The bed of deep water throws none: nobody sees it, and the first such square would be worked out on the way, when he comes down to the sea.) */ if (seaM && out.least < land.sea) { const flat = new BufferGeometry(); for (const key of ["position", "low", "normal"]) flat.setAttribute(key, g.attributes[key]); flat.setIndex(order[out.most < land.sea - 0.5 && it.size > LEAST ? 2 : 1]); /* (The water lies on top, however deep the ground is under it.) */ flat.boundingSphere = new Sphere(new Vector3(it.size / 2, land.sea, it.size / 2), it.size * 0.7072 + 3); it.sea = new Mesh(flat, seaM); it.sea.renderOrder = 10; it.sea.userData.wet = true; }
    for (const mesh of [it.mesh, it.sea]) if (mesh) { mesh.position.set(it.x, 0, it.z); mesh.updateMatrixWorld(); mesh.matrixAutoUpdate = false; mesh.visible = false; scene.add(mesh); }
  };
  const off = (it) => { const dx = Math.max(it.x - eye.x, 0, eye.x - it.x - it.size), dz = Math.max(it.z - eye.z, 0, eye.z - it.z - it.size), dy = Math.max(0, eye.y - (it.most ?? 60)); return Math.hypot(dx, dz, dy); };
  const square = (x, z, size) => { const key = `${size},${x},${z}`; let it = squares.get(key); if (!it) { it = { key, x, z, size, mesh: null, sea: null, seen: turn }; squares.set(key, it); const mine = it; asker.ask(["tile", x, z, size], off(it) / size + (size === MOST ? -9 : 0), () => mine.gone).then((out) => { if (out && !mine.gone && !gone) { joined(mine, out); stale = true; } }); } it.seen = turn; return it; };
  const show = (it, dry) => { it.mesh.visible = true; if (it.sea && !dry) it.sea.visible = true; };
  /** Shows a square or its four quarters; false if something of it is not there. */
  const lay = (it, dry = false) => {
    // (Under a city the ground is the bed of the sea: seen only through water, and in larger squares.)
    if (it.size > LEAST && off(it) < it.size * SPLIT * (say.city && it.most < land.sea - 3 ? 0.4 : 1)) { const half = it.size / 2, four = [square(it.x, it.z, half), square(it.x + half, it.z, half), square(it.x, it.z + half, half), square(it.x + half, it.z + half, half)]; if (four.every((one) => one.mesh)) { /* (Open water that lies over all of it is drawn as one: its waves there are a matter of the look alone.) */ const deep = !dry && it.sea && it.most < land.sea - 3; if (deep) it.sea.visible = true; for (const one of four) lay(one, dry || deep); return; } want += 1; }
    if (it.mesh) show(it, dry); else want += 1;
  };
  let want = 0, laid = new Vector3(1e9, 0, 0), turns = 0, summed = 0;
  const layAll = () => {
    if (!stale && laid.distanceToSquared(eye) < 2.5) return; stale = false; laid.copy(eye); turn += 1; want = 0; for (const it of squares.values()) if (it.mesh) { it.mesh.visible = false; if (it.sea) it.sea.visible = false; }
    const i = Math.floor(eye.x / MOST), j = Math.floor(eye.z / MOST); for (let a = -1; a <= 1; a += 1) for (let b = -1; b <= 1; b += 1) lay(square((i + a) * MOST, (j + b) * MOST, MOST)); let sum = 0; for (const it of squares.values()) if (it.mesh?.visible) sum += it.mesh.id * 1.37 + 1; if (sum !== summed) { summed = sum; turns += 1; }
    if (squares.size > KEEP) for (const it of [...squares.values()].sort((a, b) => a.seen - b.seen).slice(0, squares.size - KEEP)) if (it.seen < turn - 3) { it.gone = true; squares.delete(it.key); if (it.mesh) { scene.remove(it.mesh); if (it.sea) scene.remove(it.sea); cleared(it); } }
  };

  // What stands on it: one net of points for every shape and distance, all of them in one heap (heap.js).
  const rows_ = { value: null }, thing = thingLook(all, rows_), shade = thingShade(all, rows_), rows = {}, heap = createHeap({ renderer, scene, look: thing, shade, numbers: rows_, lens: camera, row: ROW }); held.push(thing, shade, heap);
  // (The plainest of a shape is seen as far as ever, however near the finer ones end: `all.room`.)
  const spans = (it) => { const k = all.room.value; it.from = it.begins * 0.8 * k; it.to = it.last ? it.ends : it.ends * k; it.reach = it.last ? it.ends / k : it.ends; return it; }, roomy = (k) => { if (all.room.value === k) return; all.room.value = k; for (const it of netted) spans(it); filled = null; spot = null; }, netted = [];
  for (const [name, [make, far, casts, block, water = false]] of Object.entries({ ...shapesOf(say.dyes), ...(say.kit ? KITS[say.kit]() : null), ...shapes })) rows[name] = { name, make, far, casts, block, water, nets: null };
  // Fish, jellyfish and gliders, only to look at (wildlife/).
  const wild = say.wildlife ? createWildlife({ say, all, land, rows: () => rows, seed: say.seed }) : null; if (wild) { for (const mesh of wild.meshes) scene.add(mesh); held.push(wild); }
  // (Things with the light of their own lamps come out of a file, street/laid.js: until it is there they are not drawn.)
  const things_ = say.laid ? loadLaid(`${base}space-age/made/${say.laid}`).then(() => { filled = null; }, (error) => console.warn("[made] the things with their own light didn't come", error)) : null;
  // (Four steps: near, middle, far, and as little as makes a tower on the horizon. A shape has as many as it has distances.)
  const FINE = [1, 0.5, 0.22, 0.1], stops = createStops(say.street ? { ...land, besides: () => -9 } : land, (name) => rows[name]?.block || 0);
  const forShots = (row) => Math.min(2, row.far.filter(Boolean).length - 1), boxed = (row, g) => { if (!row.box) { g.computeBoundingBox(); row.box = g.boundingBox; } return g; };
  const levels = (row) => row.far.map((to, n) => { if (!to) return null; const g = boxed(row, row.make(FINE[n])), it = spans({ piece: heap.piece(g, `${row.name}/${n}`), /* (One of its drawings is kept, for shots.js.) */ g: n === forShots(row) ? g : null, casts: Boolean(row.casts && n < 2), begins: n ? row.far[n - 1] : 0, ends: to, last: n === row.far.length - 1, room: 0, many: 0, list: null, kinds: null }); netted.push(it); grow(it, 16); return it; }), netsOf = (row) => (row.nets ||= levels(row));
  const grow = (it, room) => { const list = new Float32Array(room * ROW), kinds = new Uint8Array(room); if (it.list) { list.set(it.list.subarray(0, it.many * ROW)); kinds.set(it.kinds.subarray(0, it.many)); } it.list = list; it.kinds = kinds; it.room = room; };
  const cells = new Map(), lists = {}; say.grows.forEach((one) => { lists[one.net] = true; });
  const cell = (key, ask, x, z, r, first) => { let it = cells.get(key); if (!it) { it = { key, x, z, r, rows: null, seen: turn, low: 0, high: 0 }; cells.set(key, it); const mine = it; asker.ask(ask, first, () => mine.gone).then((out) => { if (out && !gone) { mine.rows = Object.entries(out.rows); if (!ask[1] || ask[1] !== "low") stops.add(key, mine.rows); filled = null; let low = 1e9, high = -1e9; for (const [, list] of mine.rows) for (let n = 0; n < list.length; n += ROW) { if (list[n + 1] < low) low = list[n + 1]; if (list[n + 1] + list[n + 5] * 12 > high) high = list[n + 1] + list[n + 5] * 12; } mine.low = low; mine.high = high; } }); } it.seen = turn; return it; };
  let spot = null, near = [], shots = null; const reach = say.towns ? 7000 : 0;
  const around = () => {
    if (spot && Math.hypot(spot.x - eye.x, spot.z - eye.z) < 8 && Math.abs(spot.y - eye.y) < 40) return; spot = eye.clone(); near = [];
    for (const net of Object.keys(lists)) { const [size, far] = NETS[net]; if (eye.y > far * 1.2 + 60) continue; const i0 = Math.floor((eye.x - far) / size), i1 = Math.floor((eye.x + far) / size), j0 = Math.floor((eye.z - far) / size), j1 = Math.floor((eye.z + far) / size); for (let i = i0; i <= i1; i += 1) for (let j = j0; j <= j1; j += 1) { const x = (i + 0.5) * size, z = (j + 0.5) * size, d = Math.hypot(x - eye.x, z - eye.z); if (d < far + size * 0.7) near.push(cell(`${net},${i},${j}`, ["wild", net, i, j, size], x, z, size * 0.75, 1 + d / 60 + (net === "tall" ? 0 : 1))); } }
    if (say.finds || say.trails) near.push(cell("finds", ["finds"], 0, 0, 3000, 0.4)); if (reach) for (const town of land.towns.near(eye.x, eye.z, reach)) near.push(cell(`town,${town.i},${town.j}`, ["town", town.i, town.j], town.x, town.z, town.first ? 1600 : 1600, 0.5 + Math.hypot(town.x - eye.x, town.z - eye.z) / 900));
    if (say.city) { const far = Math.min(say.city.reach + 800, say.city.far ?? 9000), i0 = Math.floor((eye.x - far) / CITY), i1 = Math.floor((eye.x + far) / CITY), j0 = Math.floor((eye.z - far) / CITY), j1 = Math.floor((eye.z + far) / CITY); for (let i = i0; i <= i1; i += 1) for (let j = j0; j <= j1; j += 1) { const x = (i + 0.5) * CITY, z = (j + 0.5) * CITY, d = Math.hypot(x - eye.x, z - eye.z); if (d < far && Math.hypot(x, z) < say.city.reach + CITY) near.push(cell(`city,${i},${j}`, ["city", i, j], x, z, CITY * 0.75, 0.6 + d / 700)); } }
    if (cells.size > near.length + 400) for (const it of [...cells.values()].sort((a, b) => a.seen - b.seen).slice(0, cells.size - near.length - 200)) if (!near.includes(it)) { it.gone = true; cells.delete(it.key); if (it.rows) stops.drop(it.key, it.rows); } filled = null;
  };
  const box_ = new Box3(), seenIn = new Frustum(), both = new Matrix4(), ball = new Sphere(); let filled = null, sorted = null; const filledAt = new Vector3();
  // Which of all that stands there is put into the picture: what he sees, what the water shows him, and, for the one picture in which shadows are thrown anew, what stands where they are thrown, behind him too.
  // (Every shape as a ball round its middle; one that leans, as a ball round its foot. `cuts`: the four sides of the lens, then the same for the water's mirror; `at`: how high the water is.)
  const cuts = new Float64Array(32), measured = (row) => { if (!row.ball) { const { min, max } = row.box; row.ball = [Math.hypot(Math.max(-min.x, max.x), Math.max(-min.z, max.z)), (min.y + max.y) / 2, (max.y - min.y) / 2, Math.max(-min.y, max.y)]; } return row.ball; };
  const lens = () => { for (let n = 0; n < 4; n += 1) { const { normal: { x, y, z }, constant } = seenIn.planes[n]; cuts[n * 4] = x; cuts[n * 4 + 1] = y; cuts[n * 4 + 2] = z; cuts[n * 4 + 3] = constant; const o = 16 + n * 4; cuts[o] = x; cuts[o + 1] = -y; cuts[o + 2] = z; cuts[o + 3] = constant + 2 * y * water; } };
  let water = 0, whole = false, wet = null; const within = (o, x, y, z, r) => { for (let n = o; n < o + 16; n += 4) if (cuts[n] * x + cuts[n + 1] * y + cuts[n + 2] * z + cuts[n + 3] < -r) return false; return true; };
  // (Whether the water can show it: the look from him down to where it stands upside down has to meet the water, and not the bank beside it. `low`, `high`: from where to where it goes up, `r`: how wide it is. The waves bend the look a little, so there is room to spare.)
  const shows = (x, z, low, high, r) => { const where = wet.water || wet.over; if (!where) return true; const up = eye.y - water, dx = x - eye.x, dz = z - eye.z, a = up / (up + Math.max(0.01, low - water)), b = up / (up + Math.max(0.01, high - water)), more = r + 3 + 0.06 * Math.min(300, Math.sqrt(dx * dx + dz * dz)), x0 = eye.x + dx * a, x1 = eye.x + dx * b, z0 = eye.z + dz * a, z1 = eye.z + dz * b; return Math.min(x0, x1) - more < where[2] && Math.max(x0, x1) + more > where[0] && Math.min(z0, z1) - more < where[3] && Math.max(z0, z1) + more > where[1]; };
  // (What it is wanted for: 1 the picture, 2 the water's mirror, 4 only a shadow; or 0.)
  const needs = (list, n, ball_, casts) => {
    const wide = list[n + 4], tall = list[n + 5], leans = list[n + 9] > 1.9, x = list[n], y = list[n + 1] + (leans ? 0 : tall * ball_[1]), z = list[n + 2], a = wide * ball_[0], b = tall * (leans ? ball_[3] : ball_[2]), r = Math.sqrt(a * a + b * b) + 1.5, for_ = (within(0, x, y, z, r) ? 1 : 0) + (wet && within(16, x, y, z, r) && shows(x, z, y - b - 1.5, y + b + 1.5, a) ? 2 : 0); if (for_ || !whole || !casts) return for_;
    const dx = x - eye.x, dy = y - eye.y, dz = z - eye.z, far = SHADE + 16 + r; return (Math.abs(dx) < far && Math.abs(dz) < far) || (Math.abs(dx * side.x + dy * side.y + dz * side.z) < far && Math.abs(dx * over.x + dy * over.y + dz * over.z) < far) ? 4 : 0;
  };
  // Into the heap (heap.js): first what only throws a shadow, then what only the water shows, then what is seen in both, then the rest. So each of the three is one run of rows. `twin_`: the shape the water shows, or null.
  const laidDown = (it, twin_) => {
    const { many, kinds, list, piece } = it; if (!many) return; heap.room(many); const first = heap.rows, ends = [0, 0, 0, 0]; for (const [n, kind] of [4, 2, 3, 1].entries()) { for (let k = 0; k < many; k += 1) if (kinds[k] === kind) heap.puts(list, k * ROW); ends[n] = heap.rows; }
    heap.draws(PICTURE, piece, ends[1], ends[3] - ends[1], it.begins, it.reach); if (twin_) heap.draws(MIRROR, twin_, ends[0], ends[2] - ends[0], it.begins, it.reach); if (it.casts) heap.draws(SHADOW, piece, first, many, it.begins, it.reach);
  };
  const fill = () => {
    const came = !filled, was = whole; whole = came || fresh || asked || light.shadow.needsUpdate; if (filled && whole === was && filledAt.distanceToSquared(eye) < 0.25 && filled.every((v, n) => Math.abs(v - camera.matrixWorldInverse.elements[n]) < 0.004)) return false; filled = camera.matrixWorldInverse.elements.slice(0, 11); filledAt.copy(eye); both.multiplyMatrices(camera.projectionMatrix, camera.matrixWorldInverse); seenIn.setFromProjectionMatrix(both); wet = sheetNow(); water = wet ? wet.at : 0; lens();
    for (const row of Object.values(rows)) if (row.nets) for (const it of row.nets) if (it) it.many = 0;
    // (What is near is drawn first and hides the rest. This runs for every picture in which he turns: it leaves no litter behind, or the page stops now and then to clear it away.)
    for (let n = 0; n < near.length; n += 1) { const it = near[n], dx = it.x - eye.x, dz = it.z - eye.z; it.off = Math.sqrt(dx * dx + dz * dz); } if (came || !sorted || sorted.distanceToSquared(eye) > 9) { sorted = eye.clone(); near.sort((a, b) => a.off - a.r - b.off + b.r); }
    for (let i = 0; i < near.length; i += 1) {
      const it = near[i]; if (!it.rows) continue; const d = it.off, close = d - it.r < SHADE, up = Math.max(0, eye.y - it.high); ball.center.set(it.x, (it.low + it.high) / 2, it.z); ball.radius = Math.hypot(it.r, (it.high - it.low) / 2) + 6; if (!close && !seenIn.intersectsSphere(ball)) continue; const d0 = Math.hypot(Math.max(0, d - it.r), up), d1 = Math.hypot(d + it.r, Math.max(Math.abs(eye.y - it.low), Math.abs(it.high - eye.y)));
      for (let r = 0; r < it.rows.length; r += 1) { const list = it.rows[r][1], row = rows[it.rows[r][0]]; if (!row || (LAID[row.name] && !laidThere())) continue; const nets = netsOf(row); for (let m = 0; m < nets.length; m += 1) { const net = nets[m]; if (!net || d0 > net.to || d1 < net.from) continue; const all_ = d1 < net.to && d0 >= net.from; while (net.room < net.many + list.length / ROW) grow(net, net.room * 2); const a = net.from * net.from, b = net.to * net.to, to = net.list, ball_ = measured(row); let many = net.many; for (let n = 0; n < list.length; n += ROW) { if (!all_) { const dx = list[n] - eye.x, dy = list[n + 1] - eye.y, dz = list[n + 2] - eye.z, dd = dx * dx + dy * dy + dz * dz; if (dd < a || dd > b) continue; } const kind = needs(list, n, ball_, net.casts); if (!kind) continue; for (let k = 0, o = many * ROW; k < ROW; k += 1) to[o + k] = list[n + k]; net.kinds[many] = kind; many += 1; } net.many = many; } }
    }
    // (Small things, benches, goods and low plants, are left out of the water: from there the bank hides them. And its waves blur what it shows: there every shape stands one step plainer than he sees it.)
    heap.begins(); for (let n = 0; n < FINE.length; n += 1) for (const row of Object.values(rows)) { const it = row.nets?.[n]; if (it && !(left.has("plants") && PLANTS.test(row.name))) laidDown(it, row.water || row.far.at(-1) <= 700 ? null : (row.nets[n + 1] || it).piece); } heap.stays(); if (came) fresh = true; return true;
  };

  // What moves: as many of a shape as one likes, put anew for every picture: moving("boat", 8)(rows, how many), each row as spread.js has them. `far`: beyond this none.
  const movers = [], moving = (name) => { const nets = levels(rows[name]).filter(Boolean); movers.push(...nets); return (list, many, seen = null) => { for (const it of nets) { while (it.room < many) grow(it, it.room * 2); let k = 0; for (let n = 0; n < many; n += 1) { const o = n * ROW, d = Math.hypot(list[o] - eye.x, list[o + 1] - eye.y, list[o + 2] - eye.z); if (d < it.from || d > it.to || (seen && !seen(list, o, name))) continue; for (let q = 0; q < ROW; q += 1) it.list[k * ROW + q] = list[o + q]; it.kinds[k] = 3; k += 1; } it.many = k; } }; };
  // What flies, glides and swims in the lanes of a city: put anew for every picture, by the time alone.
  const flown = say.city?.lanes || say.lanes || [] /* (a place without a city can have lanes too) */, lanes = flown.length ? createLanes(flown, say.seed) : null, ships = flown.some((one) => one.ship) ? createShips(flown, say.seed) : null, trails = ships ? createTrails(all, ships.trails.list.length / TRAIL) : null, laneOf = {}, flies = {}; if (trails) { scene.add(trails.mesh); held.push(trails); } let drives = true;
  // (Ships throw no shadow: only those are drawn that he sees, or that the water shows him.)
  const round_ = Object.fromEntries(Object.entries(SHIPS).map(([name, [half, low, top, end]]) => [name, Math.hypot(half, Math.max(-low, top), end)])), seen = (list, o, name) => { ball.radius = round_[name] * list[o + 4]; ball.center.set(list[o], list[o + 1], list[o + 2]); return seenIn.intersectsSphere(ball) || sheets.some(({ at }) => { ball.center.y = 2 * at - list[o + 1]; return seenIn.intersectsSphere(ball); }); };
  const drive = () => { if (insides && say.city?.trams?.length) insides.opens(doorsAt(say.city.trams[0], all.seconds.value)); if (lanes) for (const [name, [list, many]] of Object.entries(lanes.rows(all.seconds.value))) { if (!drives) { laneOf[name]?.(list, 0); continue; } flies[name] = [list, many]; insides?.goes(name, list, many, ROW, eye); (laneOf[name] ||= moving(name))(list, many); } if (ships) { seenIn.setFromProjectionMatrix(both.multiplyMatrices(camera.projectionMatrix, camera.matrixWorldInverse)); stops.lifts(); for (const [name, [list, many]] of Object.entries(ships.rows(all.seconds.value))) { if (drives) stops.lands(name, list, many, eye); (laneOf[name] ||= moving(name))(list, drives ? many : 0, seen); } trails.show(drives ? ships.trails : { list: ships.trails.list, many: 0 }); } };
  // Shops one can look into and walk into (inside/insides.js).
  const insides = say.insides ? createInsides({ say: say.insides, all, base, noted, ask: asker.ask }) : null, ahead = new Vector3(); if (insides) { stops.fixed(stopsOf(say.insides.units)); scene.add(insides.group); held.push(insides); }
  // A place whose light was worked out beforehand (street/street.js).
  const street = say.street ? createStreet({ folder: say.street, renderer, scene, all, base, ask: asker.ask }) : null; if (street) { scene.add(street.group); held.push(street); }
  let gone = false, fresh = true, shone = null, asked = false, since = 9; const side = new Vector3(), over = new Vector3(), middle = new Vector3();
  const shine = (x, z, now) => { const y = Math.max(0, land.height(x, z)); if (!now && shone && Math.hypot(x - shone.x, z - shone.z) < 10 && !fresh) return false; fresh = false; shone = { x, z }; side.set(0, 1, 0).cross(sun).normalize(); over.copy(sun).cross(side); const cut = (2 * SHADE) / light.shadow.mapSize.x, on = (w) => Math.round((x * w.x + y * w.y + z * w.z) / cut) * cut, s = light.shadow.camera; middle.copy(side).multiplyScalar(on(side)).addScaledVector(over, on(over)).addScaledVector(sun, x * sun.x + y * sun.y + z * sun.z); light.target.position.copy(middle); light.position.copy(middle).addScaledVector(sun, 500); light.target.updateMatrixWorld(); Object.assign(s, { left: -SHADE, right: SHADE, top: SHADE, bottom: -SHADE, near: 60, far: 900 }); s.updateProjectionMatrix(); light.shadow.normalBias = 0.07; { const cut_ = (2 * SHADE) / 1024, ax = Math.round(x / cut_) * cut_, az = Math.round(z / cut_) * cut_, t = above.shadow.camera; above.target.position.set(ax, y, az); above.position.set(ax + 0.01, y + 400, az); above.target.updateMatrixWorld(); Object.assign(t, { left: -SHADE, right: SHADE, top: SHADE, bottom: -SHADE, near: 1, far: 520 }); t.updateProjectionMatrix(); above.shadow.normalBias = 0.25; } if (now === true || !left.has("shadows")) light.shadow.needsUpdate = above.shadow.needsUpdate = true; return true; };
  const moment = () => { camera.updateMatrixWorld(); all.eye.value.copy(eye); layAll(); around(); if (!fill()) heap.begins(true); drive(); for (const it of movers) laidDown(it, it.piece); heap.ends(); if (wild) wild.step(all.seconds.value, eye, seenIn.setFromProjectionMatrix(both.multiplyMatrices(camera.projectionMatrix, camera.matrixWorldInverse)).planes, flies); if (insides) insides.step(eye, camera.getWorldDirection(ahead).setY(0).normalize()); };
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
  let tier = "low"; const tone = times ? times.tone : toneOf(say, all, FILMED), lit = () => { const high = tier !== "low", { strong, dim, much } = tone.one, { light: own, high: up, low } = tone.each; all.mfSun.value = strong; light.color.setRGB(own.x, own.y, own.z); light.intensity = strong * dim; from.color.setRGB(up.x, up.y, up.z); above.color.copy(from.color); from.groundColor.setRGB(low.x, low.y, low.z); from.intensity = much * (!high ? 0.52 : say.city ? 0.10 : 0.34); above.intensity = much * (!high ? 1.15 : say.city ? 0.75 : 1.0); };
  const graphics = (how) => {
    const next = { light: "low", high: "maximum" }[how] || how, high = next !== "low"; if (next === tier) return; const was = tier; tier = next; roomy(next === "medium" ? 0.62 : 1); if (high && was !== "low") { light.shadow.map?.dispose(); light.shadow.map = null; light.shadow.mapSize.setScalar(tier === "maximum" ? 4096 : 2048); fresh = true; fit(); apply(); return; } stale = true; fresh = true; light.shadow.map?.dispose(); light.shadow.map = null; light.shadow.mapSize.setScalar(tier === "maximum" ? 4096 : 2048); light.shadow.radius = say.sky.airless ? 0.6 : high ? 2.2 : 1.5; refine(all, high); lit();
    if (!high) { film.dispose(); far_.dispose(); mirror.dispose(); film = far_ = mirror = null; return; } film = createFilm({ renderer }); film.tone(tone.one.bright, tone.one.shine); far_ = createFar({ renderer, rows, cells: () => cells.values(), all, say, parts: PARTS, skies: skyIn, clouds: clouds?.group, land: say.city ? null : hills }); mirror = new WebGLRenderTarget(8, 8, { type: HalfFloatType }); twin = new PerspectiveCamera(); twin.matrixAutoUpdate = twin.matrixWorldAutoUpdate = false; all.mfMirror.value = mirror.texture; fit(); apply();
  };
  const fit = () => { if (!film) return; const [w, h] = seenWide; film.size(w, h); const by = left.has("mirrorSmall") || tier === "medium" ? 2 : 1; mirror.setSize(Math.max(8, w >> by), Math.max(8, h >> by)); all.mfDots.value.set(w, h); };
  // (Whatever says `userData.dry` is left out of it.)
  // (The water shows the world itself, seen from as far under it as he is above: the canal while he is near it, else the sea.)
  // (Shadows are thrown for the picture itself, with everything that throws one, and never for the water: it leaves things out and shows others plainer. It sees those of the picture before.)
  // (`water`: where that water really is, if that is less than the place `over` which he sees it from. Without either it is the sea: seen when he looks below the horizon anywhere in the picture.)
  const corner = new Vector3(), below = () => [-1, 1].some((a) => [-1, 1].some((b) => corner.set(a, b, 0.5).unproject(camera).sub(camera.position).normalize().y < 0.01));
  const seen_ = ({ at, over: from_, water: where = from_ }) => { if (!where) return below(); box_.min.set(where[0], at - 0.1, where[1]); box_.max.set(where[2], at + 0.1, where[3]); return seenIn.setFromProjectionMatrix(both.multiplyMatrices(camera.projectionMatrix, camera.matrixWorldInverse)).intersectsBox(box_); };
  /** The water whose mirror this picture needs, or null. */
  const sheetNow = () => { if (!film || left.has("mirror")) return null; const one = sheets.find(({ at, over: from_ }) => eye.y > at && (!from_ || (eye.x > from_[0] && eye.z > from_[1] && eye.x < from_[2] && eye.z < from_[3]))); return one && seen_(one) ? one : null; };
  // (Somebody of the game's own, a group with a body in it: hundreds of thousands of triangles for whoever stands where the water can't show them.)
  const unseen = (one) => { if (!one.isGroup || !wet) return false; if (one.userData.room) { const [x, z, turn, box] = one.userData.room; return !waterShows([x, z, turn], box, eye, wet); } one.userData.body ??= one.children.some((root) => root.getObjectByProperty("isSkinnedMesh", true)); const { x, y, z } = one.position; return one.userData.body && !(within(16, x, y + 1, z, 2) && shows(x, z, y, y + 2.2, 1)); };
  const mirrored = () => {
    const sheet = sheetNow(); if (!sheet) { all.mfFlat.value = -1e4; return; } const at = sheet.at, was = renderer.getRenderTarget(), own = all.eye.value.clone(), hidden = []; all.mfFlat.value = at; all.mfMirror.value = null; insides?.mirrored(true, own, sheet); street?.under(at + 0.02);
    flip.set(1, 0, 0, 0, 0, -1, 0, 2 * at, 0, 0, 1, 0, 0, 0, 0, 1); twin.matrixWorld.multiplyMatrices(flip, camera.matrixWorld); twin.matrixWorldInverse.copy(twin.matrixWorld).invert(); twin.projectionMatrix.copy(camera.projectionMatrix); twin.projectionMatrixInverse.copy(camera.projectionMatrixInverse); all.eye.value.y = 2 * at - own.y; all.mfOver.value = at + 0.02; sky.position.copy(all.eye.value);
    for (const it of squares.values()) { if (it.sea?.visible) { it.sea.visible = false; hidden.push(it.sea); } if (it.mesh?.visible && it.most < at) { it.mesh.visible = false; hidden.push(it.mesh); } }
    for (const one of scene.children) if (one.visible && (one.userData.dry || unseen(one))) { one.visible = false; hidden.push(one); } renderer.setRenderTarget(mirror); renderer.clear(); all.mfPoint.value.set(mirror.width / 2, mirror.height / 2); { const { shadowMap } = renderer, { autoUpdate, needsUpdate } = shadowMap; Object.assign(shadowMap, { autoUpdate: false, needsUpdate: false }); renderer.render(scene, twin); Object.assign(shadowMap, { autoUpdate, needsUpdate }); } all.mfPoint.value.set(seenWide[0] / 2, seenWide[1] / 2); renderer.setRenderTarget(was); for (const one of hidden) one.visible = true; insides?.mirrored(false); street?.under(-1e4); all.mfMirror.value = mirror.texture; all.mfOver.value = -1e4; all.eye.value.copy(own); sky.position.copy(own);
  };
  // What o'clock it is (hours.js): what every shader shares, the skies over one another, and now and then what is thrown and mirrored anew. (The shadows go in steps too small to see, so that not every picture has to throw them; those of the far towers and what glass shows of the city in larger ones.)
  const STEP = Math.cos(0.06 * DEG), FAR_STEP = Math.cos(0.2 * DEG), AROUND = 0.05; let now_ = goes ? time : null, told = null, thrown = null, seenAt = 0;
  const tells = () => {
    if (!goes || told === now_) return; const jumped = told === null || Math.abs(((now_ - told + 36) % 24) - 12) > 0.35; told = now_; const at = times.at(now_), way = tone.ways.toSun; toneInto(tone, all, true); all.sunA.value.copy(tone.ways.sunA); all.sunB.value.copy(tone.ways.sunB); lit(); film?.tone(tone.one.bright, tone.one.shine); if (clouds) clouds.group.visible = all.cloudy.value > 0.004;
    for (const [n, one] of skies.entries()) { const first = one.name === at.from; one.much.value = first ? 1 : one.name === at.to ? at.part : 0; for (const mesh of [layers[n], ...(far_ ? [far_.layers[n]] : [])]) { mesh.visible = one.much.value > 0.002; mesh.renderOrder = first ? -6 : -5; } }
    if (jumped || sun.dot(way) < STEP) { sun.copy(way); fresh = true; }
    if (!far_) return; if (jumped) { far_.ready = false; thrown = null; }
    if (!thrown || thrown.dot(way) < FAR_STEP) { thrown = way.clone(); if (!jumped) far_.relit(true, false); } if (jumped || Math.abs(now_ - seenAt) > AROUND) { seenAt = now_; if (!jumped) far_.relit(false, true); }
  };
  const draw = () => { if (!film) { renderer.render(scene, camera); return; } far_.step(!far_.ready); street?.around(); mirrored(); street?.mirror(camera, ...seenWide, sky); film.render(camera, () => { renderer.clear(); renderer.render(scene, camera); }); };
  return {
    say, land, renderer, scene, camera, light, all, moving, graphics, wildlife: wild, /** What high graphics are made of, by name, and each of it on or off (for measuring). */ effects: EFFECTS, effect, get high() { return Boolean(film); }, get tier() { return tier; }, sea: land.sea, edge: 1e9, /** The sun's shadows are thrown anew with the next picture; with medium graphics with every third. */ shadows() { asked = true; }, settled, rows, /** The water that this look shows a mirror of, or null. */ water: () => sheetNow(), /** What passing in the lanes left out, or there again (for measuring). */ traffic(on) { drives = on; }, lamps: [], solid: () => stops, /** Tells of what stands within `r` metres: tell(the square it came with, the shape's name, its rows: spread.js); and the net of a shape, a coarse one. */ standing: (x, z, r, tell) => { for (const it of cells.values()) if (it.rows && Math.hypot(it.x - x, it.z - z) < r + it.r) for (const [name, list] of it.rows) tell(it.key, name, list); }, shapeOf: (name) => { const row = rows[name]; if (!row) return null; const nets = row.nets?.filter(Boolean); return nets?.length ? nets[Math.min(1, nets.length - 1)].g : row.make(0.5); }, /** What a shot or a look meets (shots.js). */ shots: () => (shots ||= createShots({ near: () => near, stops, shape: (name) => { const row = rows[name]; if (!row) return null; const n = forShots(row); return row.nets?.[n]?.g || row.make(FINE[n]); } })), /** How many squares he should already see things in, but nothing has come yet. */ waits: () => near.reduce((n, it) => n + (!it.rows && Math.hypot(it.x - eye.x, it.z - eye.z) < 3000 ? 1 : 0), 0),
    /** The light turns with him. (What stands round him is worked out as the picture is made.) */ follow(x, z, now = false) { if (now) moment(); return shine(x, z, now); },
    /** How high he stands there: on what is paved or on stilts, else on the ground. */
    ground: (x, z, y = 1e9) => { if (street) return street.ground(x, z); const low = y < 2.5 && land.city?.low ? land.city.low(x, z) : null; if (low !== null) return low; const h = Math.max(land.height(x, z), land.tread(x, z, y)); return land.besides(x, z) <= 0 && (y > -1.2 || h > -2.5) ? Math.max(0, h, land.city ? land.city.deck(x, z) : 0) : h; },
    size(w, h, ratio) { renderer.setPixelRatio(ratio); renderer.setSize(w, h, false); camera.aspect = w / h; camera.updateProjectionMatrix(); seenWide[0] = Math.round(w * ratio); seenWide[1] = Math.round(h * ratio); all.mfPoint.value.set(seenWide[0] / 2, seenWide[1] / 2); fit(); },
    /** Settles once all that is seen from here is there, and the graphics card has ready what it is drawn with. */
    async ready() { await skinned; await furnished; await things_; await heavens?.ready; for (const one of ringed) await one.drawn; await insides?.ready(); await street?.ready(); if (street && !street.stood) { street.stood = true; stops.fixed(street.stops); } await settled(); await renderer.compileAsync(scene, camera); },
    /** All that stands in the scene, seen or not, is made ready for the graphics card: programs, pictures and shapes (made/prepare.js), so that nothing stops the page when it is first seen. Again after `graphics`. `tell`: how far it is, 0 to 1. */
    async prepare(tell) {
      // (Every shape that stands anywhere here, not only those in view: the largest take a tenth of a second to make, and would stop him when he first turns to them.)
      let from_ = performance.now(); for (const it of [...cells.values()]) for (const [name] of it.rows || []) if (rows[name] && !rows[name].nets) { netsOf(rows[name]); if (performance.now() - from_ > 24) { await nextTask(); if (gone) return; from_ = performance.now(); } }
      await prepared({ renderer, scene, camera, screen: !film, first: () => { fresh = true; tells(); moment(); shine(eye.x, eye.z, true); draw(); }, gone: () => gone, tell }); fresh = true; filled = null;
    },
    /** What o'clock it is, 0 to 24, or null where the light doesn't go with it: it stays as it came. */ get time() { return now_; }, set time(h) { if (goes && Number.isFinite(h)) now_ = ((h % 24) + 24) % 24; },
    render() { renderer.info.reset(); tells(); moment(); since += 1; if (asked && (tier !== "medium" || since >= 3)) { light.shadow.needsUpdate = true; asked = false; since = 0; } if (fresh) shine(eye.x, eye.z, left.has("shadows") ? "no" : true); sky.position.copy(eye); draw(); const { calls, triangles } = renderer.info.render, { geometries: shapes, textures: pictures } = renderer.info.memory; return { calls, triangles, land: [...squares.values()].reduce((n, it) => n + (it.mesh?.visible ? it.g.index.count / 3 : 0), 0), shapes, pictures, squares: squares.size, cells: cells.size }; },
    dispose() { gone = true; graphics("light"); asker.dispose(); for (const it of squares.values()) cleared(it); for (const one of held) one.dispose(); if (!given) { renderer.dispose(); renderer.forceContextLoss(); } },
  };
};
export { MANY };
