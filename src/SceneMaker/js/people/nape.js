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
  const { meta } = data, e = meta.ends.findIndex((x) => x.always); if (e < 0 || !much || data.shorter) return data; const n = data.pos.length / 3, down = new Float32Array(n), ix = data[`m${e}i`], d = data[`m${e}d`], nj = data.joints.length;
  const by = meta.bones.map((b) => (COMES[b] ? (COMES[b][0] + COMES[b][1]) / 2 : 0)); for (let i = 0; i < n; i++) for (let c = 0; c < 4; c++) down[i] += by[data.si[i * 4 + c]] * data.sw[i * 4 + c] / 255;
  const all = new Map(); for (let j = 0; j < ix.length; j++) all.set(ix[j], [d[j * 3], d[j * 3 + 1], d[j * 3 + 2]]); for (let i = 0; i < n; i++) if (down[i] > .002) { const o = all.get(i) ?? [0, 0, 0]; o[1] -= down[i] * much * 1e4; all.set(i, o); }
  data[`m${e}i`] = Uint32Array.from(all.keys()); data[`m${e}d`] = Float32Array.from([...all.values()].flat());
  for (const [b, ends] of Object.entries(COMES)) ends.forEach((v, c) => { data.jointEnds[e * nj + meta.bones.indexOf(b) * 6 + c * 3 + 1] -= v * much; });
  for (const l of Object.values(meta.land)) l.ends[e] = l.ends[e].map((v, c) => (c === 1 ? v - much : v)); for (const w of ["left", "right"]) meta.eyes[w].ends[e] = meta.eyes[w].ends[e].map((v, c) => (c === 1 ? v - much : v));
  data.shorter = much; return data;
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
/** The skin between the neck and the shoulder joint went partly with the upper arm, and folded over itself beside the neck once that was lifted. There it goes with the collarbone instead, the arm
    taking hold little by little over the whole shoulder. Clothes take their bones from the skin, so they go the same way; one that brings its own is given here too. Gives how much of each bone: { sw } anew. */
const NEAR = [.42, .98], WIDE = .245, TOP = [.030, .075], BACK = [.012, .040], UNDER = [.045, .130];   // (NEAR: from where to where the arm takes hold, as shares of the way out to its joint. On top of the shoulder and in front that ends well past the joint, WIDE metres out from the middle, or the skin folds there; but not over the shoulder blade, or it stays behind when an arm goes round somebody. In metres, from the one to the other: TOP, below the neck's root, and BACK, behind the joint. UNDER, below the neck's root: to how it was, at the armpit)
export const besideNeck = ({ joints, meta }, { pos, si, sw }) => {
  const ease = (a, b, v) => { const t = Math.min(1, Math.max(0, (v - a) / (b - a))); return t * t * (3 - 2 * t); }, B = meta.bones, at = (n) => B.indexOf(n) * 6, low = joints[at("neck01") + 1], [out, , deep] = joints.subarray(at("upperarm01.L"), at("upperarm01.L") + 3), to = Uint8Array.from(sw);
  for (const side of ["L", "R"]) {
    const arm = [B.indexOf(`upperarm01.${side}`), B.indexOf(`upperarm02.${side}`)], collar = B.indexOf(`clavicle.${side}`);
    for (let i = 0; i < pos.length / 3; i++) {
      const x = Math.abs(pos[i * 3]), y = low - pos[i * 3 + 1]; if (x > WIDE || y > UNDER[1] || y < -.09) continue; const all = [0, 1, 2, 3].map((c) => i * 4 + c); if (!all.some((o) => sw[o] && arm.includes(si[o]))) continue;
      const on = all.find((o) => si[o] === collar && sw[o]) ?? all.find((o) => sw[o] && (B[si[o]].startsWith("spine") || B[si[o]] === `shoulder01.${side}`)); if (on === undefined) continue;
      const top = 1 - ease(...TOP, y) * ease(...BACK, deep - pos[i * 3 + 2]), much = 1 - (1 - (ease(NEAR[0] * out, WIDE, x) * top + ease(...NEAR, x / out) * (1 - top))) * (1 - ease(...UNDER, y)); for (const o of all) if (arm.includes(si[o])) { const kept = Math.round(to[o] * much); to[on] += to[o] - kept; to[o] = kept; }
    }
  }
  return to;
};
