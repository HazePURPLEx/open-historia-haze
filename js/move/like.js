// A pose that stands as they are seen to stand: what somebody else's bones show, put back into the numbers of a pose, so that it can be changed like any other.
//   seenNow(people) -> how each of their bones is now, in the room      likeSeen(tools, pose, seen) -> { pose, off }
// The backs, necks and heads are found first. Then the pose is worked out as it always is, and what comes out different is taken off what is asked, a few times over.
// A hand stays joined to what it held if that brings it where it was seen; if not, it is let go of and simply lies there. `off`: how far it still is: { heads, turned, hands }.
import { RAD, add, clamp, dist, dot, norm, put, qput, sub, v3 } from "./math.js";
import { ARM, BONES, CL, CS, CT, ELB, FING, HANDS, HX, HY, HZ, LEAN, N, NK, NN, NT, ROLL, SIDES, TILT, TRUNK, YAW } from "./rig.js";
const WHO = ["him", "her"], SHAPES = ["relaxed", "flat", "curled", "hold", "clasp", "wrap", "cup"], HEADS = /^(kiss|kisscheek|kissbrow|brows|cheeks|headshoulder|headchest)$/, MOST = { [LEAN]: 108, [CT]: 54, [CL]: 39, [CS]: 39, [NT]: 86, [NN]: 56, [NK]: 44, [TILT]: 39 };

/** Where every bone is, and how it is turned. */
export const seenNow = (people) => Object.fromEntries(WHO.map((w) => { const p = people[w]; p.root.updateMatrixWorld(true); const out = { P: [], Q: [] }; for (const n of BONES) { const b = p.bones[n], m = b.matrixWorld.elements, q = b.getWorldQuaternion(b.quaternion.clone()); out.P.push(v3(m[12], m[13], m[14])); out.Q.push(Float64Array.of(q.x, q.y, q.z, q.w)); } return [w, out]; }));

const turned = (o, q, v) => { const [x, y, z, w] = q, a = 2 * (y * v[2] - z * v[1]), b = 2 * (z * v[0] - x * v[2]), c = 2 * (x * v[1] - y * v[0]); o[0] = v[0] + w * a + y * c - z * b; o[1] = v[1] + w * b + z * a - x * c; o[2] = v[2] + w * c + x * b - y * a; return o; };
const between = (p, q) => 2 * Math.acos(Math.min(1, Math.abs(p[0] * q[0] + p[1] * q[1] + p[2] * q[2] + p[3] * q[3]))), around = (a) => a - 2 * Math.PI * Math.round(a / (2 * Math.PI));
// What of the trunk is looked at: [bone, a place on it, how much it matters]. The face most of all.
const POINTS = [["root", [0, 0, 0], 1], ["root", [.1, 0, 0], .6], ["root", [0, 0, .1], .6], ["spine03", [0, 0, 0], .6], ["spine01", [0, 0, 0], 1], ["spine01", [.12, 0, 0], .8], ["spine01", [0, 0, .12], .6], ["neck02", [0, 0, 0], .8], ["head", [0, 0, 0], 3], ["head", [0, -.03, .11], 6], ["head", [.06, .05, .08], 5], ["head", [0, .14, 0], 4]].map(([b, at, w]) => [N[b], v3(...at), w]);
const spots = (P, Q, out) => { const t = v3(); POINTS.forEach(([b, at, w], i) => { turned(t, Q[b], at); for (let c = 0; c < 3; c += 1) out[i * 3 + c] = (P[b][c] + t[c]) * w; }); return out; };
// The thirteen numbers of a trunk that bring those places where they were seen: by least squares, from how it was laid.
const trunkLike = (B, x, seen) => {
  const n = POINTS.length * 3, goal = spots(seen.P, seen.Q, new Float64Array(n)), now = new Float64Array(n), moved = new Float64Array(n), J = Array.from({ length: TRUNK }, () => new Float64Array(n)); let damp = 1e-3; const cost = () => { B.trunk(x); spots(B.P, B.Q, now); let s = 0; for (let i = 0; i < n; i += 1) s += (goal[i] - now[i]) ** 2; for (const j of [CT, CL, CS, TILT, ROLL]) s += (x[j] - first[j]) ** 2 * 2e-4; return s; }, first = x.slice(0, TRUNK); let was = cost();
  for (let k = 0; k < 40; k += 1) {
    const base = now.slice(); for (let j = 0; j < TRUNK; j += 1) { const e = 1e-4, o = x[j]; x[j] = o + e; B.trunk(x); spots(B.P, B.Q, moved); x[j] = o; for (let i = 0; i < n; i += 1) J[j][i] = (moved[i] - base[i]) / e; }
    const A = J.map((a, j) => [...J.map((b) => { let s = 0; for (let i = 0; i < n; i += 1) s += a[i] * b[i]; return s; }), a.reduce((s, v, i) => s + v * (goal[i] - base[i]), 0) - ([CT, CL, CS, TILT, ROLL].includes(j) ? (x[j] - first[j]) * 2e-4 : 0)]); A.forEach((r, j) => { r[j] = r[j] * (1 + damp) + ([CT, CL, CS, TILT, ROLL].includes(j) ? 2e-4 : 1e-9); });
    for (let i = 0; i < TRUNK; i += 1) { let p = i; for (let r = i + 1; r < TRUNK; r += 1) if (Math.abs(A[r][i]) > Math.abs(A[p][i])) p = r; [A[i], A[p]] = [A[p], A[i]]; for (let r = i + 1; r < TRUNK; r += 1) { const f = A[r][i] / (A[i][i] || 1e-12); for (let c = i; c <= TRUNK; c += 1) A[r][c] -= f * A[i][c]; } } const d = new Float64Array(TRUNK); for (let i = TRUNK - 1; i >= 0; i -= 1) { let s = A[i][TRUNK]; for (let c = i + 1; c < TRUNK; c += 1) s -= A[i][c] * d[c]; d[i] = s / (A[i][i] || 1e-12); }
    const old = x.slice(0, TRUNK); for (let j = 0; j < TRUNK; j += 1) { x[j] += clamp(d[j], -.5, .5); if (MOST[j]) x[j] = clamp(x[j], -MOST[j] * RAD, MOST[j] * RAD); } const next = cost(); if (next < was) { damp *= .3; if (was - next < 1e-10) break; was = next; } else { x.set(old); was = cost(); damp *= 8; if (damp > 1e4) break; }
  } B.trunk(x); return x;
};

// tools: { pair, take(pose) } take: puts a pose into the pair (its numbers in pair.base) and gives its links back as the pair knows them; give(pose): the other way; show(pose): works it out as it is always shown.
export const likeSeen = ({ pair, take, give, show }, asked, seen, { lying = false } = {}) => {
  const t = v3(), B = pair.b, S = WHO.map((w) => seen[w]), lips = B.map((b, i) => add(v3(), turned(v3(), S[i].Q[N.head], b.mouth.lips), S[i].P[N.head])), kissed = dist(...lips) < .02, wrist = (i, k) => S[i].P[N[`wrist.${SIDES[k]}`]], elbow = (i, k) => S[i].P[N[`lowerarm01.${SIDES[k]}`]];
  take({ ...asked, links: [] }); const like = B.map((b, i) => trunkLike(b, Float64Array.from(pair.base[i]), S[i]));
  // How their fingers are bent: the nearest of the ready ways to hold a hand.
  const held = (b, i, k) => { const F = b.a[k].fingers, up = (j) => (j % 3 ? F[j - 1] : b.a[k].ids[6]), way = F.map((id, j) => { const p = S[i].Q[up(j)], q = S[i].Q[id], [x, y, z, w] = p; return Float64Array.of(w * q[0] - x * q[3] - y * q[2] + z * q[1], w * q[1] + x * q[2] - y * q[3] - z * q[0], w * q[2] - x * q[1] + y * q[0] - z * q[3], w * q[3] + x * q[0] + y * q[1] + z * q[2]); }); let best = "relaxed", least = Infinity; for (const n of SHAPES) { for (let j = 0; j < 5; j += 1) b.x[ARM[k] + FING + j] = HANDS[n][j]; b.arm(k, wrist(i, k)); const c = F.reduce((a, id, j) => a + between(b.L[id], way[j]) ** 2 * (j < 3 ? .3 : 1), 0); if (c < least) { least = c; best = n; } } return best; };
  asked = { ...asked }; B.forEach((b, i) => { const p = asked[WHO[i]] = { ...asked[WHO[i]] }; b.x.set(pair.base[i]); b.x.set(like[i].subarray(0, TRUNK)); b.trunk(); for (let k = 0; k < 2; k += 1) { const h = k ? "handR" : "handL"; p[h] = { ...p[h], shape: held(b, i, k) }; } });
  const swing = (b, k, e) => { const r = b.circle[k]; sub(t, e, r.c); return Math.atan2(dot(t, r.v), dot(t, r.u)); };
  const attempt = (links) => {
    const pose = { ...asked, links }, L = take(pose); B.forEach((b, i) => { pair.base[i].set(like[i].subarray(0, TRUNK)); b.x.set(pair.base[i]); b.trunk(); }); const aim = B.map((_, i) => [0, 1].map((k) => put(v3(), wrist(i, k)))); pair.track = null; pair.feetGive = true; pair.iterations = 8; pair.pull.length = 0;
    const bases = (first) => B.forEach((b, i) => { for (let k = 0; k < 2; k += 1) { b.handBack(pair.base[i], k, aim[i][k]); if (first) { const ids = b.a[k].ids, f = Float64Array.from(b.Q[ids[4]]), w = Float64Array.from(b.Q[ids[6]]); b.arm(k, wrist(i, k)); pair.base[i][ARM[k] + ELB] = swing(b, k, elbow(i, k)); b.arm(k, wrist(i, k), null, 0, pair.base[i][ARM[k] + ELB]); qput(b.Q[ids[6]], S[i].Q[ids[6]]); pair.handTurn(pair.base[i], i, k); qput(b.Q[ids[4]], f); qput(b.Q[ids[6]], w); } } }); bases(true);
    const rounds = lying ? 6 : 14; let kept = null, least = Infinity; for (let n = 0; n < rounds; n += 1) {
      pair.run(L); { const o = far(), c = bad(o); if (c < least) { least = c; kept = pair.base.map((x) => x.slice()); } } if (n === rounds - 1) break; let most = 0; const f = n < 3 ? .9 : .5;
      B.forEach((b, i) => { for (let j = 0; j < TRUNK; j += 1) { let e = like[i][j] - b.x[j]; if (j > HZ) e = around(e); most = Math.max(most, Math.abs(e)); let v = pair.base[i][j] + e * f; if (MOST[j]) v = clamp(v, -MOST[j] * RAD, MOST[j] * RAD); if (j !== HY || e > 0) pair.base[i][j] = v; } for (let k = 0; k < 2; k += 1) { sub(t, wrist(i, k), b.wrist[k]); for (let c = 0; c < 3; c += 1) aim[i][k][c] = clamp(aim[i][k][c] + t[c] * .8, wrist(i, k)[c] - .08, wrist(i, k)[c] + .08); most = Math.max(most, Math.hypot(...t)); const e = around(swing(b, k, elbow(i, k)) - pair.chosen[i][k]); pair.base[i][ARM[k] + ELB] = around(pair.base[i][ARM[k] + ELB] + e * .6); } }); if (most < .003) break; bases(false);
    }
    pair.base.forEach((x, i) => x.set(kept[i])); const made = give(pose); show(made); return { made, off: far() };
  };
  // How far they are from how they were seen: faces in metres, heads in degrees, each hand and elbow in metres.
  const far = () => ({ heads: Math.max(...B.map((b, i) => dist(b.lips, lips[i]))), turned: Math.max(...B.map((b, i) => between(b.Q[N.head], S[i].Q[N.head]) / RAD)), hands: B.map((b, i) => [0, 1].map((k) => Math.max(dist(b.wrist[k], wrist(i, k)), dist(b.elbow[k], elbow(i, k)) * .7, ...(lying ? [2, 3, 4] : []).map((f) => dist(b.P[b.a[k].fingers[f * 3 + 2]], S[i].P[b.a[k].fingers[f * 3 + 2]]) * .7)))) });
  const bad = (o) => o.heads * 10 + o.turned / 40 + o.hands.flat().reduce((a, b) => a + b, 0) * 2;
  let links = asked.links.filter((l) => l.key !== "close" && (!HEADS.test(l.key) || /^head/.test(l.key) || (l.key === "kiss" ? kissed : !lying || dist(...lips) < .2))), shut = lying ? [{ key: "close", who: "him", at: [0, 0], give: .5 }] : [], best = null;
  // First what joins their heads or chests lets go, if it brings a head elsewhere; then each hand that isn't where it was.
  const near = lying ? .045 : .07, met = (l, o) => o.hands[l.who === "her" ? 1 : 0][l.part === "handR" ? 1 : 0] < (l.key === "hold" ? .08 : near) && (l.key !== "hold" || o.hands[l.who === "her" ? 0 : 1][l.side === "R" ? 1 : 0] < .08);
  for (let n = 0; n < 4; n += 1) {
    const got = attempt([...links, ...shut]), o = got.off; got.much = bad(o) - links.filter((l) => l.part).length * (lying ? .01 : .06); if (!best || got.much < best.much) best = got; let next = links; if (o.heads > .012 || o.turned > 5) { next = links.filter((l) => l.part || (l.key === "kiss" && kissed)); if (next.length === links.length && (o.heads > .02 || o.turned > 8)) next = links.filter((l) => l.part); } if (next.length === links.length) next = links.filter((l) => !l.part || met(l, o)); if (next.length === links.length) break; links = next;
  }
  show(best.made); return { pose: best.made, off: far() };
};
void HX; void YAW; void norm;
