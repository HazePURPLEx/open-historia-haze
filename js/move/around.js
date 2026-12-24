// What is around somebody, for whatever they wear that is loose: wings close where the other is and lift off an arm, a tail lies beside them on a
// seat, and nothing goes through a body or the floor. It only reads where the two are; nothing here is kept from one picture to the next.
import { RAD, add, addMul, clamp, dot, mix, mul, put, set, soft, spin, sub, unspin, v3 } from "./math.js";

const a = v3(), b = v3(), c = v3(), d = v3(), up = v3(), front = v3(), out = v3(), Y = v3(0, 1, 0), X = v3(1, 0, 0), Z = v3(0, 0, 1);
const most = (S, q, n) => { unspin(b, q, n); return 1 / Math.sqrt((b[0] / S.a) ** 2 + (b[1] / S.v) ** 2 + (b[2] / S.b) ** 2 || 1); };

export const createAround = (pair, ground) => {
  const near = (who) => pair.b[who]?.a && pair.b[1 - who]?.a && pair.gone[1 - who] !== 1;
  // The places on somebody that a wing could meet: [where, how thick]. They are the body's own numbers, so this is made once for each.
  const places = [null, null], parts = (o) => { const O = pair.b[o]; return places[o] ||= [...O.solids.map((S, i) => [S.c, i < 4 ? .13 : i === 4 ? .06 : i === 5 ? .1 : .06]), ...[0, 1].flatMap((k) => [[O.elbow[k], .05], [O.wrist[k], .045], [O.palmAt[k], .04], [O.knee[k], .07]])]; };
  return {
    // How wings sit: { back: degrees from straight out to the side (0) to straight behind (90), lift: degrees raised about their root }.
    // side: 1 their own left, -1 their right. reach: how long the wing is, drop: how far it hangs below its root, both in metres.
    wing(who, side, reach = .85, drop = .4, at = null) {
      const B = pair.b[who], O = pair.b[1 - who]; if (!B?.a) return { back: 20, lift: 0 }; const q = B.Q[5]; if (at) set(a, at.x ?? at[0], at.y ?? at[1], at.z ?? at[2]); else { spin(a, q, set(a, .062 * side, .02, -.1)); add(a, a, B.P[5]); }
      spin(up, q, Y); spin(front, q, Z); spin(out, q, X); mul(out, out, side); let back = 20, lift = 0;
      if (near(who)) for (const [p, r] of parts(1 - who)) {
        sub(c, p, a); const x = dot(c, out), y = dot(c, up), z = -dot(c, front), h = Math.hypot(x, z), here = soft((reach + .25 - Math.hypot(h, y)) / .3); if (here <= 0) continue;
        // Beside them: the wing goes behind whatever is there. Not for what is far below it or right at its root.
        const angle = Math.atan2(z, x) / RAD, beside = here * soft((x + .02) / .12) * soft((h - .1) / .14) * soft((y + drop + r + .1) / .12); if (angle > -100) back = Math.max(back, mix(20, clamp(angle + Math.atan2(r + .05, h) / RAD, 20, 88), beside));
        // On their back, below the root: the wing is raised until its lower edge is clear of it.
        const under = soft((z + .06) / .06) * soft((x + .16) / .08) * soft((.42 - h) / .12) * soft((.05 - y) / .06) * soft((y + drop + .12) / .1); if (under > 0) lift = Math.max(lift, under * (84 - Math.asin(clamp((-y - r) / drop, 0, 1)) / RAD));
      }
      // Sitting on something with more of it behind them: up over its back. Lying on their back on something: flat, out to the sides. A side that points down, or up: folded.
      const lying = soft((front[1] - .5) / .3), H = B.H, under = ground(H[0], H[2]), high = H[1] - under, sit = soft((.42 - high) / .14) * soft((under - .15) / .1) * soft((up[1] - .55) / .25), bed = lying * soft((.45 - high) / .15); set(d, -front[0], 0, -front[2]);
      if (sit > 0) { const g = ground(H[0] + d[0] * .24, H[2] + d[2] * .24); lift = Math.max(lift, 62 * sit * soft((g - under + .2) / .15)); }
      back = mix(back, 84, soft((Math.abs(out[1]) - .15) / .35)); if (lying > 0) { back = mix(mix(back, 84, lying), 0, bed); lift = mix(lift, 20, bed); }
      return { back, lift };
    },
    // A tail's turn about their own upright, in degrees: beside them when there's a seat or a bed behind them, on the side the other one isn't.
    tail(who) {
      const B = pair.b[who], O = pair.b[1 - who]; if (!B?.a) return 0; const q = B.Q[0], H = B.H; spin(front, q, Z); spin(out, q, X); const under = ground(H[0], H[2]), g = ground(H[0] - front[0] * .2, H[2] - front[2] * .2), high = H[1] - under;
      const sit = soft((.4 - high) / .14) * soft((g - .15) / .1), lie = soft((front[1] - .4) / .3) * soft((.45 - high) / .15); let s = -1; if (O?.a && pair.gone[1 - who] !== 1) { sub(c, O.H, H); if (dot(c, out) < -.03) s = 1; } return -86 * s * Math.max(sit, lie);
    },
    // Moves a point ({ x, y, z }, changed in place) out of the two of them, and off the floor or the seat. How far it had to go is given back.
    push(who, p, r = .02) {
      set(a, p.x, p.y, p.z); put(d, a);
      for (let o = 0; o < 2; o += 1) {
        const B = pair.b[o]; if (!B?.a || (o !== who && pair.gone[o] === 1)) continue; sub(c, a, B.H); if (dot(c, c) > 1.7) continue;
        for (let i = 0; i < 4; i += 1) { const S = B.solids[i]; sub(c, a, S.c); const l = Math.hypot(c[0], c[1], c[2]) || 1e-5; if (l > .34 + r) continue; mul(c, c, 1 / l); const need = most(S, B.Q[S.bone], c) * (o === who ? .9 : 1) + r - l; if (need > 0) addMul(a, a, c, need); }
        for (let k = 0; k < 2; k += 1) { this.bar(a, B.hipJ[k], B.knee[k], .082 + r, .058 + r); this.bar(a, B.knee[k], B.ankle[k], .058 + r, .04 + r); if (o !== who) this.bar(a, B.elbow[k], B.wrist[k], .045 + r, .035 + r); }
      }
      const g = ground(a[0], a[2]) + r; if (a[1] < g) { if (g - a[1] < .3 || g < .1) a[1] = g; } p.x = a[0]; p.y = a[1]; p.z = a[2]; return Math.hypot(a[0] - d[0], a[1] - d[1], a[2] - d[2]);
    },
    bar(p, A, C, r0, r1) { sub(b, C, A); const l = dot(b, b) || 1e-6; sub(c, p, A); const t = clamp(dot(c, b) / l, 0, 1), r = mix(r0, r1, t); addMul(c, c, b, -t); const h = Math.hypot(c[0], c[1], c[2]) || 1e-5; if (h < r) addMul(p, p, c, (r - h) / h); },
  };
};
