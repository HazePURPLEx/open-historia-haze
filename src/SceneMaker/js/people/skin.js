// The skin of a head that isn't a human's (look.heads[key].mix.skin, or the head's own), on anybody's face and body: its colours in the place of theirs, and scales over all of them that stay sharp from near by.
// The files are made by tools/scene-maker-heads/mixing/skin.py (`<head>.skin-her.webp`, `-him`: its colours on the shared mesh, its features left out) and scales.py (`scales.webp`, one for all). The list says `scaly`: [its skin as made, and from dark to light what its scales are on a body].

const LIN = Float32Array.from({ length: 256 }, (_, i) => (i / 255) ** 2.2), byte = (v) => Math.round(255 * Math.min(1, Math.max(0, v)) ** (1 / 2.2)), bright = (r, g, b) => .2126 * r + .7152 * g + .0722 * b;
const linear = (hex) => [1, 3, 5].map((i) => LIN[parseInt(hex.slice(i, i + 2), 16)]);

/** What is told of a head that wears that skin: `scaly`, as the list has it. */
export const skinMeta = (meta, scaly) => ({ ...meta, skin: scaly[0], tone: linear(scaly[2]), scaly: scaly.slice(1) });

// A muzzle is painted much lighter than the rest of its head: on another's face it is only a little lighter than what is round it.
const PALE = .3;
// Her own lips under it: how much of them stays, and how they darken to go with it.
const LIPS = [.72, .55, .46], LIPS_STAY = .75;
/** One head's pictures in the shared layout (`colour`, `slopes`: ImageData, written into) in that skin: lit and shaded as its own is, so that brows, lashes and nostrils stay; eyeballs stay too, and the lips keep their red. What a point has of the scales goes into the slopes' fourth byte.
 *  `skin`: the picture skin.py made; `mask`: which part is where (mixed.js); `tone`: how light this head's own skin is; `same`: it is its own skin, which stays where its scales are painted; `parts`: only where these parts of a face are. */
export const dress = ({ colour, slopes }, skin, mask, tone, { same = false, parts = null } = {}) => {
  const n = colour.width, h = n / 2, C = colour.data, S = slopes.data, M = mask.data, K = skin.data, w = skin.width, by = n / w, lt = bright(...tone), at4 = parts && Int32Array.from(parts, (p) => [0, 1, 2, h * 4][p]);
  for (let y = 0; y < n; y++) {
    const v = Math.max(0, Math.min(h - 1.001, (y - .5) / 2)), j = v | 0, g = v - j, row = j * n, k0 = Math.min(w - 1, (y / by) | 0) * w;
    for (let x = 0; x < n; x++) {
      const u = Math.max(0, Math.min(h - 1.001, (x - .5) / 2)), i = u | 0, f = u - i, a = (row + i) * 4, b = a + n * 4; if (at4) { let any = 0; for (const p of at4) any |= M[a + p] | M[a + 4 + p] | M[b + p] | M[b + 4 + p]; if (!any) continue; }
      const at = (q) => ((M[a + q] * (1 - f) + M[a + 4 + q] * f) * (1 - g) + (M[b + q] * (1 - f) + M[b + 4 + q] * f) * g) / 255, ball = at(h * 4 + 1), lip = at(h * 4 + 2), o = (y * n + x) * 4, k = (k0 + Math.min(w - 1, (x / by) | 0)) * 4, painted = same ? K[k + w * w * 8] / 255 : 0;
      if (painted < .996 || (same && parts)) {
        const r = LIN[C[o]], G = LIN[C[o + 1]], B = LIN[C[o + 2]], lit = same ? 1 : Math.min(1.7, bright(r, G, B) / lt), red = Math.max(0, Math.min(1, (r / (G + .004) - 1.35) / .6));   // (`red`: the rims of the eyes, a human's pink)
        const over = parts && same ? bright(r, G, B) / Math.max(.004, bright(LIN[K[k]], LIN[K[k + 1]], LIN[K[k + 2]])) : 1, held = over > 1 ? over ** (PALE - 1) : 1;
        for (let c = 0; c < 3; c++) { const own = c === 0 ? r : c === 1 ? G : B; let to = LIN[K[k + c]] * lit; if (same) to += (own * (1 - ball) * held + own * ball - to) * Math.max(painted, ball, lip); else { to += (own * LIPS[c] - to) * lip * LIPS_STAY; to += (own * (1 - red * (c === 0 ? .18 : c === 1 ? .10 : .25)) - to) * ball; } C[o + c] = byte(to); }
      }
      S[o + 3] = Math.round(K[k + w * w * 4] * (1 - Math.max(ball, lip * .85)) * (1 - .55 * painted));
    }
  }
};
/** The skin over an eye when it is shut, in the colour of the skin round it (`round`), as light and dark as it was; and how light the lips are now. */
export const dressLids = (shut, tone, round) => { const lt = bright(...tone); return Uint8Array.from(shut, (v, o) => { if (o % 4 === 3) return v; const i = o - o % 4; return byte(round[o % 4] * Math.min(1.7, bright(LIN[shut[i]], LIN[shut[i + 1]], LIN[shut[i + 2]]) / lt)); }); };
export const dressedLips = (lit) => lit.map((v) => v * (LIPS_STAY * LIPS.reduce((s, l, c) => s + l * [.30, .59, .11][c], 0) + (1 - LIPS_STAY)));
/** The colour of that skin round the eyes, on the shared mesh `S`. */
export const roundEyes = (S, skin) => {
  const sum = [0, 0, 0], w = skin.width; let n = 0;
  for (let i = 0; i < S.place.length; i++) { const p = S.place[i] * 3, x = Math.abs(S.at[p]), y = S.at[p + 1]; if (S.at[p + 2] < 2 || Math.abs(x - 1) > .9 || Math.abs(y) > .6) continue; const o = (Math.min(w - 1, (S.uv[i * 2 + 1] / 65535 * w) | 0) * w + Math.min(w - 1, (S.uv[i * 2] / 65535 * w) | 0)) * 4; for (let c = 0; c < 3; c++) sum[c] += LIN[skin.data[o + c]]; n++; }
  return sum.map((v) => v / Math.max(1, n));
};
