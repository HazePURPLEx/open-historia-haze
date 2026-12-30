// From the neck to the shoulder there is a slope: the muscle that comes down from the back of the neck. The bodies were made without it, the neck standing on the shoulders
// like a post on a shelf. Here it is laid under the skin, once for each body, and goes with every slider as the rest does (figure.js).
// `line`: where it runs, from the neck outwards, seen from the lowest bone of the neck (metres: out, up, forward, how thick); `soft`: how wide it runs out into what is round it; `round`: how much rounder the neck itself is made.
const RUN = {
  her: { round: .0045, soft: .036, line: [[.020, .044, -.006, .006], [.030, .026, -.004, .009], [.054, .012, .001, .016], [.095, -.009, .007, .017], [.150, -.036, .012, .012]] },
  him: { round: 0, apple: .0042, knob: true, soft: .046, line: [[.030, .092, -.016, .016], [.038, .050, -.014, .020], [.072, .008, -.008, .022], [.120, -.020, -.004, .021], [.185, -.046, -.002, .018]] },
};
/** How far each point goes: { ids, go (x, y, z each, metres) }. `pos` and `nor`: the skin and how it faces; `root`: where the neck's lowest bone begins. */
export const nape = (who, pos, nor, root) => {
  const { round, apple, knob, soft, line } = RUN[who], ids = [], go = [], ease = (a, b, v) => { const t = Math.min(1, Math.max(0, (v - a) / (b - a))); return t * t * (3 - 2 * t); };
  const from = (x, y, z) => { let best = 9; for (let i = 1; i < line.length; i++) { const a = line[i - 1], b = line[i], d = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], t = Math.min(1, Math.max(0, ((x - a[0]) * d[0] + (y - a[1]) * d[1] + (z - a[2]) * d[2]) / (d[0] ** 2 + d[1] ** 2 + d[2] ** 2))); best = Math.min(best, Math.hypot(x - a[0] - d[0] * t, y - a[1] - d[1] * t, z - a[2] - d[2] * t) - a[3] - (b[3] - a[3]) * t); } return best; };
  for (let i = 0; i < pos.length / 3; i++) {
    const o = i * 3, side = pos[o] < 0 ? -1 : 1, x = Math.abs(pos[o] - root[0]), y = pos[o + 1] - root[1], z = pos[o + 2] - root[2]; if (x > .24 || y > .15 || y < -.12 || z < -.09 || z > .10) continue;
    const more = round ? round * (1 - ease(.053, .060, Math.hypot(x, z - .014) * (y > .012 ? 1 : 0))) * ease(-.012, .012, y) * (1 - ease(.050, .080, y + .6 * Math.max(0, z))) * ease(.012, .034, x) * (1 - nor[o + 1] ** 2) : 0;   // (her neck itself was thinner than anybody's)
    let out = more; for (let n = 0; n < 4; n++) { const d = from(x + nor[o] * side * out, y + nor[o + 1] * out, z + nor[o + 2] * out) + out; if (d >= soft) break; const k = 1 - Math.abs(Math.min(soft, Math.max(-soft, d))) / soft, want = Math.max(more, d <= -soft ? -d : Math.max(0, -d) + soft * .25 * k * k); out += (want - out) * .7; }   // (two rounds run into each other softly: the skin goes out to where both together would have it)
    if (apple && z > .03) { const d = (x / .012) ** 2 + ((y - .030) / (y > .030 ? .010 : .017)) ** 2; out += apple * Math.exp(-d); }   // (what stands out in the middle of a man's throat)
    if (knob && nor[o + 1] > 0) out += nor[o + 1] ** 2 * (.0010 * Math.exp(-(((x - .098) / .006) ** 2)) - .0016 * Math.exp(-(((x - .112) / .012) ** 2)));   // (his shoulder was made with a small step where the collarbone ends, seen in the outline)
    if (Math.abs(out) > 2e-4) { ids.push(i); go.push(nor[o] * out, nor[o + 1] * out, nor[o + 2] * out); }
  }
  return { ids, go };
};
/** Her neck made shorter by `much` (metres) between the shoulders and the head, which comes down whole: put into what her body always has (`always`, data.js), so that the bones, the face
    and long hair go along, and how tall she is stays as it is set. */
const SHORT = .018, COMES = { neck01: [.12, .45], neck02: [.45, .78], neck03: [.78, 1], head: [1, 1] };   // (how much of it each bone's two ends come down)
export const shorter = (data, much = SHORT) => {
  const { meta } = data, e = meta.ends.findIndex((x) => x.always && !x.hands); if (e < 0 || !much || data.shorter) return data; const n = data.pos.length / 3, down = new Float32Array(n), ix = data[`m${e}i`], d = data[`m${e}d`], nj = data.joints.length;
  const by = meta.bones.map((b) => (COMES[b] ? (COMES[b][0] + COMES[b][1]) / 2 : 0)); for (let i = 0; i < n; i++) for (let c = 0; c < 4; c++) down[i] += by[data.si[i * 4 + c]] * data.sw[i * 4 + c] / 255;
  const all = new Map(); for (let j = 0; j < ix.length; j++) all.set(ix[j], [d[j * 3], d[j * 3 + 1], d[j * 3 + 2]]); for (let i = 0; i < n; i++) if (down[i] > .002) { const o = all.get(i) ?? [0, 0, 0]; o[1] -= down[i] * much * 1e4; all.set(i, o); }
  data[`m${e}i`] = Uint32Array.from(all.keys()); data[`m${e}d`] = Float32Array.from([...all.values()].flat());
  for (const [b, ends] of Object.entries(COMES)) ends.forEach((v, c) => { data.jointEnds[e * nj + meta.bones.indexOf(b) * 6 + c * 3 + 1] -= v * much; });
  for (const l of Object.values(meta.land)) l.ends[e] = l.ends[e].map((v, c) => (c === 1 ? v - much : v)); for (const w of ["left", "right"]) meta.eyes[w].ends[e] = meta.eyes[w].ends[e].map((v, c) => (c === 1 ? v - much : v));
  data.shorter = much; return data;
};
/** Her neck goes by her weight, and a head made in Meshy has the jaw it has: on a heavier woman a narrow jaw stood on a neck as wide as itself. So it is made slimmer than her weight has it, until it is to the jaw as it is on
    most of them: `jaw.wide`, how wide that is (metres), and `jaw.most`, how much of it the neck may be. Never by more than MOST, and what is set with the slider for the neck comes on top of it as ever. Gives how far to pull that slider's thin end. */
const MOST = 1.5, OVER = .0040;   // (OVER: what the round of `nape` adds here beside what the sliders do, metres)
export const slimmer = (data, move, k, { wide, most }) => {
  const { meta, pos } = data, S = data.neckSides ??= (() => { const y = data.joints[meta.bones.indexOf("neck01") * 6 + 1], ids = []; for (let i = 0; i < pos.length / 3; i++) if (pos[i * 3] > .03 && pos[i * 3] < .08 && pos[i * 3 + 1] > y + .034 && pos[i * 3 + 1] < y + .046) ids.push(i);
    const ends = meta.ends.flatMap((e, i) => { if (e.k !== "neck") return []; const ix = data[`m${i}i`], d = data[`m${i}d`], by = new Float32Array(ids.length), at = ix && new Map(Array.from(ix, (v, j) => [v, j])); ids.forEach((v, n) => { const j = at ? at.get(v) : v; if (j !== undefined) by[n] = d[j * 3] * 1e-4; }); return [{ i, thin: e.s < 0, by }]; }); return { ids, ends, thin: ends.find((e) => e.thin) }; })();
  if (!S.thin) return 0; let x = 0, by = 0; S.ids.forEach((v, n) => { let to = pos[v * 3] + move[v * 3]; for (const e of S.ends) to -= k[e.i] * e.by[n]; if (to > x) { x = to; by = S.thin.by[n]; } });
  return by < 0 ? Math.min(MOST, Math.max(0, (x + OVER - wide * most / 2) / -by)) : 0;
};
/** A roll neck was made to stand up to the chin of our own heads. Under one made in Meshy the chin went down into it, some of the throat came out through it, and at the sides it stood off the neck in two points. Under such a head it is
    turned down: its edge runs from a little below the chin up to the back of the neck, and lies round the neck as it is. Only cloth that goes all round the neck, that high in front. `fit`: how the head sits (fitHead); `to`: where the cloth is (moved here). */
const FRONT = .013, BEHIND = .031, LOOSE = .0045, FROM = -.012;   // (metres on somebody of the usual height. How far above the head's cut the edge is in front, and behind; how far off the neck it lies; and from where on the cloth is changed)
export const rollDown = ({ cut, z0, fade, round }, to) => {
  const N = 48, tall = fade / .010, ids = [], top = new Float32Array(N).fill(-9), thin = new Float32Array(N).fill(9), turn = (o) => Math.atan2(to[o], to[o + 2] - z0), at = (a) => (a / (2 * Math.PI) * N + N * 2) % N, low = cut + FROM * tall;
  for (let o = 0; o < to.length; o += 3) if (to[o + 1] > low && Math.hypot(to[o], to[o + 2] - z0) < .085 * tall) { ids.push(o); const q = Math.round(at(turn(o))) % N; top[q] = Math.max(top[q], to[o + 1]); }
  if (top.some((v) => v < cut + FRONT * tall)) return false;
  for (const o of ids) { const q = Math.round(at(turn(o))) % N; if (to[o + 1] > top[q] - .012 * tall) thin[q] = Math.min(thin[q], Math.hypot(to[o], to[o + 2] - z0)); }
  // (evened out all round, so that the edge is one line)
  const even = (l, m) => { for (let t = 0; t < 3; t++) { const was = l.slice(); for (let q = 0; q < N; q++) l[q] = m(was[(q + N - 1) % N], was[q], was[(q + 1) % N]); } return (a) => { const q = at(a), i = q | 0, f = q - i; return l[i % N] * (1 - f) + l[(i + 1) % N] * f; }; }, high = even(top, (a, b, c) => (a + 2 * b + c) / 4), inner = even(thin, (a, b, c) => (a + 2 * b + c) / 4);
  // (the neck where the edge comes to lie; under some chins the throat goes far forward there, and the edge doesn't go out to that)
  const rim = even(Float32Array.from({ length: N }, (_, q) => { const a = q / N * 2 * Math.PI, below = round(a, cut + fade * .5); return Math.min(below + .004 * tall, round(a, cut + (FRONT + (BEHIND - FRONT) * (1 - Math.cos(a)) / 2) * tall)); }), (a, b, c) => (a + 2 * b + c) / 4);
  for (const o of ids) {
    const a = turn(o), r = Math.hypot(to[o], to[o + 2] - z0), t = Math.min(1.1, (to[o + 1] - low) / (high(a) - low)), s = (1 - Math.cos(a)) / 2, edge = Math.min(high(a), cut + (FRONT + (BEHIND - FRONT) * s) * tall), y = low + (edge - low) * t, on = t * t * (3 - 2 * Math.min(1, t));
    const q = 1 + (rim(a) + LOOSE * tall - inner(a)) * on / r; to[o] *= q; to[o + 1] = y; to[o + 2] = z0 + (to[o + 2] - z0) * q;
  }
  return true;
};
/** The clothes on somebody's shoulders were made standing a little off them, the edge beside the neck most: one looked in under it. There the cloth is laid down on the skin as it is now, less and
    less towards the arms and the chest. (Not under a collar that stands.) `to`: where the cloth is (moved here); `data.pos`: where it was made; `tri`: its triangles, by points. */
const LIES = .0014, STAYS = .15, EVEN = 3, SPARE = .0004, HEM = [.006, .024];   // (metres off the skin that are left alone, and how much is left of what is over that. The neckline itself, as far from its edge as HEM says, lies down on the skin, or there is a gap to look into beside the neck)
/** The points round a garment's neckline: where its cloth ends, near the neck. */
const edgeOf = (rest, tri, root) => {
  const n = rest.length / 3, sides = new Map(), out = new Set(); if (!tri) return out;
  for (let t = 0; t < tri.length; t++) { const a = tri[t], b = tri[t - t % 3 + (t + 1) % 3]; if (Math.hypot(rest[a * 3] - root[0], rest[a * 3 + 2] - root[2]) > .16 || rest[a * 3 + 1] - root[1] < -.12) continue; const k = Math.min(a, b) * n + Math.max(a, b); sides.set(k, (sides.get(k) ?? 0) + 1); }
  for (const [k, much] of sides) if (much === 1) { out.add(Math.floor(k / n)); out.add(k % n); } return out;
};
const lain = (rest, root, tri) => {
  const ids = [], much = [], hem = [], edge = edgeOf(rest, tri, root), ease = (a, b, v) => { const t = Math.min(1, Math.max(0, (v - a) / (b - a))); return t * t * (3 - 2 * t); };
  for (let i = 0; i < rest.length / 3; i++) { const y = rest[i * 3 + 1] - root[1]; const k = (1 - ease(.115, .175, Math.hypot(rest[i * 3], rest[i * 3 + 2] - root[2]))) * ease(-.095, -.050, y) * (1 - ease(.05, .07, y)); if (k > .01) { ids.push(i); much.push(k); let far = 9; for (const e of edge) far = Math.min(far, Math.hypot(rest[i * 3] - rest[e * 3], rest[i * 3 + 1] - rest[e * 3 + 1], rest[i * 3 + 2] - rest[e * 3 + 2])); hem.push(1 - ease(...HEM, far)); } }
  return { ids, much, hem };
};
export const layDown = (figure, tie, data, to, tri) => {
  const { data: d, pos: B, nor: N } = figure, at = d.meta.bones.indexOf("neck01") * 6, { ids, much, hem } = data.lain ??= lain(data.pos, d.joints.subarray(at, at + 3), tri);
  const n = ids.length, way = new Float32Array(n * 3), most = new Float32Array(n), whole = new Float32Array(to.length / 3), down = new Float32Array(n);
  for (let k = 0; k < n; k++) {
    const i = ids[k], o = i * 3; let near = 9, over = 0, off = 0, all = 0, x = 0, y = 0, z = 0;
    for (let j = tie.start[i]; j < tie.start[i + 1]; j++) { const p = tie.ix[j] * 3, a = to[o] - B[p], b = to[o + 1] - B[p + 1], c = to[o + 2] - B[p + 2], l = a * a + b * b + c * c, w = tie.we[j] / (l + 4e-5) ** 2, h = a * N[p] + b * N[p + 1] + c * N[p + 2]; if (l < near) { near = l; over = h; } all += w; off += h * w; x += N[p] * w; y += N[p + 1] * w; z += N[p + 2] * w; }   // (the nearest skin counts most: the neck rises beside it)
    most[k] = over > 0 ? over : 1; const l = Math.hypot(x, y, z) || 1; way[k * 3] = x / l; way[k * 3 + 1] = y / l; way[k * 3 + 2] = z / l; whole[i] = down[k] = Math.max(0, off / all - LIES * (1 - hem[k])) * (1 - STAYS * (1 - hem[k])) * much[k];
  }
  // evened out along the cloth, so that its edge stays one line; never further down than each place may go
  if (tie.beside) for (let t = 0, { start, to: J } = tie.beside; t < EVEN; t++) { const next = new Float32Array(n); for (let k = 0; k < n; k++) { const i = ids[k], c = start[i + 1] - start[i]; let v = 0; for (let j = start[i]; j < start[i + 1]; j++) v += whole[J[j]]; next[k] = c ? Math.min(down[k] + SPARE * (1 + 1.5 * hem[k]), whole[i] * .5 + v / c * .5) : whole[i]; } for (let k = 0; k < n; k++) whole[ids[k]] = next[k]; }
  for (let k = 0; k < n; k++) for (let c = 0; c < 3; c++) to[ids[k] * 3 + c] -= way[k * 3 + c] * Math.min(whole[ids[k]], most[k]);   // (`most`: down on to the skin, not into it)
};
/** What thin straps hold up was made to lie on her at its top edge. On another shape it came off there, by up to two centimetres at the back of a fuller woman, and one looked in behind it. It comes back
    as near as it was made, and never further off than `OFF` metres. `lies`: how much each point does so (its file). */
const OFF = .0028, ROUNDS = 14;
export const lieOn = (figure, tie, data, to) => {
  const { data: d, pos: B, nor: N } = figure, { lies } = data; if (!lies) return;
  const off = (i, P, S, M, way, k) => { const o = i * 3; let near = 9; for (let j = tie.start[i]; j < tie.start[i + 1]; j++) { const p = tie.ix[j] * 3, l = (P[o] - S[p]) ** 2 + (P[o + 1] - S[p + 1]) ** 2 + (P[o + 2] - S[p + 2]) ** 2; if (l < near) near = l; } let all = 0, h = 0, x = 0, y = 0, z = 0;
    for (let j = tie.start[i]; j < tie.start[i + 1]; j++) { const p = tie.ix[j] * 3, a = P[o] - S[p], b = P[o + 1] - S[p + 1], c = P[o + 2] - S[p + 2], w = Math.exp((near - a * a - b * b - c * c) / 1e-4); all += w; h += w * (a * M[p] + b * M[p + 1] + c * M[p + 2]); x += w * M[p]; y += w * M[p + 1]; z += w * M[p + 2]; }
    if (way) { const l = Math.hypot(x, y, z) || 1; way[k * 3] = x / l; way[k * 3 + 1] = y / l; way[k * 3 + 2] = z / l; } return all ? h / all : 0; };
  const { ids, made } = data.laid ??= (() => { const ids = []; for (let i = 0; i < lies.length; i++) if (lies[i] && tie.start[i + 1] > tie.start[i]) ids.push(i); return { ids, made: ids.map((i) => off(i, data.pos, d.pos, figure.restNor)) }; })();
  const way = new Float32Array(ids.length * 3), goal = new Float32Array(ids.length); let by = new Float32Array(lies.length);
  ids.forEach((i, k) => { const much = lies[i] / 255; by[i] = goal[k] = (off(i, to, B, N, way, k) - Math.min(made[k], OFF)) * much; });
  if (tie.beside) for (let t = 0, { start, to: J } = tie.beside; t < ROUNDS; t++) { const next = new Float32Array(by.length); ids.forEach((i, k) => { const c = start[i + 1] - start[i]; let v = 0; for (let j = start[i]; j < start[i + 1]; j++) v += by[J[j]]; next[i] = goal[k] * .3 + (c ? v / c : by[i]) * .7; }); by = next; }   // (evened out along the cloth, so that its edge stays one line)
  ids.forEach((i, k) => { for (let c = 0; c < 3; c++) to[i * 3 + c] -= way[k * 3 + c] * by[i]; });
};
/** The skin between the neck and the shoulder joint went partly with the upper arm, and folded over itself beside the neck once that was lifted. There it goes with the collarbone instead, the arm
    taking hold little by little over the whole shoulder. Clothes take their bones from the skin, so they go the same way; one that brings its own is given here too. Gives how much of each bone: { sw } anew. */
const NEAR = [.42, .98], REACH = .245, TOP = [.030, .075], BACK = [.012, .040], UNDER = [.045, .130];   // (NEAR: from where to where the arm takes hold, as shares of the way out to its joint. On top of the shoulder and in front that ends well past the joint, REACH metres out from the middle, or the skin folds there; but not over the shoulder blade, or it stays behind when an arm goes round somebody. In metres, from the one to the other: TOP, below the neck's root, and BACK, behind the joint. UNDER, below the neck's root: to how it was, at the armpit)
export const besideNeck = ({ joints, meta }, { pos, si, sw }) => {
  const ease = (a, b, v) => { const t = Math.min(1, Math.max(0, (v - a) / (b - a))); return t * t * (3 - 2 * t); }, B = meta.bones, at = (n) => B.indexOf(n) * 6, low = joints[at("neck01") + 1], [out, , deep] = joints.subarray(at("upperarm01.L"), at("upperarm01.L") + 3), to = Uint8Array.from(sw);
  for (const side of ["L", "R"]) {
    const arm = [B.indexOf(`upperarm01.${side}`), B.indexOf(`upperarm02.${side}`)], collar = B.indexOf(`clavicle.${side}`);
    for (let i = 0; i < pos.length / 3; i++) {
      const x = Math.abs(pos[i * 3]), y = low - pos[i * 3 + 1]; if (x > REACH || y > UNDER[1] || y < -.09) continue; const all = [0, 1, 2, 3].map((c) => i * 4 + c); if (!all.some((o) => sw[o] && arm.includes(si[o]))) continue;
      const on = all.find((o) => si[o] === collar && sw[o]) ?? all.find((o) => sw[o] && (B[si[o]].startsWith("spine") || B[si[o]] === `shoulder01.${side}`)); if (on === undefined) continue;
      const top = 1 - ease(...TOP, y) * ease(...BACK, deep - pos[i * 3 + 2]), much = 1 - (1 - (ease(NEAR[0] * out, REACH, x) * top + ease(...NEAR, x / out) * (1 - top))) * (1 - ease(...UNDER, y)); for (const o of all) if (arm.includes(si[o])) { const kept = Math.round(to[o] * much); to[on] += to[o] - kept; to[o] = kept; }
    }
  }
  return to;
};
/** The points of thin straps, by themselves and not cloth: [point, how much it is on the shoulder, the points beside it within `BROAD` metres, how much each counts]. */
const BROAD = .016;
const strapPoints = (pos, { start, to: J }, ids, root) => {
  const n = pos.length / 3, piece = new Int32Array(n).fill(-1), box = []; for (let i = 0; i < n; i++) if (piece[i] < 0 && start[i + 1] > start[i]) { const all = [i], b = [9, -9, 9, -9]; piece[i] = box.length; while (all.length) { const p = all.pop(); b[0] = Math.min(b[0], pos[p * 3]); b[1] = Math.max(b[1], pos[p * 3]); b[2] = Math.min(b[2], pos[p * 3 + 1]); b[3] = Math.max(b[3], pos[p * 3 + 1]); for (let j = start[p]; j < start[p + 1]; j++) if (piece[J[j]] < 0) { piece[J[j]] = box.length; all.push(J[j]); } } box.push(b); }
  const on = ids.filter((i) => { const b = box[piece[i]]; return b && b[0] * b[1] > 0 && b[1] - b[0] < .09 && b[3] - b[2] > .08; }), soft = (t) => { const v = Math.min(1, Math.max(0, t)); return v * v * (3 - 2 * v); };
  return on.map((i) => { const near = [], much = []; let all = 0; for (const j of on) { if (piece[j] !== piece[i]) continue; const l = Math.hypot(pos[i * 3] - pos[j * 3], pos[i * 3 + 1] - pos[j * 3 + 1], pos[i * 3 + 2] - pos[j * 3 + 2]); if (l < BROAD) { near.push(j); much.push(1 - .8 * l / BROAD); all += 1 - .8 * l / BROAD; } } return [i, soft((pos[i * 3 + 1] - root + .07) / .035), near, much.map((v) => v / all)]; });
};
/** The skin near each point of a strap, by its triangles: on the ridge of a shoulder the nearest point of the body lies up to a centimetre and a half off, and says little of how high something is there. */
const skinNear = ({ pos: B, bodyI: I, bodyV: V }, pos, strap) => {
  const all = [], low = [9, 9, 9], top = [-9, -9, -9]; for (const [i] of strap) for (let c = 0; c < 3; c++) { low[c] = Math.min(low[c], pos[i * 3 + c] - .04); top[c] = Math.max(top[c], pos[i * 3 + c] + .04); }
  for (let t = 0; t < I.length; t += 3) { const v = [V[I[t]] * 3, V[I[t + 1]] * 3, V[I[t + 2]] * 3]; if ([0, 1, 2].every((c) => B[v[0] + c] > low[c] && B[v[0] + c] < top[c])) all.push(v); }
  return strap.map(([i]) => all.filter((v) => v.some((p) => Math.hypot(B[p] - pos[i * 3], B[p + 1] - pos[i * 3 + 1], B[p + 2] - pos[i * 3 + 2]) < .032)));
};
/** How high a point is over that skin, and which way is up there: [height, x, y, z]. */
const over = (skin, i, P, B, N) => {
  const p = [P[i * 3], P[i * 3 + 1], P[i * 3 + 2]], at = (A, v) => [A[v], A[v + 1], A[v + 2]]; let least = 9, h = 0, n = [0, 1, 0];
  for (const [a, b, c] of skin) { const A = at(B, a), Q = at(B, b), C = at(B, c), s = nearestOn(p, A, Q, C), e = p.map((v, k) => v - A[k] * s[0] - Q[k] * s[1] - C[k] * s[2]), l = Math.hypot(...e); if (l >= least) continue; least = l; n = [0, 1, 2].map((k) => N[a + k] * s[0] + N[b + k] * s[1] + N[c + k] * s[2]); h = e[0] * n[0] + e[1] * n[1] + e[2] * n[2] < 0 ? -l : l; }
  const l = Math.hypot(...n) || 1; return [h, n[0] / l, n[1] / l, n[2] / l];
};
/** A strap goes over the shoulder as one band: each stretch of it moves as a whole, and comes up, or down, as a whole until none of it lies lower on the skin than it was made. Point by point it spread out into a flap there on a fuller woman. */
const liftStraps = (figure, tie, data, to, strap) => {
  const { pos: B, nor: N, data: d } = figure, rest = data.pos, D = new Float32Array(to.length), next = new Float32Array(to.length);
  const { skin, made } = data.strapOn ??= (() => { const skin = skinNear(d, rest, strap); return { skin, made: strap.map(([i], k) => over(skin[k], i, rest, d.pos, figure.restNor)[0]) }; })();
  for (let k = 0; k < 3; k++) { for (const [i] of strap) for (let c = i * 3; c < i * 3 + 3; c++) D[c] = to[c] - rest[c]; for (const [i, w, near, much] of strap) for (let c = 0; c < 3; c++) { let v = 0; near.forEach((j, e) => { v += D[j * 3 + c] * much[e]; }); next[i * 3 + c] = D[i * 3 + c] * (1 - w) + v * w; } for (const [i] of strap) for (let c = i * 3; c < i * 3 + 3; c++) to[c] = rest[c] + next[c]; }
  for (let turn = 0; turn < 3; turn++) {
    const up = new Float32Array(to.length / 3), way = new Float32Array(to.length), most = new Float32Array(to.length / 3); strap.forEach(([i], k) => { const [h, x, y, z] = over(skin[k], i, to, B, N); way.set([x, y, z], i * 3); up[i] = made[k] + .0006 - h; });
    for (const [i, , near] of strap) { let m = -9; for (const j of near) if (Math.hypot(rest[i * 3] - rest[j * 3], rest[i * 3 + 1] - rest[j * 3 + 1], rest[i * 3 + 2] - rest[j * 3 + 2]) < BROAD * .6) m = Math.max(m, up[j]); most[i] = m; }
    for (const [i, w, near, much] of strap) for (let c = 0; c < 3; c++) { let v = 0; near.forEach((j, e) => { v += way[j * 3 + c] * most[j] * much[e]; }); next[i * 3 + c] = v * w; }
    for (const [i] of strap) for (let c = i * 3; c < i * 3 + 3; c++) to[c] += next[c];
  }
};
/** A thin strap over the round top of a shoulder follows the skin beside it as much as the skin under it, and so went in there, with a gap in it to be seen. What lies lower on the skin than it was made
    comes back up to a little over that, with what is sewn to it, `CLEAR` metres at most. Its turned-in edges stay in the skin as they were made. (Beside the neck and on the shoulders only.) */
const CLEAR = .0036;
const high = (tie, i, P, B, N) => { let near = 9, h = 0; const o = i * 3; for (let j = tie.start[i]; j < tie.start[i + 1]; j++) { const p = tie.ix[j] * 3, a = P[o] - B[p], b = P[o + 1] - B[p + 1], c = P[o + 2] - B[p + 2], l = a * a + b * b + c * c; if (l < near) { near = l; h = p; } } return [(P[o] - B[h]) * N[h] + (P[o + 1] - B[h + 1]) * N[h + 1] + (P[o + 2] - B[h + 2]) * N[h + 2], h]; };
export const strapsUp = (figure, tie, data, to) => {
  const { data: d, pos: B, nor: N } = figure, at = d.meta.bones.indexOf("neck01") * 6, { ids, was } = data.straps ??= (() => { const root = d.joints.subarray(at, at + 3), ids = [], was = []; for (let i = 0; i < data.pos.length / 3; i++) { const y = data.pos[i * 3 + 1] - root[1], x = Math.abs(data.pos[i * 3]); if (y < -.07 || y > .05 || x < .05 || x > .19 || tie.start[i] === tie.start[i + 1]) continue; ids.push(i); const h = high(tie, i, data.pos, d.pos, figure.restNor)[0]; was.push(h > 0 ? Math.min(CLEAR, h + .0018) : h); } return { ids, was }; })();
  const strap = tie.beside ? data.strap ??= strapPoints(data.pos, tie.beside, ids, d.joints[at + 1]) : []; if (strap.length) return liftStraps(figure, tie, data, to, strap);
  if (!ids.length) return; for (let turn = 0; turn < 2; turn++) {   // (twice: on the round of the shoulder what comes up has other skin nearest)
    const up = new Float32Array(to.length / 3), way = new Int32Array(ids.length); ids.forEach((i, k) => { const [h, p] = high(tie, i, to, B, N); way[k] = p; up[i] = Math.max(0, was[k] - h); });
    if (tie.beside && !turn) for (let t = 0, { start, to: J } = tie.beside; t < 3; t++) { const next = new Float32Array(ids.length); ids.forEach((i, k) => { let v = 0; const c = start[i + 1] - start[i]; for (let j = start[i]; j < start[i + 1]; j++) v += up[J[j]]; next[k] = c ? Math.max(up[i], v / c) : up[i]; }); ids.forEach((i, k) => { up[i] = next[k]; }); }
    ids.forEach((i, k) => { for (let c = 0; c < 3; c++) to[i * 3 + c] += N[way[k] + c] * up[i]; }); }
};
/** A collar that is turned over was made with its edge half a centimetre off the shirt, and from in front one looked in under it, into the dark. Here its edge goes down on to the shirt, once for each garment (its `pos` is
    changed); it goes with the shirt from then on (`behind`, figure.js). What hangs further off stands by itself: the fold, or a hood. So does a tie, `part` 1. `tri`: its triangles, by points. */
const EDGE = [.0022, .012], WIDE = [.08, .30], INTO = -.2, LOW = .7;   // (metres. How far off an edge is that is brought down: nearer, it lies on it already or is sewn to it. Only what goes round the neck is that wide: a strip down the front is less, and a hood is more. The turned-in side of the edge goes into the shirt by a fifth of what it stood off, and the edge itself comes down to so much of it)
const nearestOn = (p, a, b, c) => { // the nearest point of a triangle, as shares of its corners
  const sub = (x, y) => [x[0] - y[0], x[1] - y[1], x[2] - y[2]], dot = (x, y) => x[0] * y[0] + x[1] * y[1] + x[2] * y[2], ab = sub(b, a), ac = sub(c, a), ap = sub(p, a), d1 = dot(ab, ap), d2 = dot(ac, ap); if (d1 <= 0 && d2 <= 0) return [1, 0, 0];
  const bp = sub(p, b), d3 = dot(ab, bp), d4 = dot(ac, bp); if (d3 >= 0 && d4 <= d3) return [0, 1, 0]; const vc = d1 * d4 - d3 * d2; if (vc <= 0 && d1 >= 0 && d3 <= 0) { const v = d1 / (d1 - d3); return [1 - v, v, 0]; }
  const cp = sub(p, c), d5 = dot(ab, cp), d6 = dot(ac, cp); if (d6 >= 0 && d5 <= d6) return [0, 0, 1]; const vb = d5 * d2 - d1 * d6; if (vb <= 0 && d2 >= 0 && d6 <= 0) { const w = d2 / (d2 - d6); return [1 - w, 0, w]; }
  const va = d3 * d6 - d5 * d4; if (va <= 0 && d4 - d3 >= 0 && d5 - d6 >= 0) { const w = (d4 - d3) / (d4 - d3 + d5 - d6); return [0, 1 - w, w]; } const m = 1 / (va + vb + vc); return [1 - (vb + vc) * m, vb * m, vc * m];
};
export const collarDown = (data, tri) => {
  if (!data.free || data.lowered || data.meta.slot !== "top" || data.meta.hooded) return; data.lowered = true;
  const { pos: P, free } = data, n = P.length / 3, own = (i) => free[i >> 3] & (1 << (i & 7)), tie = new Uint8Array(n), at = (i) => [P[i * 3], P[i * 3 + 1], P[i * 3 + 2]], key = (a, b) => (a < b ? a * n + b : b * n + a); if (data.part) for (let v = 0; v < data.V.length; v++) if (data.part[v] === 1) tie[data.V[v]] = 1;
  const mine = [], sides = new Map(); let low = 9; for (let t = 0; t < tri.length; t += 3) { const T = [tri[t], tri[t + 1], tri[t + 2]]; if (!T.every((i) => own(i) && !tie[i])) continue; mine.push(T); for (let e = 0; e < 3; e++) { const k = key(T[e], T[(e + 1) % 3]); sides.set(k, (sides.get(k) ?? 0) + 1); low = Math.min(low, P[T[e] * 3 + 1]); } }
  const shirt = []; for (let t = 0; t < tri.length; t += 3) { const T = [tri[t], tri[t + 1], tri[t + 2]]; if (T.some((i) => own(i)) || P[T[0] * 3 + 1] < low - .05) continue; const C = T.map(at), m = [0, 1, 2].map((c) => (C[0][c] + C[1][c] + C[2][c]) / 3); shirt.push({ C, m, r: Math.max(...C.map((p) => Math.hypot(p[0] - m[0], p[1] - m[1], p[2] - m[2]))) }); }
  const found = new Map(), over = (i) => { if (found.has(i)) return found.get(i); const p = at(i); let best = EDGE[1], q = null; for (const { C, m, r } of shirt) { if (Math.abs(p[1] - m[1]) - r >= best || Math.abs(p[0] - m[0]) - r >= best || Math.hypot(p[0] - m[0], p[1] - m[1], p[2] - m[2]) - r >= best) continue; const k = nearestOn(p, ...C), o = [0, 1, 2].map((c) => C[0][c] * k[0] + C[1][c] * k[1] + C[2][c] * k[2]), d = Math.hypot(p[0] - o[0], p[1] - o[1], p[2] - o[2]); if (d < best) { best = d; q = o; } } found.set(i, q); return q; };   // (the shirt's nearest point, if there is one that near)
  const of = new Map(), first = (i) => { while (of.has(i) && of.get(i) !== i) i = of.get(i); return i; }, span = new Map(); for (const T of mine) for (const i of T) { if (!of.has(i)) of.set(i, i); of.set(first(i), first(T[0])); } for (const i of of.keys()) { const k = first(i), w = span.get(k) ?? [9, -9]; span.set(k, [Math.min(w[0], P[i * 3]), Math.max(w[1], P[i * 3])]); }
  const off = (i) => { const q = over(i); return q && Math.hypot(P[i * 3] - q[0], P[i * 3 + 1] - q[1], P[i * 3 + 2] - q[2]) > EDGE[0]; };
  const lip = new Set(), rim = new Set(); for (const T of mine) { const [l, r] = span.get(first(T[0])); if (r - l < WIDE[0] || r - l > WIDE[1]) continue; for (let e = 0; e < 3; e++) { const a = T[e], b = T[(e + 1) % 3]; if (sides.get(key(a, b)) === 1 && off(a) && off(b)) { lip.add(a); lip.add(b); } } } for (const T of mine) if (T.some((i) => lip.has(i))) for (const i of T) if (!lip.has(i) && over(i)) rim.add(i);
  data.lip = [...lip, ...rim];
  for (const [set, to] of [[lip, INTO], [rim, LOW]]) for (const i of set) { const q = over(i); for (let c = 0; c < 3; c++) P[i * 3 + c] = q[c] + (P[i * 3 + c] - q[c]) * to; }
};
/** What hair is laid on of a garment: all of it but the turned-in side of a collar's edge, which is in the shirt and faces aside. */
export const without = (pos, lip) => { if (!lip?.length) return pos; const out = pos.slice(); for (const i of lip) out[i * 3 + 1] = -9; return out; };
