/*! Open Historia — the trial of a colony one walks in: the glasshouse, before it stands, while it is built and after © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// Not part of the game. town.py's house() shaped it, its light was worked out beforehand for eight ways it can look (../turns.mjs), for the sun stays where it is; however he turns it, it has the light of the two that lie beside, mixed (made/street/street.js draws it). Its parts come in the order in which they are made, so building it is showing more of them.
import { BufferAttribute, BufferGeometry, CustomBlending, DataTexture, DataUtils, DstColorFactor, HalfFloatType, LinearFilter, Mesh, PlaneGeometry, RGBAFormat, ShaderMaterial, Sphere, SrcColorFactor, Vector3 } from "three";
import { EARTHEN } from "../../../../../src/Game/Space/made/street/earthen.js";
import { createStreet } from "../../../../../src/Game/Space/made/street/street.js";
import { facing, placed } from "../plan/boxes.js";
import { HOUSE, level, PARK } from "./ground.js";

export const FOLDER = "space-age/made/street/colony-house/", SECONDS = 13, WORK = 0.86;
const FOOT = 3, RIBS = 4, GLASS = 5, GREEN = 6, FRAME = 7, HEAD = 8, DOOR = 9, BESIDE = 44, TAU = Math.PI * 2;
const smooth = (a, b, v) => { const k = Math.min(1, Math.max(0, (v - a) / (b - a))); return k * k * (3 - 2 * k); };
/** turns.mjs's file: for each turn the light of every piece (four bytes a point), and the picture of the sand round the house (three halves a dot). */
const readTurns = async (file) => {
  const got = await fetch(file); if (!got.ok) throw new Error(`turns: ${got.status}`); const bytes = await new Response(got.body.pipeThrough(new DecompressionStream("gzip"))).arrayBuffer(), long = new Uint32Array(bytes, 0, 1)[0], say = JSON.parse(new TextDecoder().decode(new Uint8Array(bytes, 4, long))), { w, h, many, turns } = say; let at = 4 + long;
  const grounds = turns.map(() => { const one = new Uint16Array(bytes, at, w * h * 3); at += w * h * 6; return one; }), lights = turns.map(() => many.map((n) => { const was = new Uint8Array(bytes, at, n * 4), out = new Uint8Array(n * 4); at += n * 4; for (let k = 0; k < 4; k += 1) for (let i = 0, now = 0; i < n; i += 1) { now += was[k * n + i]; out[i * 4 + k] = now; } return out; })); return { w, h, many: turns.length, grounds, lights };
};

export const createGlasshouse = ({ made, base = "" }) => {
  const { renderer, scene, all } = made, inner = createStreet({ folder: FOLDER, renderer, scene, all, base, mirrors: false, kinds: EARTHEN }), zones = {}, parked = {}, held = []; let turns = null, shade = null, state = "none", t = 0, site = null, open = 0, rigged = false;
  for (const one of [...inner.group.children]) if (one.isLight) inner.group.remove(one); scene.add(inner.group);
  // --- Turned as he turned it ------------------------------------------------------------------------------------------------------------------------
  /** A piece with places in metres round its own middle, so that it can be turned: `from` keeps it as it was made. */
  const loose = (mesh, n, off) => {
    const { attributes: a, index } = mesh.geometry, e = mesh.matrix.elements, many = a.position.count, place = new Float32Array(many * 3); for (let i = 0; i < many; i += 1) for (let k = 0; k < 3; k += 1) place[i * 3 + k] = (a.position.array[i * 3 + k] / 65535) * e[k * 5] + e[12 + k] - (k ? 0 : off);
    const g = new BufferGeometry(); g.setIndex(new BufferAttribute(index.array, 1)); for (const name of ["stuff", "dye", "on"]) g.setAttribute(name, a[name]); g.setAttribute("position", new BufferAttribute(place.slice(), 3)); g.setAttribute("way", new BufferAttribute(a.way.array.slice(), 4, true)); g.setAttribute("light", new BufferAttribute(a.light.array.slice(), 4, true)); let r = 0; for (let i = 0; i < many; i += 1) r = Math.max(r, Math.hypot(place[i * 3], place[i * 3 + 1], place[i * 3 + 2])); g.boundingSphere = new Sphere(new Vector3(), r + 0.1);
    held.push(g); const own = new Mesh(g, mesh.material); own.renderOrder = mesh.renderOrder; own.matrixAutoUpdate = false; own.onBeforeRender = mesh.onBeforeRender; own.visible = false; return { mesh: own, n, many, count: index.count, place, way: a.way.array };
  };
  const between = (turn) => { const k = ((((turn / TAU) % 1) + 1) % 1) * turns.many, a = Math.floor(k) % turns.many; return [a, (a + 1) % turns.many, k - Math.floor(k)]; };
  const turned = (turn) => {
    const [a, b, k] = between(turn), to = facing(turn), roots = new Float32Array(256 * 256); for (let l = 0; l < 256; l += 1) for (let m = 0; m < 256; m += 1) roots[l * 256 + m] = ((l * m) / 65025) ** 2;
    for (const zone of [FOOT, RIBS, GLASS, GREEN, DOOR, FRAME, HEAD]) for (const { mesh, n, many, place, way } of zones[zone] || []) {
      const { position: p, way: w, light: l } = mesh.geometry.attributes, one = turns.lights[a][n], two = turns.lights[b][n]; for (let i = 0; i < many; i += 1) {
        const x = place[i * 3], z = place[i * 3 + 2], u = way[i * 4], v = way[i * 4 + 2], o = i * 4; p.array[i * 3] = x * to.z + z * to.x; p.array[i * 3 + 2] = z * to.z - x * to.x; if (zone === FOOT && place[i * 3 + 1] < 0.05) p.array[i * 3 + 1] = Math.min(place[i * 3 + 1], level(site.x + p.array[i * 3], site.z + p.array[i * 3 + 2]) - site.y - 0.03); /* (Its foot goes down into the sand wherever that lies lower.) */ w.array[o] = Math.round(u * to.z + v * to.x); w.array[o + 2] = Math.round(v * to.z - u * to.x);
        let most = 0.0001; const three = [0, 1, 2].map((c) => { const root = Math.sqrt(roots[one[o + c] * 256 + one[o + 3]] * (1 - k) + roots[two[o + c] * 256 + two[o + 3]] * k); most = Math.max(most, root); return root; }), scale = Math.ceil(most * 255) / 255; for (let c = 0; c < 3; c += 1) l.array[o + c] = Math.round((three[c] / scale) * 255); l.array[o + 3] = Math.round(scale * 255);
      } p.needsUpdate = w.needsUpdate = l.needsUpdate = true;
    }
    // What it takes from the sand round it: its shade in the low sun, and the light of its lamps.
    const { w, h } = turns, one = turns.grounds[a], two = turns.grounds[b], { ground, open_ } = shade.material.uniforms, out = ground.value.image.data, sum = [0, 0, 0]; let many = 0; for (let i = 0; i < w * h; i += 1) { const x = i % w, y = (i / w) | 0, edge = y > h * 0.35 && y < h - 8 && (x < 14 || x > w - 15); many += edge; for (let c = 0; c < 3; c += 1) { const v = DataUtils.fromHalfFloat(one[c * w * h + i]) * (1 - k) + DataUtils.fromHalfFloat(two[c * w * h + i]) * k; out[i * 4 + c] = DataUtils.toHalfFloat(v); if (edge) sum[c] += v; } } open_.value.set(...sum.map((v) => v / many)); ground.value.needsUpdate = true;
    const p = shade.geometry.attributes.position; shade.position.set(site.x, 0, site.z); for (let n = 0; n < p.count; n += 1) p.setY(n, level(site.x + p.getX(n), site.z + p.getZ(n)) + 0.02); p.needsUpdate = true;
  };
  const shaded = () => {
    const { w, h } = turns, picture = new DataTexture(new Uint16Array(w * h * 4).fill(DataUtils.toHalfFloat(1)), w, h, RGBAFormat, HalfFloatType); picture.minFilter = picture.magFilter = LinearFilter; picture.needsUpdate = true;
    const m = new ShaderMaterial({ transparent: true, depthWrite: false, toneMapped: false, blending: CustomBlending, blendSrc: DstColorFactor, blendDst: SrcColorFactor, polygonOffset: true, polygonOffsetFactor: -3, polygonOffsetUnits: -3, uniforms: { ground: { value: picture }, open_: { value: new Vector3(1, 1, 1) }, much: { value: 0 }, film: all.film }, vertexShader: "varying vec2 vOn;void main(){vOn=vec2((position.x+18.)/36.,(20.-position.z)/34.);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}", fragmentShader: "varying vec2 vOn;uniform sampler2D ground;uniform vec3 open_;uniform float much,film;void main(){vec3 k=texture2D(ground,vOn).rgb/open_;vec2 e=min(vOn,1.-vOn)*vec2(36.,34.);k=mix(vec3(1.),clamp(k,.0,3.),much*smoothstep(0.,4.,min(e.x,e.y)));if(film<.5)k=pow(k,vec3(.4545));gl_FragColor=vec4(k*.5,1.);}" });
    shade = new Mesh(new PlaneGeometry(36, 34, 120, 114).rotateX(-Math.PI / 2).translate(0, 0, 3), m); shade.renderOrder = 4; shade.visible = false; shade.frustumCulled = false; scene.add(shade); held.push(shade.geometry, m, picture);
  };
  // --- As far as it has come ---------------------------------------------------------------------------------------------------------------------------
  /** So much of a list of pieces, in the order in which they were made. */
  const some = (list, much, x, y, z, tall = 1) => { const sum = list.reduce((a, one) => a + one.count, 0); let left = Math.round((sum * much) / 3) * 3; for (const { mesh, count } of list) { const n = Math.min(count, left); left -= n; mesh.visible = n > 0; mesh.geometry.setDrawRange(0, n); const e = mesh.matrix.elements; e[5] = tall; e[12] = x; e[13] = y; e[14] = z; mesh.matrixWorldNeedsUpdate = true; } };
  let legs = [];
  const put = () => {
    const { x, y, z, turn } = site || { x: 0, y: 0, z: 0, turn: 0 }, k = t / SECONDS / WORK, on = state !== "none", done = state === "stands", foot = done ? 1 : smooth(0.12, 0.38, k), ribs = done ? 1 : smooth(0.36, 0.6, k), glass = done ? 1 : smooth(0.56, 0.78, k), green = done ? 1 : smooth(0.74, 0.98, k), door = placed({ x, z, turn }, open * 2.05, 0);
    const part = (zone, much, tall = 1, at = { x, z }) => some(zones[zone] || [], on ? much : 0, at.x, y, at.z, tall); part(FOOT, foot); part(RIBS, ribs); part(GLASS, glass); part(GREEN, green > 0 ? 1 : 0, Math.max(0.02, green)); part(DOOR, green >= 0.99 ? 1 : 0, 1, door);
    // The machine: taken apart where it is kept and put together over the site, along the whole length once for each thing it does, and back again.
    const there = state === "builds" && rigged ? smooth(0, 0.1, k) * (1 - smooth(0.9, 1.01, k)) : 0, on2 = placed({ x, z, turn }, 0, -(HOUSE.long / 2 - 0.4) * Math.cos(Math.max(0, Math.min(1, (k - 0.12) / 0.74)) * Math.PI * 6)), head = placed({ ...on2, turn }, k > 0.12 && k < 0.86 ? Math.sin(k * 90) * (HOUSE.wide / 2 - 0.6) : 0, 0), high = level(on2.x, on2.z), low = level(PARK.x, PARK.z);
    some(zones[FRAME], there, on2.x, high, on2.z); some(zones[HEAD], there > 0.99 ? 1 : 0, head.x, high, head.z); some(parked[FRAME], 1 - there, PARK.x, low, PARK.z); some(parked[HEAD], there > 0.01 ? 0 : 1, PARK.x, low, PARK.z);
    legs = [...(there < 0.9 ? [{ ...PARK, turn: 0 }] : []), ...(there > 0.1 ? [{ ...on2, turn }] : [])].flatMap((at) => [-8.4, 8.4].flatMap((side) => [-1.45, 0, 1.45].map((off) => { const to = placed(at, side, off); return [to.x, to.z, 0.5]; }))); shade.visible = on; shade.material.uniforms.much.value = done ? 1 : 0.35 * foot + 0.65 * glass;
  };
  let stops = [];
  return {
    group: inner.group, get state() { return state; }, get site() { return site; }, get door() { return open; }, /** What stops him at the machine: [x, z, r]. */ get legs() { return legs; }, /** And at the house. */ get stops() { return stops; },
    async ready() {
      [turns] = await Promise.all([readTurns(`${base}${FOLDER}turns.bin`), inner.ready()]); const pieces = inner.group.children.filter((one) => one.userData.zone !== undefined); inner.group.remove(...inner.group.children);
      pieces.forEach((mesh, n) => { const { zone } = mesh.userData; if (zone < 3) return; const machine = zone === FRAME || zone === HEAD; for (const list of machine ? [zones, parked] : [zones]) { const one = loose(mesh, n, machine ? BESIDE : 0); (list[zone] ||= []).push(one); inner.group.add(one.mesh); } }); shaded(); put();
    },
    /** Begun on a site ({ x, y, z, turn }). `machine`: whether the machine has room to build it. */
    begins(at, machine) { site = at; rigged = machine; state = "builds"; t = 0; open = 0; stops = inner.stops.map((one) => { const to = placed(site, one.x, one.z); return [to.x, to.z, one.r]; }); turned(site.turn); put(); },
    gone() { state = "none"; site = null; stops = []; t = 0; put(); },
    /** `him`: { x, z }. `part`: how far it has come, 0 to 1. */
    step(dt, him, part) { if (state === "none") return; if (part < 1 || state === "builds") { t = part * SECONDS * WORK * 1.02; state = part < 1 ? "builds" : "stands"; if (part < 1) open = 0; put(); return; } const to = placed(site, 0, HOUSE.long / 2), near = Math.hypot(him.x - to.x, him.z - to.z) < 2.8, was = open; open = Math.min(1, Math.max(0, open + (near ? dt : -dt) * 1.9)); if (open !== was) put(); },
    dispose() { for (const one of held) one.dispose(); inner.dispose(); },
  };
};
