/*! Open Historia — the street inside a station's wheel, drawn © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// A design: nothing in the game opens this yet. The street (street.js) bent into its wheel (bend.js), the rest of the wheel and the axis seen through its glass roof
// (look.js), and what hangs in space beyond (`beyond`, a mesh round the eye). The same light, leaves and last step as in the walk.
import { AmbientLight, BackSide, BufferAttribute, BufferGeometry, CanvasTexture, Color, DirectionalLight, Group, Matrix4, Mesh, MeshBasicMaterial, MeshStandardMaterial, PCFShadowMap, PerspectiveCamera, PlaneGeometry, PMREMGenerator, PointLight, Quaternion, Scene, ShaderMaterial, SphereGeometry, SRGBColorSpace, Vector3, WebGLRenderer } from "three";
import { airOf } from "../walk/air.js";
import { createFinish } from "../walk/finish.js";
import { createGrass, createGreen } from "../walk/green.js";
import { createGrain, createStuff } from "../walk/stuff.js";
import { bend, bendWay } from "./bend.js";
import { createStation } from "./look.js";
import { LIFT, ROOF, streetOf } from "./street.js";

// (Bent, with what it was: patterns and rooms behind windows go by the flat street.)
const bent = (shape, r) => {
  const p = shape.attributes.position, n = shape.attributes.normal, flat = p.array.slice(), out = n.array.slice();
  for (let k = 0; k < p.count; k += 1) { const x = p.getX(k); p.setXYZ(k, ...bend(r, [x, p.getY(k), p.getZ(k)])); n.setXYZ(k, ...bendWay(r, x, [n.getX(k), n.getY(k), n.getZ(k)])); }
  shape.setAttribute("flatAt", new BufferAttribute(flat, 3)); shape.setAttribute("flatOut", new BufferAttribute(out, 3)); return shape;
};
const bentStuff = (all, r) => {
  const m = createStuff(all), before = m.onBeforeCompile, swap = (from, a, b) => { if (!from.includes(a)) throw new Error(`stuff.js has changed: ${a}`); return from.replace(a, b); };
  m.onBeforeCompile = (s) => {
    before(s); s.uniforms.ringR = { value: r };
    s.vertexShader = swap(swap(s.vertexShader, "varying vec3 vAt;", "attribute vec3 flatAt,flatOut;varying vec3 vReal;varying vec3 vAt;"), "vAt=(modelMatrix*q).xyz;vOut=normalize(mat3(modelMatrix)*n);", "vReal=(modelMatrix*q).xyz;vAt=flatAt;vOut=flatOut;");
    s.fragmentShader = swap(swap(swap(s.fragmentShader, "varying vec3 vAt;", "varying vec3 vReal;uniform float ringR;varying vec3 vAt;"), "vec3 look=vAt-cameraPosition;", "float turn_=vAt.x/ringR,tc=cos(turn_),ts=sin(turn_);vec3 look=vReal-cameraPosition;look=vec3(look.x*tc+look.y*ts,look.y*tc-look.x*ts,look.z);"), "vec4(-gu*lean.x-gv*lean.y,0.)", "vec4(mat3(tc,ts,0.,-ts,tc,0.,0.,0.,1.)*(-gu*lean.x-gv*lean.y),0.)");
  }; m.customProgramCacheKey = () => "station-stuff"; return m;
};
const paneStuff = () => new ShaderMaterial({ transparent: true, premultipliedAlpha: true, depthWrite: false, side: 2, vertexShader: "varying vec3 p,n;void main(){vec4 w=modelMatrix*vec4(position,1.);p=w.xyz;n=normalize(mat3(modelMatrix)*normal);gl_Position=projectionMatrix*viewMatrix*w;}", fragmentShader: "varying vec3 p,n;void main(){vec3 v=normalize(cameraPosition-p);float f=.05+.95*pow(1.-abs(dot(normalize(n),v)),5.);gl_FragColor=vec4(vec3(.42,.44,.45)*f,f*.8);}" });
// The board where work is offered: what for, and what it pays.
const boardOf = (rows) => { const c = document.createElement("canvas"); c.width = 1024; c.height = 720; const g = c.getContext("2d"); g.fillStyle = "#0c1216"; g.fillRect(0, 0, 1024, 720); g.fillStyle = "#dba94c"; g.font = "700 76px Figtree, 'Helvetica Neue', Arial, sans-serif"; g.fillText("Jobs", 50, 104); g.fillRect(50, 134, 924, 4); rows.forEach(([what, pays], n) => { g.textAlign = "left"; g.fillStyle = "#f1f4f6"; g.font = "500 46px Figtree, 'Helvetica Neue', Arial, sans-serif"; g.fillText(what, 50, 222 + n * 122); g.fillStyle = "#dba94c"; g.textAlign = "right"; g.fillText(pays, 974, 222 + n * 122); g.fillStyle = "#26323a"; g.fillRect(50, 254 + n * 122, 924, 2); }); const t = new CanvasTexture(c); t.colorSpace = SRGBColorSpace; t.anisotropy = 8; return t; };
const signOf = (text) => { const c = document.createElement("canvas"); c.width = 1024; c.height = 128; const g = c.getContext("2d"); g.font = "600 84px Figtree, 'Helvetica Neue', Arial, sans-serif"; g.textAlign = "center"; g.textBaseline = "middle"; g.fillStyle = "#fff3df"; g.fillText(text, 512, 68); const t = new CanvasTexture(c); t.colorSpace = SRGBColorSpace; t.anisotropy = 8; return t; };
// Its plates are drawn for the dark of space, ready for the screen; here they go through the walk's last step.
const forHere = (group) => group.traverse((mesh) => { const m = mesh.material; if (m?.fragmentShader?.includes("seenAs(light) * much")) { m.fragmentShader = m.fragmentShader.replace("vec4(seenAs(light) * much * whole", "vec4(pow(seenAs(light), vec3(2.2)) * 1.1 * much * whole"); m.needsUpdate = true; } });

/** `r`: how far the street is from the axis; `reach`: how far it is drawn each way, along the rim; `sun`: the way to the Sun, as the wheel stands. */
export const createInside = ({ canvas, r = 125, reach = 200, lifts = [], uses = {}, boards = [], beyond = null, sun = [0.3, 0.6, -0.6], day = 1, samples = 4, seconds = 0 }) => {
  const renderer = new WebGLRenderer({ canvas, antialias: false, preserveDrawingBuffer: true }); renderer.shadowMap.enabled = true; renderer.shadowMap.type = PCFShadowMap; renderer.shadowMap.autoUpdate = false;
  const scene = new Scene(), camera = new PerspectiveCamera(60, 1, 0.12, 4000), finish = createFinish(renderer, { samples }), all = { ...airOf({ air: 1, water: 0 }, { sand: "#c0b0a0" }), grain: { value: createGrain() }, soil: { value: new Color(0.3, 0.27, 0.23) }, sandy: { value: 0 }, indoors: { value: 0.42 }, lamps: { value: 0.12 + 0.88 * (1 - day) } };
  all.toSun.value = new Vector3(0.12, 1, 0.22).normalize(); all.airy.value.z = 0; all.airy.value.w = 0; finish.last.uniforms.white.value = new Vector3(1, 1, 1);
  const at = streetOf({ from: -reach, to: reach, lifts, uses, boards }), town = new Group(), stuff = createStuff(all), solid = new Mesh(bent(at.shape, r), bentStuff(all, r)); solid.castShadow = solid.receiveShadow = true; solid.frustumCulled = false; town.add(solid); scene.add(town);
  // What is set down many times is bent one by one.
  const m = new Matrix4(), p = new Vector3(), q = new Quaternion(), s = new Vector3(), lean = new Quaternion(), Z = new Vector3(0, 0, 1), bendAll = (mesh) => { for (let n = 0; n < mesh.count; n += 1) { mesh.getMatrixAt(n, m); m.decompose(p, q, s); q.premultiply(lean.setFromAxisAngle(Z, p.x / r)); p.set(...bend(r, [p.x, p.y, p.z])); mesh.setMatrixAt(n, m.compose(p, q, s)); } mesh.instanceMatrix.needsUpdate = true; mesh.frustumCulled = false; };
  const green = createGreen(all, stuff, { trees: at.trees }); green.near(0, 0, 130); for (const mesh of green.meshes) { bendAll(mesh); town.add(mesh); } const lawn = createGrass(all, at.grass.filter((one) => Math.abs(one.x) < 90)); bendAll(lawn.mesh); town.add(lawn.mesh);
  // Glass: the roof, and the windows between the houses.
  const pos = [], nor = [], pane = (a, b, c, d, out) => { for (const v of [a, b, c, a, c, d]) { pos.push(...bend(r, v)); nor.push(...bendWay(r, v[0], out)); } };
  for (let x = -reach; x < reach; x += 2.5) for (const k of [-1, 1]) for (let n = 0; n < ROOF.length - 1; n += 1) { const [z0, y0] = ROOF[n], [z1, y1] = ROOF[n + 1], l = Math.hypot(z1 - z0, y1 - y0); pane([x, y0, z0 * k], [x + 2.5, y0, z0 * k], [x + 2.5, y1, z1 * k], [x, y1, z1 * k], [0, (z0 - z1) / l, (k * (y1 - y0)) / l]); }
  for (const { from, to, side } of at.gaps) for (let x = from; x < to; x += 2.5) { const e = Math.min(to, x + 2.5); pane([x, 0.7, side * 26], [e, 0.7, side * 26], [e, 13, side * 26], [x, 13, side * 26], [0, 0, side]); }
  const glassy = new BufferGeometry(); glassy.setAttribute("position", new BufferAttribute(Float32Array.from(pos), 3)); glassy.setAttribute("normal", new BufferAttribute(Float32Array.from(nor), 3)); const panes = new Mesh(glassy, paneStuff()); panes.frustumCulled = false; panes.renderOrder = 5; scene.add(panes);
  // (Signs that hang out over the walk are read from both ways along it; the lift's hangs over its door.)
  const put = (mesh, [x, y, z], turn) => { mesh.position.set(...bend(r, [x, y, z])); mesh.quaternion.setFromAxisAngle(Z, x / r).multiply(new Quaternion().setFromAxisAngle(new Vector3(0, 1, 0), turn)); mesh.renderOrder = 6; scene.add(mesh); };
  for (const one of at.signs) for (const face of [-1, 1]) { const wide = one.side ? 3.4 : 5, mesh = new Mesh(new PlaneGeometry(wide, wide / 8), new MeshBasicMaterial({ map: signOf(one.text), transparent: true, depthWrite: false })); mesh.material.color.setScalar(1.5); put(mesh, [one.x + (one.side ? face * 0.09 : (face - 1) * -0.5 * 2 * (LIFT + 2.3)), one.y, one.z], (face * Math.PI) / 2); }
  for (const one of at.boards) { const mesh = new Mesh(new PlaneGeometry(2.4, 1.69), new MeshBasicMaterial({ map: boardOf(one.rows) })); mesh.material.color.setScalar(0.95); put(mesh, [one.x - 0.07, one.y, one.z], -Math.PI / 2); }
  // The rest of the wheel, the spokes and the axis, over the roof.
  const rest = createStation("wheel", { shades: false, open: Math.PI * 0.51 }); rest.group.scale.setScalar(1); rest.group.position.set(0, r, 0); forHere(rest.group); scene.add(rest.group); const way = new Vector3(...sun).normalize();
  if (beyond) scene.add(beyond);
  // Its own day: lamps along the ridge, soft light from all sides, and the warm light of the bar.
  const light = new DirectionalLight(new Color(1, 0.95, 0.86), 2.5 * day); light.castShadow = true; light.shadow.mapSize.set(4096, 4096); light.shadow.bias = -0.0003; light.shadow.normalBias = 0.05; Object.assign(light.shadow.camera, { left: -95, right: 95, top: 40, bottom: -40, near: 1, far: 200 }); light.position.copy(all.toSun.value).multiplyScalar(90); light.shadow.camera.up.set(0, 0, 1); scene.add(light, light.target, new AmbientLight(0xffffff, 0.12));
  const around = new Scene(), ball = new Mesh(new SphereGeometry(1, 32, 16), new ShaderMaterial({ side: BackSide, vertexShader: "varying vec3 d;void main(){d=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}", fragmentShader: `varying vec3 d;void main(){vec3 w=normalize(d);float up=w.y;vec3 c=mix(vec3(.30,.27,.23),vec3(.62,.60,.56),smoothstep(-.4,.35,up));c+=vec3(1.,.95,.86)*(smoothstep(.12,.05,abs(abs(w.z)-.23))*smoothstep(.2,.6,up)*3.);gl_FragColor=vec4(c*${(0.12 + 0.88 * day).toFixed(2)},1.);}` })); around.add(ball); const pm = new PMREMGenerator(renderer), env = pm.fromScene(around, 0.02, 0.1, 10); pm.dispose(); scene.environment = env.texture; scene.environmentIntensity = 0.9;
  for (const [n, one] of at.glows.entries()) if (n % 2 === 0 && n < 6) { const lit = new PointLight(new Color(1, 0.72, 0.42), 16, 9, 2); lit.position.set(...bend(r, [one.x, one.y, one.z])); scene.add(lit); }
  return {
    scene, camera, renderer, at, all, bend: (v) => bend(r, v), lean: (x) => lean.setFromAxisAngle(Z, x / r).clone(),
    render(from, to, fov, w, h) { renderer.setPixelRatio(1); renderer.setSize(w, h, false); camera.aspect = w / h; camera.fov = fov; camera.position.set(...bend(r, from)); camera.up.set(...bendWay(r, from[0], [0, 1, 0])); camera.lookAt(new Vector3(...bend(r, to))); camera.updateProjectionMatrix(); camera.updateMatrixWorld(); if (beyond) beyond.position.copy(camera.position); rest.set({ sun: way, eye: camera.position, earth: way.clone().negate(), seconds: 0 }); renderer.shadowMap.needsUpdate = true; finish.render(scene, camera); return { calls: renderer.info.render.calls, triangles: renderer.info.render.triangles }; },
  };
};
