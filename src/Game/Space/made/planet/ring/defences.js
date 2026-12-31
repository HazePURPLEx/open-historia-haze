/*! Open Historia — what defends the Liss' world: the cannons of light, watch posts, fleets, gates and the shield, as they look © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// Only looks. At rest: 28 cannons folded like buds in the ring's houses of light, seven watch posts far out, six fleets that lie round the world, ships that come and go through the gates, and a shield nobody sees.
// What each of it does, and when, is worked out in fly/defence (the flight), fly/battle/defended.js (a battle) and runtime/space/age/defences.js (what is kept): `act()` is told, and shows it.
import { BufferAttribute, BufferGeometry, CustomBlending, DoubleSide, DynamicDrawUsage, GLSL3, Group, IcosahedronGeometry, InstancedBufferAttribute, InstancedBufferGeometry, Mesh, OneFactor, OneMinusSrcAlphaFactor, RawShaderMaterial, Sphere, Vector4 } from "three";
import { hash } from "../../noise.js";
import { GATE, lens, petal } from "./kit.js";
import { GLARE_FRAGMENT, GLARE_VERTEX, SHIELD_FRAGMENT, SHIELD_VERTEX } from "./look.js";
import { FLEETS, frameOf, OUT, PLAN, pointOf, POSTS, SHIELD, UNIT } from "./plan.js";
import { createMany, METRE, rowsOf } from "./many.js";
import { post, SHIPS_OF_WAR, warship } from "./warships.js";

const TURN = Math.PI * 2, add = (a, b, k = 1) => a.map((v, n) => v + b[n] * k), less = (a, b) => a.map((v, n) => v - b[n]), dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2], cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]], unit = (a) => { const l = Math.hypot(...a) || 1; return a.map((v) => v / l); }, soft = (v) => { const t = Math.max(0, Math.min(1, v)); return t * t * (3 - 2 * t); }, neg = (v) => v.map((c) => -c);
const SHUT = Object.freeze([0.3, 0, 0, 0]), GLOW = [0.16, 0.86, 0.84], WARM = [1, 0.62, 0.28], GOLDEN = [1, 0.74, 0.26], NOTHING = Object.freeze({}), /* (The cannons in the sea are so much smaller than those of the ring.) */ SEA = 0.32;
/** A frame whose -z looks along `ahead`, its y as near to `up` as may be. */
export const facing = (ahead, up) => { const z = neg(unit(ahead)), x = unit(cross(up, z)); return { x, y: cross(z, x), z }; };
/** Shapes of what is here, each in the finenesses of many.js, for ring.js shapes(). */
export const SHAPES = Object.freeze({ petal, lens, post, lance: (fine) => warship("lance", fine), warden: (fine) => warship("warden", fine), wing: (fine) => warship("wing", fine) });
const WAR = METRE * 10, WIDE = { petal: 14, lens: 14, post: 60 * UNIT, ...Object.fromEntries(Object.entries(SHIPS_OF_WAR).map(([key, { long, size }]) => [key, long * WAR * size * 0.8])) };
// How a fleet lies: a flagship, four wardens to its sides and behind, small ones round them. [look, right, up, back], in mil.
const ORDER = Object.freeze([["lance", 0, 0, 0], ["warden", 62, 5, 48], ["warden", -62, -4, 54], ["warden", 34, -22, 112], ["warden", -38, 20, 118], ...Array.from({ length: 10 }, (_, n) => ["wing", (n % 2 ? 1 : -1) * (24 + 17 * Math.floor(n / 2)), 14 * Math.sin(n * 2.1), -46 + 26 * Math.floor(n / 2)])]);

/** Strips of light: `one(from, to, wide, tint, much, form)` in every picture. */
const createGlare = (paint, most) => {
  const g = new InstancedBufferGeometry(), sets = ["from_", "to_", "tint_"].map((name) => { const a = new InstancedBufferAttribute(new Float32Array(most * 4), 4); a.setUsage(DynamicDrawUsage); g.setAttribute(name, a); return a; }); g.setAttribute("position", new BufferAttribute(new Float32Array([-1, -1, 1, -1, 1, 1, -1, 1]), 2)); g.setIndex([0, 1, 2, 0, 2, 3]); g.instanceCount = 0; g.boundingSphere = new Sphere(undefined, 3000);
  const m = new RawShaderMaterial({ glslVersion: GLSL3, uniforms: paint.all, vertexShader: GLARE_VERTEX, fragmentShader: GLARE_FRAGMENT, transparent: true, depthWrite: false, side: DoubleSide, forceSinglePass: true, blending: CustomBlending, blendSrc: OneFactor, blendDst: OneMinusSrcAlphaFactor }), mesh = new Mesh(g, m); mesh.frustumCulled = false; mesh.renderOrder = 6; mesh.userData.bare = true; let k = 0;
  return { mesh, begin() { k = 0; }, one(from, to, wide, tint, much, form = 0) { if (k >= most || much <= 0.004) return; sets[0].array.set([...from, wide], k * 4); sets[1].array.set([...(to || from), form], k * 4); sets[2].array.set([...tint, much], k * 4); k += 1; }, end() { g.instanceCount = k; mesh.visible = k > 0; for (const a of sets) { a.clearUpdateRanges(); a.addUpdateRange(0, k * 4); a.needsUpdate = true; } }, dispose() { g.dispose(); m.dispose(); } };
};

export const createDefences = (paint, shapes) => {
  const group = new Group(), many = Object.fromEntries(Object.keys(SHAPES).map((key) => [key, createMany(paint, shapes[key], { petal: 252, lens: 36, post: 8, lance: 14, warden: 40, wing: 120 }[key], WIDE[key])])), glare = createGlare(paint, 420); for (const one of Object.values(many)) group.add(one.group); group.add(glare.mesh);
  const ball = new IcosahedronGeometry(1, 40), skin = new BufferGeometry(); skin.setAttribute("position", ball.attributes.position); const hits = Array.from({ length: 8 }, () => new Vector4(0, 1, 0, -1)), cover = new RawShaderMaterial({ glslVersion: GLSL3, uniforms: { ...paint.all, high: { value: SHIELD }, hits: { value: hits } }, vertexShader: SHIELD_VERTEX, fragmentShader: SHIELD_FRAGMENT, transparent: true, depthWrite: false, side: DoubleSide, forceSinglePass: true, blending: CustomBlending, blendSrc: OneFactor, blendDst: OneMinusSrcAlphaFactor }), shield = new Mesh(skin, cover); shield.frustumCulled = false; shield.renderOrder = 5; shield.visible = false; shield.userData.bare = true; group.add(shield);
  // The 28 cannons: where each stands, and the frame it opens in (its own y goes out of the ring's face).
  const cannons = PLAN.filter(({ kind }) => kind === "light").flatMap(({ n, a }) => [1, -1].map((s) => { const f = frameOf(a), y = f.y.map((v) => v * s), x = f.x.map((v) => v * s); return { n, s, f: { x, y, z: f.z }, foot: add(pointOf(a), y, 13.7 * UNIT) }; }));
  const gates = PLAN.filter(({ kind }) => kind === "gate").map(({ n, a }) => ({ n, a, at: pointOf(a), f: frameOf(a) })), posts = POSTS.map(({ a, up, out }) => { const at = pointOf(a, out, up); return { at, rows: rowsOf(facing(at, frameOf(a).y), at, UNIT) }; });
  let does = {}; const petals = Array.from({ length: 7 }, (_, k) => (k / 7) * TURN);
  /** Where one of a fleet is: `f` its fleet, `one` its place in ORDER. Each fleet goes slowly round, on its own height. */
  const shipAt = (f, one, seconds) => { const { a, up, out, lead } = FLEETS[f], [look, right, high, back] = one, way = a + lead * seconds * 0.0016 - (lead * back) / out, { x, y } = frameOf(way), ahead = x.map((v) => v * lead), side = cross(ahead, y), sway = 1.4 * Math.sin(seconds * 0.21 + right + f), at = add(add(pointOf(way, out, up), side, right), y, high + sway); return { look, at, frame: facing(ahead, y) }; };
  return {
    group, cannons, gates, posts: posts.map(({ at }) => at), fleetAt: (f, seconds) => ORDER.map((one) => { const it = shipAt(f, one, seconds), { long, size } = SHIPS_OF_WAR[it.look]; return { ...it, r: long * WAR * size * 0.3 }; }),
    /** What there is to see, till it is told anew: { cannons: { number: as `cannon` below takes it }, seas: [the same, with { at, up } in mil], fleets: how many lie there, open: [numbers of cannons], much: how far (0 to 1), fire: [[cannon or point, point]], light: [[point, point, much]] (a beam that does no harm), hits: [[way, seconds since]], gates: { number: how far open }, ships: [{ look, at, ahead, up }] }. */
    act(what) { does = what || {}; },
    set({ seconds, far, eye }) {
      for (const one of Object.values(many)) one.begin(); glare.begin();
      const light = [0.5, 0, 0, 0];
      // One cannon, `k` times as large as those of the ring: `it` { foot, f, shut (where its petals lie at rest, kept) }, `now`: { open: 0 to 1, aim: a point it looks at, mark: the point its thin line of gold goes to, fire: the point its beam stands on, ends: how far the light of that reaches there, much: how bright it still is, broken }.
      const cannon = (it, now, k, n) => {
        const size = k * UNIT, away = far(it.foot), { open = 0, broken = false, mark = null, fire = null } = now, aims = fire || mark || now.aim; if (away < 0 && !fire && !mark) return; const o = broken ? 1 : soft(open);
        // (Open, a petal leans out about its foot, and the crystal rises and turns to what it aims at. Broken, they hang as they fell, burnt, round nothing.)
        if (o === 0 && it.shut) for (const rows of it.shut) many.petal.put(rows, SHUT, away); else { const all = petals.map((turn, q) => { const c = Math.cos(turn), s = Math.sin(turn), out = add(it.f.x.map((v) => v * s), it.f.z, c), side = add(it.f.x.map((v) => v * c), it.f.z, -s), lean = broken ? 0.5 + 1.5 * hash(n, q, 31) : 1.18 * o, C = Math.cos(lean), S = Math.sin(lean), y = add(it.f.y.map((v) => v * C), out, S), z = add(out.map((v) => v * C), it.f.y, -S), hinge = add(it.foot, out, 7.4 * size); const rows = rowsOf({ x: side, y, z }, add(hinge, z, -7.4 * size), size * (broken && hash(n, q, 32) < 0.3 ? 0.55 : 1)); many.petal.put(rows, [0.3, broken ? 0 : o * 0.5, broken ? 1 : 0, 0], away); return rows; }); if (o === 0) it.shut = all; }
        if (broken) { const ember = 0.5 + 0.5 * Math.sin(seconds * 2.3 + n) * Math.sin(seconds * 5.1 + n * 2); glare.one(add(it.foot, it.f.y, 2 * size), null, 7 * k, WARM, 0.10 + 0.10 * ember); return; }
        const rise = add(it.foot, it.f.y, (0.6 + 7 * o) * size); let f = it.f; if (aims) { const want = unit(less(aims, rise)), y = unit(add(it.f.y.map((v) => v * (1 - o)), want, o)), x = unit(cross(y, it.f.z)); f = { x, y, z: cross(x, y) }; } const large = (0.60 + 0.34 * o) * size; many.lens.put(rowsOf(f, rise, large), [0.6, o, 0, 0], away);
        const mouth = add(rise, f.y, 18.5 * large); if (o > 0.05) glare.one(mouth, null, 11 * o * size, GLOW, 0.6 * o, 2); else glare.one(add(it.foot, it.f.y, 19 * size), null, 5 * k, GLOW, 0.28);
        if (mark && !fire) { glare.one(mouth, mark, 0.4, GOLDEN, 0.55, 1); glare.one(mark, null, 0.7, GOLDEN, 0.3, 2); }
        if (fire && o > 0.9) { const beat = (0.9 + 0.1 * Math.sin(seconds * 40 + n)) * (now.much ?? 1); const ends = now.ends ?? 60, near = now.ends ? 0.2 : 1; glare.one(mouth, fire, 9 * k * near, GLOW, beat * (0.4 + 0.6 * near), 1); glare.one(mouth, null, 26 * k * (0.3 + 0.7 * near), GLOW, beat * 0.8 * near, 2); glare.one(fire, null, ends * k, WARM, beat, 2); glare.one(fire, null, 1.5 * ends * k, GLOW, 0.7 * beat); }
      };
      cannons.forEach((it, n) => { const point = does.fire?.find(([who]) => who === n)?.[1] || null; cannon(it, does.cannons?.[n] || (does.open?.includes(n) || point ? { open: does.much ?? 1, fire: point } : NOTHING), 1, n); });
      for (const [n, one] of (does.seas || []).entries()) { const y = unit(one.up), x = unit(cross(Math.abs(y[1]) < 0.9 ? [0, 1, 0] : [1, 0, 0], y)); cannon({ foot: add(one.at, y, (-6 + 5 * Math.min(1, one.open || 0)) * SEA), f: { x, y, z: cross(x, y) } }, one, SEA, 40 + n); }
      for (const [from, to] of does.fire || []) if (Array.isArray(from)) { glare.one(from, to, 6, GLOW, 1, 1); glare.one(from, null, 14, GLOW, 0.9, 2); glare.one(to, null, 34, WARM, 0.9, 2); }
      for (const [from, to, much = 1] of does.light || []) { glare.one(from, to, 0.9, GLOW, 0.45 * much, 1); glare.one(from, null, 6, GLOW, 0.8 * much, 2); glare.one(to, null, 3.5, GLOW, 0.35 * much); }
      for (const { at, rows } of posts) { many.post.put(rows, light, far(at)); glare.one(at, null, 15, GLOW, 0.34 + 0.08 * Math.sin(seconds * 0.8 + at[0])); }
      const put = (look, at, frame, burn = 1) => { const { long, size } = SHIPS_OF_WAR[look], W = WAR * size, stern = add(at, frame.z, long * 0.42 * W); many[look].put(rowsOf(frame, at, W), light, far(at, 40)); glare.one(stern, null, long * W * 0.26 * burn, GLOW, 0.75 * burn); };
      FLEETS.forEach((_, f) => { if (f >= (does.fleets ?? FLEETS.length)) return; for (const one of ORDER) { const it = shipAt(f, one, seconds); put(it.look, it.at, it.frame); } }); for (const { look, at, ahead, up } of does.ships || []) put(look, at, facing(ahead, up), 1.5);
      // (The gates at rest: every 48 seconds one of the seven opens and three small ships of the watch come out of its light, and go along the ring to the next gate, where they are gone again.)
      const EVERY = 48, now = Math.floor(seconds / EVERY), t = seconds - now * EVERY, own = Math.floor(hash(now, 3, 11) * gates.length) % gates.length;
      gates.forEach(({ at, f, a }, n) => {
        const opens = Math.max(does.gates?.[n] || 0, n === own ? soft(t / 2.5) * soft((9 - t) / 3) : 0, n === (own + 1) % gates.length ? soft((t - EVERY + 9) / 2.5) * soft((EVERY - t) / 2) : 0); if (opens > 0.01) { glare.one(at, f.x, (GATE - 4.6) * UNIT, GLOW, opens, 3); }
        if (n === own && t > 3.5 && t < EVERY - 1.6) { const long = TURN / gates.length, go = Math.min(1, (t - 3.5) / (EVERY - 5.1)), k = go < 0.12 ? (go * go) / 0.24 : go - 0.06; for (let q = 0; q < 3; q += 1) { const w = a + (long * k) / 0.94 - (q ? 0.010 : 0), rise = 30 + 16 * Math.sin(Math.PI * Math.min(1, go)), g = frameOf(w), spot = add(pointOf(w, OUT + (q - 1) * 13, rise), g.y, q === 1 ? 4 : 0); put("wing", spot, facing(g.x, g.y), 1.2); } }
      });
      // (A breath of light round what shines on the ring itself: over the crowns.)
      for (const { kind, a } of PLAN) if (kind === "crown") for (const s of [1, -1]) glare.one(pointOf(a, OUT, s * 51 * UNIT), null, 19, GLOW, 0.36);
      const struck = does.hits || []; hits.forEach((one, k) => { const hit = struck[k]; if (hit) one.set(...unit(hit[0]), hit[1]); else one.w = -1; }); shield.visible = struck.length > 0; struck.forEach(([way, age]) => { if (age >= 0.5) return; const p = unit(way).map((v) => v * SHIELD), off = Math.hypot(p[0] - eye.x, p[1] - eye.y, p[2] - eye.z); glare.one(p, null, Math.min(44, off * 0.12), WARM, (1 - age * 2) * Math.min(1, off / 150), 2); });
    },
    end() { for (const one of Object.values(many)) one.end(); glare.end(); },
    dispose() { for (const one of Object.values(many)) one.dispose(); glare.dispose(); ball.dispose(); skin.dispose(); cover.dispose(); },
  };
};
