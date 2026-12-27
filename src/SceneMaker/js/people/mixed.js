// A face put together from several of his heads (look.heads[key].mix = { eyes, nose, mouth, jaw: another head's key }): her own but for those parts.
// It works because every head was also laid onto one shared mesh (tools/scene-maker-heads/mixing/): there the same place of the face is the same corner of the mesh and the same point of the picture for all of them. These files are only fetched for a
// mixed face; a head worn as it is keeps its own. A new head joins by having its three `.mix` files: the list (heads-list.js) then says `mixes`. Pure, but for `openMixed`.
import { openPack } from "./data.js"; import { openRims } from "./heads.js"; import { WHOLE_HEADS } from "./heads-list.js"; import { normals } from "./figure.js";

/** The parts that can be another's, in the order the files have them, and what the editor calls them. The eyes bring their brows. */
export const PARTS = ["eyes", "nose", "mouth", "jaw"];
export const canMix = (who, key) => WHOLE_HEADS.some((h) => h.key === key && h.who === who && h.mixes);
/** What is really another's on this head: { eyes: "hazel" }, or null where nothing is, and it is worn as it was made. */
export const mixOf = (key, mix) => { const own = WHOLE_HEADS.find((h) => h.key === key); if (!own?.mixes || !mix || typeof mix !== "object") return null; const all = PARTS.filter((p) => typeof mix[p] === "string" && mix[p] !== key && canMix(own.who, mix[p])).map((p) => [p, mix[p]]); return all.length ? Object.fromEntries(all) : null; };
/** One name for one such face. */
export const mixName = (key, mix) => `${key} ${PARTS.map((p) => mix[p] ?? "").join()}`;

const LIN = Float32Array.from({ length: 256 }, (_, i) => (i / 255) ** 2.2), FINE = 4095, BACK = Uint8Array.from({ length: FINE + 1 }, (_, i) => Math.round(255 * (i / FINE) ** (1 / 2.2)));

/** The shape. `S`: the shared mesh; `B`: her own head on it; `from`: { part: the head it comes from }. Gives what openPack gives for a head. */
export const mixShape = (S, B, from) => {
  const n = S.at.length / 3, tri = S.tri ??= Uint32Array.from(S.I, (i) => S.place[i]), parts = Object.keys(from).map((k) => ({ k, i: PARTS.indexOf(k), H: from[k] })), w = (v, i) => S.part[v * PARTS.length + i];
  // every part keeps its own form; what doesn't meet between two heads is spread out over the whole face (`rest`, worked out beforehand for each part of each head, and smooth)
  const rest = new Float32Array(n * 3); for (const { k, H } of parts) for (let o = 0; o < rest.length; o++) rest[o] += H[k][o] - B[k][o];
  const at = (H) => H.places ??= S.at.map((v, o) => v + H.off[o]), turned = (H) => H.turned ??= normals(at(H), tri, new Float32Array(n * 3)), P = Float32Array.from(at(B)); for (let v = 0; v < n; v++) for (const { i, H } of parts) { const g = w(v, i); if (g) for (let c = 0; c < 3; c++) P[v * 3 + c] += g * (H.off[v * 3 + c] - B.off[v * 3 + c]); } for (let o = 0; o < P.length; o++) P[o] += rest[o];
  // how it is turned: by its own form, and the little by which each head was turned otherwise than its form says
  const N = normals(P, tri, new Float32Array(n * 3)), nb = turned(B), all = parts.map(({ H }) => turned(H)); for (let v = 0; v < n; v++) { let own = 1; for (const { i } of parts) own -= w(v, i); let l = 0; for (let c = 0; c < 3; c++) { const o = v * 3 + c; let d = own * (B.nor[o] / 127 - nb[o]); parts.forEach(({ i, H }, j) => { d += w(v, i) * (H.nor[o] / 127 - all[j][o]); }); N[o] += d; l += N[o] ** 2; } l = Math.sqrt(l) || 1; for (let c = 0; c < 3; c++) N[v * 3 + c] /= l; }
  const m = S.place.length, pos = new Float32Array(m * 3), nor = new Int8Array(m * 3); for (let i = 0; i < m; i++) for (let c = 0; c < 3; c++) { pos[i * 3 + c] = P[S.place[i] * 3 + c]; nor[i * 3 + c] = Math.round(N[S.place[i] * 3 + c] * 127); }
  // where its mouth, chin, nose and the rest are now: with the skin that they are on
  const near = (name, mark) => { const v = S.meta.marks[name]; return [0, 1, 2].map((c) => { const o = v * 3 + c; let own = 1, s = P[o]; for (const { i, H } of parts) { own -= w(v, i); s += w(v, i) * (mark(H.meta)[c] - at(H)[o]); } return +(s + own * (mark(B.meta)[c] - at(B)[o])).toFixed(3); }); }, marks = Object.fromEntries(Object.keys(B.meta.at).map((k) => [k, near(k, (x) => x.at[k])])), eyes = from.eyes ?? B, nose = from.nose ?? B;
  const meta = { ...B.meta, at: marks, corner: near("corner", (x) => [...x.corner, x.at.lips[2]]).slice(0, 2), slopes: S.meta.slopes, sides: nose.meta.sides }; for (const k of ["iris", "eyes", "lashes"]) { delete meta[k]; if (eyes.meta[k] !== undefined) meta[k] = eyes.meta[k]; } if (meta.sides === undefined) delete meta.sides;
  // (the skin of a shut eye goes with the eyes, in the colour of the rest of her)
  let shut = B.shut; if (from.eyes) { const by = toned(B, eyes); shut = Uint8Array.from(eyes.shut, (v, o) => (o % 4 === 3 ? v : BACK[Math.min(FINE, Math.round(LIN[v] * by[o % 4] * FINE))])); }
  // where make-up goes: round these eyes, and on these lips, wherever they came to be
  const lips = from.mouth ?? B, by = toned(B, lips), bent = (m) => m.corner[1] - m.at.lips[1]; if (B.rims && eyes.rims && lips.rims) meta.mouth = [lips.meta.corner[0] / meta.corner[0], bent(meta) - bent(lips.meta), meta.corner[0]];
  return { meta, pos, nor, uv: S.uv, I: S.I, dark: S.dark, shut, ring: B.ring, ...(eyes.lie && { lie: eyes.lie }), ...(meta.mouth && { rims: Uint8Array.from([...eyes.rims.subarray(0, 384), ...lips.rims.subarray(384)]), lit: lips.lit.map((v) => v * (by[0] * .30 + by[1] * .59 + by[2] * .11)) }) };
};
const toned = (B, H) => B.meta.tone.map((v, c) => v / H.meta.tone[c]);

/** The pictures, four bytes to a point, written into her own (`base`: { colour, slopes }). `from`: [{ part (its number), by (toned), colour, slopes }]; `mask`: which part is where, half as wide and in two halves (eyes, nose, mouth; jaw, the eyeball); `size`: how wide the pictures are. Gives way now and then. */
export function* mixPictures(size, base, mask, from) {
  const half = size / 2, wide = size, SPOT = [[0, 0], [0, 1], [0, 2], [half, 0]], few = from.map((f) => ({ ...f, dx: SPOT[f.part][0], ch: SPOT[f.part][1] })), g = new Float32Array(few.length), C = base.colour, S = base.slopes;
  for (let y = 0; y < size; y++) {
    if (y % 128 === 127) yield; const v = Math.max(0, Math.min(half - 1.001, (y - .5) / 2)), y0 = v | 0, fy = v - y0;
    for (let x = 0; x < size; x++) {
      const u = Math.max(0, Math.min(half - 1.001, (x - .5) / 2)), x0 = u | 0, fx = u - x0, o0 = y0 * wide + x0, o1 = o0 + wide, at = (dx, ch) => { const a = (o0 + dx) * 4 + ch, b = (o1 + dx) * 4 + ch; return ((mask[a] * (1 - fx) + mask[a + 4] * fx) * (1 - fy) + (mask[b] * (1 - fx) + mask[b + 4] * fx) * fy) / 255; };
      let sum = 0; for (let i = 0; i < few.length; i++) sum += g[i] = at(few[i].dx, few[i].ch); if (sum < .002) continue; if (sum > 1) { for (let i = 0; i < few.length; i++) g[i] /= sum; sum = 1; }
      const o = (y * size + x) * 4, own = 1 - sum, ball = few[0].part ? 0 : at(half, 1); for (let c = 0; c < 3; c++) { let l = own * LIN[C[o + c]], s = own * S[o + c]; for (let i = 0; i < few.length; i++) { const f = few[i], by = f.part ? f.by[c] : f.by[c] * (1 - ball) + ball; l += g[i] * by * LIN[f.colour[o + c]]; s += g[i] * f.slopes[o + c]; } C[o + c] = BACK[l >= 1 ? FINE : Math.round(l * FINE)]; S[o + c] = Math.round(s); }
    }
  }
}

/** Opens what mixing needs, and keeps the small of it. `at`: the folder of the people's files. */
export class Mixer {
  constructor(at, onBytes) { this.at = at; this.onBytes = onBytes; this.kept = new Map(); }
  #keep(name, get) { if (!this.kept.has(name)) this.kept.set(name, get().catch((e) => { this.kept.delete(name); throw e; })); return this.kept.get(name); }
  #file(name) { return this.#keep(name, async () => { const res = await fetch(this.at + name); if (!res.ok) throw new Error(`${name}: ${res.status}`); const b = await res.blob(); this.onBytes?.(b.size); return b; }); }
  #pack(name) { return this.#keep(name, () => openPack(this.at + name, this.onBytes)); }
  /** Its points, as they are in the file. */
  async #points(name) { const bmp = await createImageBitmap(await this.#file(name), { colorSpaceConversion: "none", premultiplyAlpha: "none" }), { width: w, height: h } = bmp, cv = typeof OffscreenCanvas === "function" ? new OffscreenCanvas(w, h) : Object.assign(document.createElement("canvas"), { width: w, height: h }), cx = cv.getContext("2d", { willReadFrequently: true }); cx.drawImage(bmp, 0, 0); bmp.close(); return cx.getImageData(0, 0, w, h); }
  /** { data, colour, slopes }: the shape as openPack gives one, and two ImageData. `mix` as mixOf gives it. */
  async open(who, key, mix) {
    const names = [...new Set([key, ...Object.values(mix)])], [S, ...heads] = await Promise.all([this.#pack(`shared.${who}.bin`), ...names.map((k) => this.#pack(`${k}.mix.bin`).then(async (H) => { if (!("rims" in H)) Object.assign(H, { rims: null }, await openRims(this.at, k, this.onBytes)); return H; }))]), of = (k) => heads[names.indexOf(k)], from = Object.fromEntries(Object.entries(mix).map(([p, k]) => [p, of(k)])), data = mixShape(S, of(key), from), breath = () => new Promise((r) => setTimeout(r));
    await breath(); const mask = await this.#points(`shared.${who}.parts.webp`), base = {}; base.colour = await this.#points(`${key}.mix-c.webp`); base.slopes = await this.#points(`${key}.mix-n.webp`); const had = new Map(), bits = [];
    for (const [p, k] of Object.entries(mix)) { if (!had.has(k)) had.set(k, { colour: (await this.#points(`${k}.mix-c.webp`)).data, slopes: (await this.#points(`${k}.mix-n.webp`)).data }); bits.push({ part: PARTS.indexOf(p), by: toned(of(key), of(k)), ...had.get(k) }); }
    const work = mixPictures(base.colour.width, { colour: base.colour.data, slopes: base.slopes.data }, mask.data, bits); let last = performance.now(); while (!work.next().done) if (performance.now() - last > 24) { await breath(); last = performance.now(); }
    return { data, ...base };
  }
}
