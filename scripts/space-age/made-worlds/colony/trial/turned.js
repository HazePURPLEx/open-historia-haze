/*! Open Historia — the trial of a colony one walks in: a building turned however he likes, with the light it then has © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// Not part of the game. The light of a building was worked out beforehand for eight ways it can look (../turns.mjs), for the sun stays where it is; however he turns it, it has the light of the two that lie beside, mixed (made/street/street.js draws it). glasshouse.js and houses.js use this.
import { BufferAttribute, BufferGeometry, CustomBlending, DataTexture, DataUtils, DstColorFactor, HalfFloatType, LinearFilter, Mesh, PlaneGeometry, RGBAFormat, ShaderMaterial, Sphere, SrcColorFactor, Vector3, Vector4 } from "three";
import { facing } from "../plan/boxes.js";
import { level } from "./ground.js";

const TAU = Math.PI * 2, AROUND = [-18, 18, -20, 14];   // (The sand round the glasshouse its picture shows, as town.py has it: across from, to, in from, to. A file may say otherwise.)
/** turns.mjs's file: for each turn the light of every piece (four bytes a point), and the picture of the sand round the house (three halves a dot). */
export const readTurns = async (file) => {
  const got = await fetch(file); if (!got.ok) throw new Error(`turns: ${got.status}`); const bytes = await new Response(got.body.pipeThrough(new DecompressionStream("gzip"))).arrayBuffer(), long = new Uint32Array(bytes, 0, 1)[0], say = JSON.parse(new TextDecoder().decode(new Uint8Array(bytes, 4, long))), { w, h, many, turns, around = AROUND } = say; let at = 4 + long;
  const grounds = turns.map(() => { const one = new Uint16Array(bytes, at, w * h * 3); at += w * h * 6; return one; }), lights = turns.map(() => many.map((n) => { const was = new Uint8Array(bytes, at, n * 4), out = new Uint8Array(n * 4); at += n * 4; for (let k = 0; k < 4; k += 1) for (let i = 0, now = 0; i < n; i += 1) { now += was[k * n + i]; out[i * 4 + k] = now; } return out; })); return { w, h, around, many: turns.length, grounds, lights };
};
/** A piece with places in metres round its own middle, so that it can be turned: `place` and `way` keep it as it was made. `n`: the how manieth of its file; `off`: how far to the right it was made. */
export const loose = (mesh, n, off = 0) => {
  const { attributes: a, index } = mesh.geometry, e = mesh.matrix.elements, many = a.position.count, place = new Float32Array(many * 3); for (let i = 0; i < many; i += 1) for (let k = 0; k < 3; k += 1) place[i * 3 + k] = (a.position.array[i * 3 + k] / 65535) * e[k * 5] + e[12 + k] - (k ? 0 : off); let r = 0; for (let i = 0; i < many; i += 1) r = Math.max(r, Math.hypot(place[i * 3], place[i * 3 + 1], place[i * 3 + 2]));
  return { mesh, n, many, count: index.count, place, way: a.way.array, r: r + 0.1 };
};
/** One more of it, to be turned and put somewhere; what never changes is shared. */
export const copied = ({ mesh, place, r, ...rest }) => {
  const { attributes: a, index } = mesh.geometry, g = new BufferGeometry(); g.setIndex(new BufferAttribute(index.array, 1)); for (const name of ["stuff", "dye", "on"]) g.setAttribute(name, a[name]); g.setAttribute("position", new BufferAttribute(place.slice(), 3)); g.setAttribute("way", new BufferAttribute(a.way.array.slice(), 4, true)); g.setAttribute("light", new BufferAttribute(a.light.array.slice(), 4, true)); g.boundingSphere = new Sphere(new Vector3(), r);
  const own = new Mesh(g, mesh.material); own.renderOrder = mesh.renderOrder; own.matrixAutoUpdate = false; own.onBeforeRender = mesh.onBeforeRender; own.visible = false; return { ...rest, mesh: own, place, r };
};
const between = (turns, turn) => { const k = ((((turn / TAU) % 1) + 1) % 1) * turns.many, a = Math.floor(k) % turns.many; return [a, (a + 1) % turns.many, k - Math.floor(k)]; };
const roots = new Float32Array(256 * 256); for (let l = 0; l < 256; l += 1) for (let m = 0; m < 256; m += 1) roots[l * 256 + m] = ((l * m) / 65025) ** 2;
/** Turns pieces as the site says and gives them their light. `foot(piece)`: whether what lies lowest in it goes down into the sand, wherever that lies lower. */
export const turned = (pieces, turns, site, foot) => {
  const [a, b, k] = between(turns, site.turn), to = facing(site.turn); for (const piece of pieces) {
    const { mesh, n, many, place, way } = piece, down = foot(piece), { position: p, way: w, light: l } = mesh.geometry.attributes, one = turns.lights[a][n], two = turns.lights[b][n]; for (let i = 0; i < many; i += 1) {
      const x = place[i * 3], z = place[i * 3 + 2], u = way[i * 4], v = way[i * 4 + 2], o = i * 4; p.array[i * 3] = x * to.z + z * to.x; p.array[i * 3 + 2] = z * to.z - x * to.x; if (down && place[i * 3 + 1] < 0.05) p.array[i * 3 + 1] = Math.min(place[i * 3 + 1], level(site.x + p.array[i * 3], site.z + p.array[i * 3 + 2]) - site.y - 0.03); w.array[o] = Math.round(u * to.z + v * to.x); w.array[o + 2] = Math.round(v * to.z - u * to.x);
      let most = 0.0001; const three = [0, 1, 2].map((c) => { const root = Math.sqrt(roots[one[o + c] * 256 + one[o + 3]] * (1 - k) + roots[two[o + c] * 256 + two[o + 3]] * k); most = Math.max(most, root); return root; }), scale = Math.ceil(most * 255) / 255; for (let c = 0; c < 3; c += 1) l.array[o + c] = Math.round((three[c] / scale) * 255); l.array[o + 3] = Math.round(scale * 255);
    } p.needsUpdate = w.needsUpdate = l.needsUpdate = true;
  }
};
/** What it takes from the sand round it and gives to it: its shade in the low sun, and the light of its lamps. `least`: how dark it may get at most (right under a wall no light was found at all, and that spread as a black rim). `under(x, z)`: whether a place in its own frame lies under it; there the sheet goes down, or it shows through low floors. */
export const createShade = ({ turns, scene, all, least = 0, under = null }) => {
  const { w, h, around: [x0, x1, y0, y1] } = turns, wide = x1 - x0, long = y1 - y0, side = Math.round((w * 14) / 288), low = Math.round((h * 8) / 272), picture = new DataTexture(new Uint16Array(w * h * 4).fill(DataUtils.toHalfFloat(1)), w, h, RGBAFormat, HalfFloatType); picture.minFilter = picture.magFilter = LinearFilter; picture.needsUpdate = true;
  const look = new ShaderMaterial({ transparent: true, depthWrite: false, toneMapped: false, blending: CustomBlending, blendSrc: DstColorFactor, blendDst: SrcColorFactor, polygonOffset: true, polygonOffsetFactor: -1, polygonOffsetUnits: -2, uniforms: { ground: { value: picture }, open_: { value: new Vector3(1, 1, 1) }, around: { value: new Vector4(x0, y1, wide, long) }, least: { value: least }, much: { value: 0 }, film: all.film }, vertexShader: "varying vec2 vOn;uniform vec4 around;void main(){vOn=vec2((position.x-around.x)/around.z,(around.w-around.y-position.z)/around.w);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}", fragmentShader: "varying vec2 vOn;uniform sampler2D ground;uniform vec3 open_;uniform vec4 around;uniform float much,least,film;void main(){vec3 k=texture2D(ground,vOn).rgb/open_;vec2 e=min(vOn,1.-vOn)*around.zw;k=mix(vec3(1.),clamp(k,least,3.),much*smoothstep(0.,4.,min(e.x,e.y)));if(film<.5)k=pow(k,vec3(.4545));gl_FragColor=vec4(k*.5,1.);}" });
  const mesh = new Mesh(new PlaneGeometry(wide, long, Math.round(wide / 0.3), Math.round(long / 0.3)).rotateX(-Math.PI / 2).translate((x0 + x1) / 2, 0, -(y0 + y1) / 2), look); mesh.renderOrder = 4; mesh.visible = false; mesh.frustumCulled = false; scene.add(mesh);
  return {
    mesh, much(v) { mesh.visible = v > 0; look.uniforms.much.value = v; },
    takes(site) {
      const [a, b, k] = between(turns, site.turn), one = turns.grounds[a], two = turns.grounds[b], out = picture.image.data, sum = [0, 0, 0]; let many = 0; for (let i = 0; i < w * h; i += 1) { const x = i % w, y = (i / w) | 0, edge = y > h * 0.35 && y < h - low && (x < side || x > w - side - 1); many += edge; for (let c = 0; c < 3; c += 1) { const v = DataUtils.fromHalfFloat(one[c * w * h + i]) * (1 - k) + DataUtils.fromHalfFloat(two[c * w * h + i]) * k; out[i * 4 + c] = DataUtils.toHalfFloat(v); if (edge) sum[c] += v; } } look.uniforms.open_.value.set(...sum.map((v) => v / many)); picture.needsUpdate = true;
      const p = mesh.geometry.attributes.position; mesh.position.set(site.x, 0, site.z); for (let n = 0; n < p.count; n += 1) { const x = p.getX(n), z = p.getZ(n), to = facing(site.turn); p.setY(n, level(site.x + x, site.z + z) + (under?.(x * to.z - z * to.x, x * to.x + z * to.z) ? -0.6 : 0.02)); } p.needsUpdate = true;
    },
    dispose() { scene.remove(mesh); mesh.geometry.dispose(); look.dispose(); picture.dispose(); },
  };
};
/** So much of a list of pieces, in the order in which they were made. */
export const some = (list, much, x, y, z, tall = 1) => { const sum = list.reduce((a, one) => a + one.count, 0); let left = Math.round((sum * much) / 3) * 3; for (const { mesh, count } of list) { const n = Math.min(count, left); left -= n; mesh.visible = n > 0; mesh.geometry.setDrawRange(0, n); const e = mesh.matrix.elements; e[5] = tall; e[12] = x; e[13] = y; e[14] = z; mesh.matrixWorldNeedsUpdate = true; } };
