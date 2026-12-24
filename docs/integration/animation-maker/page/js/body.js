// One person: from where their parts are to where every bone is. All of it in metres: x along the wall, y up, z towards whoever is looking.
// A pose is { x, y } of the hips, `yaw` (90 faces right, -90 left), `lean` (the whole trunk, forward is more), `bend` (how curled the back is),
// `nod` (the head, down is more), and four limbs, handL, handR, footL and footR: { x, y, z, o }, where the wrist or ankle is and how far out
// the elbow or knee points.
import { BONES, HER, HIM } from "./people.js";
import { across, add, back, between, clamp, cross, deg, dot, frames, len, mix, mul, norm, rad, soft, spin, sub, swing, then, turn } from "./math.js";

export const SHAPES = [["height", "Height", .85, 1.15], ["legs", "Legs", .8, 1.3], ["body", "Body", .85, 1.2], ["arms", "Arms", .8, 1.3], ["neck", "Neck", .8, 1.5], ["shoulders", "Shoulders", .8, 1.35], ["waist", "Waist", .75, 1.5], ["hips", "Hips", .8, 1.4], ["weight", "Weight", 0, 2], ["bust", "Bust", 0, 2], ["bum", "Bum", 0, 2]];
// (Him has no bust slider.)
export const shapesOf = (who) => SHAPES.filter(([key]) => who === "her" || key !== "bust");
export const PLAIN = Object.freeze(Object.fromEntries(SHAPES.map(([key]) => [key, 1])));
// What each of them can put on. Whatever they take off, there is a T-shirt and shorts.
export const WARDROBE = { him: { top: [["jacket", "Jacket"], ["shirt", "Shirt"], ["tee", "T-shirt"]], legs: [["jeans", "Jeans"], ["shorts", "Shorts"]], shoes: [[false, "Barefoot"], [true, "Shoes"]], hair: [["short", "Short"], ["swept", "Swept"], ["messy", "Messy"], ["afro", "Afro"], ["none", "None"]] }, her: { top: [["shirt", "Shirt"], ["tee", "T-shirt"]], legs: [["jeans", "Jeans"], ["skirt", "Skirt"], ["shorts", "Shorts"]], shoes: [[false, "Barefoot"], [true, "Shoes"]], hair: [["ponytail", "Ponytail"], ["long", "Long"], ["bob", "Bob"], ["braid", "Braid"], ["pixie", "Pixie"], ["none", "None"]] } };
export const DRESSED = Object.freeze({ him: { top: "jacket", legs: "jeans", shoes: false, hair: "short" }, her: { top: "shirt", legs: "jeans", shoes: false, hair: "ponytail" } });
const N = Object.fromEntries(BONES.map((name, i) => [name, i])), SIDES = ["L", "R"];
const ALONG = ["spine05", "spine04", "spine03", "spine02", "spine01"], SHARE = [.12, .30, .52, .78, 1], NECK = ["neck01", "neck02", "neck03", "head"], NODS = [.25, .5, .75, 1], ROLLS = [.5, .8, 1, 1.2];
export const LIMBS = ["handL", "handR", "footL", "footR"], PARTS = ["head", "face", "chest", "hips", "elbowL", "elbowR", "handL", "handR", "kneeL", "kneeR", "footL", "footR"];

const build = (who) => {
  const data = who === "him" ? HIM : HER, J = data.joints, at = (name) => J[N[name]], E = data.ends, rest = { who, data, J, hip: mul(add(at("upperleg01.L"), at("upperleg01.R")), .5), nose: E.nose, top: E.head, side: {} };
  for (const s of SIDES) {
    const sh = at(`upperarm01.${s}`), el = at(`lowerarm01.${s}`), wr = at(`wrist.${s}`), kn = at(`finger3-1.${s}`), hp = at(`upperleg01.${s}`), ke = at(`lowerleg01.${s}`), an = at(`foot.${s}`), toe = E[`toe.${s}`], ball = at(`toe.${s}`), out = [s === "L" ? 1 : -1, 0, 0];
    const u = norm(sub(wr, sh)), h = norm(across(sub(el, sh), u)), lu = norm(sub(an, hp)), lh = norm(across([0, 0, 1], lu));
    const i = at(`finger2-1.${s}`), p = at(`finger5-1.${s}`); let palm = norm(cross(sub(i, wr), sub(p, wr))); if (dot(palm, [-out[0], -1, 0]) < 0) palm = mul(palm, -1); const hd = norm(sub(kn, wr)); palm = norm(across(palm, hd));
    rest.side[s] = { sh, el, wr, hp, ke, an, ball, toe, out, up: norm(sub(el, sh)), fore: norm(sub(wr, el)), elbow: mul(cross(u, h), -1), thigh: norm(sub(ke, hp)), shin: norm(sub(an, ke)), knee: mul(cross(lu, lh), -1), hand: hd, handLong: len(sub(kn, wr)), palm, foot: norm(sub(ball, an)), curl: norm(cross(hd, palm)) };
  }
  rest.morphs = data.morphs; return rest;
};
export const REST = { him: build("him"), her: build("her") };

// Heavier or lighter, more or less of each: which of the ready-made changes, and how much of them.
export const morphsOf = (who, k = PLAIN) => [["weight", "fat", "thin"], ["bust", "bust", "small"], ["bum", "bum", "flat"]].flatMap(([key, more, less]) => { const v = (k[key] ?? 1) - 1, name = v > 0 ? more : less; return Math.abs(v) > .004 && REST[who].morphs[name] ? [[name, Math.min(1, Math.abs(v))]] : []; });
// What that does to where the joints are, and to how far round they are: at the hips, the waist and the shoulders, front to back (`deep`),
// how far forward the middle of that is (`off`), and side to side (`wide`).
const built = { him: new Map(), her: new Map() };
const figure = (who, k) => { const list = morphsOf(who, k), key = list.map(([n, v]) => n + v.toFixed(3)).join(); let was = built[who].get(key); if (!was) { const R = REST[who], g = { deep: [0, 0, 0], off: [0, 0, 0], wide: [0, 0, 0], leg: 0, arm: 0 }; let J = R.J; for (const [name, v] of list) { const m = R.morphs[name]; J = J.map((p, i) => add(p, mul(m.J[i], v))); m.girth.forEach(([front, rear, side], i) => { g.deep[i] += (front + rear) / 2 * v; g.off[i] += (front - rear) / 2 * v; g.wide[i] += side * v; }); g.leg += m.leg * v; g.arm += m.arm * v; } was = { J, g }; if (built[who].size > 60) built[who].clear(); built[who].set(key, was); } return was; };

// How long and how wide each bone is, for a shape: numbers along x, y and z for the trunk; along and across for a limb.
const scaled = (k) => { const h = k.height, mid = (a) => (1 + a) / 2; return { trunk: { root: [k.hips * h, k.body * h, mid(k.hips) * h], spine05: [mix(k.hips, k.waist, .6) * h, k.body * h, mid(k.waist) * h], spine04: [k.waist * h, k.body * h, mid(k.waist) * h], spine03: [mix(k.waist, k.shoulders, .4) * h, k.body * h, mid(k.waist) * h], spine02: [mix(1, k.shoulders, .7) * h, k.body * h, h], spine01: [k.shoulders * h, k.body * h, h] }, neck: [h, k.neck * h, h], arm: [k.arms * h, h * mix(1, k.arms, .2)], leg: [k.legs * h, h * mix(1, k.hips, .35)], all: h }; };
const grow = (v, s) => [v[0] * s[0], v[1] * s[1], v[2] * s[2]], stretch = (v, d, [l, w]) => add(mul(v, w), mul(d, dot(v, d) * (l - w)));

// Two bones from `S` towards `T`, the joint between them pushed out towards `hint`.
const joint = (S, T, a, b, hint) => { const v = sub(T, S), l = clamp(len(v), Math.abs(a - b) + .012, (a + b) * .9985), u = norm(v), h = norm(across(hint, u)), c = clamp((a * a + l * l - b * b) / (2 * a * l), -1, 1), s = Math.sqrt(1 - c * c); return { mid: add(S, add(mul(u, a * c), mul(h, a * s))), end: add(S, mul(u, l)), u, h, n: mul(cross(u, h), -1), reach: len(v) / (a + b) }; };

// The same, but an elbow or a knee that would go into the bed swings round until it is on top of it.
const above = (S, T, a, b, way, o, low, turns = 22, ways = [1, -1]) => { const first = joint(S, T, a, b, way(o)); if (first.mid[1] >= low) return first; let best = first, from = o, to = null; for (let k = 1; k <= turns && to === null; k += 1) for (const s of ways) { const at = o + s * k * .14, j = joint(S, T, a, b, way(at)); if (j.mid[1] > best.mid[1]) best = j; if (j.mid[1] >= low) { from = at - s * .14; to = at; break; } } if (to === null) return best; for (let i = 0; i < 6; i += 1) { const m = (from + to) / 2; if (joint(S, T, a, b, way(m)).mid[1] >= low) to = m; else from = m; } return joint(S, T, a, b, way(to)); };

// Where the elbow or knee of a limb would be, with its end at `goal` and swung out by `o`.
export const bend = (m, goal, o, leg) => { const u = norm(sub(goal, m.from)), c = Math.cos(rad(o)) * (leg ? -1 : 1), s = Math.sin(rad(o)); return joint(m.from, goal, m.a, m.b, add(mul(cross(m.left, u), c), mul(m.out, s))).mid; };

// Every bone's turn and place. `hold`: what a hand is resting on, { handL: { to: [x,y,z], palm: [x,y,z] } }, once it is known.
export const solve = (who, pose, shape = PLAIN, hold = {}) => {
  const R = REST[who], { J: JE, g: girth } = figure(who, shape), hipMid = mul(add(JE[N["upperleg01.L"]], JE[N["upperleg01.R"]]), .5), K = scaled(shape), Q = [], P = [], S = [], Y = turn([0, 1, 0], rad(pose.yaw)), pitch = (d) => then(Y, turn([1, 0, 0], rad(d))), left = spin(Y, [1, 0, 0]);
  const put = (name, q, p, s) => { const i = N[name]; Q[i] = q; P[i] = p; S[i] = s; return i; }, from = (parent, name, s = S[N[parent]]) => add(P[N[parent]], spin(Q[N[parent]], s.length === 3 ? grow(sub(JE[N[name]], JE[N[parent]]), s) : sub(JE[N[name]], JE[N[parent]])));
  const base = pitch(pose.lean), H = [pose.x, pose.y, pose.z || 0]; put("root", base, add(H, spin(base, grow(sub(JE[0], hipMid), K.trunk.root))), K.trunk.root);
  let up = "root"; ALONG.forEach((name, i) => { const p = from(up, name); put(name, pitch(pose.lean + pose.bend * SHARE[i]), p, K.trunk[name]); up = name; });
  const chest = Q[N.spine01], high = pose.lean + pose.bend; const roll = pose.tilt || 0; NECK.forEach((name, i) => { const p = from(up, name), q = pitch(high + pose.nod * NODS[i]); put(name, roll ? then(q, turn([0, 0, 1], rad(roll * ROLLS[i]))) : q, p, name === "head" ? [K.all, K.all, K.all] : K.neck); up = name; });
  const head = N.head, inHead = (p) => add(P[head], spin(Q[head], mul(sub(p, R.J[head]), K.all))), dots = { hips: H, chest: mul(add(P[N.spine01], P[N["neck01"]]), .5), face: inHead(R.nose), head: inHead([0, (R.top[1] + R.J[head][1]) / 2 + .01, R.J[head][2] - .01]) }, limbs = {};
  for (const s of SIDES) {
    const r = R.side[s], arm = pose[`hand${s}`], leg = pose[`foot${s}`], out = mul(left, s === "L" ? 1 : -1), name = (n) => `${n}.${s}`, held = hold[`hand${s}`], to = held ? held.to : [arm.x, arm.y, arm.z];
    // The shoulder goes up and forward with the arm.
    const c0 = from("spine01", name("clavicle")), rough = add(c0, spin(chest, grow(sub(JE[N[name("upperarm01")]], JE[N[name("clavicle")]]), S[N.spine01]))), aim = spin(back(chest), norm(sub(to, rough))), lift = clamp((deg(Math.acos(clamp(-aim[1], -1, 1))) - 55) / 125, 0, 1) * 26, fwd = clamp(aim[2], -.4, 1) * 9, sg = s === "L" ? 1 : -1;
    const cl = then(chest, then(turn([0, 0, 1], rad(lift * sg)), turn([0, 1, 0], rad(-fwd * sg)))); put(name("clavicle"), cl, c0, S[N.spine01]);
    const shAt = from(name("clavicle"), name("shoulder01")), shoulder = from(name("clavicle"), name("upperarm01")), a = len(sub(r.el, r.sh)) * K.arm[0], b = len(sub(r.wr, r.el)) * K.arm[0];
    const straight = norm(sub(to, shoulder)), swingOut = rad(arm.o ?? 22), A = above(shoulder, to, a, b, (o) => add(mul(cross(left, straight), Math.cos(o)), mul(out, Math.sin(o))), swingOut, .045);
    const du = norm(sub(A.mid, shoulder)), df = norm(sub(A.end, A.mid)), qu = frames(r.up, r.elbow, du, A.n), qf = frames(r.fore, r.elbow, df, A.n), easy = then(swing(spin(cl, r.up), du), cl);
    put(name("shoulder01"), between(cl, easy, .35), shAt, S[N.spine01]); put(name("upperarm01"), between(easy, qu, .45), shoulder, K.arm); P[N[name("upperarm02")]] = add(shoulder, mul(du, len(sub(R.J[N[name("upperarm02")]], r.sh)) * K.arm[0])); Q[N[name("upperarm02")]] = between(easy, qu, .85); S[N[name("upperarm02")]] = K.arm;
    // The palm: flat on what it rests on, or on the bed; otherwise as it hangs.
    const sure = held ? held.share ?? 1 : 0, near = soft((.13 - A.end[1]) / .08), low = held ? near * (1 - sure) : near, firm = Math.max(sure, low), palm = held ? norm(add(mul(held.palm, sure + 1e-4), mul([0, -1, 0], low))) : low > .01 ? [0, -1, 0] : null, hang = spin(qf, r.palm); let twist = 0, give = 0, push = null;
    if (palm) { const x = across(palm, df), y = across(hang, df), k = Math.min(1, len(x) * 1.6) * firm; if (len(x) > .05) { const w = Math.atan2(dot(cross(norm(y), norm(x)), df), dot(norm(y), norm(x))); twist = clamp(w, -1.9, 1.9) * k * (1 - soft((Math.abs(w) - 1.1) / 1.7)); } push = palm; give = firm; }
    const qt = then(turn(df, twist), qf), handDir = spin(qt, r.hand); let qh = qt; if (push) { const flat = norm(across(handDir, push)), q = swing(handDir, flat), ang = 2 * Math.acos(clamp(Math.abs(q[3]), 0, 1)); qh = then(between([0, 0, 0, 1], q, give * Math.min(1, 1.15 / Math.max(ang, .001))), qt); }
    put(name("lowerarm01"), qf, A.mid, K.arm); put(name("lowerarm02"), then(turn(df, twist * .6), qf), add(A.mid, mul(df, len(sub(R.J[N[name("lowerarm02")]], r.el)) * K.arm[0])), K.arm); const wristAt = A.end; put(name("wrist"), qh, wristAt, [K.all, K.all, K.all]);
    const curl = mix(mix(19, 4, low), 7, sure); for (let f = 1; f <= 5; f += 1) for (let j = 1; j <= 3; j += 1) { const bone = name(`finger${f}-${j}`), p = from(j === 1 ? name("wrist") : name(`finger${f}-${j - 1}`), bone, [K.all, K.all, K.all]); put(bone, then(qh, turn(r.curl, rad((f === 1 ? .35 : .75 + f * .09) * curl * j))), p, [K.all, K.all, K.all]); }
    const handAt = add(wristAt, mul(spin(qh, r.hand), r.handLong * .8 * K.all));
    // The leg, and the foot: flat when it stands, toes on the bed when it kneels, loose when it lies.
    const hipAt = from("root", name("upperleg01")), la = len(sub(r.ke, r.hp)) * K.leg[0], lb = len(sub(r.an, r.ke)) * K.leg[0], goal = [leg.x, leg.y, leg.z], lu = norm(sub(goal, hipAt)), lo = rad(leg.o ?? 6), G = above(hipAt, goal, la, lb, (o) => add(mul(cross(left, lu), -Math.cos(o)), mul(out, Math.sin(o))), lo, .055, 9, [1]);
    const dt = norm(sub(G.mid, hipAt)), ds = norm(sub(G.end, G.mid)), qThigh = frames(r.thigh, r.knee, dt, G.n), qShin = frames(r.shin, r.knee, ds, G.n), loose = then(swing(spin(base, r.thigh), dt), base);
    put(name("upperleg01"), between(loose, qThigh, .5), hipAt, K.leg); put(name("upperleg02"), between(loose, qThigh, .9), add(hipAt, mul(dt, len(sub(R.J[N[name("upperleg02")]], r.hp)) * K.leg[0])), K.leg); put(name("lowerleg01"), qShin, G.mid, K.leg); put(name("lowerleg02"), qShin, add(G.mid, mul(ds, len(sub(R.J[N[name("lowerleg02")]], r.ke)) * K.leg[0])), K.leg);
    const stand = r.an[1] * K.all, axis = G.n, bears = soft((stand + .09 - G.end[1]) / .07) * soft((-ds[1] - .25) / .4), relaxed = mix(rad(26), 0, bears) ; let best = null; const heel = sub([r.an[0], .012, r.an[2] - .055], r.an), tip = sub(r.toe, r.an), ball = sub([r.ball[0], .012, r.ball[2]], r.an);
    for (let k = -30; k <= 74; k += 4) { const q = then(turn(axis, -rad(k)), qShin), low1 = Math.min(...[heel, tip, ball].map((v) => G.end[1] + spin(q, mul(v, K.all))[1])), slope = spin(q, r.foot)[1] - r.foot[1], cost = Math.max(0, .004 - low1) ** 2 * 900 + (rad(k) - relaxed) ** 2 * .05 + slope ** 2 * bears * .9; if (!best || cost < best.cost) best = { cost, q, k }; }
    const qFoot = best.q; put(name("foot"), qFoot, G.end, [K.all, K.all, K.all]); const toeAt = from(name("foot"), name("toe")), down = -spin(qFoot, r.foot)[1] + r.foot[1] * -1, bendUp = toeAt[1] < .06 ? clamp(Math.asin(clamp(-spin(qFoot, r.foot)[1], -1, 1)) + Math.asin(r.foot[1]), 0, .9) : 0; put(name("toe"), then(turn(axis, bendUp), qFoot), toeAt, [K.all, K.all, K.all]); void down;
    dots[`elbow${s}`] = A.mid; dots[`hand${s}`] = handAt; dots[`knee${s}`] = G.mid; dots[`foot${s}`] = G.end;
    limbs[`hand${s}`] = { from: shoulder, mid: A.mid, end: A.end, a, b, reach: A.reach, out, left }; limbs[`foot${s}`] = { from: hipAt, mid: G.mid, end: G.end, a: la, b: lb, reach: G.reach, out, left };
  }
  return { who, pose, shape, girth, top: R.top[1], skull: R.J[head][2] - .012, Q, P, S, dots, limbs, K, chest, inHead, lips: inHead(add(R.nose, [0, -.042, -.022])), stand: { L: R.side.L.an[1] * K.all, R: R.side.R.an[1] * K.all } };
};

// The hair at her back swings a little behind her: `tail` is how far, in turns about her side.
export const finish = (f, tail = null) => { const head = N.head, R = REST[f.who]; let q = f.Q[head]; for (const [i, name] of ["tail1", "tail2"].entries()) { const n = N[name], up = i ? N.tail1 : head; f.P[n] = add(f.P[up], spin(f.Q[up], mul(sub(R.J[n], R.J[up]), f.K.all))); q = tail ? tail[i] : q; f.Q[n] = q; f.S[n] = [f.K.all, f.K.all, f.K.all]; } return f; };

// One bone as the numbers the drawing wants: three rows of four. And all of them.
export const matrixOf = (f, i) => { const R = REST[f.who], q = f.Q[i], s = f.S[i], j = R.J[i], name = BONES[i]; let cols;
  if (s.length === 3) cols = [[s[0], 0, 0], [0, s[1], 0], [0, 0, s[2]]]; else { const r = R.side[name.slice(-1)], d = name.startsWith("upperarm") ? r.up : name.startsWith("lowerarm") ? r.fore : name.startsWith("upperleg") ? r.thigh : r.shin; cols = [[1, 0, 0], [0, 1, 0], [0, 0, 1]].map((e) => stretch(e, d, s)); }
  cols = cols.map((c) => spin(q, c)); const t = sub(f.P[i], add(add(mul(cols[0], j[0]), mul(cols[1], j[1])), mul(cols[2], j[2]))); return [0, 1, 2].flatMap((r) => [cols[0][r], cols[1][r], cols[2][r], t[r]]); };
export const matrices = (f, to = new Float32Array(256 * 12)) => { for (let i = 0; i < BONES.length; i += 1) to.set(matrixOf(f, i), i * 12); return to; };
