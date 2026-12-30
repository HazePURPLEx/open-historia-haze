/*! Open Historia — people for the night street, drawn by either renderer © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// Who they are, where they go and which shape is drawn how far off is the made worlds' own crowd (src/Game/Space/made/crowd), untouched. Only what they are drawn with is written once more here, in Three's
// node language, with the sums of crowd/figures.js: change both together. So WebGL and WebGPU draw the same people.
import { AdditiveBlending, BufferAttribute, CustomBlending, DstColorFactor, InterleavedBufferAttribute, KeepStencilOp, NotEqualStencilFunc, ReplaceStencilOp, ZeroFactor } from "three";
import { BlendMode, LightingModel, MeshBasicNodeMaterial, MeshLambertNodeMaterial, ShadowNodeMaterial } from "three/webgpu";
import { Discard, Fn, If, attribute, cameraPosition, clamp, cos, diffuseColor, dot, float, fract, length, max, min, mix, mrt, normalView, normalWorld, normalize, output, positionWorld, roughness, screenCoordinate, select, sin, smoothstep, texture, transformNormalToView, uniform, uv, varying, varyingProperty, vec2, vec3, vec4 } from "three/tsl";
import { createCrowd } from "../../../src/Game/Space/made/crowd/crowd.js";
import { SHADE } from "../../../src/Game/Space/made/crowd/figures.js";
import people from "../../../src/Game/Space/made/crowd/peoples/liss.js";
import { FLOOR } from "./street.js";

export const FILE = `./space-age/made/${people.pack}`;
const PATH = FLOOR + 0.01, RIGHT = FLOOR + 0.56;
/** Where one can walk in the street, in the words of crowd/place.js: the garden path, the strip before the shops, and the way beside the station. */
const place = () => {
  const points = [], ways = [], spots = [], row = (x, y, wide, from, to) => { let last = -1; for (let z = from; z >= to; z -= 12) { points.push([x, y, z, 0]); const n = points.length - 1; if (last >= 0) ways.push([last, n, wide]); last = n; } return [last - Math.round((from - to) / 12), last]; }, a = row(-23.4, PATH, 5.6, 34, -254), b = row(-33.4, PATH, 2.6, 34, -254), c = row(16.2, RIGHT, 2.6, 34, -218);
  for (const [n, m] of [[a[0], b[0]], [a[1], b[1]]]) ways.push([n, m, 3]); let ring = 0;
  for (let z = 26; z > -240; z -= 9) { const side = z % 2 ? 1 : -1, x = -23.4 + side * 1.9; ring += 1; spots.push({ x, y: PATH, z, turn: Math.PI / 2, does: "talk", ring }, { x: x + 0.95, y: PATH, z: z + 0.1, turn: -Math.PI / 2, does: "talk", ring }, { x: -20.9, y: PATH, z: z - 4, turn: Math.PI / 2, does: "view" }, { x: -34.4, y: PATH, z: z - 2, turn: 0, does: "door" }); if (z > -210) spots.push({ x: 15.0, y: RIGHT, z, turn: -Math.PI / 2, does: "view" }, { x: 17.2, y: RIGHT, z: z - 5, turn: 0, does: "screen" }); }
  return { c, points, ways, spots };
};

// What a body does is read from the picture of its movements, two moments of it at once (crowd/figures.js, HEAD).
const posed = (look, bones, flat = null) => {
  const { moves } = look, at = attribute("aAt", "vec4"), how = attribute("aHow", "vec4"), rows = attribute("aRows", "vec4"), shape = attribute("shape", "vec4"), bone = attribute("bone", "vec4").mul(255).add(0.5).floor(), much = attribute("much", "vec4"), own = varyingProperty("vec3", "vPosed");
  const place_ = (n, r, y) => texture(moves.picture, vec2(n.mul(3).add(r + 0.5).div(moves.wide), y.add(0.5).div(moves.many))).level(0), line = (n, r) => mix(place_(n, r, rows.x), place_(n, r, rows.y), rows.z), sums = (v) => [0, 1, 2].map((r) => dot(v[r], v[3]));
  return Fn(() => {
    const X = [0, 1, 2].map((r) => line(bone.x, r).mul(much.x).toVar()); if (bones > 1) for (const k of ["y", "z", "w"]) If(much[k].greaterThan(0.01), () => { X.forEach((v, r) => { v.addAssign(line(bone[k], r).mul(much[k])); }); }); else X.forEach((v) => { v.divAssign(much.x); });
    const q = vec4(shape.xyz.mul(32767 / 8192), 1), n = attribute("normal", "vec3"), p = vec3(...sums([...X, q])).toVar(), w = vec3(...X.map((v) => dot(v.xyz, n))).toVar();
    if (bones > 1) If(shape.w.greaterThan(0.01).and(how.y.abs().greaterThan(0.01)), () => { const neck = vec4(...moves.neck, 1), chest = float(moves.chest), m = vec2(dot(line(chest, 0), neck), dot(line(chest, 2), neck)).toVar(), t = how.y.mul(shape.w), s = sin(t).toVar(), o = cos(t).toVar(), a = p.x.sub(m.x).toVar(), b = p.z.sub(m.y).toVar(), c = w.x.toVar(), d = w.z.toVar(); p.x.assign(m.x.add(o.mul(a)).add(s.mul(b))); p.z.assign(m.y.sub(s.mul(a)).add(o.mul(b))); w.x.assign(o.mul(c).add(s.mul(d))); w.z.assign(o.mul(d).sub(s.mul(c))); });
    const s = sin(how.x).negate().toVar(), o = cos(how.x).negate().toVar(), round = (v) => vec3(o.mul(v.x).sub(s.mul(v.z)), v.y, s.mul(v.x).add(o.mul(v.z))); own.assign(round(w)); const out = round(p).mul(at.w).add(at.xyz).toVar(); return flat ? flat(out, at) : out;
  })();
};
const dots = () => fract(fract(dot(screenCoordinate.xy, vec2(0.06711056, 0.00583715))).mul(52.9829189));

/** `aired`: the street's own air over everything (look.js); `toMoon`: where the first light comes from. */
const skin = (look, bones, { aired, strips, night, toMoon }) => {
  const m = new MeshLambertNodeMaterial(), onto = varying(attribute("onto", "vec2")), dyed = varying(attribute("dyed", "vec4").rgb), fade = varying(attribute("aHow", "vec4").w); m.positionNode = posed(look, bones); m.normalNode = transformNormalToView(normalize(varyingProperty("vec3", "vPosed")));
  m.colorNode = Fn(() => { const d = dots(), f = fade.toVar(); Discard(f.greaterThan(0).and(d.greaterThan(f)).or(f.lessThanEqual(0).and(d.lessThanEqual(f.negate())))); roughness.assign(1); const sheet = texture(look.sheet, onto.mul(1.0000153)).rgb; return vec4(select(onto.x.greaterThan(0.999), dyed.mul(dyed), sheet), 1); })();
  // What comes from the sky comes from above and from where the light stands (crowd/figures.js, SIDED).
  const side = dot(normalWorld, normalize(toMoon.mul(vec3(1, 0.35, 1)).add(vec3(0, 0.75, 0)))).mul(0.5).add(0.5), k = mix(float(0.62), float(1.95), side.mul(side).mul(side.mul(-2).add(3))); m.aoNode = k;
  m.emissiveNode = select(onto.x.greaterThan(0.999), dyed.mul(dyed), texture(look.sheet, onto.mul(1.0000153)).rgb).mul(vec3(1, 0.95, 0.87)).mul(max(0, normalWorld.y.mul(0.7).add(normalView.z.mul(0.5))).mul(0.12).add(0.10)).mul(night.mul(-0.72).add(0.8)).add(diffuseColor.rgb.mul(strips(positionWorld, normalWorld).mul(0.9).add(vec3(0.02, 0.10, 0.11)))); return aired(m);
};
// (Three's own model for this stumbles over the many lamps of ClusteredLighting, which throw no shadow.)
class Shaded extends LightingModel { constructor() { super(); this.free = float(1).toVar(); } direct({ lightNode }) { if (lightNode?.shadowNode) this.free.mulAssign(lightNode.shadowNode); } finish({ context }) { diffuseColor.a.mulAssign(this.free.oneMinus()); context.outgoingLight.rgb.assign(diffuseColor.rgb); } }
const shade = (look, { toMoon }) => {
  const there = varyingProperty("float", "vThere"), m = new ShadowNodeMaterial(); m.setupLightingModel = () => new Shaded(); Object.assign(m, { depthWrite: false, side: 2, polygonOffset: true, polygonOffsetFactor: -1.5, polygonOffsetUnits: -6, blending: CustomBlending, blendSrc: DstColorFactor, blendDst: ZeroFactor, stencilWrite: true, stencilRef: 1, stencilFunc: NotEqualStencilFunc, stencilFail: KeepStencilOp, stencilZFail: KeepStencilOp, stencilZPass: ReplaceStencilOp }); m.opacity = 1;
  m.positionNode = posed(look, 1, (p, at) => { const d = toMoon.div(max(0.2, toMoon.y)), low = p.sub(d.mul(max(0, p.y.sub(at.y)))).toVar(); low.y.assign(at.y.add(0.015)); const off = low.distance(cameraPosition).toVar(); there.assign(float(1).sub(smoothstep(SHADE * 0.6, SHADE, off))); return low.add(normalize(cameraPosition.sub(low)).mul(min(0.15, off.mul(0.004)))); });
  m.outputNode = Fn(() => { const lit = output.a.oneMinus().mul(there).toVar(); Discard(lit.lessThan(0.03)); return vec4(mix(vec3(1), vec3(0.62, 0.64, 0.72), lit), 1); })(); return m;
};
const dim = () => { const m = new MeshBasicNodeMaterial({ transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -1, polygonOffsetUnits: -4 }), at = attribute("aAt", "vec4"), flat = attribute("position", "vec3").mul(0.95).add(at.xyz).add(vec3(0, 0.012, 0)), there = varying(float(1).sub(smoothstep(30, 55, flat.distance(cameraPosition)))), r = float(1).sub(length(uv().mul(2).sub(1))); m.positionNode = flat.add(normalize(cameraPosition.sub(flat)).mul(0.02)); m.colorNode = vec4(0.03, 0.035, 0.05, clamp(r, 0, 1).pow(1.5).mul(there).mul(0.52)); return m; };

// WebGPU reads points in groups of two or four numbers only: the same bytes, named otherwise.
const regrouped = (g) => {
  const p = g.attributes.position, h = g.attributes.heady, n = g.attributes.normal, four = (a, extra, Kind) => { const out = new Kind(a.count * 4); for (let k = 0; k < a.count; k += 1) { for (let c = 0; c < 3; c += 1) out[k * 4 + c] = a.array[k * 3 + c]; out[k * 4 + 3] = extra ? extra.array[k] : 0; } return new BufferAttribute(out, 4, true); };
  if (p.isInterleavedBufferAttribute) { g.setAttribute("shape", new InterleavedBufferAttribute(p.data, 4, 0, true)); g.setAttribute("normal", new InterleavedBufferAttribute(n.data, 4, 8, true)); g.setAttribute("bone", new InterleavedBufferAttribute(g.attributes.bone.data, 4, 20, true)); } else { g.setAttribute("shape", four(p, h, Int16Array)); g.setAttribute("normal", four(n, null, Int8Array)); g.setAttribute("bone", new BufferAttribute(g.attributes.bone.array, 4, true)); }
  g.setAttribute("position", g.attributes.shape); g.deleteAttribute("heady");
};

/** `file`: the people's file; `most`: how many of them. */
export const createPeople = async ({ scene, camera, looks, moon, file, most, more = false }) => {
  const dir = moon.position.clone().sub(moon.target.position).normalize(), all = { toSun: { value: dir }, lamps: { value: 1 }, film: { value: 0 }, eye: { value: camera.position } }, before = new Set(scene.children), { points, ways, spots } = place(), crowd = await createCrowd({ made: { scene, camera, all }, place: { points, ways, spots }, people, file, most, hour: 21 }), how = { aired: looks.aired, strips: looks.strips, night: uniform(1), toMoon: uniform(dir) }, own = [], under = [], /* (What lies on the ground leaves the ground's own smoothness as it is.) */ through = (m) => { if (more) m.mrtNode = mrt({ lean: vec4(0) }).setBlendMode("lean", new BlendMode(AdditiveBlending)); return m; }, given = new Map(), as = (mesh, key, make) => { if (!given.has(key)) { const m = make(); given.set(key, m); own.push(m); } mesh.material = given.get(key); };
  for (const { look, nets, shades } of crowd.figures.sets) { nets.forEach(({ mesh }, n) => { before.add(mesh); regrouped(mesh.geometry); as(mesh, `${look.name} ${n < 3}`, () => skin(look, n < 3 ? 4 : 1, how)); }); for (const { mesh } of shades) { before.add(mesh); regrouped(mesh.geometry); mesh.receiveShadow = true; under.push(mesh); as(mesh, `${look.name} shade`, () => through(shade(look, how))); } }
  // What is left: what they carry, in the order in which figures.js made it, and the dim place under them.
  const left = scene.children.filter((one) => !before.has(one)), things = left.filter((one) => one.geometry.attributes.bone), hands = Object.values(crowd.pack.moves).filter((one) => one.hands).flatMap((moves) => (moves.clips.drinks ? [moves, moves, moves] : [moves, moves])); things.forEach((mesh, n) => { regrouped(mesh.geometry); as(mesh, `held ${hands[n].name}`, () => skin({ moves: hands[n], sheet: crowd.pack.looks[0].sheet }, 1, how)); }); for (const mesh of left) if (!mesh.geometry.attributes.bone) { under.push(mesh); as(mesh, "dim", () => through(dim())); }
  crowd.many(most, { x: camera.position.x, z: camera.position.z }); for (let n = 0; n < 60; n += 1) crowd.step(0.1, { x: camera.position.x, y: 0, z: camera.position.z });
  return { crowd, /** What isn't seen in the water. */ under, step(dt, eye) { crowd.step(dt, { x: eye.x, y: 0, z: eye.z }); crowd.show(dt); }, dispose() { crowd.dispose(); for (const one of own) one.dispose(); } };
};
