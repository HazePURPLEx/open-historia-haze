/*! Open Historia — a vehicle ready to be driven: its wheels turn, steer and spring, and somebody in a suit sits in it © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// Which one is a description (kinds/). The runabout is the one that stands about in our cities (public/space-age/vehicles, human/vehicles.js) and the suit people wear there (public/space-age/suits), as they are: nothing is shaped anew. One picture call for it and one for whoever drives.
import { BufferAttribute, BufferGeometry, Group, Mesh, MeshDepthMaterial, MeshStandardMaterial, Quaternion, RGBADepthPacking, SphereGeometry, Vector3, Vector4 } from "three";
import { shaped, stuffOf } from "../human/shaped.js";

// Which wheel each point belongs to (1 to 4: front left, front right, behind left, behind right; 0: none), how far it goes up and down with it, whether it steers and whether it rolls.
const goes = ({ shape, parts }, { with: WITH, arms: [inside, outside] }) => {
  const p = shape.attributes.position, index = shape.index, on = new Float32Array(p.count * 4), order = parts.flatMap(([name, from, many]) => (WITH[name] ? [[name, from, many]] : []));
  for (const [name, from, many] of order) for (let n = from; n < from + many; n += 1) { const k = index.getX(n), x = p.getX(k), z = p.getZ(k), [lift, steers, rolls] = WITH[name], inner = Math.min(1, Math.max(0, (Math.abs(x) - inside) / (outside - inside))); on.set([(z > 0 ? 1 : 3) + (x > 0 ? 0 : 1), lift || inner, steers, rolls], k * 4); }
  shape.setAttribute("rolls", new BufferAttribute(on, 4));
};
const headOf = ({ track, hub, axle }) => `attribute vec4 rolls;uniform vec4 wheels[4];
vec3 rolled(vec3 p,vec3 from){if(rolls.x<.5)return p;vec4 w=wheels[int(rolls.x+.5)-1];p-=from;if(rolls.w>.5){float c=cos(w.z),s=sin(w.z);p=vec3(p.x,c*p.y-s*p.z,s*p.y+c*p.z);}if(rolls.z>.5){float c=cos(w.y),s=sin(w.y);p=vec3(c*p.x+s*p.z,p.y,-s*p.x+c*p.z);}return p+from;}
vec3 hubOf(){float n=rolls.x-.5;return vec3((n<1.||(n>2.&&n<3.))?${track.toFixed(3)}:-${track.toFixed(3)},${hub.toFixed(3)},n<2.?${axle.toFixed(3)}:-${axle.toFixed(3)});}`;
const rolling = (m, wheels, key, HEAD) => {
  const was = m.onBeforeCompile, own = m.customProgramCacheKey?.call(m) || ""; m.onBeforeCompile = (s, r) => { was?.call(m, s, r); s.uniforms.wheels = wheels; s.vertexShader = s.vertexShader.replace("#include <common>", `#include <common>\n${HEAD}`).replace("#include <beginnormal_vertex>", "#include <beginnormal_vertex>\nobjectNormal=rolled(objectNormal,vec3(0.));").replace("#include <begin_vertex>", "#include <begin_vertex>\ntransformed=rolled(transformed,hubOf());if(rolls.x>.5)transformed.y+=wheels[int(rolls.x+.5)-1].x*rolls.y;"); };
  m.customProgramCacheKey = () => `${own}-${key}`; return m;
};

// --- Whoever drives. The suit on its own bones, bent once into the seat: the trunk leans back, legs and arms reach their places over knee and elbow.
const seated = ({ shape, joints, bones, parts }, without, { hip: HIP, lean: LEAN, hands: HANDS, feet: FEET }) => {
  const SEAT = HIP[0];
  const V = (a) => new Vector3(...a), at = (name) => V(joints[name]), lean = new Quaternion().setFromAxisAngle(new Vector3(1, 0, 0), LEAN), root = at("root"), hip = V(HIP), trunk = (p) => p.clone().sub(root).applyQuaternion(lean).add(hip), still = { turn: lean, from: root, to: hip }, moves = {};
  // Two bones and where their end shall be: gives how each of them turns, the joint between them on the side of `towards`.
  const reach = (a, b, c, to, towards, before) => { const A = before(a), l1 = a.distanceTo(b), l2 = b.distanceTo(c), way = to.clone().sub(A), d = Math.min(way.length(), (l1 + l2) * 0.999); way.normalize(); const along = (l1 * l1 - l2 * l2 + d * d) / (2 * d), off = Math.sqrt(Math.max(0, l1 * l1 - along * along)), side = towards.clone().addScaledVector(way, -towards.dot(way)).normalize(), B = A.clone().addScaledVector(way, along).addScaledVector(side, off), C = A.clone().addScaledVector(way, d), turn = (p, q, P, Q) => new Quaternion().setFromUnitVectors(q.clone().sub(p).normalize(), Q.clone().sub(P).normalize()); return [{ turn: turn(a, b, A, B), from: a, to: A }, { turn: turn(b, c, B, C), from: b, to: B }, C]; };
  for (const [s, side] of [[1, "L"], [-1, "R"]]) {
    const [upper, lower] = reach(at(`upperarm01.${side}`), at(`lowerarm01.${side}`), at(`wrist.${side}`), new Vector3(SEAT + s * HANDS[0], HANDS[1], HANDS[2]), new Vector3(s * 0.75, -1, -0.1), trunk), [thigh, shin, foot] = reach(at(`upperleg01.${side}`), at(`lowerleg01.${side}`), at(`foot.${side}`), new Vector3(SEAT + s * FEET[0], FEET[1], FEET[2]), new Vector3(s * 0.25, 1, 0.2), trunk);
    for (const name of bones.filter((one) => one.endsWith(`.${side}`))) moves[name] = /^upperarm/.test(name) ? upper : /lowerarm|wrist|finger/.test(name) ? lower : /^upperleg/.test(name) ? thigh : /^lowerleg/.test(name) ? shin : /foot|toe/.test(name) ? { turn: new Quaternion().setFromAxisAngle(new Vector3(1, 0, 0), -0.32), from: at(`foot.${side}`), to: foot } : still;
  }
  const { position: p, normal: n, skinIndex: J, skinWeight: W } = shape.attributes, spots = new Float32Array(p.count * 3), ways = new Float32Array(p.count * 3), a = new Vector3(), b = new Vector3(), sum = new Vector3(), way = new Vector3(), list = bones.map((name) => moves[name] || still);
  for (let k = 0; k < p.count; k += 1) { sum.set(0, 0, 0); way.set(0, 0, 0); let all = 0; for (let e = 0; e < 4; e += 1) { const w = W.getComponent(k, e); if (!w) continue; const it = list[J.getComponent(k, e)]; sum.addScaledVector(a.fromBufferAttribute(p, k).sub(it.from).applyQuaternion(it.turn).add(it.to), w); way.addScaledVector(b.fromBufferAttribute(n, k).applyQuaternion(it.turn), w); all += w; } sum.divideScalar(all || 1).toArray(spots, k * 3); way.normalize().toArray(ways, k * 3); }
  const g = new BufferGeometry(); for (const [key, one] of Object.entries(shape.attributes)) if (!/position|normal|skin/.test(key)) g.setAttribute(key, one); g.setAttribute("position", new BufferAttribute(spots, 3)); g.setAttribute("normal", new BufferAttribute(ways, 3)); const order = []; for (const [name, from, many] of parts) if (!without.includes(name)) for (let e = from; e < from + many; e += 1) order.push(shape.index.getX(e)); g.setIndex(order);
  const head = V([0, 1.764, 0.03]); return { g, head: trunk(head), lean };
};

/** `kind`: which vehicle (kinds/); `base`: where public/ is; `fit(material)`: how the world lights and hazes what isn't its own (made/look.js `fitted`); `dust`: the colour of its ground. Gives { group, wheels: [{ x: how far up it is, y: steered, z: rolled }], driver(on), under, dispose() }. */
export const createModel = async (kind, base, { fit = () => {}, dust = "#8a5a42", worn = 0.6 } = {}) => {
  const [car, suit] = await Promise.all([shaped(base, kind.body.file), shaped(base, "suits/suit")]), group = new Group(), wheels = { value: Array.from({ length: 4 }, () => new Vector4()) }, held = [], HEAD = headOf(kind.wheels), key = `rolls-${kind.key}`; if (!car.near.shape.attributes.rolls) goes(car.near, kind.body);
  const put = (g, m, deep = null) => { const mesh = new Mesh(g, m); mesh.castShadow = mesh.receiveShadow = true; mesh.frustumCulled = false; if (deep) mesh.customDepthMaterial = deep; group.add(mesh); held.push(m); if (deep) held.push(deep); return mesh; };
  const stuff = rolling(stuffOf(car.near, { dust, worn }), wheels, key, HEAD); fit(stuff); put(car.near.shape, stuff, rolling(new MeshDepthMaterial({ depthPacking: RGBADepthPacking }), wheels, `${key}-shade`, HEAD));
  const him = seated(suit.near, ["mast", "belt-things"], kind.seats[0]), cloth = stuffOf(suit.near, { plate: "#c2c7cb", dust, worn: worn * 0.6 }); fit(cloth); const sits = put(him.g, cloth); held.push(him.g);
  // (His glass is dark: nobody's face has to be there.)
  const pane = new SphereGeometry(1, 40, 28, Math.PI / 2 - 1.45, 2.9, Math.PI / 2 - 0.70, 1.5).scale(0.160, 0.188, 0.184), glass = new MeshStandardMaterial({ color: "#15181b", roughness: 0.12, metalness: 0.75 }); fit(glass); const visor = put(pane, glass); visor.position.copy(him.head); visor.quaternion.copy(him.lean); held.push(pane);
  return { group, wheels: wheels.value, driver(on) { sits.visible = visor.visible = on; }, under: { map: car.under, over: car.near.under }, dispose() { group.removeFromParent(); for (const one of held) one.dispose(); car.done(); suit.done(); } };
};
