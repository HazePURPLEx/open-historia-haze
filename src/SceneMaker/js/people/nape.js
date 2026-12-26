// From the neck to the shoulder there is a slope: the muscle that comes down from the back of the neck. The bodies were made without it, the neck standing on the shoulders
// like a post on a shelf. Here it is laid under the skin, once for each body, and goes with every slider as the rest does (figure.js).
// `line`: where it runs, from the neck outwards, seen from the lowest bone of the neck (metres: out, up, forward, how thick); `soft`: how wide it runs out into what is round it; `round`: how much rounder the neck itself is made.
const RUN = {
  her: { round: .0045, soft: .036, line: [[.020, .044, -.006, .006], [.030, .026, -.004, .009], [.054, .012, .001, .016], [.095, -.009, .007, .017], [.150, -.036, .012, .012]] },
  him: { round: 0, apple: .0042, soft: .046, line: [[.030, .092, -.016, .016], [.038, .050, -.014, .020], [.072, .008, -.008, .022], [.120, -.020, -.004, .021], [.185, -.046, -.002, .018]] },
};
/** How far each point goes: { ids, go (x, y, z each, metres) }. `pos` and `nor`: the skin and how it faces; `root`: where the neck's lowest bone begins. */
export const nape = (who, pos, nor, root) => {
  const { round, apple, soft, line } = RUN[who], ids = [], go = [], ease = (a, b, v) => { const t = Math.min(1, Math.max(0, (v - a) / (b - a))); return t * t * (3 - 2 * t); };
  const from = (x, y, z) => { let best = 9; for (let i = 1; i < line.length; i++) { const a = line[i - 1], b = line[i], d = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], t = Math.min(1, Math.max(0, ((x - a[0]) * d[0] + (y - a[1]) * d[1] + (z - a[2]) * d[2]) / (d[0] ** 2 + d[1] ** 2 + d[2] ** 2))); best = Math.min(best, Math.hypot(x - a[0] - d[0] * t, y - a[1] - d[1] * t, z - a[2] - d[2] * t) - a[3] - (b[3] - a[3]) * t); } return best; };
  for (let i = 0; i < pos.length / 3; i++) {
    const o = i * 3, side = pos[o] < 0 ? -1 : 1, x = Math.abs(pos[o] - root[0]), y = pos[o + 1] - root[1], z = pos[o + 2] - root[2]; if (x > .24 || y > .15 || y < -.12 || z < -.09 || z > .10) continue;
    const more = round ? round * (1 - ease(.053, .060, Math.hypot(x, z - .014) * (y > .012 ? 1 : 0))) * ease(-.012, .012, y) * (1 - ease(.050, .080, y + .6 * Math.max(0, z))) * ease(.012, .034, x) * (1 - nor[o + 1] ** 2) : 0;   // (her neck itself was thinner than anybody's)
    let out = more; for (let n = 0; n < 4; n++) { const d = from(x + nor[o] * side * out, y + nor[o + 1] * out, z + nor[o + 2] * out) + out; if (d >= soft) break; const k = 1 - Math.abs(Math.min(soft, Math.max(-soft, d))) / soft, want = Math.max(more, d <= -soft ? -d : Math.max(0, -d) + soft * .25 * k * k); out += (want - out) * .7; }   // (two rounds run into each other softly: the skin goes out to where both together would have it)
    if (apple && z > .03) { const d = (x / .012) ** 2 + ((y - .030) / (y > .030 ? .010 : .017)) ** 2; out += apple * Math.exp(-d); }   // (what stands out in the middle of a man's throat)
    if (out > 2e-4) { ids.push(i); go.push(nor[o] * out, nor[o + 1] * out, nor[o + 2] * out); }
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
    less towards the arms and the chest. (Not under a collar that stands.) `to`: where the cloth is (moved here); `data.pos`: where it was made. */
const LIES = .0014, STAYS = .15, EVEN = 3, SPARE = .0004;   // (metres off the skin that are left alone, and how much is left of what is over that)
const lain = (rest, root) => {
  const ids = [], much = [], ease = (a, b, v) => { const t = Math.min(1, Math.max(0, (v - a) / (b - a))); return t * t * (3 - 2 * t); };
  for (let i = 0; i < rest.length / 3; i++) { const y = rest[i * 3 + 1] - root[1]; const k = (1 - ease(.115, .175, Math.hypot(rest[i * 3], rest[i * 3 + 2] - root[2]))) * ease(-.095, -.050, y) * (1 - ease(.05, .07, y)); if (k > .01) { ids.push(i); much.push(k); } }
  return { ids, much };
};
export const layDown = (figure, tie, data, to) => {
  const { data: d, pos: B, nor: N } = figure, at = d.meta.bones.indexOf("neck01") * 6, { ids, much } = data.lain ??= lain(data.pos, d.joints.subarray(at, at + 3));
  const n = ids.length, way = new Float32Array(n * 3), whole = new Float32Array(to.length / 3), down = new Float32Array(n);
  for (let k = 0; k < n; k++) {
    const i = ids[k], o = i * 3; let off = 0, all = 0, x = 0, y = 0, z = 0;
    for (let j = tie.start[i]; j < tie.start[i + 1]; j++) { const p = tie.ix[j] * 3, a = to[o] - B[p], b = to[o + 1] - B[p + 1], c = to[o + 2] - B[p + 2], w = tie.we[j] / (a * a + b * b + c * c + 4e-5) ** 2; all += w; off += (a * N[p] + b * N[p + 1] + c * N[p + 2]) * w; x += N[p] * w; y += N[p + 1] * w; z += N[p + 2] * w; }   // (the nearest skin counts most: the neck rises beside it)
    const l = Math.hypot(x, y, z) || 1; way[k * 3] = x / l; way[k * 3 + 1] = y / l; way[k * 3 + 2] = z / l; whole[i] = down[k] = Math.max(0, off / all - LIES) * (1 - STAYS) * much[k];
  }
  // evened out along the cloth, so that its edge stays one line; never further down than each place may go
  if (tie.beside) for (let t = 0, { start, to: J } = tie.beside; t < EVEN; t++) { const next = new Float32Array(n); for (let k = 0; k < n; k++) { const i = ids[k], c = start[i + 1] - start[i]; let v = 0; for (let j = start[i]; j < start[i + 1]; j++) v += whole[J[j]]; next[k] = c ? Math.min(down[k] + SPARE, whole[i] * .5 + v / c * .5) : whole[i]; } for (let k = 0; k < n; k++) whole[ids[k]] = next[k]; }
  for (let k = 0; k < n; k++) for (let c = 0; c < 3; c++) to[ids[k] * 3 + c] -= way[k * 3 + c] * whole[ids[k]];
};
/** The skin between the neck and the shoulder joint went partly with the upper arm, and folded over itself beside the neck once that was lifted. There it goes with the collarbone instead, the arm
    taking hold only towards the joint. Clothes take their bones from the skin, so they go the same way; one that brings its own is given here too. Gives how much of each bone: { sw } anew. */
export const besideNeck = ({ joints, meta }, { pos, si, sw }) => {
  const B = meta.bones, at = (n) => B.indexOf(n) * 6, low = joints[at("neck01") + 1], out = Math.abs(joints[at("upperarm01.L")]), to = Uint8Array.from(sw);
  for (const side of ["L", "R"]) {
    const arm = [B.indexOf(`upperarm01.${side}`), B.indexOf(`upperarm02.${side}`)], collar = B.indexOf(`clavicle.${side}`);
    for (let i = 0; i < pos.length / 3; i++) {
      const x = Math.abs(pos[i * 3]) / out; if (x > .98 || Math.abs(pos[i * 3 + 1] - low) > .09) continue; const all = [0, 1, 2, 3].map((c) => i * 4 + c); if (!all.some((o) => sw[o] && arm.includes(si[o]))) continue;
      const on = all.find((o) => si[o] === collar && sw[o]) ?? all.find((o) => sw[o] && B[si[o]].startsWith("spine")); if (on === undefined) continue;
      const t = Math.min(1, Math.max(0, (x - .42) / .56)), much = t * t * (3 - 2 * t); for (const o of all) if (arm.includes(si[o])) { const kept = Math.round(to[o] * much); to[on] += to[o] - kept; to[o] = kept; }
    }
  }
  return to;
};
