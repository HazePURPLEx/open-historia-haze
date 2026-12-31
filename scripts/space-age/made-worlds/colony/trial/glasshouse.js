/*! Open Historia — the trial of a colony one walks in: the glasshouse, before it stands, while it is built and after © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// Not part of the game. It can look four ways, and each has its own light, for the sun stays where it is. town.py's house() shaped it, its light was worked out beforehand (made/street/street.js draws it). Its parts come in the order in which they are made, so building it is showing more of them.
import { CustomBlending, DstColorFactor, Mesh, PlaneGeometry, ShaderMaterial, SrcColorFactor, Vector3 } from "three";
import { EARTHEN } from "../../../../../src/Game/Space/made/street/earthen.js";
import { createStreet } from "../../../../../src/Game/Space/made/street/street.js";
import { facing, HOUSE, level, PARK, placed } from "./ground.js";

export const FOLDER = "space-age/made/street/colony-house", SECONDS = 13, WORK = 0.86;
const FOOT = 3, RIBS = 4, GLASS = 5, GREEN = 6, FRAME = 7, HEAD = 8, DOOR = 9, BESIDE = 44, WAYS = [0, 1, 2, 3];
const smooth = (a, b, v) => { const k = Math.min(1, Math.max(0, (v - a) / (b - a))); return k * k * (3 - 2 * k); }, mix = (a, b, k) => a + (b - a) * k;

export const createGlasshouse = ({ made, base = "" }) => {
  const { renderer, scene, all } = made, inner = WAYS.map((way) => createStreet({ folder: `${FOLDER}${way || ""}/`, renderer, scene, all, base, mirrors: false, kinds: EARTHEN })), parts = WAYS.map(() => ({})), shades = [], held = []; let state = "none", t = 0, site = null, open = 0, rigged = false;
  for (const { group } of inner) { for (const one of [...group.children]) if (one.isLight) group.remove(one); scene.add(group); }
  // What it takes from the sand round it: its shade in the low sun, and the light of its lamps.
  const laid = (mesh, x, z, lift, wide) => { const p = mesh.geometry.attributes.position; for (let n = 0; n < p.count; n += 1) p.setY(n, level(x + p.getX(n), z + p.getZ(n)) + lift - wide); p.needsUpdate = true; mesh.geometry.computeBoundingSphere(); };
  const shaded = (way) => {
    const picture = inner[way].group.children.map((one) => one.material?.uniforms?.ground?.value).find(Boolean), data = picture.image.data, w = picture.image.width, h = picture.image.height, half = (v) => { const e = (v >> 10) & 31, f = v & 1023; return e ? 2 ** (e - 15) * (1 + f / 1024) : (f / 1024) * 2 ** -14; }, open_ = [0, 1, 2].map((k) => { let sum = 0, many = 0; for (let i = 8; i < h - 8; i += 6) for (const j of [4, 8, 12, w - 13, w - 9, w - 5]) { if (i < h * 0.35) continue; sum += half(data[(i * w + j) * 4 + k]); many += 1; } return sum / many; });
    const m = new ShaderMaterial({ transparent: true, depthWrite: false, toneMapped: false, blending: CustomBlending, blendSrc: DstColorFactor, blendDst: SrcColorFactor, polygonOffset: true, polygonOffsetFactor: -3, polygonOffsetUnits: -3, uniforms: { ground: { value: picture }, open_: { value: new Vector3(...open_) }, much: { value: 0 }, film: all.film }, vertexShader: "varying vec2 vOn;void main(){vOn=vec2((position.x+18.)/36.,(20.-position.z)/34.);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}", fragmentShader: "varying vec2 vOn;uniform sampler2D ground;uniform vec3 open_;uniform float much,film;void main(){vec3 k=texture2D(ground,vOn).rgb/open_;vec2 e=min(vOn,1.-vOn)*vec2(36.,34.);k=mix(vec3(1.),clamp(k,.0,3.),much*smoothstep(0.,4.,min(e.x,e.y)));if(film<.5)k=pow(k,vec3(.4545));gl_FragColor=vec4(k*.5,1.);}" });
    const shade = new Mesh(new PlaneGeometry(36, 34, 120, 114).rotateX(-Math.PI / 2).translate(0, 0, 3), m); shade.renderOrder = 4; shade.visible = false; shade.frustumCulled = false; scene.add(shade); held.push(shade.geometry, m); shades[way] = shade;
  };
  const put = () => {
    const { x, y, z, way } = site || { x: 0, y: 0, z: 0, way: 0 }, zones = parts[way], door = placed({ x: 0, z: 0, way }, open * 2.05, 0), k = t / SECONDS / WORK, on = state !== "none", done = state === "stands", foot = done ? 1 : smooth(0.12, 0.38, k), ribs = done ? 1 : smooth(0.36, 0.6, k), glass = done ? 1 : smooth(0.56, 0.78, k), green = done ? 1 : smooth(0.74, 0.98, k);
    for (const one of WAYS) if (one !== way) for (const zone of [FOOT, RIBS, GLASS, GREEN, DOOR]) for (const { mesh } of parts[one][zone] || []) mesh.visible = false;
    const part = (zone, much, tall = 1, aside = { x: 0, z: 0 }) => { const list = zones[zone] || [], sum = list.reduce((a, one) => a + one.count, 0); let left = Math.round((sum * much) / 3) * 3; for (const one of list) { const n = Math.min(one.count, left); left -= n; one.mesh.visible = on && n > 0; one.mesh.geometry.setDrawRange(0, n); const e = one.mesh.matrix.elements; e[5] = one.high * tall; e[12] = one.x + x + aside.x; e[13] = y + one.y * tall; e[14] = one.z + z + aside.z; one.mesh.matrixWorldNeedsUpdate = true; } };
    part(FOOT, foot); part(RIBS, ribs); part(GLASS, glass); part(GREEN, green > 0 ? 1 : 0, Math.max(0.02, green)); part(DOOR, green >= 0.99 ? 1 : 0, 1, door);
    // The machine: out of its corner, along the whole length once for each thing it does, and back.
    let mx = PARK.x, mz = PARK.z, hx = 0; if (state === "builds" && rigged) { const across = way % 2 ? HOUSE.long : HOUSE.wide, along = way % 2 ? HOUSE.wide : HOUSE.long, far = PARK.z, away = smooth(0.86, 1.02, k), come = smooth(0, 0.05, k), down = smooth(0.05, 0.12, k), swing = Math.cos(Math.max(0, Math.min(1, (k - 0.12) / 0.74)) * Math.PI * 6), work = z + swing * -(along / 2 - 0.4), back = 1 - smooth(0.86, 0.94, k), home = smooth(0.94, 1.02, k); mx = away > 0 ? mix(x, PARK.x, home) : mix(PARK.x, x, come); mz = away > 0 ? mix(far, work, back) : mix(far, work, down); hx = k > 0.12 && k < 0.86 ? Math.sin(k * 90) * (across / 2 - 0.6) : 0; }
    for (const [zone, by] of [[FRAME, 0], [HEAD, hx]]) for (const one of parts[0][zone] || []) { one.mesh.visible = true; const e = one.mesh.matrix.elements; e[12] = one.x - BESIDE + mx + by; e[13] = one.y + level(mx, mz); e[14] = one.z + mz; one.mesh.matrixWorldNeedsUpdate = true; } rig.x = mx; rig.z = mz;
    shades.forEach((shade, n) => { shade.visible = on && n === way; shade.material.uniforms.much.value = done ? 1 : 0.35 * foot + 0.65 * glass; });
  }, rig = { x: PARK.x, z: PARK.z };
  return {
    groups: inner.map(({ group }) => group), get state() { return state; }, get site() { return site; }, get part() { return Math.min(1, t / SECONDS / WORK); }, rig, get stops() { return inner[site?.way || 0].stops; }, get door() { return open; },
    async ready() { await Promise.all(inner.map((one) => one.ready())); for (const way of WAYS) { const zones = parts[way]; for (const mesh of inner[way].group.children) { const zone = mesh.userData.zone; if (zone === undefined) continue; if (zone < 3 || (way && (zone === FRAME || zone === HEAD))) { mesh.visible = false; continue; } const e = mesh.matrix.elements; (zones[zone] ||= []).push({ mesh, count: mesh.geometry.index.count, high: e[5], x: e[12], y: e[13], z: e[14] }); } shaded(way); } put(); },
    /** Begun on a site ({ x, y, z, way }). `machine`: whether the machine builds it, or it is out of its reach. */
    begins(at, machine) { site = at; rigged = machine; state = "builds"; t = 0; open = 0; const shade = shades[at.way]; shade.position.set(site.x, 0, site.z); laid(shade, site.x, site.z, 0.02, 0); put(); },
    gone() { state = "none"; site = null; t = 0; put(); },
    /** `him`: { x, z }. `part`: how far it has come, 0 to 1. */
    step(dt, him, part) { if (state === "none") return; if (part < 1 || state === "builds") { t = part * SECONDS * WORK * 1.02; state = part < 1 ? "builds" : "stands"; if (part < 1) open = 0; put(); return; } const to = facing(site.way), near = Math.hypot(him.x - site.x - to.x * HOUSE.long / 2, him.z - site.z - to.z * HOUSE.long / 2) < 2.8, was = open; open = Math.min(1, Math.max(0, open + (near ? dt : -dt) * 1.9)); if (open !== was) put(); },
    dispose() { for (const one of held) one.dispose(); for (const one of inner) one.dispose(); },
  };
};
