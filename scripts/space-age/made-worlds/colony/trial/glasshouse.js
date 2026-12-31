/*! Open Historia — the trial of a colony one walks in: the glasshouse, before it stands, while it is built and after © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// Not part of the game. town.py's house() shaped it, its light was worked out beforehand (made/street/street.js draws it). Its parts come in the order in which they are made, so building it is showing more of them.
import { BufferAttribute, BufferGeometry, CatmullRomCurve3, Color, CustomBlending, DstColorFactor, Group, Mesh, MeshBasicMaterial, PlaneGeometry, ShaderMaterial, SrcColorFactor, TubeGeometry, Vector3 } from "three";
import { EARTHEN } from "../../../../../src/Game/Space/made/street/earthen.js";
import { createStreet } from "../../../../../src/Game/Space/made/street/street.js";
import { FIELD, footing, HOUSE, level, PARK } from "./ground.js";

export const FOLDER = "space-age/made/street/colony-house/", SECONDS = 13, WORK = 0.86;
const FOOT = 3, RIBS = 4, GLASS = 5, GREEN = 6, FRAME = 7, HEAD = 8, DOOR = 9, BESIDE = 44, HIGH = 4.6, YES = new Color("#ffe2a0"), NO = new Color("#ff5a30");
const smooth = (a, b, v) => { const k = Math.min(1, Math.max(0, (v - a) / (b - a))); return k * k * (3 - 2 * k); }, mix = (a, b, k) => a + (b - a) * k;
/** Thin lines of what it will be: its ribs, its bars and its foot. */
const outline = () => {
  const { wide, long } = HOUSE, across = (u) => [-Math.cos(Math.PI * u) * wide / 2, HIGH * Math.sin(Math.PI * u) ** 0.8 + 1], parts = [], tube = (points, r, many) => parts.push(new TubeGeometry(new CatmullRomCurve3(points.map((p) => new Vector3(...p)), false, "catmullrom", 0.1), many, r, 5));
  for (let n = 0; n < 8; n += 1) { const z = -long / 2 + 0.1 + (n * (long - 0.2)) / 7; tube(Array.from({ length: 25 }, (_, k) => [...across(k / 24), z]), 0.022, 40); } for (const u of [0, 0.2, 0.35, 0.5, 0.65, 0.8, 1]) { const [x, y] = across(u); tube([[x, y, -long / 2 + 0.1], [x, y, long / 2 - 0.1]], 0.018, 1); }
  for (const y of [0.05, 1]) for (const [a, b] of [[[-1, -1], [1, -1]], [[1, -1], [1, 1]], [[-1, 1], [-1, -1]], [[-1, 1], [-0.22, 1]], [[0.22, 1], [1, 1]]]) tube([[a[0] * wide / 2, y, a[1] * long / 2], [b[0] * wide / 2, y, b[1] * long / 2]], 0.026, 1);
  for (const a of [-1, 1]) for (const b of [-1, -0.33, 0.33, 1]) tube([[a * wide / 2, 0.05, b * long / 2], [a * wide / 2, 1, b * long / 2]], 0.022, 1); tube([[-1, 0.05, long / 2], [-1, 2.5, long / 2]], 0.022, 1); tube([[-1, 2.5, long / 2], [1, 2.5, long / 2]], 0.022, 1); tube([[1, 2.5, long / 2], [1, 0.05, long / 2]], 0.022, 1);
  const at = [], order = []; for (const g of parts) { const from = at.length / 3; at.push(...g.attributes.position.array); for (const n of g.index.array) order.push(n + from); g.dispose(); } const g = new BufferGeometry(); g.setAttribute("position", new BufferAttribute(new Float32Array(at), 3)); g.setIndex(order); return g;
};

export const createGlasshouse = ({ made, base = "" }) => {
  const { renderer, scene, all } = made, inner = createStreet({ folder: FOLDER, renderer, scene, all, base, mirrors: false, kinds: EARTHEN }), zones = {}, held = [], group = inner.group; let state = "none", t = 0, site = null, open = 0, dim = 1;
  for (const one of [...group.children]) if (one.isLight) group.remove(one); scene.add(group);
  const lines = new Mesh(outline(), new MeshBasicMaterial({ color: YES.clone(), toneMapped: false, transparent: true, depthWrite: false, fog: false })), bed = new Mesh(new PlaneGeometry(HOUSE.wide, HOUSE.long, 12, 18).rotateX(-Math.PI / 2), new MeshBasicMaterial({ color: YES.clone(), toneMapped: false, transparent: true, opacity: 0.16, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -4, polygonOffsetUnits: -4 })), ghost = new Group(); ghost.add(lines, bed); ghost.visible = false; lines.renderOrder = 11; bed.renderOrder = 10; scene.add(ghost); held.push(lines.geometry, lines.material, bed.geometry, bed.material);
  // What it takes from the sand round it: its shade in the low sun, and the light of its lamps.
  let shade = null;
  const laid = (mesh, x, z, lift, wide) => { const p = mesh.geometry.attributes.position; for (let n = 0; n < p.count; n += 1) p.setY(n, level(x + p.getX(n), z + p.getZ(n)) + lift - wide); p.needsUpdate = true; mesh.geometry.computeBoundingSphere(); };
  const shaded = () => {
    const picture = group.children.map((one) => one.material?.uniforms?.ground?.value).find(Boolean), data = picture.image.data, w = picture.image.width, h = picture.image.height, half = (v) => { const e = (v >> 10) & 31, f = v & 1023; return e ? 2 ** (e - 15) * (1 + f / 1024) : (f / 1024) * 2 ** -14; }, open_ = [0, 1, 2].map((k) => { let sum = 0, many = 0; for (let i = 8; i < h - 8; i += 6) for (const j of [4, 8, 12, w - 13, w - 9, w - 5]) { if (i < h * 0.35) continue; sum += half(data[(i * w + j) * 4 + k]); many += 1; } return sum / many; });
    const m = new ShaderMaterial({ transparent: true, depthWrite: false, toneMapped: false, blending: CustomBlending, blendSrc: DstColorFactor, blendDst: SrcColorFactor, polygonOffset: true, polygonOffsetFactor: -3, polygonOffsetUnits: -3, uniforms: { ground: { value: picture }, open_: { value: new Vector3(...open_) }, much: { value: 0 }, film: all.film }, vertexShader: "varying vec2 vOn;void main(){vOn=vec2((position.x+18.)/36.,(20.-position.z)/34.);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}", fragmentShader: "varying vec2 vOn;uniform sampler2D ground;uniform vec3 open_;uniform float much,film;void main(){vec3 k=texture2D(ground,vOn).rgb/open_;vec2 e=min(vOn,1.-vOn)*vec2(36.,34.);k=mix(vec3(1.),clamp(k,.0,3.),much*smoothstep(0.,4.,min(e.x,e.y)));if(film<.5)k=pow(k,vec3(.4545));gl_FragColor=vec4(k*.5,1.);}" });
    shade = new Mesh(new PlaneGeometry(36, 34, 120, 114).rotateX(-Math.PI / 2).translate(0, 0, 3), m); shade.renderOrder = 4; shade.visible = false; shade.frustumCulled = false; scene.add(shade); held.push(shade.geometry, m);
  };
  const put = () => {
    const { x, y, z } = site || { x: 0, y: 0, z: 0 }, k = t / SECONDS / WORK, on = state !== "none", done = state === "stands", foot = done ? 1 : smooth(0.12, 0.38, k), ribs = done ? 1 : smooth(0.36, 0.6, k), glass = done ? 1 : smooth(0.56, 0.78, k), green = done ? 1 : smooth(0.74, 0.98, k);
    const part = (zone, much, tall = 1, aside = 0) => { const list = zones[zone] || [], sum = list.reduce((a, one) => a + one.count, 0); let left = Math.round((sum * much) / 3) * 3; for (const one of list) { const n = Math.min(one.count, left); left -= n; one.mesh.visible = on && n > 0; one.mesh.geometry.setDrawRange(0, n); const e = one.mesh.matrix.elements; e[5] = one.high * tall; e[12] = one.x + x + aside; e[13] = y + one.y * tall; e[14] = one.z + z; one.mesh.matrixWorldNeedsUpdate = true; } };
    part(FOOT, foot); part(RIBS, ribs); part(GLASS, glass); part(GREEN, green > 0 ? 1 : 0, Math.max(0.02, green)); part(DOOR, green >= 0.99 ? 1 : 0, 1, open * 2.05);
    // The machine: out of its corner, along the whole length once for each thing it does, and back.
    let mx = PARK.x, mz = PARK.z, hx = 0; if (state === "builds") { const far = PARK.z, away = smooth(0.86, 1.02, k), come = smooth(0, 0.05, k), down = smooth(0.05, 0.12, k), swing = Math.cos(Math.max(0, Math.min(1, (k - 0.12) / 0.74)) * Math.PI * 6), work = z + swing * -(HOUSE.long / 2 - 0.4), back = 1 - smooth(0.86, 0.94, k), home = smooth(0.94, 1.02, k); mx = away > 0 ? mix(x, PARK.x, home) : mix(PARK.x, x, come); mz = away > 0 ? mix(far, work, back) : mix(far, work, down); hx = k > 0.12 && k < 0.86 ? Math.sin(k * 90) * 3.9 : 0; }
    for (const [zone, by] of [[FRAME, 0], [HEAD, hx]]) for (const one of zones[zone] || []) { one.mesh.visible = true; const e = one.mesh.matrix.elements; e[12] = one.x - BESIDE + mx + by; e[13] = one.y + level(mx, mz); e[14] = one.z + mz; one.mesh.matrixWorldNeedsUpdate = true; } rig.x = mx; rig.z = mz;
    if (shade) { shade.visible = on; shade.material.uniforms.much.value = done ? 1 : 0.35 * foot + 0.65 * glass; }
  }, rig = { x: PARK.x, z: PARK.z };
  return {
    group, get state() { return state; }, get site() { return site; }, get part() { return Math.min(1, t / SECONDS / WORK); }, rig, get stops() { return inner.stops; }, get door() { return open; },
    async ready() { await inner.ready(); for (const mesh of group.children) { const zone = mesh.userData.zone; if (zone === undefined) continue; if (zone < 3) { mesh.visible = false; continue; } const e = mesh.matrix.elements; (zones[zone] ||= []).push({ mesh, count: mesh.geometry.index.count, high: e[5], x: e[12], y: e[13], z: e[14] }); } shaded(); put(); },
    /** Shown in thin lines at x, z, or not at all. `good`: whether it can stand there. */
    shows(at, good) { ghost.visible = Boolean(at); if (!at) return; ghost.position.set(at.x, 0, at.z); lines.position.y = footing(at.x, at.z); laid(bed, at.x, at.z, 0.03, 0); lines.material.color.copy(good ? YES : NO).multiplyScalar(all.film.value > 0.5 ? 1.6 : 1); bed.material.color.copy(good ? YES : NO); },
    begins(at) { site = { x: at.x, y: footing(at.x, at.z), z: at.z }; state = "builds"; t = 0; open = 0; shade.position.set(site.x, 0, site.z); laid(shade, site.x, site.z, 0.02, 0); put(); },
    gone() { state = "none"; site = null; t = 0; put(); },
    /** `him`: { x, z }. True in the moment in which it is ready. */
    step(dt, him) { if (state === "builds") { t += dt; const ends = t >= SECONDS * WORK * 1.02; if (ends) state = "stands"; put(); return ends; } if (state === "stands") { const near = Math.hypot(him.x - site.x, him.z - site.z - HOUSE.long / 2) < 2.8, was = open; open = Math.min(1, Math.max(0, open + (near ? dt : -dt) * 1.9)); if (open !== was) put(); } return false; },
    dispose() { for (const one of held) one.dispose(); inner.dispose(); },
  };
};
/** Where he looks to on the free ground: the middle of the glasshouse there, kept inside the flags and off the lane of the machine; null where he looks elsewhere. `free(x, z, r)`: whether nothing stands there. */
export const chosen = ({ x, z, turn, up, eye }, free) => {
  const { x0, x1, z1 } = FIELD, far = Math.min(27, Math.max(13, up < -0.02 ? eye / Math.tan(-up) : 27)), ax = x + Math.sin(turn) * far, az = z - Math.cos(turn) * far, cx = Math.min(x1 - HOUSE.wide / 2 - 0.4, Math.max(x0 + HOUSE.wide / 2 + 0.4, ax)), cz = Math.min(z1 - HOUSE.long / 2 - 0.8, Math.max(PARK.z + HOUSE.long / 2 + 2.8, az));
  if (Math.hypot(ax - cx, az - cz) > 9) return null; let why = "";
  if (Math.abs(x - cx) < HOUSE.wide / 2 + 1 && Math.abs(z - cz) < HOUSE.long / 2 + 1) why = "You stand in the way. Step back."; else for (let a = -HOUSE.wide / 2; a <= HOUSE.wide / 2 && !why; a += 0.75) for (let b = -HOUSE.long / 2; b <= HOUSE.long / 2; b += 0.8) if (!free(cx + a, cz + b, 0.3)) { why = "Something stands in the way here."; break; }
  return { x: cx, z: cz, why };
};
