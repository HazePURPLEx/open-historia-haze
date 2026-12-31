/*! Open Historia — a city on another world, drawn to walk through © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// The city comes from plan.js, its land from the same sums as the map of space (ground/land.js), in metres.
import { wildOn } from "../../../runtime/space/age/lifeWild.js";
import { overgrown } from "../../../runtime/space/age/swampWorld.js";
import { themeOf } from "../../../runtime/space/age/worldThemes.js";
import { emberOf } from "./lava.js";
import { AmbientLight, BufferAttribute, BufferGeometry, Color, DirectionalLight, DoubleSide, Group, HemisphereLight, IcosahedronGeometry, InstancedBufferAttribute, InstancedMesh, Matrix4, Mesh, MeshStandardMaterial, PCFShadowMap, PerspectiveCamera, Quaternion, Scene, ShaderMaterial, Vector3, WebGLRenderer } from "three";
import { createCrops } from "../human/crops.js";
import { coldOf, hash, heightOn, landNet, MIDDLE, mix, ringsOf, seaOf, step, treeNow, treeSpots } from "../ground/land.js";
import { landOf, soilOf } from "../ground/soils.js";
import { makeFurnished } from "../human/furnish.js";
import "./calmShadows.js";
import { createBare } from "./bare.js";
import { boxes, createThings } from "../human/things.js";
import { claysOf } from "../human/tones.js";
import { airOf, createSky, FAR, SKY, whiteOf } from "./air.js";
import { createBogLand } from "./bogLand.js";
import { domeParts, doorShape, makeCity, sideOf } from "./city.js";
import { createFinish } from "./finish.js";
import { createGrass, createGreen } from "./green.js";
import { glasshouses, windWheel } from "./greenTown.js";
import { withBlades } from "./blades.js";
import { bareOn, glassOf, glazed, skyInGlass } from "./glass.js";
import { groundStuff, lookOf } from "./groundLook.js";
import { createHeavens, throughOf } from "./heavensOn.js";
import { ordinaryOf } from "../open/ordinary.js";
import { letGo } from "./letGo.js";
import { remembers } from "../arms/surface.js";
import { DOOR } from "./locks.js";
import { heightHere, METRES, toMap } from "./plan.js";
import { builder, KIND } from "./shapes.js";
import { createInside } from "./seatInside.js";
import { createShops } from "./shops.js";
import { createSpringLand } from "./springLand.js";
import { createRoseLand } from "./roseLand.js";
import { createBasaltLand } from "./basaltLand.js";
import { createSulphurLand } from "./sulphurLand.js";
import { besideCity, createSolid } from "./solid.js";
import { createStuff, grainInSteps, OPEN, OVER, RIM } from "./stuff.js";

// How far he goes before what stands round him is set down again, in metres.
const STEP_ON = 1;
const all_ = (work) => { let now; do now = work.next(); while (!now.done); return now.value; };
// Far off, where the points lie wide apart, a ridge would stand up as a row of teeth: no point may leave the slope of those round it by more than a part of the way to them.
const eased = (net) => {
  const { many, line, height } = net, side = many + 1, was = new Float32Array(height.length);
  for (let again = 0; again < 5; again += 1) { was.set(height); for (let j = 1; j < many; j += 1) for (let i = 1; i < many; i += 1) { const o = j * side + i, wide = Math.max(line[i + 1] - line[i - 1], line[j + 1] - line[j - 1]) / 2, round = (was[o - 1] + was[o + 1] + was[o - side] + was[o + side]) / 4, off = was[o] - round, most = wide * 0.07; if (Math.abs(off) > most) height[o] = round + Math.sign(off) * most; } }
  return net;
};
/** The land in metres: { shape, at(x, z) }. It rises to meet the paving where the city stands. */
const createLand = function* ({ city, place, seed, near, many = 360 }) {
  const net = eased(yield* landNet(many, seed, landOf(place, "", near, ringsOf(city.plots)))), beside = besideCity(city), side = many + 1, pos = new Float32Array(side * side * 3), index = new Uint32Array(many * many * 6);
  const meet = (x, z, h) => { const d = beside(x, z); return d > 170 ? h : mix(d < 1 ? -0.8 : -0.3, h, step(6, 170, d)); }, own = (x, z) => { const m = toMap(x, z); return meet(x, z, heightHere(heightOn(net, m.x, m.y))); };
  for (let j = 0, n = 0; j < side; j += 1) for (let i = 0; i < side; i += 1, n += 1) { const x = (net.line[i] - MIDDLE.x) * METRES, z = (net.line[j] - MIDDLE.y) * METRES; pos[n * 3] = x; pos[n * 3 + 2] = z; pos[n * 3 + 1] = meet(x, z, heightHere(net.height[n])); if (i === many && j % 24 === 0) yield; }
  for (let j = 0, n = 0; j < many; j += 1) for (let i = 0; i < many; i += 1) { const a = j * side + i, b = a + 1, c = a + side; index[n++] = a; index[n++] = c; index[n++] = b; index[n++] = b; index[n++] = c; index[n++] = c + 1; }
  const shape = new BufferGeometry(); shape.setAttribute("position", new BufferAttribute(pos, 3)); shape.setIndex(new BufferAttribute(index, 1)); yield; shape.computeVertexNormals(); yield; return { shape, net, beside, at: own };
};
// Stones: one shape, bent out of round, set down some thousands of times where the ground is bare.
const createStones = (all, land, soil, bars, eye) => {
  const ball = new IcosahedronGeometry(1, 1), p = ball.attributes.position; for (let n = 0; n < p.count; n += 1) { const x = p.getX(n), y = p.getY(n), z = p.getZ(n), k = 0.72 + 0.5 * hash(Math.round(x * 9), Math.round(y * 9), Math.round(z * 9)); p.setXYZ(n, x * k, y * k * 0.7, z * k); } ball.computeVertexNormals(); const tint = [], stuff = [], c = new Color(soil.cliff).lerp(new Color(soil.dust), 0.45); for (let n = 0; n < p.count; n += 1) { tint.push(c.r, c.g, c.b); stuff.push(KIND.trodden, 0, p.getX(n), p.getY(n)); } ball.setAttribute("tint", new BufferAttribute(Float32Array.from(tint), 3)); ball.setAttribute("stuff", new BufferAttribute(Float32Array.from(stuff), 4));
  const rows = [], many = Math.round(6000 * (1 - 0.8 * bars.life)); for (let n = 0; n < many; n += 1) { const a = hash(n, 1, 501) * 6.283, r = 25 + 900 * hash(n, 2, 501) ** 1.7, x = eye.x + Math.cos(a) * r, z = eye.z + Math.sin(a) * r; if (land.beside(x, z) < 6) continue; rows.push([x, z, 0.1 + 1.5 * hash(n, 3, 501) ** 9 + 0.35 * hash(n, 4, 501) ** 3]); }
  const mesh = new InstancedMesh(ball, all.stuffed, Math.max(1, rows.length)), put = new Matrix4(), turn = new Quaternion(); mesh.count = rows.length; rows.forEach(([x, z, r], n) => { turn.setFromAxisAngle(new Vector3(0, 1, 0), hash(n, 5, 501) * 6.283); mesh.setMatrixAt(n, put.compose(new Vector3(x, land.at(x, z) + r * 0.12, z), turn, new Vector3(r, r * (0.7 + 0.5 * hash(n, 6, 501)), r))); mesh.setColorAt(n, new Color(1, 1, 1).multiplyScalar(0.75 + 0.45 * hash(n, 7, 501))); }); mesh.castShadow = mesh.receiveShadow = true; mesh.frustumCulled = false; return mesh;
};
const paneStuff = (all) => new ShaderMaterial({ uniforms: { ...all }, transparent: true, premultipliedAlpha: true, depthWrite: false, side: DoubleSide, vertexShader: "attribute float luck,ways;varying vec3 vFrom;varying float vWays;varying float vLuck;varying vec3 vAt,vN;void main(){vec4 q=instanceMatrix*vec4(position,1.);vAt=(modelMatrix*q).xyz;vN=normal;vLuck=luck;vFrom=position;vWays=ways;gl_Position=projectionMatrix*viewMatrix*vec4(vAt,1.);}",
  fragmentShader: `precision highp float;varying float vLuck;varying vec3 vAt,vN;uniform sampler2D grain;${SKY}${FAR}${OPEN}
  void main(){opened();vec3 v=normalize(vAt-cameraPosition),n=normalize(vN+(vec3(fract(vLuck*17.),fract(vLuck*41.),fract(vLuck*73.))-.5)*.035);if(dot(n,v)>0.)n=-n;float f=.085+.915*pow(1.-clamp(dot(n,-v),0.,1.),5.);vec3 r=reflect(v,n);vec3 c=skyBare(r)*step(0.,r.y)+dustHigh*.35*airy.y*step(r.y,0.);c+=sunTint*smoothstep(.9992,.9999,dot(r,toSun))*9.;
  float dirt=.035+.05*texture2D(grain,vAt.xy*.05+vAt.z*.04).r;c=c*f+skyBare(vec3(v.x,abs(v.y),v.z))*dirt*.8;float a=clamp(f+dirt,0.,1.);gl_FragColor=vec4(seenFar(c/a,vAt,cameraPosition)*a,a);}` });

/** `sun`: [how high, which way], in degrees; `eye`: where the pictures will be taken, for what is drawn finely. */
export const createWalk = (how) => all_(makeWalk(how));
/** The same a step at a time, for whoever draws something else meanwhile (land/scene.js). `on`: the renderer it is drawn with, not its own then; `rim`: laid over what is drawn already, the land ending there (stuff.js).
    `open`: the land the city stands on where the ground goes on for ever and somebody else draws it (open/town.js); no ground, water, wood or stones are made here then. `painted`: heavensOn.js paintHeavens, for a sky of its own; `beneath`: the colour of the land there, as it lights things from below (air.js landLight). */
export const makeWalk = function* ({ canvas, city, place = "mars", seed = 0, near = "", sun = [32, 215], eye = { x: 0, z: 0 }, lamps = 0, fine = 1, samples = 4, on = null, rim = null, late = 0, open = null, painted = null, beneath = null }) {
  const renderer = on || new WebGLRenderer({ canvas, antialias: false, powerPreference: "high-performance", preserveDrawingBuffer: true }); renderer.shadowMap.enabled = true; renderer.shadowMap.type = PCFShadowMap; renderer.shadowMap.autoUpdate = false; renderer.info.autoReset = false;
  const soil = soilOf(place), { bars } = city, scene = new Scene(), town = new Group(), camera = new PerspectiveCamera(60, 1, 0.12, 9000), sea = seaOf(bars), finish = createFinish(renderer, { samples, over: Boolean(rim) });
  const high = (sun[0] * Math.PI) / 180, way = (sun[1] * Math.PI) / 180, toSun = new Vector3(Math.cos(high) * Math.sin(way), Math.sin(high), -Math.cos(high) * Math.cos(way)).normalize(), grain = { value: yield* grainInSteps() }, dry = 1 - step(0.2, 0.75, bars.life);
  // (The light of a low sun: gold, or as the world's theme has it.)
  const dusk = new Color(...(themeOf(place, bars)?.sky.dusk || [1, 0.6, 0.34])), own = Boolean(ordinaryOf(place)) && (!painted?.heavens.air || painted.heavens.air.ours > 0), all = { ...airOf(bars, soil, own), ...emberOf(themeOf(place, bars)), ...glassOf(renderer, themeOf(place, bars)), grain, soil: { value: themeOf(place, bars)?.glass ? new Color(0.34, 0.34, 0.36) : new Color(soil.dust).lerp(new Color(soil.sand), 0.4).lerp(themeOf(place)?.bog?.ice ? new Color(0.5, 0.62, 0.72) : new Color(0.3, 0.27, 0.23), 0.34) } /* (Glass gives no dust, only a little pale powder.) */, sandy: { value: 0 }, snowed: { value: themeOf(place)?.bog?.ice ? 1 : 0 }, indoors: { value: 0.55 }, lamps: { value: lamps } }; all.toSun.value = toSun; all.late.value = late; const heavens = painted && createHeavens(all, painted), tint = all.sunTint.value.clone(), airy = all.airy.value.y, space = all.skSpace?.value ?? 0; all.sunTint.value.lerp(dusk, late); yield; // (`late`: 0 by day to 1 as the Sun goes down.)
  const whites = own && [new Color(1, 1, 1), tint].map((sunny) => whiteOf(all, soil, true, sunny)); finish.last.uniforms.white.value = whites ? whites[1].clone() : whiteOf(all, soil); // (An eye soon takes the light it stands in for white, most of the way; but where the air is as orange as Titan's, orange it stays.)
  if (beneath) all.landLight.value.setRGB(...beneath); all.dusted = { value: dry }; all.mirrors = { value: 1 }; const stuff = createStuff(city.domes.length ? { ...all, mirrors: { value: 2 } } : all), outside = createStuff({ ...all, sandy: { value: dry * 0.55 } }), held = [stuff, outside]; outside.customProgramCacheKey = () => "walk-stuff";
  if (!on) heavens?.place(); const sky = createSky(all, heavens || {}), around = 1.7 - 0.85 * all.airy.value.x; let env = sky.around(renderer); skyInGlass(renderer, all, sky.mesh); scene.environment = env.texture; scene.environmentIntensity = around; scene.add(sky.mesh, town);
  const light = new DirectionalLight(all.sunTint.value, 0); const bright = (5 + 1.8 * all.airy.value.x); light.intensity = bright * step(0, 12, sun[0]); light.castShadow = true; light.shadow.mapSize.set(4096, 4096); light.shadow.bias = -0.0002; light.shadow.normalBias = 0.06; light.shadow.radius = 2.2; scene.add(light, light.target); const dim = new AmbientLight(0xffffff, 0); scene.add(dim); // (What the ground gives back where no sky does, and the stars by night.)
  const thrown = new HemisphereLight(0x000000, new Color(soil.dust).lerp(new Color(1, 1, 1), 0.25), 0), THROWN = 0.52; if (!open) scene.add(thrown); const thrownAt = () => { thrown.intensity = light.intensity * THROWN; }; thrownAt(); // (Sunlight the ground throws back up: without it a face in the shade is nearly black.)
  if (themeOf(place, bars)?.shell) scene.add(new HemisphereLight(0x000000, new Color(1, 0.36, 0.08), 1.6)); // (The star in the shell lights from below whatever stands on it.)
  if (themeOf(place, bars)?.bog?.lava) scene.add(new HemisphereLight(0x000000, new Color(1, 0.24, 0.035), open ? 3 : 1.2)); // (Lava lights from below what stands on it, by day and by night; less among the houses of a city.)
  const dimAt = (bare, night) => { dim.color.setRGB(0.5 * bare + 0.2 * night, 0.48 * bare + 0.26 * night, 0.46 * bare + 0.38 * night); dim.intensity = 0.5; }; // (Under a dome without a sky the glass, its ribs and all the lamps light the streets as well.)
  const back = open ? 1 : city.domes.length ? 5 : 2; if (!open) dimAt((1 - airy) * step(0, 12, sun[0]) * back, 0);
  yield; const theme = themeOf(place, bars), land = open || (yield* createLand({ city, place, seed, near })), bog = !open && (theme?.bog || theme?.springs || theme?.sulphur || theme?.brine || theme?.columns) ? (theme.columns ? createBasaltLand : theme.brine ? createRoseLand : theme.sulphur ? createSulphurLand : theme.springs ? createSpringLand : createBogLand)({ land: { ...land }, line: Array.from(land.net.line, (v) => (v - MIDDLE.x) * METRES), lineZ: Array.from(land.net.line, (v) => (v - MIDDLE.y) * METRES), sea: heightHere(sea), all, soil, bars: overgrown(place, bars), theme, highOf: heightHere }) : null; if (bog) { land.at = bog.at; if (bog.lay) yield* bog.lay(eye.x, eye.z); bog.near(eye.x, eye.z); scene.add(bog.group); held.push(bog); } else if (!open) { const stuff_ = groundStuff(all, lookOf(soil, overgrown(place, bars), heightHere(sea), heightHere), { rim }), ground = new Mesh(land.shape, theme?.glass ? glazed(stuff_, all, { bare: bareOn(bars) }) : stuff_); if (rim) ground.renderOrder = -5; ground.receiveShadow = true; scene.add(ground); held.push(ground.material, land.shape); }
  const { parts, trees, lawns, lights, lamps: streetLamps, shops, seats, greenhouses, wheels } = yield* makeCity(city, soil, theme), under = new Set(city.domes.map((one) => one.at)), finer = []; yield; const more = yield* makeFurnished(city, trees, soil); parts.push(...more.parts); yield;
  // (Of the houses only what one walks into, and what stops a shot, is still read later. If the graphics card loses them, all of them are built again, as they were, and the light of the sky with them.)
  let gone = false; const lost = (shape) => { if (gone || parts.every((one) => one.shape !== shape)) return; const built = all_(makeCity(city, soil, theme)), fresh = [...built.parts, ...all_(makeFurnished(city, built.trees, soil)).parts]; parts.forEach((one, n) => { if (!one.mesh) return; one.shape.dispose(); one.shape = one.mesh.geometry = eased(fresh[n].shape); }); const was = env; env = sky.around(renderer); skyInGlass(renderer, all, sky.mesh); scene.environment = env.texture; was.dispose(); renderer.shadowMap.needsUpdate = true; }, eased = (shape) => letGo(remembers(shape), { keep: ["position", "index"], lost: () => lost(shape) });
  for (const one of parts) { if (!one.shape.attributes.position?.count) continue; const its = one.shape.attributes.stuff; one.kinds = Uint8Array.from({ length: its.count }, (_, n) => its.array[n * 4]); const mesh = one.mesh = new Mesh(eased(one.shape), under.has(one.at) ? stuff : outside); mesh.castShadow = mesh.receiveShadow = true; town.add(mesh); if (one.fine) finer.push({ mesh, x: one.x, z: one.z, far: one.fine }); yield; }
  yield; const looked = shops.length ? createShops(all, renderer, shops, claysOf(soil)) : null; if (looked) { town.add(...looked.meshes); held.push(looked); yield; }
  // (What fades into the distance as all else does, though its stuff isn't ours.)
  const inAir = (m) => { m.onBeforeCompile = (s) => { Object.assign(s.uniforms, all); s.vertexShader = s.vertexShader.replace("#include <common>", "#include <common>\nvarying vec3 vAt;").replace("#include <project_vertex>", "#include <project_vertex>\nvAt=(modelMatrix*vec4(transformed,1.)).xyz;"); s.fragmentShader = s.fragmentShader.replace("#include <common>", `#include <common>\nvarying vec3 vAt;${SKY}${FAR}`).replace("#include <opaque_fragment>", "outgoingLight=seenFar(outgoingLight,vAt,cameraPosition);\n#include <opaque_fragment>"); }; m.customProgramCacheKey = () => "walk-things"; return m; };
  for (const one of seats) { yield; const inside = createInside(all, one, claysOf(soil), { plots: city.plots, seed }, inAir); town.add(...inside.meshes); held.push(inside); }
  // (What stands about comes out of files, a little later.)
  let last = null; // (Where he stood when the shadows were last drawn. Made here already: where the things' files are there, `then` comes at once.)
  const things = createThings(town, more.things, { light: inAir, dust: soil.dust, then: () => { last = null; renderer.shadowMap.needsUpdate = true; } }); held.push(things); yield; const crops = createCrops(town, city, all); held.push(crops); yield;
  const bare = theme?.glass ? null : createBare({ all, city, soil, bars: overgrown(place, bars), sea: heightHere(sea), snow: heightHere, shapes: [...parts, ...more.things.map((one) => ({ x: one.x, z: one.z, shape: boxes([one]) }))], paths: more.paths, unders: more.unders, light: inAir }); if (bare) { town.add(...bare.meshes); held.push(bare); bare.ready.then(() => { last = null; renderer.shadowMap.needsUpdate = true; }); } yield;
  const put = new Matrix4(), dome = domeParts(city); if (dome) { const round = createStuff({ ...all, sandy: { value: dry * 0.55 } }, { open: true }), ways = new InstancedBufferAttribute(Float32Array.from(city.domes, ({ at }) => city.ways.reduce((sum, one) => sum + (one.from === at ? 2 ** sideOf(one.turn) : one.to === at ? 2 ** sideOf(one.turn + Math.PI) : 0), city.locks.reduce((sum, one) => sum + (one.at === at ? 2 ** sideOf(one.turn) : 0), 0))), 1), frame = new InstancedMesh(dome.frame, round, city.domes.length), panes = new InstancedMesh(dome.glass, paneStuff(all), city.domes.length); for (const shape of [dome.frame, dome.glass]) shape.setAttribute("ways", ways); city.domes.forEach((one, n) => { put.makeTranslation(one.x, 0, one.z); frame.setMatrixAt(n, put); panes.setMatrixAt(n, put); }); frame.castShadow = true; frame.receiveShadow = true; frame.frustumCulled = panes.frustumCulled = false; panes.renderOrder = 5; town.add(frame, panes); held.push(dome.frame, dome.glass, panes.material, round); }
  if (greenhouses.length) { const { frame, glass } = glasshouses(greenhouses), bars_ = new Mesh(frame, outside), panes = new InstancedMesh(glass, paneStuff(all), 1); panes.setMatrixAt(0, put.identity()); panes.frustumCulled = false; panes.renderOrder = 5; bars_.castShadow = bars_.receiveShadow = true; town.add(bars_, panes); held.push(frame, glass, panes.material); }
  // The wind wheels go round once in five seconds or so, and stand still where he wants less motion (`seconds` stands still then).
  if (wheels.length) { const wheel = windWheel(); held.push(wheel); for (const one of wheels) { const mesh = new Mesh(wheel, outside); mesh.position.set(one.x, one.y, one.z); mesh.castShadow = mesh.receiveShadow = true; mesh.onBeforeRender = () => { mesh.rotation.z = -(one.luck * 6 + all.seconds.value * (1.15 + 0.2 * one.luck)); mesh.updateMatrixWorld(); }; town.add(mesh); } }
  // The doors of the locks: two to each, the dome's and the street's.
  const doors = city.locks.length ? new InstancedMesh(doorShape(), outside, city.locks.length * 2) : null, turned = new Matrix4(), doorsAt = (locks) => locks.forEach(({ x, z, turn, open }, n) => [-DOOR, DOOR].forEach((l, k) => doors.setMatrixAt(n * 2 + k, put.makeTranslation(x + Math.cos(turn) * l, -3.25 * (open?.[k] || 0), z + Math.sin(turn) * l).multiply(turned.makeRotationY(-turn))))); if (doors) { doorsAt(city.locks); doors.castShadow = doors.receiveShadow = true; doors.frustumCulled = false; town.add(doors); held.push(doors.geometry, doors); }
  if (sea > -8 && !open && !bog) { const b = builder(), y = heightHere(sea), w = 4600; b.quad([[-w, y, w], [w, y, w], [w, y, -w], [-w, y, -w]], KIND.water, "#ffffff"); const shape = b.done(), mesh = new Mesh(shape, rim ? createStuff(all, { rim }) : stuff); if (rim) mesh.renderOrder = -4; mesh.receiveShadow = true; scene.add(mesh); held.push(shape); }
  const strange = wildOn(place).plants.length > 0; // (Fewer of the ordinary ones where strange ones grow: life/wild/.)
  yield; const forest = bars.life > 0.05 && !open && !(theme?.woods === 0) ? treeSpots(land.net, seed, 12.5).flatMap((one) => { const much = strange && hash(Math.round(one.x * 9), Math.round(one.y * 9), 5) > 0.3 ? 0 : treeNow(one, bars.life, sea), x = (one.x - MIDDLE.x) * METRES, z = (one.y - MIDDLE.y) * METRES; if (!much || land.beside(x, z) < 14) return []; const r = one.r * METRES * much * 0.72 * (strange ? 0.6 + 0.8 * hash(Math.round(one.x * 9), Math.round(one.y * 9), 6) : 1); return [{ x, z, y: land.at(x, z), r }]; }) : [];
  yield; const green = createGreen(all, { trees, forest, theme }); if (green.meshes.length) town.add(...green.meshes); held.push(green);
  yield; const grassy = lawns.map((m) => { const spots = [], wide = 0.98 / Math.sqrt(fine), most = Math.ceil(62 / wide); for (let j = -most; j <= most; j += 1) for (let i = -most; i <= most; i += 1) { const x = m.x + (i + hash(i, j, 71) * 1.3) * wide, z = m.z + (j + hash(i, j, 72) * 1.3) * wide; if (m.free(x, z)) spots.push({ x, z, tall: (m.low ? 0.3 : 0.5) + 0.25 * hash(Math.round(x / 5), Math.round(z / 5), 73) }); } const grass = createGrass(all, spots, theme); town.add(grass.mesh); held.push(grass); return { ...m, mesh: grass.mesh }; });
  // What is drawn finely goes along with him: whole trees, and grass in the parks beside him.
  const beside = (x, z) => { looked?.near(x, z); things.near(x, z); crops.near(x, z); bare?.near(x, z); for (const one of finer) one.mesh.visible = Math.hypot(one.x - x, one.z - z) < one.far; green.near(x, z, 120 * fine); for (const one of grassy) one.mesh.visible = Math.hypot(one.x - x, one.z - z) < 120; }; beside(eye.x, eye.z);
  // (The shadows of whoever moves are drawn afresh at every other picture, whether or not he goes anywhere. All that stands round him is set down again only once he has gone a step; the shops look after their own light.)
  let laid = null; const goesBy = (x, z) => { if (laid && Math.hypot(x - laid.x, z - laid.z) < STEP_ON) { looked?.near(laid.x, laid.z); return; } laid = { x, z }; beside(x, z); };
  const blades = !open && theme?.glass ? withBlades(null, { all }) : null; if (blades) { blades.from({ height: land.at, sea: () => heightHere(sea), seed, keepOff: land.beside }); blades.near(eye.x, eye.z, true); scene.add(...blades.meshes); held.push(blades); } else if (!open && !theme?.springs && !theme?.brine && !theme?.columns) { const stones = createStones({ ...all, stuffed: stuff }, land, soil, bars, eye); scene.add(stones); held.push(stones.geometry); }
  // The shadows round him are drawn afresh only when he has gone some way, on the same squares each time, so that they stand still. (`side` and `over`: along the picture they are kept in.)
  const side = new Vector3(0, 1, 0).cross(toSun).normalize(), over = toSun.clone().cross(side), middle = new Vector3(), lit = toSun.clone(); let reach = 130, home = true;
  return {
    /** He stands at x, z: the trees, the grass and the shadows round him. `now`: whether or not he has moved. `wide`: how far shadows reach round him, for one who is high up; `y`: how high he is. */
    follow(x, z, now = false, wide = 0, y = 0) {
      bog?.near(x, z, y); if (blades?.near(x, z, now)) last = null;
      if (wide && (wide > reach * 1.3 || wide < reach * 0.77)) { reach = wide; last = null; } if (!now && last && Math.hypot(x - last.x, z - last.z) < 14) return false; last = { x, z }; if (home) goesBy(x, z); const square = (2 * reach) / light.shadow.mapSize.x, set = (way) => Math.round((x * way.x + y * way.y + z * way.z) / square) * square, s = light.shadow.camera;
      middle.copy(side).multiplyScalar(set(side)).addScaledVector(over, set(over)).addScaledVector(toSun, x * toSun.x + y * toSun.y + z * toSun.z); light.target.position.copy(middle); light.position.copy(middle).addScaledVector(toSun, 700); light.target.updateMatrixWorld(); Object.assign(s, { left: -reach, right: reach, top: reach, bottom: -reach, near: 100, far: 1300 }); s.updateProjectionMatrix(); light.shadow.normalBias = square; renderer.shadowMap.needsUpdate = true; return true;
    },
    /** `locks`: locks.js createLocks()'s, or null: its doors as far open as they are, and his visor before him while he has his suit on. `moved`: a door has moved. */
    dressed(locks, moved = true) { finish.last.uniforms.suit.value = locks?.suit || 0; if (locks && moved) { doorsAt(locks.locks); doors.instanceMatrix.needsUpdate = true; } },
    /** Whether he is counted from the middle of the city (its trees and grass go with him only then). */
    set home(now) { if (now !== home) last = null; home = now; },
    /** The Sun stands there now (a way, one long), and the light of the day with it: he has gone some way round the world. Below the edge of it, it is night. Gives how much of the day is left. */
    sunAt(way_, late_ = 0) {
      toSun.copy(way_); side.set(0, 1, 0).cross(toSun).normalize(); over.copy(toSun).cross(side); last = null; const high_ = (Math.asin(Math.max(-1, Math.min(1, toSun.y))) * 180) / Math.PI, day = step(-9, 2, high_);
      // (Without air there is no dawn: until the Sun itself lights the ground he sees by the stars, as in the night.)
      all.late.value = late_ * step(-16, -5, high_); dimAt((1 - airy) * step(0, 12, high_) * back, Math.max(1 - day, (1 - airy) * (1 - step(0, 7, high_)))); all.sunTint.value.copy(tint).lerp(dusk, late_).multiplyScalar(0.004 + 0.996 * step(-7, 0, high_)); light.intensity = bright * step(0, 12, high_); thrownAt(); if (whites) finish.last.uniforms.white.value.lerpVectors(whites[0], whites[1], step(0, 12, high_)); all.airy.value.y = airy * (0.012 + 0.988 * day); if (all.skSpace) { all.skSpace.value = space + (1 - space) * (1 - step(-9, -1, high_)); all.skThrough.value = throughOf(all); }
      if (lit.angleTo(toSun) > 0.05) { lit.copy(toSun); const was = env; env = sky.around(renderer); skyInGlass(renderer, all, sky.mesh); scene.environment = env.texture; was.dispose(); } scene.environmentIntensity = around * (1 + 4 * (1 - day)); return day;
    },
    /** Everything that stands in his way: solid.js. */
    solid(later = false) { return all_(this.solidly(later)); },
    /** The same, a little at a time. */
    *solidly(later = true) { const made = createSolid(later); for (const { shape, kinds } of parts) made.add({ position: shape.attributes.position.array, kinds, index: shape.index.array }); { const shape = boxes(more.things); made.add({ position: shape.attributes.position.array, stuff: shape.attributes.stuff.array, index: shape.index.array }); shape.dispose(); } yield; let done = 0; for (const { shape } of parts) for (const outline of shape.userData.holds || []) { made.full(outline); if ((done += 1) % 8 === 0) yield; } for (const one of [...trees.filter((tree) => !tree.bush && tree.y < 1), ...forest]) { made.post(one.x, one.z, one.r * 0.085); if ((done += 1) % 60 === 0) yield; } for (const one of blades?.posts() || []) { made.post(one.x, one.z, one.size * 0.2); if ((done += 1) % 60 === 0) yield; } for (const one of bog?.posts?.() || []) { made.post(one.x, one.z, one.r); if ((done += 1) % 60 === 0) yield; } return made; },
    /** Drawn fuller or lighter, at once. */
    set({ full }) { finish.set({ samples: full ? 4 : 0, shade: full }); light.shadow.mapSize.setScalar(full ? 4096 : 2048); light.shadow.map?.dispose(); light.shadow.map = null; reach = full ? 100 : 80; last = null; },
    size(w, h, ratio) { renderer.setPixelRatio(ratio); renderer.setSize(w, h, false); camera.aspect = w / h; camera.updateProjectionMatrix(); },
    /** How high he stands there. (Off the paving he steps down on to the land.) */
    ground(x, z) { const d = land.beside(x, z); return d <= 0 ? 0 : land.at(x, z) * step(0, 4, d); },
    sea: bog ? bog.water : heightHere(sea), theme, edge: open ? 1e9 : (land.net.line.at(-1) - MIDDLE.x) * METRES * 0.9,
    renderer, scene, town, heavens, camera, light, dim, thrownAt, /** The light of its low sun, where its theme says so. */ dusk: themeOf(place, bars)?.sky.dusk ? dusk : null, all, land, lights, lamps: streetLamps, shops, doorLamps: more.lamps, meets: more.meets, parts, env, stuff, outside, finish, things, bare, trees, inAir,
    /** The camera at `from` ([x, y, z]) looking at `to`; shadows are drawn `reach` metres round `on`. */
    look(from, to, { fov = 60, reach = 150, on = null } = {}) { const { width, height } = canvas; renderer.setPixelRatio(1); renderer.setSize(width, height, false); camera.aspect = width / height; camera.fov = fov; camera.position.set(...from); camera.lookAt(...to); camera.updateProjectionMatrix(); camera.updateMatrixWorld();
      const c = new Vector3(...(on || from)); if (!on) c.addScaledVector(new Vector3(to[0] - from[0], 0, to[2] - from[2]).normalize(), reach * 0.7); c.y = 0; const s = light.shadow.camera; light.target.position.copy(c); light.position.copy(c).addScaledVector(toSun, 700); light.target.updateMatrixWorld(); Object.assign(s, { left: -reach, right: reach, top: reach, bottom: -reach, near: 100, far: 1300 }); s.updateProjectionMatrix(); light.shadow.normalBias = reach * 0.0005; renderer.shadowMap.needsUpdate = true; },
    render(open = 1, behind = null) { renderer.info.reset(); heavens?.before(renderer, camera); sky.mesh.position.copy(camera.position); all.town.value = Math.max(theme?.bog?.lava ? all.late.value : 0, all.lamps.value * Math.min(1, streetLamps.length / 90) * (1 - step(2000, 9000, camera.position.distanceTo(town.position)))); /* (Lava lights the sky by night as a town does.) */ blades?.before(renderer, scene, camera, light, camera.position.y); bog?.before?.(renderer, scene, camera); finish.render(scene, camera, open, behind); return { calls: renderer.info.render.calls, triangles: renderer.info.render.triangles, shapes: renderer.info.memory.geometries, pictures: renderer.info.memory.textures }; },
    dispose() { gone = true; for (const one of parts) one.shape.dispose(); for (const one of held) one.dispose?.(); sky.dispose(); env.dispose(); grain.value.dispose(); finish.dispose(); all.glassy?.dispose(); light.dispose(); if (!on) { renderer.dispose(); renderer.forceContextLoss(); } },
  };
};
