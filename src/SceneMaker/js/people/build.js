// How big a grown person's head, arms and hands are for their height. The body's file came with a head about an eighth too small and arms some eight centimetres too short, on women and men alike,
// and it showed most on somebody tall. So every body is put right here, once, after its sliders and before anything is put on it: clothes, hair and his own heads (heads.js) go by the skin and the bones, and follow.
// Each bone has a share: a head and a hand grow evenly about where they begin, an arm grows along itself, and where two bones meet the skin goes over from the one to the other as it does when they bend.
// Measured against surveys of real adults: a woman of 167 cm has a head of about 21.5 cm and her fingertips hang at 0.38 of her height, a man of 180 one of about 23 and 0.38 (docs/integration/proportions/report.md).
// (`neck`: so much longer, and no more, that the chin of the larger head is as far above the shoulders as it was.)
export const BUILD = { her: { head: 1.15, neck: 1.125, upper: 1.05, fore: 1.13, hand: 1.1 }, him: { head: 1.14, neck: 1.125, upper: 1.15, fore: 1.08, hand: 1.06 } };
const NECK = { neck01: .35, neck02: .55, neck03: .8 };   // (how much of the head's growth the neck takes across, so that the one goes over into the other)

/** How much wider a bone of the neck gets. */
export const across = (who, bone) => 1 + (BUILD[who].head - 1) * (NECK[bone] ?? 0);
/** How much taller all this makes somebody whose crown, head and neck (where those bones begin) are this high: the same sum as below, for the one point that matters to their height. */
export const taller = (who, crown, head, neck) => (BUILD[who].head - 1) * (crown - head) + (BUILD[who].neck - 1) * (head - neck);

/** What each bone does to what lies on it: `at` (where it begins), `to` (where that comes to be) and `by`, nine numbers. J: the bones as the sliders leave them, each from its head to its tail. */
export const shares = (meta, J) => {
  const S = BUILD[meta.who], B = meta.bones, one = (s, t = s, u = s) => [s, 0, 0, 0, t, 0, 0, 0, u], point = (n) => { const o = B.indexOf(n) * 6; return [J[o], J[o + 1], J[o + 2]]; };
  const along = (a, b, s) => { const p = point(a), d = point(b).map((v, c) => v - p[c]), l = d[0] ** 2 + d[1] ** 2 + d[2] ** 2; return [0, 1, 2].flatMap((r) => [0, 1, 2].map((c) => (r === c ? 1 : 0) + (s - 1) * d[r] * d[c] / l)); };
  const arm = Object.fromEntries(["L", "R"].map((s) => [s, { upperarm: along(`upperarm01.${s}`, `lowerarm01.${s}`, S.upper), lowerarm: along(`lowerarm01.${s}`, `wrist.${s}`, S.fore) }])), out = [];
  B.forEach((n, i) => {
    const at = [J[i * 6], J[i * 6 + 1], J[i * 6 + 2]], up = out[meta.parents[i]], part = /^(upperarm|lowerarm)/.exec(n)?.[1], wide = across(meta.who, n);
    out.push({ at, to: up ? put(up, at) : at, by: n === "head" ? one(S.head) : n in NECK ? one(wide, S.neck, wide) : part ? arm[n.at(-1)][part] : /^(wrist|finger)/.test(n) ? one(S.hand) : null });
  }); return out;
};
const put = ({ at, to, by }, [x, y, z]) => { x -= at[0]; y -= at[1]; z -= at[2]; return by ? [to[0] + by[0] * x + by[1] * y + by[2] * z, to[1] + by[3] * x + by[4] * y + by[5] * z, to[2] + by[6] * x + by[7] * y + by[8] * z] : [to[0] + x, to[1] + y, to[2] + z]; };

/** The skin (`pos`) and the bones (`J`) put right, in place. */
export const grow = (data, pos, J) => {
  const { meta, si, sw } = data, all = shares(meta, J), n = pos.length / 3, moves = all.map(({ at, to, by }) => Boolean(by) || at.some((v, c) => Math.abs(v - to[c]) > 1e-7));
  for (let i = 0; i < n; i++) {
    const o = i * 3, q = i * 4; if (!(sw[q] && moves[si[q]]) && !(sw[q + 1] && moves[si[q + 1]]) && !(sw[q + 2] && moves[si[q + 2]]) && !(sw[q + 3] && moves[si[q + 3]])) continue;
    let x = 0, y = 0, z = 0, sum = 0; for (let c = q; c < q + 4; c++) {
      const w = sw[c]; if (!w) continue; const { at, to, by } = all[si[c]], a = pos[o] - at[0], b = pos[o + 1] - at[1], d = pos[o + 2] - at[2]; sum += w;
      if (by) { x += w * (to[0] + by[0] * a + by[1] * b + by[2] * d); y += w * (to[1] + by[3] * a + by[4] * b + by[5] * d); z += w * (to[2] + by[6] * a + by[7] * b + by[8] * d); } else { x += w * (to[0] + a); y += w * (to[1] + b); z += w * (to[2] + d); }
    } pos[o] = x / sum; pos[o + 1] = y / sum; pos[o + 2] = z / sum;
  }
  for (let i = 0; i < all.length; i++) { const o = i * 6, tail = put(all[i], [J[o + 3], J[o + 4], J[o + 5]]); for (let c = 0; c < 3; c++) { J[o + c] = all[i].to[c]; J[o + 3 + c] = tail[c]; } }
};
