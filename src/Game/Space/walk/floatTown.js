/*! Open Historia — the floating town of the Velune as it is seen from the land below © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// For a world whose theme has `float` (runtime/space/age/worldThemes.js): { lng, lat } of its middle, and how high its paving hangs over the lake. It is the town somebody walks through (dusk/), house by house where dusk/plan.js has them and in the same silk, paper and pale wood, but in simple
// shapes (coarse.js), a dozen things to draw in all. The other islands of the town hang round it. Nobody can land on it or fly through it: into the town he walks from his ship (Game/Space/cities/).
import { AdditiveBlending, BufferAttribute, BufferGeometry, Group, InstancedBufferAttribute, InstancedMesh, Matrix4, Mesh, PlaneGeometry, ShaderMaterial, Vector3, Vector4 } from "three";
import { coarse } from "./coarse.js";
import { DUSK, HUES, VELUNE } from "./dusk/look.js";
import { houses, island, keel, wayLamp } from "./dusk/parts.js";
import { at, EDGE_WALK, FLOOR, HOUSES, ISLANDS, LAMP, LAMPS, LANDING, RIM, STREET, WAY } from "./dusk/plan.js";
import { builder, circle } from "./shapes.js";
import { createMirror } from "./mirror.js";
import { createStuff } from "./stuff.js";

const V = (x = 0, y = 0, z = 0) => new Vector3(x, y, z), DEG = Math.PI / 180, { floor, moss, wood, wing } = DUSK;
/** The islands that hang there; none over the landing place at its shore. */
export const HANGING = Object.freeze(ISLANDS.filter(({ x, z }) => Math.hypot(x - 552, z + 281) > 230));
/** The First Lamp, out of its file (scripts/space-age/velune/far-lamp.mjs). */
export const readLamp = (data) => {
  const [many, corners] = new Uint32Array(data, 0, 2); let from = 8; const take = (Kind, count) => { const rows = new Kind(data, from, count); from += rows.byteLength; return rows; }, shape = new BufferGeometry(), put = (name, rows, size) => shape.setAttribute(name, new BufferAttribute(rows, size));
  const stuff = take(Float32Array, many * 4), place = Float32Array.from(take(Int16Array, many * 3), (v) => v / 400), index = take(Uint16Array, corners), normal = Float32Array.from(take(Int8Array, many * 3), (v) => v / 127), tint = Float32Array.from(take(Uint8Array, many * 3), (v) => (v / 255) ** 2); put("position", place, 3); put("normal", normal, 3); put("tint", tint, 3); put("stuff", stuff, 4); shape.setIndex(new BufferAttribute(index, 1)); return shape;
};
/** Ways, moss, the rail along the edge and the rock it all stands on. */
const base = (lights) => {
  const b = builder(), ring = (r, many = 72) => circle(0, 0, r, many), { cream, moss: MOSS, wood: PALE } = HUES; b.flat(ring(FLOOR), 0.02, floor, cream, { luck: 0.1 }).band(ring(STREET[1]), ring(STREET[0]), 0.02, floor, cream, { luck: 0.3 }).band(ring(RIM), ring(EDGE_WALK[0]), 0.02, floor, cream, { luck: 0.5 }).flat(ring(RIM), -0.05, moss, MOSS);
  for (let q = 0; q < 4; q += 1) { const a = (q / 4) * Math.PI * 2, [dx, dz] = at(1, a), put = (r, s) => [dx * r - dz * s, dz * r + dx * s]; b.flat([put(FLOOR, -WAY), put(RIM, -WAY), put(RIM, WAY), put(FLOOR, WAY)], 0.03, floor, cream, { luck: 0.7 }); }
  b.lathe(0, 0, [[0, RIM], [1.05, RIM]], wing, cream, { sides: 96, luck: 0.99 }).lathe(0, 0, [[1.05, RIM - 0.4], [0, RIM - 0.4]], wing, cream, { sides: 96, luck: 0.99 });
  b.box(0, (RIM + LANDING.z) / 2, WAY, (LANDING.z - RIM) / 2, -0.4, 0.02, wood, PALE).flat(circle(0, LANDING.z, LANDING.r, 32), 0.03, floor, cream, { luck: 0.4 }).lathe(0, LANDING.z, [[-9, 0.05], [-6.2, 1.6], [-2.4, LANDING.r * 0.62], [-0.7, LANDING.r], [0.02, LANDING.r + 0.2]], wood, PALE, { sides: 28 });
  return keel(b, RIM + 0.4, 74, 1, true, lights).done();
};
// (Every lamp has a soft light round it, and the First Lamp a great one.)
const shineStuff = (much) => new ShaderMaterial({ transparent: true, depthWrite: false, blending: AdditiveBlending, uniforms: { much }, vertexShader: "attribute vec4 spot;attribute float bright;varying vec2 p;varying float on;void main(){p=position.xy;vec4 v=viewMatrix*modelMatrix*vec4(spot.xyz,1.);float l=length(v.xyz),big=max(spot.w,l*.0026);v.xy+=position.xy*big;v.xyz*=1.-min(spot.w*.4,l*.3)/l;gl_Position=projectionMatrix*v;on=bright*spot.w*spot.w/(big*big);}", fragmentShader: "uniform float much;varying vec2 p;varying float on;void main(){float r=length(p);if(r>1.)discard;gl_FragColor=vec4(vec3(1.,.43,.10)*((exp(-r*r*5.)-.0067)*.16+.30*exp(-r*r*60.))*on*much,1.);}" });
/** `all`: what the rest of the picture is drawn with (scene.js); `heights`: open/height.js; `theme`. Put `group` in the scene and say with `from({ site })` where everything is counted from (land/way.js siteOn). */
export const createFloatTown = (all, heights, theme) => {
  const its = theme.float, group = new Group(), town = new Group(), la = its.lat * DEG, lo = its.lng * DEG, up = V(Math.cos(la) * Math.sin(lo), Math.sin(la), Math.cos(la) * Math.cos(lo)), here = V(0, -1e9, 0), heart = { value: new Vector4(0, 0, 0, 1) }, much = { value: 1 }, own = { ...all, dusk: { value: 0.35 }, heart }, held = [], lights = [], put = new Matrix4(), mirror = createMirror(all); let waits = 1, gone = false, high = 0;
  // (The First Lamp lights whatever looks at it: not a light of three's, which would cost everything else in the picture something.)
  const KIND = `${VELUNE.kinds}\n{vec3 h_=heart.xyz-vAt;float l_=length(h_);glow+=c*vec3(1.,.42,.12)*heart.w*(.35+.65*max(0.,dot(N,h_/l_)))*(420./(260.+l_*l_));glow*=1.25;}`, stuff = createStuff(own, { extra: { ...VELUNE, key: "dusk-far", plain: true, head: `${VELUNE.head}uniform vec4 heart;`, kinds: KIND, seen: "seenFar" } }); held.push(stuff);
  const add = (shape, rows = null) => { const mesh = rows ? new InstancedMesh(shape, stuff, rows.length) : new Mesh(shape, stuff); mesh.frustumCulled = false; mesh.castShadow = false; mesh.receiveShadow = false; if (rows) rows.forEach((one, n) => mesh.setMatrixAt(n, put.makeRotationY(-one.turn).scale(V(one.s || 1, one.s || 1, one.s || 1)).setPosition(one.x, one.y || 0, one.z))); town.add(mesh); held.push(shape); return mesh; };
  const lit = (from, one) => { const k = one.s || 1, c = Math.cos(-one.turn) * k, s = Math.sin(-one.turn) * k; for (const shine of from) lights.push({ big: shine.big * k, much: shine.much, x: one.x + shine.x * c + shine.z * s, y: shine.y * k + (one.y || 0), z: one.z - shine.x * s + shine.z * c }); };
  add(base(lights)); houses(true).forEach((made, kind) => { const rows = HOUSES.filter((one) => one.kind === kind); if (!rows.length) return; add(coarse(made.shapes, 0.3), rows); for (const one of rows) lit(made.lights, one); });
  { const made = wayLamp(true); add(coarse(made.shapes, 0.05), LAMPS); for (const one of LAMPS) lit(made.lights, one); } { const made = island(); add(coarse(made.shapes, 0.8), HANGING); for (const one of HANGING) lit(made.lights, one); }
  lights.push({ x: 0, y: LAMP[1], z: 0, big: 62, much: 1.5 }, { x: 0, y: LAMP[1], z: 0, big: 17, much: 2.4 });
  const card = new PlaneGeometry(2, 2), spot = new Float32Array(lights.length * 4), bright = new Float32Array(lights.length); lights.forEach((one, n) => { spot.set([one.x, one.y, one.z, one.big], n * 4); bright[n] = one.much; }); card.setAttribute("spot", new InstancedBufferAttribute(spot, 4)); card.setAttribute("bright", new InstancedBufferAttribute(bright, 1)); const shine = new InstancedMesh(card, shineStuff(much), lights.length); shine.frustumCulled = false; shine.renderOrder = 6; town.add(shine); held.push(card, shine.material, shine);
  fetch(`${import.meta.env?.BASE_URL || "/"}space-age/wild/first-lamp.bin`).then((answer) => { if (!answer.ok) throw new Error(`first-lamp: ${answer.status}`); return answer.arrayBuffer(); }).then((data) => { if (!gone) add(readLamp(data)); }).catch((error) => console.warn("[float]", error)).finally(() => { waits = 0; });
  group.add(town);
  return {
    group, /** Whether all of it has come. */ get ready() { return waits === 0; },
    from({ site }) {
      const back = site.turn.clone().invert(), y = up.clone().applyQuaternion(back), east = V(Math.cos(lo), 0, -Math.sin(lo)).applyQuaternion(back), south = V().crossVectors(east, y), water = heights.at(up.x, up.y, up.z, 1, false).water; here.copy(y).multiplyScalar(heights.radius + water).y -= site.radius; high = here.y;
      group.visible = here.length() < 60000 && y.y > 0; town.position.copy(here).addScaledVector(y, its.over); town.quaternion.setFromRotationMatrix(put.makeBasis(east, y, south)); town.updateMatrix(); town.updateMatrixWorld(true); heart.value.set(0, LAMP[1], 0, 1).applyMatrix4(town.matrixWorld); heart.value.w = 1;
    },
    /** Before each picture: the lake is drawn. `hidden`: what isn't shown in it. */
    before: (renderer, scene, camera, over, hidden) => mirror.before(renderer, scene, camera, { high, over, open: group.visible && Math.hypot(camera.position.x - here.x, camera.position.z - here.z) < 5200, hidden }),
    /** How high over the ground nobody can fly at x, z. */
    stands: (x, z) => { const dx = x - here.x, dz = z - here.z; return Math.hypot(dx, dz) < RIM + 60 ? its.over + 95 : 0; }, clear: (x, z) => ({ x, z }),
    dispose() { gone = true; mirror.dispose(); for (const one of held) one.dispose(); },
  };
};
