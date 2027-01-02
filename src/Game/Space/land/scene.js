/*! Open Historia — one picture from space down to the ground, and back © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// He can go down anywhere. The ground is made round him as he goes (open/), and everything is counted from a point that goes along with him (way.js placesOn); near his city that is its middle.
// There is no moment where one picture is put in the place of another. The world as fly/ draws it stays there all the way, seen from where he is, and the ground of walk/ lies over it
// in its true place: from far above it is a few points of the picture, and it comes in while it is that small. So nothing needs to be hidden, and it works without air as well.
// The order of a picture: the world and the sky (fly/scene.js `beyond`), the ground with its own light, haze and clouds (walk/), his ship, and the glow of the air.
// `frame` takes the same keys as fly/scene.js and gives back what to write over the picture. The ground is made a little at a time (`prepare`) while he is still in space.
import * as THREE from "three";
import { seaOf, step as smoothStep } from "../ground/land.js";
import { soilOf } from "../ground/soils.js";
import { readyHands } from "../arms/hands.js";
import { createRover } from "./rover.js";
import { createCrew } from "../open/crew.js";
import { overgrown } from "../../../runtime/space/age/swampWorld.js";
import { themeOf } from "../../../runtime/space/age/worldThemes.js";
import { createOver } from "../made/join/overIn.js";
import { themeFor } from "../made/special/quiet.js";
import { groundOf } from "../fly/oddWorld.js";
import { createWild } from "../life/wild/scene.js";
import { airsOf } from "../made/join/airs.js";
import { createBlown } from "../made/join/blown.js";
import { createFindsHere } from "../made/finds/inGame.js";
import { createThings } from "../made/join/things.js";
import { shared } from "../made/join/squares.js";
import { skinsReady } from "../made/join/surfaces.js";
import { createHeights, pavedAt, ripple } from "../open/height.js";
import { ordinaryOf } from "../open/ordinary.js";
import { groundOfWorld } from "../open/real.js";
import { createOpen } from "../open/scene.js";
import { townOn } from "../open/town.js";
import { createTown } from "../streets/scene.js";
import { createHavens } from "../port/havens.js";
import { makePortScene } from "../port/scene.js";
import { underOf } from "../port/plain.js";
import { lookOf } from "../walk/groundLook.js";
import { createLocks } from "../walk/locks.js";
import { createLilies } from "../walk/lilies.js";
import { createDust } from "../walk/dust.js";
import { createFalls } from "../walk/falls.js";
import { createMeadow } from "../walk/meadow.js";
import { createShoots } from "../walk/shoots.js";
import { createFountains } from "../walk/fountains.js";
import { createMist } from "../walk/mist.js";
import { createSteam } from "../walk/steam.js";
import { createBlocks } from "../walk/blocks.js";
import { createMasts } from "../walk/masts.js";
import { createMirror } from "../walk/brine.js";
import { createCubes } from "../walk/saltCubes.js";
import { createTowers } from "../walk/saltTowers.js";
import { createDrownedTown } from "../walk/drownedTown.js";
import { createFloatTown } from "../walk/floatTown.js";
import { createRoundCity } from "../walk/roundCity.js";
import { createScatter } from "../walk/scatter.js";
import { createWaiting, finestOf } from "../open/tiles.js";
import { createScrub } from "../walk/scrub.js";
import { createWeepers } from "../walk/weepers.js";
import { createLost } from "../open/lost/scene.js";
import { withBlades } from "../walk/blades.js";
import { bareOn } from "../walk/glass.js";
import { createThorns } from "../walk/thorn.js";
import { createOutdoors } from "../walk/outdoors.js";
import { cityOf, heightHere } from "../walk/plan.js";
import { createSolid, WIDE } from "../walk/solid.js";
import { createWalker, EYE } from "../walk/walker.js";
import { pullAt } from "../../../runtime/space/pull.js";
import { makeWalk } from "../walk/scene.js";
import { createClouds, makeHeaps } from "./clouds.js";
import { inSteps } from "../fly/pace.js";
import { createEyes } from "../fly/firstPerson.js";
import { createGazing } from "../fly/gaze.js";
import { createGlow } from "./glow.js";
import { createGuns } from "./guns.js";
import { createLamps } from "./lamps.js";
import { lieOn, padsOf, roofsOf } from "./lie.js";
import { createStanding } from "./ship.js";
import { joinsReady, lampsReady, screenReady } from "../zoom/madeReady.js";
import { call, CLOSE, comes, placeFor as placeBy, roomOf } from "./call.js";
import { between, byItself, createWay, FOOT, goesDown, hangOver, highOf, liftOff, moveTo, placesOn, ROOM, roomNear, setDown, shownHigh, siteOn, smooth, spotUnder, standAt, step, upAt } from "./way.js";

const ballAt = ({ lng, lat }) => { const a = (lng * Math.PI) / 180, b = (lat * Math.PI) / 180; return [Math.sin(a) * Math.cos(b), Math.sin(b), Math.cos(a) * Math.cos(b)]; };
const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z), ease = (rate, dt) => 1 - Math.exp(-rate * dt), LENS = 52, ON_FOOT = 65, GLIDE = 2.4, STREWN = 900, LOST = 4, /* seconds */ LACKS = 2.5;
// How high haze and dust hang over the ground, in metres.
const HAZE = 1400; // (A mist as thick as a drowned world's lies four times as low, seen from above: or nothing of the ground would show.)
// How much of the haze that hangs over a city is left where he can see for fifty kilometres.
const CLEARER = 0.4;
// By night: how much wider his eyes are open, and how much less comes from the sky.
const NIGHT = 0.6, DARK = 0.7;
// How much more light comes from a clear blue sky on the Earth, and how much less by night there: its nights are those of a bright moon.
const SHADE = 2.2, CLEAR = 0.6;
// How bright a low Sun is where there is no air, and the light of the stars there.
const BARE_SUN = 4, STARS = new THREE.Color().setRGB(0.24, 0.28, 0.36);
// What a low Sun does to the colours of the land.
const LOW_SUN = V(1.12, 0.71, 0.48);
// From how far off his space port, or his launch site, is built, in metres; and nearer than that he can't set down before it stands.
const PORT_FROM = 150000, AT_PORT = 3000;
// (What goes to the workers for the land round a port: no pictures of the Earth.)
const SPECK = Object.freeze({ w: 1, h: 1, data: new Uint8ClampedArray(4) });

// The six ways to look: ahead, left, behind, right, up and down.
const SIDES = [[0, 0], [0, 1], [0, 2], [0, -1], [1, 0], [-1, 0]];
/** `fly`: createFly's; `place`: what placeToFly gave it; `mark`: the one of its marks he comes down at; `city`: walk/plan.js cityOf; `craft`: fly/scene.js craftOf; `on`: the renderer all of them draw with; `painted`: skies.js, its sky, and `over`: the place { lng, lat } it was made for, where that isn't this one;
    `others`: more places of his there, marked as this one is; `hear`: guns.js;
    `start`: gives a worker for the ground (open/crew.js);
    `ports`: his space port and his launch site on the Earth, as open/real.js takes them;
    `drives`: { kept, keep } (rover.js), where he may drive his rover; `folk`: where the scene maker's people are, for those in the streets of real towns, or null for none.
    `seeks`: its weather and what there is to find there, made/finds/inGame.js's { weather, hour, rules, loud, finds }, or null;
    `lit()`: the way to its Sun, where that isn't the one fly/ has just now: he is still on his way there;
    `feet`: who has him on foot while he is out, or null for only walking about: { begin({ walk, city, at, outdoors, home }) gives an afoot.js one, moves(), turn(dt, tall) one picture of it, end() }. */
export const createLanding = ({ fly, on: renderer, canvas, place, mark, city, craft, calm = false, seed = 0, near = "", full = true, painted = null, over: under = mark, others = [], hear = () => {}, start = undefined, feet = null, folk = null, ports = [], drives = null, seeks = null, lit = () => fly.lit.sun }) => {
  const [ball] = place.balls, { airless, seaTint, real = null, plain: ownLand = null, made = null } = place.world, { maps, look: drawn } = groundOf(place.world, renderer), around = ball.r * ball.km * 1000, pads = padsOf(city), { bars } = city, air = bars.air, world = { maps, look: drawn, radius: around, airless, seaTint, ...(real ? { real } : {}), ...(real && ports.length ? { ports } : {}), ...(made ? { made } : {}), ...(ownLand ? { real: null, ports: null, plain: ownLand, maps: { heights: SPECK, rivers: SPECK, base: SPECK } } : {}) }; let grows = drawn, plain = groundOfWorld(world); const levelAt = (up) => Math.max(plain.level(up.x, up.y, up.z), grows.sea);
  // (His city stands on the land the world has there, and never lower than where its own sea meets the world's.)
  // (On a world that was measured nothing of his stands on made-up land: there he is in the open everywhere.)
  const placeFor = placesOn({ home: real ? null : { lng: mark.lng, lat: mark.lat, high: pavedAt(levelAt(V(...ballAt(mark))), grows.sea, heightHere(seaOf(bars))) }, ball, levelAt }), base = placeFor(V(...ballAt(mark)), 0);
  const misty = Boolean(themeOf(place.place, bars)?.sky.haze), sun = V(), rim = { value: new THREE.Vector2(2500, 3700) }, ships = new THREE.Scene(), glow = createGlow(), guns = createGuns({ row: craft.row, hear }), gazing = createGazing(), inside = createEyes({ calm }), ray = new THREE.Raycaster(), camera = new THREE.PerspectiveCamera(LENS, 1, 0.12, 9000), own = new THREE.PerspectiveCamera(LENS, 1, 0.12, 900);
  const skyFrom = siteOn({ lng: under.lng, lat: under.lat, ...ball }), more = others.map((one) => ({ ...one, site: placeFor(V(...ballAt(one)), 0) }));
  const him = { x: 0, z: 0 }, waiting = createWaiting(); let site = base, dusk = 0, day = 1, townLit = 0, gone = 0, shoots = false;
  const holds = new THREE.WebGLRenderTarget(4, 4, { type: THREE.HalfFloatType, samples: 4 }), lay = new THREE.ShaderMaterial({ transparent: true, depthTest: false, depthWrite: false, blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneMinusSrcAlphaFactor, uniforms: { from: { value: holds.texture }, much: { value: 1 } }, vertexShader: "varying vec2 q; void main() { q = uv; gl_Position = vec4(position.xy, 0., 1.); }", fragmentShader: "varying vec2 q; uniform sampler2D from; uniform float much; void main() { gl_FragColor = texture2D(from, q) * much; }" }), sheet = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), lay), flat = new THREE.Scene(); sheet.frustumCulled = false; flat.add(sheet); ships.add(glow.group);
  const airs = airsOf(made); let over_ = false, above = null, walk = null, ready = false, lie = null, solid = null, town = null, roofs = null, heights = null, open = null, outdoors = null, wild = null, mist = null, streets = null, haven = null, havens = null, lost = null, scrub = null, meadow = null, far = null, afar = null, masts = null, fountains = null, falls = null, mirror = null, thorns = null, lilies = null, land = null, locks = null, laid = 0, strewn = 0, spot = null, seek = 0, clouds = null, lamps = null, standing = null, state = null, mode = "none", look = new THREE.Quaternion(), left = 0, walker = null, glide = null, lacks = 0, door = null, afoot = null, built = null, told = null, close = 1, width = 1, height = 1, ratio = 1, hulls = [], steps = 0, paced = 0, rover = null, finds = null;

  // --- The ground, made a step at a time
  // Water, or lava, that first comes into sight on his way down: it is laid unseen until what it is drawn with is ready. (`gathered`: what there is by then is made ready with all the rest.)
  let gathered = false; const waters = new Map(), wets = (mesh) => {
    const { material } = mesh; if (!gathered || (!waters.has(material) && renderer.properties.get(material).currentProgram)) return;
    if (!waters.has(material)) waters.set(material, joinsReady(renderer, walk.scene, walk.camera, mesh, { gone: () => over_ })); mesh.layers.disableAll(); void waters.get(material).then(() => { mesh.layers.enable(0); });
  };
  const make = function* () {
    const eye = pads[0] || { x: 0, z: 0 }, its = { city, place: place.place, seed, near, lng: mark.lng, lat: mark.lat, radius: around, high: base.high }; standing = createStanding(craft.make); standing.group.scale.setScalar(FOOT); standing.group.visible = false; yield; if (feet) yield* readyHands();
    town = yield* townOn(its); yield;
    // (Where a measured world's heights can't be had, without the internet, its land is made up out of the maps the game has, as any other's.)
    if (real) { let had = null; plain.begin().then((is) => { had = is; }); while (had === null) yield "wait"; if (!had) { grows = { ...drawn, sea: real.sea }; Object.assign(world, { real: null, look: grows }); plain = createHeights(world); } }
    heights = real ? plain : groundOfWorld({ ...world, towns: [town] }); yield; counted(state?.site || base);
    walk = yield* makeWalk({ canvas, city, place: place.place, seed, near, sun: [(Math.asin(sun.y) * 180) / Math.PI, (Math.atan2(sun.x, -sun.z) * 180) / Math.PI], eye, lamps: dusk, late: dusk, on: renderer, rim, fine: full ? 1 : 0.6, open: town, painted, beneath: ownLand && underOf(ownLand), airs }); walk.set({ full }); yield;
    roofs = yield* roofsOf(walk.parts, city.domes); yield; solid = walk.solid(true); if (solid.work) yield* solid.work(); yield; clouds = createClouds(walk.all, yield* makeHeaps()); lamps = createLamps({ lamps: walk.lamps, lights: walk.lights, homes: city.homes }); walk.scene.add(clouds.mesh, standing.group); walk.town.add(lamps.points); walk.all.thins.value.x = 1 / (airs?.haze || HAZE); walk.all.airy.value.z *= CLEARER * (real ? 0.4 : 1); walk.all.broad.value = real ? 1 : 0;
    // The ground of the whole world, and what lies and grows on it.
    land = lookOf(soilOf(place.place), overgrown(place.place, bars), 0, () => 9999); if (heights.towers || heights.columns) mirror = createMirror(); const { real: measured } = world; if (measured?.streets) streets = createTown({ crew: createCrew({ world: { ...world, towns: [] }, start, many: 1 }), heights, all: walk.all, base: folk }); const workers = createCrew({ world: { ...world, towns: real ? [] : [its] }, start, ...(ownLand ? { many: 1 } : {}) }), hands = made ? shared(workers) : { ground: workers }; open = createOpen({ made: made ? heights : null, mirror, crew: hands.ground, radius: around, all: walk.all, look: land, seaTint, theme: themeFor(place.place, bars, made), bare: bareOn(bars), real: Boolean(real), town: streets?.floor, land: ordinaryOf(place.place), comes: wets }); walk.scene.add(open.group); if (streets) walk.scene.add(streets.group); yield; if (heights?.ports?.length) { havens = createHavens({ ports: heights.ports, radius: around, air: walk.all.airy, make: bring, from: PORT_FROM, settled: AT_PORT }); yield* havens.first(fly.state.at); haven = havens.any ? havens : null; }
    // (On a world made from a description lies what that says, made/join/.)
    if (made) { let there = false; void skinsReady().then(() => { there = true; }); while (!there) yield "wait"; }
    outdoors = made ? createThings({ all: walk.all, heights, radius: around, crew: hands.things }) : createOutdoors({ all: walk.all, stuff: walk.outside, look: land, height: () => 0, bars: overgrown(place.place, bars), theme: themeFor(place.place, bars, made) || ordinaryOf(place.place)?.stony || null, broad: Boolean(real) }); if (themeFor(place.place, bars, made)?.glass) outdoors = withBlades(outdoors, { all: walk.all }); walk.scene.add(...outdoors.meshes); if (made?.special) { above = createOver(walk.all, made); if (above) walk.scene.add(above.group); } yield; wild = createWild({ all: walk.all, place: place.place, bars, bare: Boolean(made?.special), turn: (lamps, on, gone) => { void lampsReady(renderer, walk.scene, walk.camera, lamps, on, { gone }); } }); while (!wild.ready) yield "wait"; walk.scene.add(wild.group); { const theme = themeFor(place.place, bars, made); if (theme?.sky.mist) mist = createMist(walk.all, theme); else if (theme?.sky.blown) mist = createDust(walk.all, theme); else if (theme?.springs) mist = createSteam(walk.all); else if (made) mist = createBlown(walk.all, made, { calm }); if (mist) walk.scene.add(mist.group); if (theme?.thorns) { thorns = createThorns(walk.all, theme); walk.scene.add(thorns.group); } if (theme?.scrub || theme?.weepers) { scrub = theme.weepers ? createWeepers(walk.all, theme) : createScrub(walk.all, theme); walk.scene.add(scrub.group); while (!scrub.ready) yield "wait"; } else if (!theme && ordinaryOf(place.place)) { scrub = createScatter(walk.all, { things: ordinaryOf(place.place).things, soil: soilOf(place.place), bars }); walk.scene.add(scrub.group); while (!scrub.ready) yield "wait"; } if (heights.towers) { masts = createTowers(walk.all, heights); thorns = createCubes(walk.all); walk.scene.add(masts.group, thorns.group); } if (theme?.meadow || theme?.steps) { meadow = theme.steps ? createShoots(walk.all, theme) : createMeadow(walk.all, theme); walk.scene.add(meadow.group); } if (theme?.town) { far = createRoundCity(walk.all, heights, theme.town); walk.scene.add(far.group); } if (theme?.isle) { yield; far = yield* createDrownedTown(walk.all, heights, theme); walk.scene.add(far.group); } if (theme?.float) { yield; far = afar = createFloatTown(walk.all, heights, theme); walk.scene.add(far.group); while (!far.ready) yield "wait"; } if (theme?.masts && heights.built) { masts = createMasts(walk.all, heights); walk.scene.add(masts.group); } if (theme?.streets) { masts = createBlocks(walk.all, heights, theme); walk.scene.add(masts.group); while (!masts.ready) yield "wait"; } if (heights.lakes) { fountains = createFountains(walk.all, heights); walk.scene.add(fountains.group); } if (heights.columns) { falls = createFalls(walk.all, heights); walk.scene.add(falls.group); } } if (themeFor(place.place, bars, made)?.lost) { lost = createLost({ all: walk.all, theme: themeFor(place.place, bars, made) }); walk.scene.add(lost.group); while (!lost.ready) yield "wait"; } if (themeFor(place.place, bars, made)?.lilies) { const R = around; lilies = createLilies(walk.all, heights, (a, b, c) => smooth(-0.12, 0.16, ripple((a * R) / 1500 + 7, (b * R) / 1500, (c * R) / 1500) + 0.4 * ripple((a * R) / 520, (b * R) / 520 + 5, (c * R) / 520))); walk.scene.add(lilies.group); } counted(state?.site || base);
    // (His rover, where he may drive one: rover.js.)
    if (drives) { let came = false; createRover({ walk, ball, place: place.place, gravity: pullAt(place.place), dust: soilOf(place.place).dust, airy: air > 0.05, kept: drives.kept, keep: drives.keep, now: () => ({ site, lie, state, standing, outdoors, city, solids: (x, z, r, y) => (round_?.around ? round_.around(x, z, r, y) : apart(x, z, r, y, true, !outdoors.nearby)), people: () => afoot?.bodies.all || [], shadows: () => { renderer.shadowMap.needsUpdate = true; } }) }).then((is) => { if (over_) is.dispose(); else rover = is; }, (error) => console.warn("[landing] the rover could not be fetched", error)).then(() => { came = true; }); while (!came) yield "wait"; }
    // (Its weather, and what there is to find there, made a little with every picture once he is near.)
    if (seeks && made) finds = createFindsHere({ walk, renderer, ball, heights, made, calm, ...seeks, gone: () => over_, settled: () => counted(site), now: () => ({ site, lie, state, mode, me: walker?.me || null, rover, solids: (x, z, r, y) => (round_ ? round_.clear(x, z, r, y) : apart(x, z, r, y)), beside: () => (door && { x: door.x, z: door.z }), shadows: () => { renderer.shadowMap.needsUpdate = true; } }) });
    while (!open.size) { if (workers.lost) throw new Error("the ground can't be made"); open.round(V(0, 60000, 0), 60000); yield "wait"; }
    // (Leaves are cut out by how much of each point they cover: in a picture that is laid over another they must still hide all of what is behind.)
    walk.scene.traverse((mesh) => { const m = mesh.material; if (m?.alphaToCoverage) Object.assign(m, { blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.ZeroFactor, blendSrcAlpha: THREE.OneFactor, blendDstAlpha: THREE.OneFactor }); });
    // The graphics card gets it all before he needs it: what each thing is drawn by first, then the shapes, one thing a step.
    const all = []; let one_ = 0; walk.scene.traverse((mesh) => { if ((mesh.isMesh || mesh.isPoints) && (mesh.parent !== open.group || (one_ += 1) < 4 || !all.some(([had]) => had.material === mesh.material))) all.push([mesh, mesh.visible]); }); gathered = true; const small = new THREE.WebGLRenderTarget(8, 8, { type: THREE.HalfFloatType }); walk.camera.position.set(eye.x, 400, eye.z); walk.camera.lookAt(0, 0, 0); walk.camera.updateMatrixWorld(); standing.group.visible = clouds.mesh.visible = lamps.points.visible = true;
    // (With what draws its shadows, the last steps of the picture, and what goes over it: the glow of his way down, and his ship as it fades.)
    { let there = false; const gone = { gone: () => over_ }; Promise.all([joinsReady(renderer, walk.scene, walk.camera, { traverse: (take) => { for (const [mesh] of all) take(mesh); } }, gone), walk.finish.ready(), screenReady(renderer, ships, own, gone), screenReady(renderer, glow.alone, glow.eye, gone), screenReady(renderer, flat, own, gone)]).catch((error) => console.warn("[landing]", error)).then(() => { there = true; }); while (!there) yield "wait"; }
    walk.follow(eye.x, eye.z, true); wild.shown(true); for (const [mesh] of all) mesh.visible = false; for (const [mesh] of all) { mesh.visible = true; const was = renderer.getRenderTarget(); renderer.setRenderTarget(small); renderer.shadowMap.needsUpdate = true; renderer.render(walk.scene, walk.camera); renderer.setRenderTarget(was); mesh.visible = false; yield; }
    for (const [mesh, seen] of all) mesh.visible = seen; wild.shown(false); small.dispose(); standing.group.visible = false; walk.follow(eye.x, eye.z, true); ready = true; if (state) follow(true);
  };
  // His space port on the Earth, or his launch site: a great deal of it, so it is only built once he comes near (port/havens.js).
  const bring = function* (port) {
    const its = yield* makePortScene({ all: walk.all, heights, port, folk, ready: (people) => joinsReady(renderer, walk.scene, walk.camera, people, { gone: () => over_ }) }), { group } = its; walk.scene.add(group); if (its.crowd) walk.scene.add(its.crowd); if (!ready) return its;
    // (He is flying over that land already: the graphics card gets it a thing at a time, and it is seen from then on.)
    // (With what draws its shadows: the first of them would hold everything up.)
    group.visible = false; let there = false; joinsReady(renderer, walk.scene, walk.camera, group, { gone: () => over_ }).then(() => { there = true; }); while (!there) yield "wait";
    for (const one of group.children) one.visible = false; group.visible = true; its.from(site, site.high); for (const one of group.children) { one.visible = true; yield "wait"; } return its;
  };
  const nearPort = (at, ms) => { if (!havens?.work(at, ms)) return; haven = havens; counted(site); renderer.shadowMap.needsUpdate = true; };
  const lowSun = () => { sun.copy(lit()).normalize().applyQuaternion(site.turn.clone().invert()); dusk = 1 - smooth(4, 16, (Math.asin(sun.y) * 180) / Math.PI); };
  // (By night the rooms are dark but for their lamps.)
  // Where there is no air no sky lights the ground: a Sun just over the edge does that in full, and by night there is starlight enough to see the land by.
  // (Under air there is less of it, and none in a city, which has its lamps: enough to see out on open land where one sets down. `far`: how far he is from the city's middle, in metres.)
  const plain_ = { color: new THREE.Color(), much: 0.5, stars: 0, shown: 0 };
  const starlit = () => { const high = (Math.asin(sun.y) * 180) / Math.PI; plain_.color.copy(walk.dim.color); plain_.much = walk.dim.intensity; plain_.stars = Math.min(1, air * 4) * (1 - smooth(-10, 0, high)) * (1 - 0.8 * townLit); plain_.shown = 0; };
  const starsBy = (far) => { const much = plain_.stars * (site.home && city.plots.length ? smooth(900, 2400, far) : 1); if (Math.abs(much - plain_.shown) < 0.01) return; plain_.shown = much; walk.dim.color.copy(plain_.color).lerp(STARS, 0.5 * much); walk.dim.intensity = plain_.much + Math.max(0, 1.3 - plain_.much) * much; };
  const bare = () => { const high = (Math.asin(sun.y) * 180) / Math.PI, none = 1 - Math.min(1, air * 4), up = smooth(0, 3, high), low = none * (1 - smooth(0, 12, high)); if (low <= 0) return; walk.light.intensity = Math.max(walk.light.intensity, none * up * BARE_SUN); walk.dim.color.lerp(STARS, low); walk.dim.intensity = 0.5 + low * (1.5 - 0.7 * up); };
  /** How much the lamps of a town, or of his port, light what is round him: 0 to 1. */
  const lampsBy = () => Math.max(streets?.much || 0, haven?.much || 0);
  const lights = () => { day = walk.sunAt(sun, dusk); standing?.night(1 - day); walk.scene.environmentIntensity *= (1 - (1 - day) * (real ? CLEAR : DARK)) * (real ? SHADE : 1); bare(); if (real) { walk.dim.color.lerp(STARS, 1 - day); walk.dim.intensity = Math.max(walk.dim.intensity, 1.9 * (1 - day)); townLit = lampsBy(); const less = 1 - 0.8 * townLit * (1 - day); walk.dim.intensity *= less; walk.scene.environmentIntensity *= less; } starlit(); walk.all.lamps.value = dusk * (0.75 + 0.25 * day); walk.all.indoors.value = 0.55 - 0.39 * dusk - 0.148 * (1 - day); afoot?.town.night.dark(Math.min(1, 0.7 * smooth(0.3, 1, dusk) + 0.3 * (1 - day))); };
  /** Everything is counted from `next` now: the Sun, the city, the ground and what lies on it take their places round it. */
  const counted = (next) => {
    site = next; lowSun(); if (heights) lie = lieOn({ site, heights, town, roofs, pads, besides: (x, z) => Math.max(lost?.stands(x, z) || 0, masts?.stands(x, z) || 0, scrub?.stands(x, z) || 0, far?.stands(x, z) || 0, finds?.stands(x, z) || 0), houses: streets, cuts: finestOf(around, themeFor(place.place, bars, made)) }); if (haven) { haven.from(site, site.high); lie = haven.ground(lie); } if (!walk) return; finds?.from();
    lights(); walk.home = site.home; const to = between(base, site); walk.town.position.copy(to.at(V())); walk.town.quaternion.copy(to.turn); walk.all.skTurn?.value.setFromMatrix4(new THREE.Matrix4().makeRotationFromQuaternion(between(skyFrom, site).turn.invert()));
    // (Who comes down while it is still being made is counted from his own place at once, and all that lies there once it stands.)
    if (!open || !outdoors || !wild) return; open.from(site, site.high); streets?.from(site, site.high); land.sea.value = grows.sea > -8000 ? grows.sea - site.high : -1e6; const { x, z } = walker ? walker.me : state ? state.at : V();
    // (Near him it is asked of a net that is kept, further off straight. Round a town of his the stones lie as they always did; every other landing place has its own.)
    strewn = 0; him.x = x; him.z = z; const free = haven ? (a, b) => Math.min(lie.keepOff(a, b), haven.off(a, b)) : lie.keepOff, its = { height: (a, b) => (Math.hypot(a - him.x, b - him.z) < 50 ? lie.ground(a, b) : lie.far(a, b)), sea: (a, b) => (Math.hypot(a - him.x, b - him.z) < 50 ? lie.sea(a, b) : lie.tide(a, b)), seed: site.home && city.plots.length ? ordinaryOf(place.place)?.strews(mark) || 0 : 1 + (Math.round(site.lng * 1000 + site.lat * 77777) & 0xffff), keepOff: finds ? (a, b) => Math.min(free(a, b), finds.off(a, b)) : free, green: lie.green, kinds: lie.kinds, wooded: lie.wooded, sandy: lie.sandy, hue: lie.hue, own: lie.own }; scrub?.from({ ...its, floor: drawn.dunes ? lie.floor : null, site }); if (scrub?.off) its.keepOff = (a, b) => Math.min(lie.keepOff(a, b), scrub.off(a, b)); meadow?.from(its); outdoors.from({ ...its, site, woods: wild.its.plants.length ? 0.25 : 1 }); wild.from({ ...its, stones: (a, b, r) => outdoors.clear(a, b, r) }); mist?.from(its); lost?.from(its); far?.from({ site }); masts?.from({ site }); fountains?.from({ site }); falls?.from({ site }); thorns?.from(its); lilies?.from({ site });
  };
  /** He has gone so far that another place is nearer to count from: his ship, his eyes and he himself go over to it, and nothing he sees moves. */
  // (Whether the finest heights round him have come, on a world that was measured; until then he can't set down. As they come, what lies on the ground is set down anew.)
  let finest = !real; const looked = () => { if (!heights?.known) { finest = true; return; } const at = upAt(site, mode === "foot" ? V(walker.me.x, walker.me.y, walker.me.z) : state.at).applyQuaternion(site.turn), is = state.over < 60000 && heights.known(at.x, at.y, at.z) && (!havens || havens.stand(at)), was = finest; finest = is; if (is && !was) counted(site); };
  const follow = (always = false) => {
    if (glide) return; const at = mode === "foot" ? V(walker.me.x, walker.me.y, walker.me.z) : state.at, next = placeFor(upAt(site, at).applyQuaternion(site.turn), state.over, site); if (next === site && !always) return; if (next === site) { counted(site); return; }
    const to = moveTo(state, next); look.premultiply(to.turn); camera.position.copy(to.at(camera.position)); if (walker) { const { me } = walker, p = to.at(V(me.x, me.y, me.z)), way = to.way(V(Math.sin(me.turn), 0, -Math.cos(me.turn))), going = to.way(V(me.vx, 0, me.vz)); Object.assign(me, { x: p.x, y: p.y, z: p.z, turn: me.turn + Math.atan2(Math.sin(Math.atan2(way.x, -way.z) - me.turn), Math.cos(Math.atan2(way.x, -way.z) - me.turn)), vx: going.x, vz: going.z }); }
    if (door) { const p = to.at(V(door.x, 0, door.z)); door = { ...door, x: p.x, z: p.z }; } spot = null; guns.clear(); counted(next); rover?.moved(to); if (afoot?.life) { const way = to.way(V(0, 0, -1)); afoot.life.moved(({ x, z }) => to.at(V(x, 0, z)), Math.atan2(way.x, -way.z)); }
  };
  const work = make();
  /** Goes on with it for so many milliseconds. Gives whether it is done. */
  const prepare = (ms = 6) => { const until = performance.now() + ms; while (!ready && performance.now() < until) { steps += 1; const now = work.next(); if (now.value === "wait" || now.done) break; } return ready; };

  // --- Seeing it. `eye`: where he looks on from, in metres here, and `turn` the way he looks.
  const draw = (dt, eye, turn, fov) => {
    const up = shownHigh(site, eye), over = ready ? lie.over(eye) : up, own_ = ready ? walk.all : null; left = Math.max(0, left - dt / 1.1);
    if (ready) { const still = open.round(eye, Math.max(0, over), dt > 0 ? 4 : 400); if (still < 60 || up < 0.25 * site.top) laid = Math.min(1, laid + dt / (up > 0.1 * site.top ? 1.8 : 0.6)); if (streets) { const { size, news } = streets; streets.round(eye, Math.max(0, over), dt > 0 ? 1 : 400, dt); if (streets.size !== size || streets.changed()) renderer.shadowMap.needsUpdate = true; if (streets.news !== news) counted(site); else if (day < 1 && Math.abs(lampsBy() - townLit) > 0.02) lights(); } } // (Low down a coarse ground is still better than the picture from space, whose hills are only painted.)
    const much = ready ? laid * (1 - smooth(0.2 * site.top, 0.48 * site.top, up)) : 0;
    camera.position.copy(eye); camera.quaternion.copy(turn); camera.fov = fov; camera.aspect = width / height; camera.near = Math.max(mode === "foot" ? 0.1 : 0.12, Math.min(400, over * 0.03)); camera.far = Math.max(60000, up * 9 + 60000); camera.updateProjectionMatrix(); camera.updateMatrixWorld(true);
    if (own_) { own_.thins.value.y = smooth(2500, 26000, up); own_.thins.value.z = smooth(25, 450, over); own_.thins.value.x = (1 + (misty ? 3 * smooth(150, 2500, over) : 0)) / (airs?.haze || HAZE); if (!calm && !(mode === "foot" && afoot)) own_.seconds.value += dt; }
    // (Close to the ground of a world with air nothing of the picture behind is seen. `bared`: where the sky is black on the ground, the thin glow a world has from space goes as he comes down into it.)
    // (Where the ground hides all of it, `over`, the world behind it isn't worked out: so the ground is made first, and this is drawn just before it is laid over it.)
    const back = (over = null) => { if (much < 1 || own_.thins.value.z > 0 || own_.airy.value.y < 0.99) fly.beyond({ over: much < 1 ? null : over, at: site.there(eye), turn: site.turnThere(turn), fov, left, dt, bared: own_ ? smooth(0.1, 0.02, own_.airy.value.y) * day * smooth(0.6 * site.top, 0.12 * site.top, up) : 0, open: 1 + air * (1.2 + 1.1 * dusk) * smooth(0.9 * site.top, 0.12 * site.top, up), cast: cast.set(1, 1, 1).lerp(LOW_SUN, air * dusk * smooth(0.9 * site.top, 0.12 * site.top, up)) }); else renderer.clear(); };
    if (much <= 0) back(); else {
      const to_ = walk.town.position.distanceTo(eye);
      const wide = Math.max(full ? 130 : 90, Math.min(1500, over * (streets?.seen ? 3 : 0.8)), haven && haven.off(him.x, him.z) < 400 ? 300 : 0), far = Math.hypot(state.at.x, state.at.z), k = site.home && far < 6000 ? Math.min(1, Math.max(0, 1300 - wide * 0.5) / Math.max(1, far)) : 1, [x, z] = mode === "foot" ? [walker.me.x, walker.me.z] : [state.at.x * k, state.at.z * k], y = k < 1 || (site.home && far < 1300) ? 0 : (mode === "foot" ? walker.me.y : state.at.y - state.over), moves = standing.group.visible && state.stage !== "landed" && (mode === "ship" || Boolean(state.called && Math.hypot(x - state.at.x, z - state.at.z) < 400));
      // Stones, and trees and grass where there are any. (He flies past too many of them for all to be set down at every picture. While he looks on from behind his ship they are thickest round the ship.)
      above?.near(eye, walk.town.position, over); outdoors.seen(dt); haven?.near(eye.x, eye.z, over); if (haven?.step(dt, eye, over, mode === "foot")) renderer.shadowMap.needsUpdate = true; const seen = over < STREWN; for (const one of outdoors.meshes) one.visible = seen && one.count > 0; strewn -= dt; const down_ = state.spot && state.stage !== "air" ? { x: state.spot.x, z: state.spot.z, r: Math.max(ROOM, Math.max(standing.half, standing.long / 2) * FOOT + 1) } : null; outdoors.hole(down_); wild.hole(down_); lost?.hole(down_); wild.group.visible = seen; if (mist) mist.group.visible = seen; lilies?.near(eye.x, eye.z); if (masts) { masts.group.visible = over < 60000; if (masts.close) masts.near(eye.x, eye.z); else masts.near(state.at.x, state.at.z, over); } if (fountains) fountains.group.visible = over < 60000; if (falls) { falls.group.visible = over < 9000; if (over < 9000) falls.near(eye.x, eye.z); } if (lost) lost.moves(dt, mode === "foot" ? walker.me.x : eye.x, mode === "foot" ? walker.me.z : eye.z); if (thorns) { thorns.group.visible = seen; thorns.hole(down_); } if (scrub) { scrub.group.visible = seen; scrub.hole(down_); } if (meadow) { meadow.group.visible = seen && over < 300; meadow.hole(down_); } if (seen && mode !== "foot") { const ms = Math.max(over < 300 ? 5 : 2, Math.min(25, dt * 60)); outdoors.ahead(him.x, him.z, ms); wild.ahead(him.x, him.z, ms); } if (seen && (mode === "foot" || strewn <= 0)) { const by = mode === "foot" ? 0 : 1 - smooth(60, 300, over); him.x = eye.x + (state.at.x - eye.x) * by; him.z = eye.z + (state.at.z - eye.z) * by; strewn = 0.12; if (outdoors.near(him.x, him.z, dt === 0)) renderer.shadowMap.needsUpdate = true; if (wild.near(him.x, him.z, dt === 0, undefined, over)) renderer.shadowMap.needsUpdate = true; mist?.near(him.x, him.z, dt === 0, height * ratio); if (thorns?.near(him.x, him.z, dt === 0)) renderer.shadowMap.needsUpdate = true; if (scrub?.near(him.x, him.z, dt === 0)) renderer.shadowMap.needsUpdate = true; if (over < 300) meadow?.near(him.x, him.z, dt === 0); }
      if (seen) wild.moves(dt, mode === "foot" ? walker.me.x : eye.x, mode === "foot" ? walker.me.z : eye.z);
      starsBy(mode === "foot" ? Math.hypot(walker.me.x, walker.me.z) : far);
      finds?.seen(eye); walk.town.visible = to_ < 60000 + up * 4; walk.follow(x, z, moves, wide, y); walk.camera.copy(camera, false); walk.camera.updateMatrixWorld(true); clouds.set(smooth(500, 1700, Math.min(up, over)), camera); /* (By how high he is over the ground, too: they are drawn over all there is, and on a high plain they lay across his ship and the hills.) */ lamps.set((walk.town.visible ? 1 : 0) * dusk * smooth(220, 1100, over), camera, height * ratio, ratio); walk.finish.last.uniforms.much.value = much; walk.finish.last.uniforms.veil.value.set(0.07, 0.15, 0.24, 0.24 * air * smooth(2500, 22000, up)); onDraw?.(dt, walk.camera, renderer.shadowMap.needsUpdate, mode); walk.finish.last.uniforms.suit.value = rover?.driving ? 0 : suit; /* (Driving he is seen from behind, not through his visor.) */ outdoors.before?.(renderer, walk.scene, walk.camera, walk.light, over); afar?.before(renderer, walk.scene, walk.camera, over, meadow ? [...outdoors.meshes, meadow.group] : outdoors.meshes); { const level = lie.tide(eye.x, eye.z); mirror?.before(renderer, walk.scene, walk.camera, { level, over, hidden: heights.columns ? [open.wet, ...outdoors.meshes] : [open.group, ...outdoors.meshes], instead: heights.columns ? () => open.asMirrored(level) : null }); } const open_ = 1 + dusk * (0.65 - 0.3 * smooth(100, 1500, over)) + (1 - day) * NIGHT; painted?.over?.(site.wayThere(upAt(site, eye)).normalize(), fly, shown.copy(walk.finish.last.uniforms.white.value).multiplyScalar(open_ * Math.exp(2 * Math.min(0.5, air) * (walk.all.skSpace?.value || 0)))); /* (By night, too, the air he looks through takes some of the light of what hangs there, as it does in the picture round his ship.) */ walk.render(open_, back); // (Eyes get used to the evening.)
    }
  };
  let onDraw = null, suit = 0; const cast = V(), shown = V();
  // His ship. Up there it is fly/'s own, lit by itself; near the ground the one that stands in the light of the place (ship.js), the first fading over it. Its fire is always fly/'s.
  const drawShip = (dt, fov) => {
    if (shoots || gone > 0) { renderer.clearDepth(); renderer.render(guns.scene, camera); } if (state.stage === "crashed") return;
    const { ship } = fly, all = smooth(170, 420, state.over), down = upAt(site, state.at).negate(), hot = state.heat, far = 1 / state.scale; own.fov = fov; own.aspect = width / height; own.position.copy(camera.position).sub(state.at).multiplyScalar(far); own.quaternion.copy(camera.quaternion); own.updateProjectionMatrix(); own.updateMatrixWorld(true); if (all <= 0 && state.burn < 0.02 && hot < 0.003) return;
    const inAir = Math.min(1, air * 4) * day * smooth(0.7 * site.top, 0.1 * site.top, state.high), seen = own.position.clone().normalize().multiplyScalar(0.7).addScaledVector(upAt(site, state.at), 0.7), half_ = down.clone().lerp(seen, inAir).normalize(), lost = 0.25 + 0.75 * Math.min(1, Math.max(0, -half_.dot(sun) * 1.4 + 0.35)), warm = V(...fly.lit.below.toArray()).lerp(V(0.62, 0.7, 0.84).multiplyScalar((1 - 0.35 * dusk) / lost), inAir).lerp(V(1.5, 0.42, 0.12), Math.min(1, hot * 0.9)), way = state.way.lengthSq() > 1 ? state.way.clone().normalize() : V(0, 0, -1).applyQuaternion(state.turn), from = down.lerp(seen, inAir).lerp(way, hot * 0.7).normalize(); // (In space the world lights it from below, in the air the sky does from all sides.)
    ship.group.visible = true; ship.group.scale.setScalar(1); ship.group.position.set(0, 0, 0); ship.group.quaternion.copy(state.turn).multiply(new THREE.Quaternion().setFromAxisAngle(V(0, 0, 1), state.bank)); ship.set({ burn: state.burn, open: guns.open, charge: guns.charge, sun, eye: own.position, earth: from, below: warm, seconds: state.seconds }); glow.set({ much: hot, seconds: state.seconds, camera: own, at: ship.group.position, way, long: ship.long, calm });
    const hull = (seen) => { for (const m of hulls) m.colorWrite = seen; }, held = (seen, much) => { hull(seen); lay.uniforms.much.value = much; renderer.getDrawingBufferSize(size_); if (holds.width !== size_.x || holds.height !== size_.y) holds.setSize(size_.x, size_.y); renderer.setRenderTarget(holds); renderer.setClearColor(0, 0); renderer.clear(); renderer.render(ships, own); renderer.setClearColor(0, 1); renderer.setRenderTarget(null); renderer.render(flat, own); };
    if (all > 0) ship.shade(renderer); if (all >= 1) { renderer.clearDepth(); renderer.render(ships, own); } else if (all <= 0) { hull(false); renderer.clearDepth(); renderer.render(ships, own); } else { held(false, 1 - all); held(true, all); } hull(true); glow.over(renderer);
  }, size_ = new THREE.Vector2();
  // Whether something thin stands right before his eyes, a floodlight of the pad or a lamp in the street: in the nearest metres of the picture, and up into it.
  const inFront = (eye, turn) => { const q = V(); for (let far = 2; far <= 28; far += 2) for (let side = -Math.ceil(far / 5) * 3; side <= far * 0.6 + 3; side += 3) { q.set(side, 0, -far).applyQuaternion(turn).add(eye); if (lie.stands(q.x, q.z) > Math.max(2, lie.over(q) - far * 0.4)) return true; } return false; };
  const chase = (dt) => {
    const { long } = state.row; look.slerp(state.turn, ease(7, dt)); fly.behind.step(1, dt); const seen = gazing.turned(look), eye = fly.behind.from(long).applyQuaternion(seen).multiplyScalar(state.scale).add(state.at), low = ready && state.over < 3000, least = Math.max(2.4, (state.stage === "air" ? 0.5 : 0) * state.over), high_ = low ? lie.over(eye) : highOf(site, eye); if (high_ < least) eye.addScaledVector(upAt(site, eye), least - high_);
    // (With a house or a tree between him and his ship he looks on from nearer.)
    if (low && state.over < 400) { let to = 1; const p = V(); for (let n = 1; n <= 10; n += 1) { p.copy(state.at).lerp(eye, n / 10); if (lie.over(p) < lie.stands(p.x, p.z) + 1.2 || (state.over < 60 && n > 2 && (outdoors.leaves(p) || wild.leaves(p)))) { to = Math.max(0.25, (n - 1) / 10); break; } } if (state.stage !== "air") while (to > 0.3 && inFront(p.copy(state.at).lerp(eye, to), seen)) to -= 0.05; close += (to - close) * ease(to < close ? 9 : 2, dt); } else close = 1; eye.lerp(state.at, 1 - close);
    const turn = seen.multiply(new THREE.Quaternion().setFromAxisAngle(V(1, 0, 0), -0.03)); inside.step(dt, { eye, turn, ship: fly.ship, at: state.at, way: state.turn, bank: state.bank, scale: state.scale, gazing, can: state.stage === "air" }); return { eye, turn };
  };
  const eyes = () => { const { me } = walker, bob = calm ? 0 : Math.sin(me.steps * 4.2) * 0.022 * Math.min(1, Math.hypot(me.vx, me.vz)); return { eye: V(me.x, me.y + EYE + bob, me.z), turn: new THREE.Quaternion().setFromEuler(new THREE.Euler(me.up, -me.turn, 0, "YXZ")) }; };
  let fov = LENS;
  // The city with more in it than it has: whatever is only there while he is (talk/town.js), so that nothing of that is left when he gets out another time.
  const besides = (first) => { const more = createSolid(), its = { ...more, add(...what) { more.add(...what); return its; }, post(...what) { more.post(...what); return its; }, taken: (x, z) => first.taken(x, z) || more.taken(x, z), clear: (x, z, ...how) => { const a = first.clear(x, z, ...how), b = more.clear(a.x, a.z, ...how); return Math.hypot(b.x - a.x, b.z - a.z) < 1e-9 ? a : first.clear(b.x, b.z, ...how); }, floor: (...at) => Math.max(first.floor(...at), more.floor(...at)), over: (...at) => first.over(...at) || more.over(...at), wet: (x, z) => first.wet(x, z) || more.wet(x, z) }; return its; };

  // --- Getting out and in. What stands in his way is the city, and his ship as it stands there.
  const apart = (x, z, r, y, loose, stones = true) => { const a = site.home ? (built || solid).clear(x, z, r, y, loose) : streets ? streets.clear(x, z, r, y) : { x, z }, h = haven ? haven.clear(a.x, a.z, r, y, loose) : a; const rocks = (at) => (stones ? outdoors.clear(at.x, at.z, r, y) : at), b = rocks(h), w = wild.clear(b.x, b.z, r), c = lost ? lost.clear(w.x, w.z, r) : w; const d = c.x === b.x && c.z === b.z ? b : rocks(c); return [masts, scrub, far, finds].reduce((one, its) => (its ? its.clear(one.x, one.z, r, y) : one), d); };
  // The shapes of his ship as it stands there, gone through a little with every picture once it has set down, so that all is there as he gets out.
  // (They are kept as they stand round its middle: that goes along when everything is counted from elsewhere. It turns by a hair then, too little to be felt.)
  let hull = null; const hullInto = function* (mine) {
    const put = new THREE.Matrix4(), back = new THREE.Matrix4().makeTranslation(-state.at.x, 0, -state.at.z), whole = standing.group.matrixWorld.clone(), high = state.spot.y, p = V();
    for (const [mesh, stands] of standing.hull.filter((one) => !one.isInstancedMesh).map((one) => [one, one.matrixWorld.clone()])) { put.multiplyMatrices(back, stands); const at = mesh.geometry.attributes.position, position = new Float32Array(at.count * 3); for (let n = 0; n < at.count; n += 1) { p.fromBufferAttribute(at, n).applyMatrix4(put); position[n * 3] = p.x; position[n * 3 + 1] = p.y - high; position[n * 3 + 2] = p.z; } mine.add({ position, stuff: new Float32Array(at.count * 4), index: mesh.geometry.index?.array || Uint32Array.from({ length: at.count }, (_, n) => n) }); yield; }
    for (const [x, z] of standing.feet) { p.set(x, 0, z).applyMatrix4(whole).applyMatrix4(back); mine.post(p.x, p.z, 0.3); } yield; yield* mine.work();
  };
  const hulled = (ms) => {
    standing.group.updateMatrixWorld(true); const as = [...standing.group.matrixWorld.elements, ...state.at.toArray(), state.spot.y, state.legs].join(); if (hull?.as !== as) { const mine = createSolid(true); hull = { as, mine, work: hullInto(mine), done: false }; }
    for (const until = performance.now() + ms; !hull.done && performance.now() < until;) hull.done = hull.work.next().done; return hull.mine;
  };
  const doorBy = (clear) => {
    // Where he stands: so that his ship is at the edge of what he sees, and the city, or where its nose points, before him.
    const off = site.home && Math.hypot(state.at.x, state.at.z) < 1500 ? Math.hypot(state.at.x, state.at.z) : 0, nose = V(0, 0, -1).applyQuaternion(state.turn), view = off > 60 ? Math.atan2(-state.at.x, state.at.z) : Math.atan2(nose.x, -nose.z); let best = null, some = null;
    // (Best of all where no leaves are in the way of his eyes on their way there.)
    const open_ = (x, z) => { const end = V(x, lie.ground(x, z) + EYE, z); for (let n = 1; n <= 24; n += 1) { const at = arc(camera.position, end, end, n / 24); if (outdoors.leaves(at) || wild.leaves(at)) return false; } return true; };
    for (const a of [48, -48, 70, -70, 25, -25, 100, -100, 125, -125, 150, -150, 180]) for (const r of [4.5, 6.5, 9]) { if (best) break; const turn = view + (a * Math.PI) / 180, long = standing.half * FOOT + r, x = state.at.x - Math.sin(turn) * long, z = state.at.z + Math.cos(turn) * long, to = clear(x, z, 0.9, lie.ground(x, z)); if (Math.hypot(to.x - x, to.z - z) < 1e-6 && !lie.wet(x, z)) { some ||= { x, z, turn: view }; if (open_(x, z)) best = { x, z, turn: view }; } }
    best ||= some;
    return best || { ...clear(state.at.x - 9, state.at.z, 0.4), turn: view };
  };
  // (While it is on its way to him, called, it is nowhere he could walk into it; and once it stands again its shapes are gone through anew.)
  const besideShip = () => {
    hulled(Infinity); const mine_ = () => (state.stage === "landed" && hull?.done ? hull.mine : null);
    const clear = (x, z, r, y = 0, loose = false, stones = true) => { let to = { x, z }; const mine = mine_(); if (!mine) return apart(x, z, r, y, loose, stones); for (let n = 0; n < 4; n += 1) { const a = apart(to.x, to.z, r, y, loose, stones), ship = state.at, c = mine.clear(a.x - ship.x, a.z - ship.z, r, y - state.spot.y, loose), b = { x: c.x + ship.x, z: c.z + ship.z }; to = b; if (Math.hypot(b.x - a.x, b.z - a.z) < 1e-6) break; } return to; };
    // (For his jumps: what he can come down on, what is over his head, and the city's water.)
    const floor = (x, z, y) => { const mine = mine_(); return Math.max(site.home ? built.floor(x, z, y) : haven ? haven.floor(x, z, y) : -Infinity, outdoors.floor ? outdoors.floor(x, z, y) : -Infinity, finds ? finds.floor(x, z, y) : -Infinity, mine ? state.spot.y + mine.floor(x - state.at.x, z - state.at.z, y - state.spot.y) : -Infinity); }, above = (x, z, y) => { const mine = mine_(); return (site.home ? built.over(x, z, y) : haven?.over(x, z, y)) || Boolean(mine?.over(x - state.at.x, z - state.at.z, y - state.spot.y)); }, wet = (x, z) => site.home && built.wet(x, z);
    return { clear, floor, over: above, wet, /** The same without the stones of a made world, which a rover asks more closely. */ around: (x, z, r, y) => clear(x, z, r, y, true, !outdoors.nearby) };
  };
  // What somebody else has him on foot with: the city, or the bare ground where he is far from it, drawn as all this is.
  // (In a real town there are bridges to walk on, or under.)
  const footing = (x, z, y) => (streets && !site.home ? Math.max(lie.ground(x, z), streets.deck(x, z, y)) : lie.ground(x, z));
  // What he has about him on foot (the lamp of what he shoots with, sparks, the night of a town) joins a place that is drawn already, and a lamp more has all of it drawn with something else: each waits unseen until that is ready. (Not what is made of something that is drawn already: the glass of a dome, which takes the place of another.)
  const stood = () => new Set([...walk.scene.children, ...walk.town.children]);
  const arrives = (there) => {
    const mine = afoot, gone = () => afoot !== mine, drawn_ = (one) => { let is = true; one.traverse(({ material }) => { for (const of of [material || []].flat()) is &&= Boolean(renderer.properties.get(of).currentProgram); }); return is && !one.isLight; }, all = [...stood()].filter((one) => !there.has(one) && one.visible && !drawn_(one)), lamps_ = all.filter((one) => one.isLight), rest = all.filter((one) => !one.isLight); for (const one of all) one.visible = false;
    if (lamps_.length) void lampsReady(renderer, walk.scene, walk.camera, lamps_, true, { gone }); for (const one of rest) void joinsReady(renderer, walk.scene, walk.camera, one, { gone }).then(() => { if (!gone()) one.visible = true; });
  };
  const steps_ = (at, round) => {
    const its = site.home ? city : cityOf({ plots: [], bars }), near_ = (x, z) => Math.hypot(x - him.x, z - him.z) < 50, seen = Object.create(walk, { ground: { value: (x, z) => (near_(x, z) ? lie.ground(x, z) : lie.far(x, z)) }, solid: { value: () => (site.home ? built : besides(createSolid())) }, /* (Shadows are drawn round him as high as he is, or on a hill far from where all is counted from they fall beside the ground.) */ follow: { value: (x, z, now) => walk.follow(x, z, now, 0, site.home && Math.hypot(x, z) < 1300 ? 0 : walker?.me.y ?? 0) }, render: { value: () => { if (rover?.driving) rover.view(walk.camera); else finds?.shakes(walk.camera.position); const { position, quaternion } = walk.camera; fov = walk.camera.fov; suit = locks ? locks.suit : its.roof > 0.01 ? 1 : 0; draw(paced, position.clone(), quaternion.clone(), fov); } } });
    him.x = at.x; him.z = at.z; const there = stood(); afoot = feet.begin({ walk: seen, city: its, at, home: site.home, outdoors: { solid: rover ? rover.round(round) : round, rides: rover?.rides, ground: footing, sea: (x, z) => lie.sea(x, z), edge: 1e9, off: (x, z) => lie.keepOff(x, z), back: () => door, site: () => site } }); ({ walker, locks } = afoot); lights(); arrives(there);
  };
  // (Where he walks so far that all is counted from another place, or its rocks and trees come late, one may be set down right where he stands: he is put beside it.)
  let round_ = null; const freed = () => { if (rover?.driving) return; const { me } = walker, within = [scrub, outdoors].find((one) => one?.inside?.(me.x, me.z, WIDE)); if (!within || !round_) return; const to = round_.clear(me.x, me.z, WIDE, me.y); if (!within.inside(to.x, to.z, WIDE) && !lie.wet(to.x, to.z)) { me.x = to.x; me.z = to.z; } };
  const offFoot = () => { rover?.rides(null); if (afoot) feet.end(); afoot = null; walker = null; locks = null; built = null; suit = 0; };
  // The way his eyes go from behind his ship to beside it, and back: round the ship, not through it. `near_`: the end that is beside it; `k`: how far along.
  const arc = (from, to, near_, k) => { const away = near_.clone().sub(state.at).setY(0).normalize(), by = near_.clone().addScaledVector(away, 7).add(V(0, 6, 0)), j = 1 - k; return from.clone().multiplyScalar(j * j).addScaledVector(by, 2 * j * k).addScaledVector(to, k * k); };
  // (`again`: { lng, lat, turn } where he stood before, as `stood` gave it: he is there at once.)
  const goOut = (again = null) => {
    if (mode !== "ship" || state.stage !== "landed") return false; built = besides(solid); const round = besideShip(), at = doorBy(round.clear); door = at; round_ = round; if (feet) { const was = again && site.here(V(...ballAt(again)).multiplyScalar(ball.r)); steps_(was ? { ...at, x: was.x, z: was.z, turn: (again.turn * Math.PI) / 180 } : at, round); glide = { from: { eye: camera.position.clone(), turn: camera.quaternion.clone(), fov }, t: was ? 1 : 0 }; mode = "out"; return true; }
    locks = site.home ? createLocks(city, at) : null; walker = createWalker({ x: at.x, z: at.z, turn: at.turn, solid: round, gravity: pullAt(place.place), air: locks ? (x, z) => (site.home ? locks.air(x, z) : { x, z }) : null, ground: footing, sea: (x, z) => lie.sea(x, z) }); glide = { from: { eye: camera.position.clone(), turn: camera.quaternion.clone(), fov }, t: 0 }; mode = "out"; return true;
  };
  /** Whether the air there would do without a suit, and how far he has his on. */
  const dressed = (dt) => { if (locks && site.home) { walk.dressed(locks, locks.step(dt, walker.me)); suit = locks.suit; } else suit = city.roof > 0.01 ? 1 : 0; };
  const nearShip = () => Boolean(walker) && !rover?.driving && state.stage === "landed" && Math.min(Math.hypot(walker.me.x - door.x, walker.me.z - door.z), Math.hypot(walker.me.x - state.at.x, walker.me.z - state.at.z) - 4) < 4.5;
  const ridesNow = () => { const what = rover && mode === "foot" ? rover.offers() : ""; if (what !== "in" || !nearShip()) return what; const { me } = walker, { at } = rover; return Math.hypot(at.x - me.x, at.z - me.z) - 1.5 < Math.hypot(door.x - me.x, door.z - me.z) ? what : ""; };
  const goIn = () => { if (mode !== "foot" || !nearShip()) return false; const now = eyes(); look.copy(state.turn); glide = { from: { ...now, fov }, t: 0 }; mode = "in"; return true; };

  // --- He calls it to him (call.js). It comes down on nobody and nothing of his: neither on him, nor on whoever lives there, nor on his rover.
  let came = false; const keeps = () => [{ x: walker.me.x, z: walker.me.z, r: 4 }, ...(afoot?.bodies.all || []).map(({ x, z }) => ({ x, z, r: 2 })), ...(rover?.at ? [{ x: rover.at.x, z: rover.at.z, r: 4 }] : [])], far_ = () => Math.hypot(walker.me.x - state.at.x, walker.me.z - state.at.z), bare_ = (x, z, r) => { const to = outdoors.clear(x, z, r * 0.6); return Math.hypot(to.x - x, to.z - z) < 1e-6; }, goalNow = () => placeBy(walker.me, lie, { r: roomOf(standing), keeps: keeps(), bare: bare_ });
  /** Gives { far }: it comes, and stands so many metres from him; or { why }: "close", "lands" (it is just coming down) or "none" (there is no room for it anywhere near). */
  const calls = () => { if (mode !== "foot" || !ready || !walker) return null; if (state.stage === "landing") return { why: "lands" }; if (state.stage === "landed" && far_() < CLOSE) return { why: "close" }; const goal = goalNow(); if (!goal) return { why: "none" }; call(state, goal); hull = null; return { far: goal.far }; };
  // (Its fire is drawn over the picture: not while a hill or a house is between it and him.)
  const hidden = () => { const p = V(); for (let n = 1; n < 24; n += 1) { p.copy(camera.position).lerp(state.at, n / 24); if (lie.over(p) < lie.stands(p.x, p.z) - 0.5) return true; } return false; };
  const onItsWay = (dt) => { if (comes(state, lie, dt, { keeps: keeps(), r: roomOf(standing), again: goalNow }) === "down") { came = true; rover?.follows(); } sits(); if (state.stage === "landed") stoodAgain(); }, stoodAgain = () => { if (hull?.done) return; hulled(3); if (hull.done) door = doorBy(round_.clear); };

  const place_ = V(), sits = () => { const near_ = ready && state.over < 430 && state.stage !== "crashed"; if (!standing) return; standing.group.visible = near_; if (!near_) return; standing.group.scale.setScalar(state.scale); standing.group.position.copy(state.at); standing.group.quaternion.copy(state.turn).multiply(new THREE.Quaternion().setFromAxisAngle(V(0, 0, 1), state.bank)); standing.legs(smoothStep(0, 1, state.legs)); };
  // (A place that lies beyond the edge of the world is marked where that way goes, as far off as it is round the world.)
  const beyond = (from, at) => between(from, site).at(at);
  const marked = (at) => { place_.copy(at).project(camera); const side = V().copy(at).applyMatrix4(camera.matrixWorldInverse); return { x: ((place_.x + 1) / 2) * width, y: ((1 - place_.y) / 2) * height, front: side.z < 0, to: [side.x, -side.y], far: at.distanceTo(mode === "foot" ? V(walker.me.x, walker.me.y, walker.me.z) : state.at) }; };
  const findsNow = () => { const its = finds?.told(), to = mode === "ship" && state.stage === "air" ? finds?.signal : null; if (to) return { marks: [], offer: null, suit: null, aim: "", cards: [], ...its, signal: { ...to, ...marked(beyond(to.site, V(0, 0, 0))) } }; return its ? { ...its, marks: mode === "foot" ? its.marks.map(({ id, name, x, y, z }) => ({ id, name, ...marked(V(x, y, z)) })) : [] } : null; };
  return {
    get site() { return site; }, get open() { return open; }, get streets() { return streets; }, /** His space port and his launch site there, once one of them is built, or null. */ get port() { return haven; }, prepare, get ready() { return ready; }, get steps() { return steps; }, get state() { return state; }, get mode() { return mode; }, get walk() { return walk; }, get wild() { return wild; }, get walker() { return walker; }, get camera() { return camera; },
    set onDraw(what) { onDraw = what; }, /** Its sun stands elsewhere now. */ sunMoved() { lowSun(); if (walk) lights(); },
    size(w, h, dots) { width = w; height = h; ratio = dots; },
    /** Whether he is on his way down now, out of fly/'s flight. */
    goesDown: () => goesDown(fly.state, place.balls[0]),
    /** He is not in this one yet, but may come over to it out of another: the ground is made round `at` (a place of fly/), `over` metres above it. Gives whether it stands. */
    near(at, over) { if (!ready) return false; const up = at.clone().normalize(), next = placeFor(up, over, site); if (next !== site) counted(next); nearPort(up, 20); streets?.round(site.here(at), over); const eye = site.here(at); open.round(eye, over, 6); outdoors.near(eye.x, eye.z); const missing = open.lacks(eye, over) + (over < STREWN && outdoors.missing || 0), enough = waiting.over(missing, heights.version, performance.now()); return (enough || (missing < 12 && (!heights.known || heights.known(up.x, up.y, up.z)))) && (!havens || havens.stand(up)); },
    /** From here on he is in this one. `over`: he comes over from another, so that all of it stands already. */
    begin({ over = false } = {}) {
      gone = 0; waiting.anew(); guns.clear(); gazing.set(fly.gazing);
      const from = fly.state; { const up = from.at.clone().normalize(), next = placeFor(up, (from.at.length() - ball.r) * site.unit); next.shown = next.high; laid = 0; counted(next); } state = createWay({ site, row: from.row, at: site.here(from.at), turn: site.turnHere(from.turn), way: site.wayHere(from.way), stand: (standing?.stand || 0.4) * FOOT, air: painted?.heavens.bare ? 0 : air }); Object.assign(state, { yaw: from.yaw, pitch: from.pitch, bank: from.bank, burn: from.burn }); look = site.turnHere(fly.look); left = over ? 0 : 1; if (over) laid = 1; mode = "ship"; offFoot();
      ships.add(fly.ship.group); hulls = []; fly.ship.group.traverse((mesh) => { if (mesh.isMesh && !mesh.material.transparent) hulls.push(mesh.material); });
    },
    /** His ship stands down here already, at a place { lng, lat, turn (its nose, by the compass) } where it once came down; once `near` has made the ground there.
        Gives the nearest place with room for it where there is none any more, as the land may have become another with a new version of the game: `near` makes the ground there, and it is asked again (`moved`). With none for kilometres it hangs in the air over it, level. */
    stand({ lng, lat, turn = 0 }, moved = false) {
      const up = V(...ballAt({ lng, lat })), as = new THREE.Quaternion(); fly.rise({ at: up.multiplyScalar(ball.r + 0.01), turn: as, way: V(), eyes: as, burn: 0 }); this.begin({ over: true }); const { x, z } = state.at; state.at.set(x, lie.ground(x, z) + 30, z); state.over = 30;
      const at = spotUnder(state, lie), dry = at || moved ? null : roomNear(state, lie); if (dry) { const { x: a, y: b, z: c } = site.there(V(dry.x, dry.y, dry.z)).normalize(), deg = 180 / Math.PI; return { lng: Math.atan2(a, c) * deg, lat: Math.asin(b) * deg, turn }; }
      if (!at) { hangOver(state, turn); look.copy(state.turn); return null; } standAt(state, at, turn); look.copy(state.turn); looked(); /* (Its ground is there already: counted now, not at the first picture, or all that is set down here would be thrown away.) */ for (const one of [outdoors, wild]) { one.hole({ x: at.x, z: at.z, r: ROOM }); one.ahead(at.x, at.z, 1500); } return null;
    },
    /** Out of this one, back to fly/ where he is. */
    leave() { offFoot(); finds?.hush(); fly.rise({ at: site.there(state.at), turn: site.turnThere(state.turn), way: site.wayThere(state.way), eyes: site.turnThere(look), burn: state.burn, boost: state.boost }); mode = "none"; }, get gazing() { return gazing; },
    /** The rover: E, where it does something with it now ("in", "out", "stop", "blocked", or ""); set down beside his ship; and written down where it is. (Of his ship and the rover the nearer one counts.) */
    ride: () => (mode === "foot" && ridesNow() ? rover.use() : ""), drop: () => mode === "foot" && Boolean(rover?.can(nearShip())) && rover.down(walker.me), keepRover: () => { if (rover?.driving) rover.writes(); }, get rover() { return rover; }, get finds() { return finds; },
    /** E, where there is something for him to press. */ press: () => mode === "foot" && Boolean(finds?.use()),
    land: () => mode === "ship" && ready && finest && setDown(state, lie), rise: () => { if (mode === "ship") liftOff(state); }, goOut, goIn, call: calls,
    /** Where he stands himself, on foot: { lng, lat, turn (which way he looks, by the compass) }, or null. */
    get stood() { if (mode !== "foot") return null; const { me } = walker, { x, y, z } = site.there(V(me.x, me.y, me.z)).normalize(), deg = 180 / Math.PI; return { lng: Math.atan2(x, z) * deg, lat: Math.asin(y) * deg, turn: me.turn * deg }; },
    look: (right, up) => { if (mode === "foot") walker.look(right, up); },
    /** One picture. `held`: { ahead, back, left, right, boost, fire, jump, eyes (fly/gaze.js) }; `pointer`: { x, y }, -1 to 1 from the middle, y up; `alone`: how long it is for what goes by itself (fly/pace.js): setting down, taking off, his way out of the ship and in again, and how far he walks. */
    frame(dt, held, pointer, alone = dt) {
      const mid = 0.07, soft = (v) => { const a = Math.max(0, Math.abs(v) - mid) / (1 - mid); return Math.sign(v) * a ** 1.35; }, none = { stands: () => 0, ground: () => 0, wet: () => false, pads: [] };
      if (ready) { follow(); if (havens) nearPort(upAt(site, mode === "foot" && walker ? V(walker.me.x, walker.me.y, walker.me.z) : state.at).applyQuaternion(site.turn), 5); if (state.stage !== "landed" || !finest) looked(); rover?.frame(dt, state.called ? "landed" : state.stage); if (mode !== "foot" || !feet || feet.moves()) finds?.frame(dt); }
      if (mode === "ship") {
        gazing.step(held.eyes, dt); const was = state.stage;
        step(state, { ...held, x: soft(pointer.x * Math.min(1, width / height / 1.4)), y: soft(pointer.y) }, lie || none, dt, ready ? undefined : 0.5 * site.top); const went = dt + (ready ? byItself(state, lie, alone - dt) : 0); if (standing) state.stand = standing.stand * FOOT;
        // (Once he has moved on: what leaves the guns now leaves them where they are drawn.)
        if (ready) { const aims = state.stage === "air"; ray.setFromCamera(pointer, camera); shoots = guns.step(dt, { state, fire: Boolean(held.fire) && aims, aim: { from: ray.ray.origin.clone(), way: ray.ray.direction.clone() }, muzzles: fly.ship.muzzles, lie, upAt: (at) => upAt(site, at), eye: camera }) || shoots && gone > 0; }
        // (He has flown it into the ground: a new one waits for him up there, over the same place.)
        if (state.stage === "crashed") { if (was !== "crashed") { gone = LOST; guns.lost(state.at, upAt(site, state.at)); } gone -= dt; if (gone <= 0) { const up = upAt(site, state.at).applyQuaternion(site.turn), east = V(up.z, 0, -up.x).normalize(), turn = new THREE.Quaternion().setFromRotationMatrix(new THREE.Matrix4().lookAt(V(), east, up)); guns.clear(); mode = "none"; fly.rise({ at: up.clone().multiplyScalar(ball.r + ball.low + 60), turn, way: V(), eyes: turn, burn: 0.3 }); return { mode, out: true, lost: true }; } }
        if (state.stage === "out") { this.leave(); return { mode, out: true }; }
        fov += ((calm ? LENS : LENS + (state.boost ? 13 : 0)) - fov) * ease(3, dt); sits(); if (state.stage !== "landed") hull = null; else if (ready && standing && !hull?.done) hulled(3); const { eye, turn } = chase(went); draw(dt, eye, turn, fov); drawShip(dt, fov);
      } else if (mode === "foot" && afoot) { freed(); if (!feet.moves()) return told; if (state.called) onItsWay(alone); else stoodAgain(); paced = dt; feet.turn(alone, height * ratio); if (state.called && !hidden()) drawShip(dt, fov); }
      else if (mode === "foot") { freed(); if (state.called) onItsWay(alone); else stoodAgain(); dressed(dt); inSteps(alone, (by) => walker.step(by, { ...held, fast: held.boost })); fov = ON_FOOT; const { eye, turn } = eyes(); draw(dt, eye, turn, fov); if (state.called && !hidden()) drawShip(dt, fov); }
      else if (mode === "out" || mode === "in") {
        step(state, {}, lie, dt); glide.t = Math.min(1, glide.t + alone / (calm ? 0.6 : GLIDE)); const k = smoothStep(0, 1, glide.t), to = mode === "out" ? { ...eyes(), fov: ON_FOOT } : { ...chase(0), fov: LENS }, near_ = mode === "out" ? to.eye : glide.from.eye, eye = arc(glide.from.eye, to.eye, near_, k);
        fov = glide.from.fov + (to.fov - glide.from.fov) * k; dressed(0); suit *= mode === "out" ? smooth(0.7, 1, k) : 0; draw(dt, eye, glide.from.turn.clone().slerp(to.turn, k), fov); drawShip(dt, fov); if (glide.t >= 1) { mode = mode === "out" ? "foot" : "ship"; glide = null; if (mode === "ship") offFoot(); }
      }
      seek -= dt; if (mode !== "ship" || !ready || state.stage !== "air") spot = null; else if (seek <= 0) { spot = finest ? spotUnder(state, lie) : null; seek = 0.12; }
      // (He is only told that he waits for the ground once he has done so for a while.)
      lacks = (!ready && state.high < 0.56 * site.top) || (ready && !finest && state.over < 1500) ? lacks + dt : 0;
      told = { mode, stage: mode === "ship" ? state.stage : "landed", came, calls: mode === "foot" && !state.called && far_() > CLOSE, high: state.over, speed: state.way.length(), heat: state.heat, waits: lacks > LACKS, land: Boolean(spot), low: ready && state.stage === "air" && state.over < 160, water: ready && state.over < 160 && lie.wet(state.at.x, state.at.z), lava: Boolean(themeOf(place.place)?.bog?.lava), pad: spot?.pad || false, pads: pads.length > 0, leave: mode === "ship" && state.stage === "landed", near: mode === "foot" && nearShip(), ride: mode === "foot" ? ridesNow() : "", drives: Boolean(rover?.driving), drop: mode === "foot" && Boolean(rover?.can(nearShip())), rover: mode === "foot" && rover?.at && !rover.driving ? marked(V(rover.at.x, rover.at.y, rover.at.z)) : null, home: marked(site.home ? V(pads[0]?.x || 0, 2, pads[0]?.z || 0) : beyond(base, V())), others: more.map(({ key, name, site: its }) => ({ key, name, ...marked(its === site ? V() : beyond(its, V())) })), ship: mode === "foot" ? marked(state.at) : null, forced: state.forced > 0.35, beam: guns.beam, lost: state.stage === "crashed", finds: findsNow() }; came = false; return told;
    },
    /** All that is seen from the middle of his ship where it stands, without the ship: `take(turn)` after each of six square pictures, `turn` which way that one looks as the ship lies. (For its windows: aboard/ground.js.) */
    round(take) { standing.group.visible = false; return SIDES.map(([x, y]) => { const turn = new THREE.Quaternion().setFromEuler(new THREE.Euler(x * Math.PI / 2, y * Math.PI / 2, 0, "YXZ")); draw(0, state.at.clone(), state.turn.clone().multiply(turn), 90); return take(turn); }); },
    dispose() { over_ = true; offFoot(); finds?.dispose(); rover?.dispose(); glow.dispose(); guns.dispose(); holds.dispose(); lay.dispose(); sheet.geometry.dispose(); open?.dispose(); streets?.dispose(); havens?.dispose(); outdoors?.dispose(); above?.dispose(); wild?.dispose(); mist?.dispose(); lost?.dispose(); scrub?.dispose(); meadow?.dispose(); far?.dispose(); masts?.dispose(); mirror?.dispose(); fountains?.dispose(); falls?.dispose(); thorns?.dispose(); lilies?.dispose(); clouds?.dispose(); lamps?.dispose(); standing?.dispose(); walk?.dispose(); },
  };
};
