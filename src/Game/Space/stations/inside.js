/*! Open Historia — the street inside a station's wheel, drawn © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// The street (street.js) bent into its wheel (bend.js), the rest of the wheel and the axis seen through its glass roof
// (look.js), and what hangs in space beyond (`beyond`, a mesh round the eye). The same light, leaves and last step as in the walk.
import { AmbientLight, BackSide, BufferAttribute, BufferGeometry, CanvasTexture, Color, DirectionalLight, Group, HemisphereLight, Matrix4, Mesh, MeshBasicMaterial, MeshStandardMaterial, PCFShadowMap, PerspectiveCamera, PlaneGeometry, PMREMGenerator, Quaternion, Scene, ShaderMaterial, SphereGeometry, SRGBColorSpace, Vector3, WebGLRenderer } from "three";
import { airOf } from "../walk/air.js";
import { createFinish } from "../walk/finish.js";
import { createGrass, createGreen } from "../walk/green.js";
import { createGrain, createStuff } from "../walk/stuff.js";
import { createLamplight, MOST_LAMPS } from "../human/lamplight.js";
import { atOnce } from "../ground/laidOut.js";
import { bend, bendWay } from "./bend.js";
import { streetOut } from "./beyond.js";
import { createStation, LOOKS, roundStreet } from "./look.js";
import { STEELS } from "./plates.js";
import { tonesOf } from "./tones.js";
import { LIFT, ROOF, streetOf } from "./street.js";
import { joinsReady } from "../zoom/madeReady.js";

const LAMPS = 0.3, UP = new Vector3(0, 1, 0);

// (Bent, with what it was: patterns and rooms behind windows go by the flat street.)
const bent = (shape, r) => {
  const p = shape.attributes.position, n = shape.attributes.normal, flat = p.array.slice(), out = n.array.slice();
  for (let k = 0; k < p.count; k += 1) { const x = p.getX(k); p.setXYZ(k, ...bend(r, [x, p.getY(k), p.getZ(k)])); n.setXYZ(k, ...bendWay(r, x, [n.getX(k), n.getY(k), n.getZ(k)])); }
  shape.setAttribute("flatAt", new BufferAttribute(flat, 3)); shape.setAttribute("flatOut", new BufferAttribute(out, 3)); return shape;
};
const bentStuff = (all, r, extra) => {
  const m = createStuff(all, { extra }), before = m.onBeforeCompile, swap = (from, a, b) => { if (!from.includes(a)) throw new Error(`stuff.js has changed: ${a}`); return from.replace(a, b); };
  m.onBeforeCompile = (s) => {
    before(s); s.uniforms.ringR = { value: r };
    s.vertexShader = swap(swap(s.vertexShader, "varying vec3 vAt;", "attribute vec3 flatAt,flatOut;varying vec3 vReal;varying vec3 vAt;"), "vAt=(modelMatrix*q).xyz;vOut=normalize(mat3(modelMatrix)*n);", "vReal=(modelMatrix*q).xyz;vAt=flatAt;vOut=flatOut;");
    s.fragmentShader = swap(swap(swap(s.fragmentShader, "varying vec3 vAt;", "varying vec3 vReal;uniform float ringR;varying vec3 vAt;"), "vec3 look=vAt-cameraPosition;", "float turn_=vAt.x/ringR,tc=cos(turn_),ts=sin(turn_);vec3 look=vReal-cameraPosition;look=vec3(look.x*tc+look.y*ts,look.y*tc-look.x*ts,look.z);"), "vec4(-gu*lean.x-gv*lean.y,0.)", "vec4(mat3(tc,ts,0.,-ts,tc,0.,0.,0.,1.)*(-gu*lean.x-gv*lean.y),0.)");
  }; m.customProgramCacheKey = () => `station-${extra.key}`; return m;
};
/** `tint`: what mirrors in it. */
export const paneStuff = (tint = [0.42, 0.44, 0.45]) => new ShaderMaterial({ transparent: true, premultipliedAlpha: true, depthWrite: false, side: 2, vertexShader: "varying vec3 p,n;void main(){vec4 w=modelMatrix*vec4(position,1.);p=w.xyz;n=normalize(mat3(modelMatrix)*normal);gl_Position=projectionMatrix*viewMatrix*w;}", uniforms: { tint: { value: new Vector3(...tint) } }, fragmentShader: "varying vec3 p,n;uniform vec3 tint;void main(){vec3 v=normalize(cameraPosition-p);float f=.05+.95*pow(1.-abs(dot(normalize(n),v)),5.);gl_FragColor=vec4(tint*f,f*.8);}" });
// The board where work is offered: what for (as much of it as there is room for), and what it pays; or that there is none.
export const boardOf = (rows, { board, rule, words, bright, quiet } = tonesOf().ink) => { const c = document.createElement("canvas"); c.width = 1024; c.height = 720; const g = c.getContext("2d"); g.fillStyle = board; g.fillRect(0, 0, 1024, 720); g.fillStyle = bright; g.font = "700 76px Figtree, 'Helvetica Neue', Arial, sans-serif"; g.fillText("Jobs", 50, 104); g.fillRect(50, 134, 924, 4); rows.forEach(([what, pays], n) => { g.font = "500 46px Figtree, 'Helvetica Neue', Arial, sans-serif"; g.textAlign = "left"; g.fillStyle = words; const wide = 894 - g.measureText(pays).width; let text = what; while (g.measureText(text).width > wide) text = `${text.replace(/…$/, "").slice(0, -1).trimEnd()}…`; g.fillText(text, 50, 222 + n * 122); g.fillStyle = bright; g.textAlign = "right"; g.fillText(pays, 974, 222 + n * 122); g.fillStyle = rule; g.fillRect(50, 254 + n * 122, 924, 2); }); if (!rows.length) { g.font = "500 54px Figtree, 'Helvetica Neue', Arial, sans-serif"; g.fillStyle = words; g.fillText("No work here today.", 50, 236); g.font = "500 40px Figtree, 'Helvetica Neue', Arial, sans-serif"; g.fillStyle = quiet; g.fillText("New jobs come on the first of the month.", 50, 306); } const t = new CanvasTexture(c); t.colorSpace = SRGBColorSpace; t.anisotropy = 8; return t; };
export const signOf = (text, ink = tonesOf().ink.sign) => { const c = document.createElement("canvas"); c.width = 1024; c.height = 128; const g = c.getContext("2d"); g.font = "600 84px Figtree, 'Helvetica Neue', Arial, sans-serif"; g.textAlign = "center"; g.textBaseline = "middle"; g.fillStyle = ink; g.fillText(text, 512, 68); const t = new CanvasTexture(c); t.colorSpace = SRGBColorSpace; t.anisotropy = 8; return t; };
// Its plates are drawn for the dark of space, ready for the screen; here they go through the walk's last step.
const forHere = (group) => group.traverse((mesh) => { const m = mesh.material; if (m?.fragmentShader?.includes("seenAs(light) * much")) { m.fragmentShader = m.fragmentShader.replace("vec4(seenAs(light) * much * whole", "vec4(pow(seenAs(light), vec3(2.2)) * 1.1 * much * whole"); m.needsUpdate = true; } });

/** What draws both the street and the harbour (hall.js): one picture, one light, one last step. */
export const createHouse = ({ canvas, samples = 4, keep = false }) => {
  const renderer = new WebGLRenderer({ canvas, antialias: false, preserveDrawingBuffer: keep, powerPreference: "high-performance" }); renderer.shadowMap.enabled = true; renderer.shadowMap.type = PCFShadowMap; renderer.shadowMap.autoUpdate = false; renderer.info.autoReset = false;
  const camera = new PerspectiveCamera(60, 1, 0.12, 4000), finish = createFinish(renderer, { samples }), all = { ...airOf({ air: 1, water: 0 }, { sand: "#c0b0a0" }), grain: { value: createGrain() }, soil: { value: new Color(0.3, 0.27, 0.23) }, sandy: { value: 0 }, indoors: { value: 0.6 }, lamps: { value: LAMPS } };
  all.toSun.value = new Vector3(0.12, 1, 0.22).normalize(); all.airy.value.z = 0; all.airy.value.w = 0; finish.last.uniforms.white.value = new Vector3(1, 1, 1);
  // (Lit from above along two lines of lamps, softly from everywhere else.)
  const around = new Scene(), ball = new Mesh(new SphereGeometry(1, 32, 16), new ShaderMaterial({ side: BackSide, vertexShader: "varying vec3 d;void main(){d=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}", fragmentShader: "varying vec3 d;void main(){vec3 w=normalize(d);float up=w.y;vec3 c=mix(vec3(.30,.27,.23),vec3(.62,.60,.56),smoothstep(-.4,.35,up));c+=vec3(1.,.95,.86)*(smoothstep(.12,.05,abs(abs(w.z)-.23))*smoothstep(.2,.6,up)*3.);gl_FragColor=vec4(c,1.);}" })); around.add(ball); const pm = new PMREMGenerator(renderer), env = pm.fromScene(around, 0.02, 0.1, 10); pm.dispose(); ball.geometry.dispose(); ball.material.dispose();
  return {
    renderer, camera, finish, all, stuff: createStuff(all), env: env.texture,
    size(w, h, dots = 1) { renderer.setPixelRatio(dots); renderer.setSize(w, h, false); camera.aspect = w / h; camera.updateProjectionMatrix(); },
    draw(scene) { renderer.info.reset(); finish.render(scene, camera); return { calls: renderer.info.render.calls, triangles: renderer.info.render.triangles }; },
    dispose() { env.dispose(); all.grain.value.dispose(); finish.dispose(); renderer.dispose(); renderer.forceContextLoss(); },
  };
};
/** Everything drawn in a scene, given back to the graphics card. */
export const emptied = (scene) => scene.traverse((mesh) => { mesh.geometry?.dispose(); for (const m of [mesh.material].flat()) if (m) { m.map?.dispose(); m.dispose(); } });

/** `house`: createHouse's. `size`: "wheel" or "twin" (look.js). `r`: how far the street is from the axis; `reach`: how far it is drawn each way, along the rim; `sun`: the way to the Sun, as the wheel stands. A step at a time (ground/laidOut.js `between`). */
export const makeInside = function* ({ house, size = "wheel", r = 131, reach = 128, lifts = [], uses = {}, boards = [], beyond = null, sun = [0.3, 0.6, -0.6], second = false, look: wears = "" }) {
  const { renderer, camera, all, stuff } = house, scene = new Scene();
  const tones = tonesOf(LOOKS[wears]); if (tones.lit) all.lamps.value = tones.lit; const at = (tones.street || streetOf)({ from: -reach, to: reach, lifts, uses, boards, ends: true }); yield; const town = new Group(), shape = bent(at.shape, r); yield; const solid = new Mesh(shape, bentStuff(all, r, tones.stuff || STEELS)); solid.castShadow = solid.receiveShadow = true; solid.frustumCulled = false; town.add(solid); scene.add(town);
  yield;
  // What is set down many times is bent one by one.
  const m = new Matrix4(), p = new Vector3(), q = new Quaternion(), s = new Vector3(), lean = new Quaternion(), Z = new Vector3(0, 0, 1), bendAll = (mesh) => { for (let n = 0; n < mesh.count; n += 1) { mesh.getMatrixAt(n, m); m.decompose(p, q, s); q.premultiply(lean.setFromAxisAngle(Z, p.x / r)); p.set(...bend(r, [p.x, p.y, p.z])); mesh.setMatrixAt(n, m.compose(p, q, s)); } mesh.instanceMatrix.needsUpdate = true; mesh.frustumCulled = false; };
  if (at.trees.length) { const green = createGreen(all, { trees: at.trees }); green.near(0, 0, 130); for (const mesh of green.meshes) { bendAll(mesh); town.add(mesh); yield; } }
  if (at.grass.length) { const lawn = createGrass(all, at.grass.filter((one) => Math.abs(one.x) < 90)); bendAll(lawn.mesh); town.add(lawn.mesh); yield; }
  // Glass: the roof, and the windows between the houses.
  const pos = [], nor = [], pane = (a, b, c, d, out) => { for (const v of [a, b, c, a, c, d]) { pos.push(...bend(r, v)); nor.push(...bendWay(r, v[0], out)); } };
  for (let x = -reach; x < reach; x += 2.5) for (const k of [-1, 1]) for (let n = 0; n < ROOF.length - 1; n += 1) { const [z0, y0] = ROOF[n], [z1, y1] = ROOF[n + 1], l = Math.hypot(z1 - z0, y1 - y0); pane([x, y0, z0 * k], [x + 2.5, y0, z0 * k], [x + 2.5, y1, z1 * k], [x, y1, z1 * k], [0, (z0 - z1) / l, (k * (y1 - y0)) / l]); }
  for (const { from, to, side } of at.gaps) for (let x = from; x < to; x += 2.5) { const e = Math.min(to, x + 2.5); pane([x, 0.7, side * 26], [e, 0.7, side * 26], [e, 13, side * 26], [x, 13, side * 26], [0, 0, side]); }
  const glassy = new BufferGeometry(); glassy.setAttribute("position", new BufferAttribute(Float32Array.from(pos), 3)); glassy.setAttribute("normal", new BufferAttribute(Float32Array.from(nor), 3)); const panes = new Mesh(glassy, paneStuff(tones.pane)); panes.frustumCulled = false; panes.renderOrder = 5; scene.add(panes); yield;
  // (Signs that hang out over the walk are read from both ways along it; the lift's hangs over its door.)
  const put = (mesh, [x, y, z], turn) => { mesh.position.set(...bend(r, [x, y, z])); mesh.quaternion.setFromAxisAngle(Z, x / r).multiply(new Quaternion().setFromAxisAngle(new Vector3(0, 1, 0), turn)); mesh.renderOrder = 6; scene.add(mesh); };
  for (const one of at.signs) for (const face of one.face ? [one.face] : [-1, 1]) { const wide = one.side ? 3.4 : 5, mesh = new Mesh(new PlaneGeometry(wide, wide / 8), new MeshBasicMaterial({ map: signOf(one.text, tones.ink.sign), transparent: true, depthWrite: false })); mesh.material.color.setScalar(1.5); put(mesh, [one.x + (one.face ? 0 : one.side ? face * 0.09 : (face - 1) * -0.5 * 2 * (LIFT + 2.3)), one.y, one.z], (face * Math.PI) / 2); }
  yield; const papers = []; for (const one of at.boards) { const mesh = new Mesh(new PlaneGeometry(2.4, 1.69), new MeshBasicMaterial({ map: boardOf(one.rows, tones.ink) })); papers.push(mesh); mesh.material.color.setScalar(0.95); put(mesh, [one.x - 0.07, one.y, one.z], -Math.PI / 2); }
  // The rest of the wheel, the spokes and the axis, over the roof. (`second`: he is in the other of its two streets.)
  yield; const rest = createStation(size, { shades: false, open: (reach + 1) / r, second, look: wears, filled: (group) => forHere(group) }); rest.group.scale.setScalar(1); rest.group.position.set(0, r, 0); forHere(rest.group); scene.add(rest.group); const way = new Vector3(...sun).applyQuaternion(roundStreet(size, second)).normalize(), lit = new Vector3(); yield;
  // Its own day: lamps along the ridge, soft light from all sides, and the warm light of the bar.
  const light = new DirectionalLight(new Color(...tones.day), 1.2); light.castShadow = true; light.shadow.mapSize.set(4096, 4096); light.shadow.bias = -0.0003; light.shadow.normalBias = 0.05; Object.assign(light.shadow.camera, { left: -114, right: 114, top: 40, bottom: -40, near: 1, far: 200 }); light.position.copy(all.toSun.value).multiplyScalar(90); light.shadow.camera.up.set(0, 0, 1); scene.add(light, light.target, new AmbientLight(0xffffff, 0.12)); if (tones.soft) scene.add(new HemisphereLight(new Color(...tones.fill), new Color(...tones.fill).multiplyScalar(0.8), tones.soft));
  scene.environment = house.env; scene.environmentIntensity = 0.45;
  // Under each post a pool of warm light, and one over the tables of the bar: the eight nearest to him, as the material has room for (human/lamplight.js).
  const posts = [...at.lamps.map(({ x, y, z }) => ({ x, z, lamp: { at: bend(r, [x, y, z]), down: bendWay(r, x, [0, -1, 0]), colour: tones.post, reach: 13, spread: 1.7 } })), ...at.glows.filter((_, n) => n % 2 === 0).map(({ x, y, z }) => ({ x, z, lamp: { at: bend(r, [x, y, z]), down: bendWay(r, x, [0, -1, 0]), colour: tones.table, reach: 9, spread: 1.5 } }))], lamplight = createLamplight();
  const nearest = (x, z) => { for (const one of posts) one.off = Math.hypot(one.x - x, one.z - z); lamplight.set([...posts].sort((a, b) => a.off - b.off).slice(0, MOST_LAMPS).map(({ lamp }) => lamp)); };
  const out = streetOut(size, second), eye = new Quaternion(), look = new Quaternion(), RIGHT = new Vector3(1, 0, 0); let shaded = false;
  lamplight.over(town); let gone = false;
  return {
    scene, at, r, /** Where every point of it is while the street is flat. */ flat: at.shape.attributes.flatAt.array, bend: (v) => bend(r, v), lean: (x) => lean.setFromAxisAngle(Z, x / r).clone(), town,
    /** The eyes at a place of the flat street, looking `turn` round (0: across it, to -z) and `up`. */
    see([x, y, z], turn, up) { nearest(x, z); camera.position.set(...bend(r, [x, y, z])); camera.quaternion.copy(eye.setFromAxisAngle(Z, x / r)).multiply(look.setFromAxisAngle(UP, -turn)).multiply(look.setFromAxisAngle(RIGHT, up)); camera.updateMatrixWorld(); },
    /** Somebody drawn as if the street were flat (arms/people.js) stands where it bends: `box` holds them, x is where they are. */
    stand(box, x) { box.quaternion.setFromAxisAngle(Z, x / r); box.position.set(-x, 0, 0).applyQuaternion(box.quaternion).add(p.set(...bend(r, [x, 0, 0]))); box.updateMatrixWorld(true); },
    /** Settles once `group`, which stands there unseen, can be seen without a stop. */ joins: (group) => joinsReady(renderer, scene, camera, group, { gone: () => gone }),
    /** What hangs on its boards is another now. */
    board(rows) { for (const mesh of papers) { mesh.material.map.dispose(); mesh.material.map = boardOf(rows, tones.ink); } },
    /** `seconds`: how long the wheel has turned, so far as what hangs outside shows it. `fresh`: the shadows are drawn again. */
    render(seconds = 0, fresh = false) { const a = -seconds; lit.copy(way).applyAxisAngle(Z, a); if (beyond) { if (beyond.parent !== scene) scene.add(beyond); beyond.position.copy(camera.position); beyond.material.uniforms.spin.value = a; beyond.material.uniforms.how.value = out; } rest.set({ sun: lit, eye: camera.position, earth: lit.clone().negate(), seconds: 0 }); if (fresh || !shaded) { lamplight.over(town); renderer.shadowMap.needsUpdate = true; shaded = true; } return house.draw(scene); },
    dispose() { gone = true; if (beyond?.parent === scene) scene.remove(beyond); scene.remove(rest.group); rest.dispose(); emptied(scene); },
  };
};
/** The same in one go. */
export const createInside = (how) => atOnce(makeInside(how));
