// A face put together from several of his heads (look.heads[key].mix = { eyes, nose, mouth, jaw: another head's key }): her own but for those parts.
// It works because every head was also laid onto one shared mesh (tools/scene-maker-heads/mixing/): there the same place of the face is the same corner of the mesh and the same point of the picture for all of them. These files are only fetched for a
// mixed face; a head worn as it is keeps its own. A new head joins by having its three `.mix` files: the list (heads-list.js) then says `mixes`. Pure, but for `openMixed`.
import { openPack, openRims } from "./data.js";  import { WHOLE_HEADS } from "./heads-list.js"; import { normals } from "./figure.js";

import { FEATURES, PARTS, beardWhole, canMix, mixOf, wornMix } from "./mixes.js"; import { dress, dressLids, dressedLips, roundEyes, skinMeta } from "./skin.js"; import { earsOn, withEars } from "./ears.js"; import { hornsOn, withHorns } from "./horns.js"; export { FEATURES, PARTS, beardWhole, canMix, mixOf, wornMix };
/** One name for one such face. */
export const mixName = (key, mix) => `${key} ${PARTS.map((p) => mix[p] ?? "").join()}`;

const LIN = Float32Array.from({ length: 256 }, (_, i) => (i / 255) ** 2.2), FINE = 4095, BACK = Uint8Array.from({ length: FINE + 1 }, (_, i) => Math.round(255 * (i / FINE) ** (1 / 2.2)));

/** The shape. `S`: the shared mesh; `B`: her own head on it; `from`: { part: the head it comes from }. Gives what openPack gives for a head. */
export const mixShape = (S, B, from) => {
  const n = S.at.length / 3, tri = S.tri ??= Uint32Array.from(S.I, (i) => S.place[i]), parts = Object.keys(from).map((k) => ({ k, i: FEATURES.indexOf(k), H: from[k] })), w = (v, i) => S.part[v * FEATURES.length + i];
  // every part keeps its own form; what doesn't meet between two heads is spread out over the whole face (`rest`, worked out beforehand for each part of each head, and smooth)
  const rest = new Float32Array(n * 3); for (const { k, H } of parts) for (let o = 0; o < rest.length; o++) rest[o] += H[k][o] - B[k][o];
  const at = (H) => H.places ??= S.at.map((v, o) => v + H.off[o]), turned = (H) => H.turned ??= normals(at(H), tri, new Float32Array(n * 3)), P = Float32Array.from(at(B)); for (let v = 0; v < n; v++) for (const { i, H } of parts) { const g = w(v, i); if (g) for (let c = 0; c < 3; c++) P[v * 3 + c] += g * (H.off[v * 3 + c] - B.off[v * 3 + c]); } for (let o = 0; o < P.length; o++) P[o] += rest[o];
  // how it is turned: by its own form, and the little by which each head was turned otherwise than its form says
  const N = normals(P, tri, new Float32Array(n * 3)), nb = turned(B), all = parts.map(({ H }) => turned(H)); for (let v = 0; v < n; v++) { let own = 1; for (const { i } of parts) own -= w(v, i); let l = 0; for (let c = 0; c < 3; c++) { const o = v * 3 + c; let d = own * (B.nor[o] / 127 - nb[o]); parts.forEach(({ i, H }, j) => { d += w(v, i) * (H.nor[o] / 127 - all[j][o]); }); N[o] += d; l += N[o] ** 2; } l = Math.sqrt(l) || 1; for (let c = 0; c < 3; c++) N[v * 3 + c] /= l; }
  const m = S.place.length, pos = new Float32Array(m * 3), nor = new Int8Array(m * 3); for (let i = 0; i < m; i++) for (let c = 0; c < 3; c++) { pos[i * 3 + c] = P[S.place[i] * 3 + c]; nor[i * 3 + c] = Math.round(N[S.place[i] * 3 + c] * 127); }
  // where its mouth, chin, nose and the rest are now: with the skin that they are on
  const near = (name, mark) => { const v = S.meta.marks[name]; return [0, 1, 2].map((c) => { const o = v * 3 + c; let own = 1, s = P[o]; for (const { i, H } of parts) { own -= w(v, i); s += w(v, i) * (mark(H.meta)[c] - at(H)[o]); } return +(s + own * (mark(B.meta)[c] - at(B)[o])).toFixed(3); }); }, marks = Object.fromEntries(Object.keys(B.meta.at).map((k) => [k, near(k, (x) => x.at[k])])), eyes = from.eyes ?? B, nose = from.nose ?? B;
  const meta = { ...B.meta, at: marks, corner: near("corner", (x) => [...x.corner, x.at.lips[2]]).slice(0, 2), slopes: S.meta.slopes, sides: nose.meta.sides }; for (const k of ["iris", "eyes", "lashes", "slant"]) { delete meta[k]; if (eyes.meta[k] !== undefined) meta[k] = eyes.meta[k]; } if (meta.sides === undefined) delete meta.sides;
  // (the skin of a shut eye goes with the eyes, in the colour of the rest of her)
  let shut = B.shut; if (from.eyes) { const by = toned(B, eyes); shut = Uint8Array.from(eyes.shut, (v, o) => (o % 4 === 3 ? v : BACK[Math.min(FINE, Math.round(by[o % 4][v] * FINE))])); }
  // where make-up goes: round these eyes, and on these lips, wherever they came to be
  const lips = from.mouth ?? B, bent = (m) => m.corner[1] - m.at.lips[1]; if (B.rims && eyes.rims && lips.rims) meta.mouth = [lips.meta.corner[0] / meta.corner[0], bent(meta) - bent(lips.meta), meta.corner[0]];
  return { meta, pos, nor, uv: S.uv, I: S.I, dark: nose.meta.nostrils === false ? new Uint8Array(S.dark.length) : S.dark, shut, ring: B.ring, ...(eyes.lie && { lie: eyes.lie }), ...(meta.mouth && { rims: Uint8Array.from([...eyes.rims.subarray(0, 384), ...lips.rims.subarray(384)]), lit: lips.lit.map((v) => lipLight(B, lips, v)) }), ...(eyes.sight && { sight: eyes.sight, irises: eyes.irises }) };
};
const bright = (r, g, b) => .2126 * r + .7152 * g + .0722 * b, lighterBy = (B, H) => Math.max(0, B.meta.tone.reduce((sum, v, c) => sum + Math.log2(v / H.meta.tone[c]), 0) / 3);
/** What each of the 256 steps of red, green and blue on `H` is in the skin of `B`. On skin much lighter than her own, what stands out from it (the light on a nose) stands out less, or it would go white. */
/** A nose painted much lighter than the cheeks (`nose` in the file, the men's) is no lighter beside the new ones than her own was there; and the light skin round a dark man's lips (his mouth) stands out less still. */
const PALE = .3;   // (a scaly head is much lighter about the mouth than elsewhere, and on a human's skin that would be chalk white: there it is only a little lighter)
export const toned = (B, H, part = "") => { const g = 1 / (1 + .35 * lighterBy(B, H)), b = B.meta, h = H.meta, over = part === "nose" && b.nose && h.nose ? Math.log(bright(...h.nose) / bright(...h.tone)) : 0, up = over > .05 ? Math.min(g, Math.max(0, Math.log(bright(...b.nose) / bright(...b.tone)) / over)) : part === "mouth" && b.nose && h.nose ? g * (1 - .7 * Math.min(1, lighterBy(B, H) / .8)) : g, most = h.scales && part && part !== "eyes" ? Math.min(up, PALE) : up; return b.tone.map((v, c) => LIN.map((l) => { const q = l / h.tone[c]; return v * q ** (q > 1 ? most : g); })); };
/** The lips of dark skin on much lighter skin: as bright beside it as they are beside their own, they would be white. There they are darker than the skin round them, as lips are on it, and keep what is pink in them, a little warmer. Null where that isn't so. */
const WARM = { him: [.92, .62, .55] };   // (a man's: measured on the lips of the lighter men, or they were grey)
export const lipsOn = (B, H) => { const much = Math.min(1, lighterBy(B, H) / .8); return much > .05 ? { much, from: bright(...H.meta.tone), by: B.meta.tone.map((v, c) => v / H.meta.tone[c] * (WARM[B.meta.who] ?? [1.12, .94, .8])[c]) } : null; };
// how light a lip of `H` that is `v` light comes out on `B`, by the two above: lipstick goes by it
const lipLight = (B, H, v) => { const on = lipsOn(B, H), g = 1 / (1 + .35 * lighterBy(B, H)), L = on && Math.max(.02, v / on.from), much = on?.much ?? 0; return [.30, .59, .11].reduce((sum, w, c) => sum + w * (B.meta.tone[c] * (v / H.meta.tone[c]) ** g * (1 - much) + (on ? v * on.by[c] * (.40 + .13 * Math.min(2, L)) / L * much : 0)), 0); };

/** The pictures, four bytes to a point, written into her own (`base`: { colour, slopes }). `from`: [{ part (its number), by (as `toned` gives it), lips (lipsOn, for the mouth), colour, slopes }]; `mask`: which part is where, half as wide and in two halves (eyes, nose, mouth; jaw, the eyeball, the lips); `size`: how wide the pictures are. Gives way now and then. */
// Scales end one by one, not in a line: where skin with scales goes over into skin without, the colours go over evenly, and each scale is still there or isn't any more, by how light it is painted beside the points round it (`FAR_OFF` away). They reach a little further than their colour.
const FAR_OFF = 9, RING = [[-1, 0], [1, 0], [0, -1], [0, 1], [-.7, -.7], [.7, -.7], [-.7, .7], [.7, .7]].map(([x, y]) => [Math.round(x * FAR_OFF), Math.round(y * FAR_OFF)]);
/** The colours round a point of a picture, without its scales. */
const roundIt = (C, size, x, y, out) => { out[0] = out[1] = out[2] = 0; for (const [a, b] of RING) { const o = (Math.min(size - 1, Math.max(0, y + b)) * size + Math.min(size - 1, Math.max(0, x + a))) * 4; for (let c = 0; c < 3; c++) out[c] += C[o + c] / RING.length; } return out; };
/** How much of the scales is there, where the skin that they are on is `g` of what one sees, for a scale so much lighter (`up`). */
const standing = (g, up) => { const v = Math.min(1, Math.max(0, .5 + 1.6 * (2 * Math.sqrt(g) - 1.1 + .7 * Math.max(-1, Math.min(1, up / .5))))); return v * v * (3 - 2 * v); };
export function* mixPictures(size, base, mask, from) {
  const half = size / 2, wide = size, SPOT = [[0, 0], [0, 1], [0, 2], [half, 0]], few = from.map((f) => ({ ...f, dx: SPOT[f.part][0], ch: SPOT[f.part][1], far: 0, lit: 0 })), many = few.length, off = Int32Array.from(few, (f) => f.dx * 4 + f.ch), g = new Float32Array(many), C = base.colour, S = base.slopes, eyes = few[0].part ? 0 : 1, most = half - 1.001, last = half - 1;
  const four = from.some((f) => f.four), scaly = from.some((f) => !f.scales !== !base.scales), even = [0, 0, 0], low = [0, 0, 0], lean = [0, 0, 0], flat = [0, 0, 0], at0 = scaly && base.scales ? C.slice() : C, at1 = S, PLAIN = [LIN, LIN, LIN];   // (its own colours round a point are asked for once some of them are done: from a copy)
  // for each row of the mask where the first and the last point is that any of these parts has something of: most of the picture is none of theirs
  const first = new Int32Array(half).fill(half), end = new Int32Array(half).fill(-1); for (let y = 0; y < half; y++) { const o = y * wide * 4, any = (x) => { for (let i = 0; i < many; i++) if (mask[o + x * 4 + off[i]]) return true; return false; }; let a = 0; while (a < half && !any(a)) a++; if (a === half) continue; let b = last; while (!any(b)) b--; first[y] = a; end[y] = b; }
  for (let y = 0; y < size; y++) {
    if (y % 128 === 127) yield; const v = Math.max(0, Math.min(most, (y - .5) / 2)), y0 = v | 0, fy = v - y0, gy = 1 - fy, row0 = y0 * wide, y1 = Math.min(last, y0 + 1), stop = Math.min(size - 1, Math.max(end[y0], end[y1]) * 2 + 3);
    for (let x = Math.max(0, Math.min(first[y0], first[y1]) * 2 - 3); x <= stop; x++) {
      const u = Math.max(0, Math.min(most, (x - .5) / 2)), x0 = u | 0, fx = u - x0, gx = 1 - fx, o0 = (row0 + x0) * 4, o1 = o0 + wide * 4;
      let sum = 0; for (let i = 0; i < many; i++) { const a = o0 + off[i], b = o1 + off[i], m = mask[a] | mask[a + 4] | mask[b] | mask[b + 4]; sum += g[i] = m ? ((mask[a] * gx + mask[a + 4] * fx) * gy + (mask[b] * gx + mask[b + 4] * fx) * fy) / 255 : 0; } if (sum < .002) continue; if (sum > 1) { for (let i = 0; i < many; i++) g[i] /= sum; sum = 1; }
      const o = (y * size + x) * 4, own = 1 - sum, at = (ch) => { const a = o0 + half * 4 + ch, b = o1 + half * 4 + ch; return ((mask[a] * gx + mask[a + 4] * fx) * gy + (mask[b] * gx + mask[b + 4] * fx) * fy) / 255; }, ball = eyes ? at(1) : 0; for (let i = 0; i < many; i++) { const f = few[i]; if (f.lips) { f.far = f.lips.much * at(2); if (f.far) { const L = Math.max(.02, bright(LIN[f.colour[o]], LIN[f.colour[o + 1]], LIN[f.colour[o + 2]]) / f.lips.from); f.lit = (.40 + .13 * Math.min(2, L)) / L; } } }
      if (scaly) {   // (some of it has scales, and some hasn't)
        let G = base.scales ? own : 0; for (let i = 0; i < many; i++) if (few[i].scales) G += g[i];
        if (G > .004 && G < .996) {
          const its = (F, by, share, lip) => { roundIt(F.colour, size, x, y, even); const here = bright(LIN[F.colour[o]], LIN[F.colour[o + 1]], LIN[F.colour[o + 2]]), there = bright(LIN[Math.round(even[0])], LIN[Math.round(even[1])], LIN[Math.round(even[2])]); up += share * Math.log((here + .01) / (there + .01)); for (let c = 0; c < 3; c++) { lean[c] += share * F.slopes[o + c]; low[c] += share * G * (by[c][Math.round(even[c])] * (1 - lip) + LIN[F.colour[o + c]] * lip); } }; let up = 0; lean.fill(0); low.fill(0); flat.fill(0);
          if (own) { if (base.scales) { const F = { colour: at0, slopes: at1 }; its(F, PLAIN, own / G, 0); } else for (let c = 0; c < 3; c++) { low[c] += own * LIN[C[o + c]]; flat[c] += own * S[o + c]; } }
          for (let i = 0; i < many; i++) { if (!g[i]) continue; const f = few[i]; if (f.scales) its(f, f.by, g[i] / G, f.part ? 0 : ball); else for (let c = 0; c < 3; c++) { const v = f.colour[o + c], by = f.far ? f.by[c][v] * (1 - f.far) + LIN[v] * f.lips.by[c] * f.lit * f.far : f.by[c][v]; low[c] += g[i] * (f.part ? by : by * (1 - ball) + LIN[v] * ball); flat[c] += g[i] * f.slopes[o + c]; } }
          const p = standing(G, up), lit = Math.exp(up * p * (.45 + .55 * G)); for (let c = 0; c < 3; c++) { C[o + c] = BACK[Math.round(FINE * Math.min(1, low[c] * lit))]; S[o + c] = Math.round(flat[c] / (1 - G) * (1 - p) + lean[c] * p); } continue;
        }
      }
      for (let c = 0; c < 3; c++) { let l = own * LIN[C[o + c]], s = own * S[o + c]; for (let i = 0; i < many; i++) { if (!g[i]) continue; const f = few[i], v = f.colour[o + c], by = f.far ? f.by[c][v] * (1 - f.far) + LIN[v] * f.lips.by[c] * f.lit * f.far : f.by[c][v]; l += g[i] * (f.part ? by : by * (1 - ball) + LIN[v] * ball); s += g[i] * f.slopes[o + c]; } C[o + c] = BACK[l >= 1 ? FINE : Math.round(l * FINE)]; S[o + c] = Math.round(s); }
      if (four) { let s = own * S[o + 3]; for (let i = 0; i < many; i++) s += g[i] * few[i].slopes[o + 3]; S[o + 3] = Math.round(s); }
    }
  }
}

/** What is told of a face in the skin `scaly` (skin.js): its shut lids and its lips go with it. `eyes`, `lips`: the heads those are of; `skin`: whose skin it is, on whom both are as they were made. */
const inSkin = (S, data, scaly, picture, eyes, lips, skin) => ({ ...data, meta: skinMeta(data.meta, scaly), shut: eyes.meta.key === skin ? eyes.shut : dressLids(eyes.shut, eyes.meta.tone, roundEyes(S, picture)), ...(data.lit && { lit: lips.meta.key === skin ? lips.lit : dressedLips(lips.lit) }) });

const LIN_BY = [LIN, LIN, LIN];   // (her own ears: in her own colours)
// How many heads are kept opened for mixing: one face is made of five at most.
const OPEN = 6;
const ALIKE = ["mix-c", "mix-n"];   // (its colours, and its slopes)
/** Opens what mixing needs, and keeps the small of it, for the last few heads. `at`: the folder of the people's files; `alone`: nothing else waits for it, so it needn't give way. */
export class Mixer {
  constructor(at, onBytes, alone = false) { this.at = at; this.onBytes = onBytes; this.alone = alone; this.kept = new Map(); this.heads = new Map(); }
  // (a head's files go together, once six others were wanted since)
  #wanted(keys) { for (const k of keys) { this.heads.delete(k); this.heads.set(k, true); } while (this.heads.size > OPEN) { const [old] = this.heads.keys(); this.heads.delete(old); for (const name of [...this.kept.keys()]) if (name.startsWith(`${old}.`)) this.kept.delete(name); } }
  #keep(name, get) { if (!this.kept.has(name)) this.kept.set(name, get().catch((e) => { this.kept.delete(name); throw e; })); return this.kept.get(name); }
  #file(name) { return this.#keep(name, async () => { const res = await fetch(this.at + name); if (!res.ok) throw new Error(`${name}: ${res.status}`); const b = await res.blob(); this.onBytes?.(b.size); return b; }); }
  #pack(name) { return this.#keep(name, () => openPack(this.at + name, this.onBytes)); }
  /** Where each part of a face is; the last one asked for stays open, as nearly everybody after them is asked for by the same one. */
  #mask(who) { if (this.mask?.who !== who) { const points = this.#points(`shared.${who}.parts.webp`); this.mask = { who, points }; points.catch(() => { if (this.mask?.points === points) this.mask = null; }); } return this.mask.points; }
  /** Its points, as they are in the file. */
  async #points(name) { const bmp = await createImageBitmap(await this.#file(name), { colorSpaceConversion: "none", premultiplyAlpha: "none" }), { width: w, height: h } = bmp, cv = typeof OffscreenCanvas === "function" ? new OffscreenCanvas(w, h) : Object.assign(document.createElement("canvas"), { width: w, height: h }), cx = cv.getContext("2d", { willReadFrequently: true }); cx.drawImage(bmp, 0, 0); bmp.close(); return cx.getImageData(0, 0, w, h); }
  /** { data, colour, slopes }: the shape as openPack gives one, and two ImageData. `mix` as mixOf gives it. */
  async open(who, key, mix) {
    // (its pictures are opened all at once, while the shape is made)
    const names = [...new Set([key, ...FEATURES.map((p) => mix[p]).filter(Boolean)])], listed = WHOLE_HEADS.find((h) => h.key === key), skin = mix.skin || (listed?.scaly ? key : ""), scaly = skin && WHOLE_HEADS.find((h) => h.key === skin).scaly, skinPic = skin ? this.#points(`${skin}.skin-${who}.webp`) : null, has = listed?.ears, own = has ? key : "", worn = mix.ears || own, under = has === "bare" && worn !== own ? own : ""; this.#wanted([...new Set([...names, worn, under, skin].filter(Boolean))]); const pictures = [this.#mask(who), ...names.flatMap((k) => ALIKE.map((n) => this.#points(`${k}.${n}.webp`)))]; const earsOf = (k) => [this.#pack(`${k}.ears.bin`), this.#points(`${k}.ears-c.webp`), this.#points(`${k}.ears-n.webp`)], ears = worn ? Promise.all([this.#pack(`shared.${who}.ears.bin`), ...earsOf(worn), ...(under ? earsOf(under) : [])]) : null; const horns = listed?.horns ? Promise.all([this.#pack(`${key}.horns.bin`), this.#points(`${key}.horns-c.webp`), this.#points(`${key}.horns-n.webp`)]) : null; for (const q of [...pictures, ears, horns, skinPic]) q?.catch(() => {}); const [S, ...heads] = await Promise.all([this.#pack(`shared.${who}.bin`), ...names.map((k) => this.#pack(`${k}.mix.bin`).then(async (H) => { if (!("rims" in H)) Object.assign(H, { rims: null }, await openRims(this.at, k, this.onBytes)); return H; }))]), of = (k) => heads[names.indexOf(k)], from = Object.fromEntries(FEATURES.filter((p) => mix[p]).map((p) => [p, of(mix[p])])), breath = () => (this.alone ? null : new Promise((r) => setTimeout(r)));
    let data = mixShape(S, of(key), from), on = null; const itsSkin = await skinPic, worn_ = scaly ? { meta: skinMeta(of(key).meta, scaly) } : of(key); if (scaly) data = inSkin(S, data, scaly, itsSkin, of(mix.eyes || key), of(mix.mouth || key), skin); const [H, E, colour, slopes, B, bareC, its_] = (await ears) ?? []; if (E) ({ data, ears: on } = withEars(S, H, data, E, worn === own)); const [K, ...theirs] = (await horns) ?? []; if (K) data = withHorns(S, data, of(key), K);
    await breath(); const [mask, ...points] = await Promise.all(pictures), its = (k) => { const i = names.indexOf(k) * 2; return { colour: points[i], slopes: points[i + 1] }; }, base = its(key);
    const bits = Object.entries(mix).filter(([p]) => FEATURES.includes(p)).map(([p, k]) => ({ part: FEATURES.indexOf(p), by: scaly ? LIN_BY : toned(of(key), of(k), p), lips: p === "mouth" && !scaly ? lipsOn(of(key), of(k)) : null, scales: scaly ? 0 : of(k).meta.scales, four: Boolean(scaly), colour: its(k).colour.data, slopes: its(k).slopes.data }));
    // (all of them in the one skin first, each lit as it is; so there is nothing left to match where they meet)
    if (scaly) for (const k of names) { await breath(); dress(its(k), itsSkin, mask, of(k).meta.tone, { same: k === skin, parts: k === key ? null : FEATURES.flatMap((p, i) => (mix[p] === k ? [i] : [])) }); }
    const work = !bits.length ? [][Symbol.iterator]() : mixPictures(base.colour.width, { colour: base.colour.data, slopes: base.slopes.data, scales: scaly ? 0 : of(key).meta.scales }, mask.data, bits); let last = performance.now(); while (!work.next().done) if (!this.alone && performance.now() - last > 24) { await breath(); last = performance.now(); }
    if (on) { await breath(); earsOn(on, base, { colour, slopes }, worn === key && (!scaly || skin === key) ? LIN_BY : toned(worn_, E), { bare: B ? { E: B, colour: bareC, slopes: its_ } : null, asIs: worn === key && has === "bare" }); }
    if (K) hornsOn(K, { ...base, scaly }, { colour: theirs[0], slopes: theirs[1] });
    return { data, ...base };
  }
}
