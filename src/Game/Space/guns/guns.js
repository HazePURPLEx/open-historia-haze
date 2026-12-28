/*! Open Historia — turrets and guard drones, drawn © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// Drawn under the lights of a battle (fly/battle/scene.js `all`), many of one look at once. `await gunsReady(looks)` first; then createGuns(all, { look: how many }), and for each picture `begin`, a `turret` or `drone` for each that is seen, `end`.
import * as THREE from "three";
import { NOISE, SEEN } from "../works/real/kit.js";
import { partsOf } from "../parts/parts.js";
import { LOOKS, MAKES } from "./looks.js";

const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z), ONE = V(1, 1, 1), FLASHES = 6;
const sets = new Map();
/** The pieces of some looks, fetched once each. */
export const gunsReady = (looks) => Promise.all([...new Set(looks.map((look) => LOOKS[look].make))].map(async (make) => { if (!sets.has(make)) sets.set(make, await partsOf(`gun-${make}`)); }));

// How high it may look and how low, from its own floor.
const HIGH = 1.25, LOW = -0.12;
/** Which way a turret's barrels point for a way in the world, by the floor it stands on: { round, up } in its own frame. */
export const aimedAt = (way, floor, into = {}) => { const w = into.way ||= V(); w.copy(way).applyQuaternion((into.back ||= new THREE.Quaternion()).copy(floor).invert()); into.round = Math.atan2(-w.x, -w.z); into.up = Math.max(LOW, Math.min(HIGH, Math.asin(Math.max(-1, Math.min(1, w.y / (w.length() || 1)))))); return into; };

const paint = (all, look, { map, roughnessMap, normalMap }) => new THREE.ShaderMaterial({ side: THREE.DoubleSide, uniforms: { ...all, skin: { value: map }, rough_: { value: roughnessMap }, bumps: { value: normalMap }, dark: { value: V(...look.dark) }, light_: { value: V(...look.light) }, mark: { value: V(...look.mark) }, glow: { value: V(...look.glow) }, much: { value: look.much }, keen: { value: look.keen || 0.28 }, patched: { value: look.patched || 0 } },
  vertexShader: "attribute vec4 state; varying vec3 p, n, o; varying vec2 q; varying vec4 state_; void main() { o = position; q = uv; state_ = state; vec4 w = instanceMatrix * vec4(position, 1.); p = w.xyz; n = normalize(mat3(instanceMatrix) * normal); gl_Position = projectionMatrix * viewMatrix * w; }",
  // `state`: how hurt it is, a number of its own, how hot its muzzles are, whether it has power.
  fragmentShader: `precision highp float; varying vec3 p, n, o; varying vec2 q; varying vec4 state_; uniform vec3 sun, eye, earth, below, dark, light_, mark, glow; uniform float seconds, much, keen, patched; uniform sampler2D skin, rough_, bumps; uniform vec4 flash[${FLASHES}]; uniform vec3 flashTint[${FLASHES}]; ${NOISE} ${SEEN}
    void main() { vec3 v = normalize(eye - p), f = normalize(n); if (dot(f, v) < 0.) f = -f; vec3 k = texture2D(bumps, q).xyz * 2. - 1., a = dFdx(p), b = dFdy(p); vec2 s = dFdx(q), t = dFdy(q); vec3 c1 = cross(b, f), c2 = cross(f, a), x = c1 * s.x + c2 * t.x, y = c1 * s.y + c2 * t.y; float big = inversesqrt(max(max(dot(x, x), dot(y, y)), 1e-12)); f = normalize(mat3(x * big, y * big, f) * vec3(k.xy, max(k.z, .2)));
      vec3 c = texture2D(skin, q).rgb, had = pow(c, vec3(.4545)), how = texture2D(rough_, q).rgb; float hi = max(had.r, max(had.g, had.b)), lo = min(had.r, min(had.g, had.b)), strong = smoothstep(keen, keen + .27, (hi - lo) / max(hi, .08)) * smoothstep(.12, .3, hi), grey = dot(had, vec3(.3, .55, .15));
      // (Painted in its owner's colours: what was grey goes from the dark one to the light one, what was coloured is the mark.)
      vec3 own = mix(mix(dark, light_, smoothstep(.06, .72, grey)), mark * (.35 + 1.1 * grey), strong); c = mix(c, own * (.7 + .6 * cloudy(o * .7 + state_.y * 20., 4)), much); float rough = clamp(how.g, .16, 1.), metal = how.b;
      // (Patched: plates of other guns put on where its own were shot through, each with its row of rivets, rust running down from them, and paint worn off.)
      if (patched > 0.) { vec3 a_ = abs(normalize(cross(dFdx(o), dFdy(o)))); vec2 w = (a_.x > a_.y && a_.x > a_.z ? o.zy : a_.y > a_.z ? o.xz : o.xy) * .27 + vec2(.21, .37) + state_.y, id = floor(w * vec2(1., 1.6)), in_ = fract(w * vec2(1., 1.6)); float kind = dice(vec3(id, 3. + floor(state_.y * 9.))), edge = min(min(in_.x, 1. - in_.x), min(in_.y, 1. - in_.y) / 1.6), wide = max(fwidth(w.x), fwidth(w.y)), seam = 1. - smoothstep(.012, .03 + wide, edge), rust = smoothstep(.46, .72, cloudy(vec3(o.x * 1.3, o.y * .5, o.z * 1.3) + state_.y * 9., 5)), bare = smoothstep(.63, .75, cloudy(o * 2.6 + 7., 4)); vec2 r = vec2(fract(in_.y * 9.) - .5, (min(in_.x, 1. - in_.x) - .06) * 9.); float rivet = smoothstep(.22, .14, length(r)) * (1. - smoothstep(.03, .09, wide));
        bool sheet = kind < .3; seam *= sheet ? 1. : .25; rivet *= sheet ? 1. : .3; vec3 plate = kind < .1 ? mark : kind < .19 ? light_ : sheet ? vec3(.3, .31, .31) : (dark * 1.7 + vec3(.05, .05, .048)) * (.85 + .4 * dice(vec3(id, 8.))); plate *= .5 + .95 * cloudy(o * 1.1 + kind * 40., 4); c = mix(c, plate, patched * .88); c = mix(c, vec3(.3, .115, .035) * (.4 + cloudy(o * 5., 3)), rust * .6 * patched); c = mix(c, vec3(.42, .41, .39), bare * .6 * patched); c *= 1. - .75 * seam * patched; c += rivet * .12 * patched; rough = mix(clamp(rough, .38, 1.), .92, rust * patched); metal = mix(metal, .15, rust * patched); }
 float lamp = smoothstep(.72, .95, hi) * strong; vec3 shine_ = glow * lamp * 2.4 * state_.w;
      float hurt = state_.x; if (hurt > .02) { float w = cloudy(o * .42 + state_.y * 40., 5), line = 1. - hurt * .62, burnt = smoothstep(line - .1, line + .02, w); c *= 1. - .88 * burnt; rough = mix(rough, .95, burnt); shine_ += vec3(1.5, .36, .05) * smoothstep(line + .08, line + .2, w) * smoothstep(.5, .75, cloudy(o * 1.6 + state_.y * 7., 4)) * (.6 + .4 * sin(seconds * 3. + o.x)) * 1.4 * hurt; }
      float day = max(dot(f, sun), 0.) * smoothstep(-.05, .2, dot(normalize(n), sun) * sign(dot(n, v))), nv = max(dot(f, v), .001), g = rough * rough; vec3 h = normalize(sun + v); float nh = max(dot(f, h), 0.), u = nh * nh * (g * g - 1.) + 1., shine = min(g * g / (3.14159 * u * u) * .25 / max(.12, mix(nv, 1., g) * mix(day, 1., g)), 14.);
      vec3 back = mix(vec3(.04), c, metal), lift = back + (1. - back) * pow(1. - nv, 5.), light = vec3(1., .96, .88) * day * (c * (1. - .55 * metal) * 2.3 + lift * shine * 2.2); light += c * vec3(.06, .07, .09) * (1. + .5 * f.y) + lift * vec3(.05, .06, .08) * pow(1. - nv, 3.) + (c + lift * .4) * below * max(0., dot(f, earth) * .8 + .2) * .9;
      for (int i = 0; i < ${FLASHES}; i++) { if (flash[i].w <= 0.) continue; vec3 to = flash[i].xyz - p; float d = length(to), by = flash[i].w; light += flashTint[i] * (c + lift * .25) * max(0., dot(f, to / d) * .8 + .2) * by * by * 2.6 / (d * d + by * by * .08); }
      gl_FragColor = vec4(seenAs(light + shine_ + vec3(1.6, .5, .12) * state_.z), 1.); }` });
const GLASS = { vertexShader: "varying vec3 o, p, n; void main() { o = position; vec4 w = instanceMatrix * vec4(position, 1.); p = w.xyz; n = normalize(mat3(instanceMatrix) * normal); gl_Position = projectionMatrix * viewMatrix * w; }",
  fragmentShader: `precision highp float; varying vec3 o, p, n; uniform vec3 sun, eye, glow, mark; ${SEEN} void main() { vec3 f = normalize(n), v = normalize(eye - p); if (dot(f, v) < 0.) f = -f; float r = length(o.xy), rim = smoothstep(.8, .84, r); vec3 h = normalize(sun + v), c = mix(vec3(.012), mark * .6, rim) * (.12 + 2.2 * max(0., dot(f, sun))) + vec3(.9) * pow(max(0., dot(f, h)), mix(160., 30., rim)) * .8; c += glow * (1. - rim) * (.05 + .5 * exp(-r * r * 26.)); gl_FragColor = vec4(seenAs(c), 1.); }` };

/** `rooms`: { look: the most of it there can be at once }. */
export const createGuns = (all, rooms) => {
  const group = new THREE.Group(), kinds = new Map(), empty = [];
  for (const [look, room] of Object.entries(rooms)) {
    const its = LOOKS[look], make = MAKES[its.make], set = sets.get(its.make), stuff = set.stuff(), coat = paint(all, its, stuff), pieces = {}; stuff.dispose(); empty.push(coat);
    const list = (from, many, material) => { const shape = from.clone(), state = new THREE.InstancedBufferAttribute(new Float32Array(many * 4), 4); state.setUsage(THREE.DynamicDrawUsage); shape.setAttribute("state", state); const mesh = new THREE.InstancedMesh(shape, material, many); mesh.instanceMatrix.setUsage(THREE.DynamicDrawUsage); mesh.frustumCulled = false; mesh.count = 0; group.add(mesh); empty.push(shape, mesh); return { mesh, state, many }; };
    for (const name of set.names) pieces[name] = list(set.shape(name), name === "blade" ? room * 4 : room, coat);
    if (make.head) { const pad = new THREE.CylinderGeometry(9.5, 11, 14, 20).translate(0, -6.9, 0), { uv } = pad.attributes; for (let n = 0; n < uv.count; n += 1) uv.setXY(n, 0.02, 0.02); empty.push(pad); pieces.pad = list(pad, room, coat); }
    if (make.lens) { const glass = new THREE.ShaderMaterial({ ...GLASS, side: THREE.DoubleSide, uniforms: { sun: all.sun, eye: all.eye, glow: { value: V(...its.glow) }, mark: { value: V(...its.mark) } } }), disc = new THREE.SphereGeometry(1, 28, 6, 0, Math.PI * 2, 0, Math.PI / 2).rotateX(Math.PI / 2).scale(1, 1, 0.16); empty.push(glass, disc); pieces.lens = list(disc, room * make.lens.length * 2, glass); }
    const front = set.shape(make.barrels ? "barrels" : make.head ? "head" : "body"); front.computeBoundingBox(); kinds.set(look, { make, pieces, muzzle: front.boundingBox.min.z });
  }
  const foot = new THREE.Matrix4(), head = new THREE.Matrix4(), gun = new THREE.Matrix4(), m = new THREE.Matrix4(), q = new THREE.Quaternion(), q2 = new THREE.Quaternion(), spot = V(), size = V(), aim = {}, X = V(1, 0, 0), Y = V(0, 1, 0), Z = V(0, 0, 1);
  const add = ({ mesh, state, many }, at, how) => { if (mesh.count >= many) return; mesh.setMatrixAt(mesh.count, at); state.setXYZW(mesh.count, ...how); mesh.count += 1; };
  return {
    group,
    begin: () => { for (const { pieces } of kinds.values()) for (const { mesh } of Object.values(pieces)) mesh.count = 0; },
    // One turret, on the block it is bolted to: where its foot is, the turn of the floor under it, which way it aims, and how much larger than its model it is. `kick`: how far its barrels are pushed back (0 to 1). Gives where its muzzles are.
    turret: (look, { at, floor, way, scale = 1, spin = 0, kick = 0, hurt = 0, seed = 0, hot = 0, on = 1, headless = false }) => {
      const { make, pieces, muzzle } = kinds.get(look), { round, up } = aimedAt(way, floor, aim), how = [hurt, seed, 0, on]; foot.compose(at, floor, size.setScalar(scale)); add(pieces.foot, foot, how); add(pieces.pad, foot, how); if (headless) return at.clone();
      head.copy(foot).multiply(m.compose(spot.set(...make.head), q.setFromAxisAngle(Y, round), ONE));
      // (Where the barrels are a piece of their own they rise by themselves, with the head halfway; otherwise all of the head does.)
      if (!make.barrels) head.multiply(m.makeRotationX(up)); add(pieces.head, head, how);
      if (make.barrels) { gun.copy(head).multiply(m.compose(spot.set(...make.barrels), q.setFromAxisAngle(X, up).multiply(q2.setFromAxisAngle(Z, make.spins ? spin : 0)), ONE)).multiply(m.makeTranslation(0, 0, kick * 1.4)); add(pieces.barrels, gun, [hurt, seed, hot, on]); } else gun.copy(head);
      if (make.lens) for (const [x, y, z, r] of make.lens) for (const side of [1, -1]) { m.compose(spot.set(x * side, y, z), q.setFromAxisAngle(Y, (side * Math.PI) / 2), size.setScalar(r)); add(pieces.lens, m.premultiply(head), how); }
      return V(0, 0, muzzle).applyMatrix4(gun);
    },
    // One drone, as it lies in the world, and how much larger than its model it is. `open`: how far its blades are turned out.
    drone: (look, { at, turn, scale = 1, hurt = 0, seed = 0, on = 1, open = 0 }) => {
      const { make, pieces } = kinds.get(look), how = [hurt, seed, 0, on]; foot.compose(at, turn, size.setScalar(scale)); add(pieces.body, foot, how);
      for (const [x, y, z, round, back] of make.blades) { head.copy(foot).multiply(m.compose(spot.set(x, y, z), q.setFromAxisAngle(Z, round).multiply(q2.setFromAxisAngle(X, back + open * 0.3)), ONE)); add(pieces.blade, head, how); }
    },
    end: () => { for (const { pieces } of kinds.values()) for (const { mesh, state } of Object.values(pieces)) { mesh.instanceMatrix.needsUpdate = true; state.needsUpdate = true; } },
    dispose: () => { group.removeFromParent(); for (const one of empty) one.dispose(); },
  };
};
