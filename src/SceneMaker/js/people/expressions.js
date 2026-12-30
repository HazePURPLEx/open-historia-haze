// What a face can do besides what came with the body (`x_…` in {who}.bin): cheeks that rise, lips that lift off the teeth, corners that sink, inner brows that draw up, one brow alone,
// a lower lip under the teeth, half a smile. Each is worked out once from where this body's eyes, lips and teeth are, point by point of its skin, so it goes with every face made
// of it. What the lids do is worked out for each face by itself (lids.js). `whole` says what goes with what. Pure numbers, no three.js.
import { normals, spread } from "./figure.js";
const soft = (a, b, x) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); }, bell = (d, r) => Math.exp(-((d / r) ** 2)), hold = (v) => Math.min(1, Math.max(0, v || 0));
/** The ones made here, after those of the body itself. `narrow` and `stare` are the lids'. */
export const MORE = ["cheek", "lift", "down", "browIn", "browL", "tuck", "smirk", "teeth", "narrow", "stare"], OF_LIDS = ["narrow", "stare"];

/** The upper and the lower teeth came as one piece, joined by a strip at the very back that stretched as the jaw went down: the triangles of `tri` without that strip. */
export const apart = (data, tri) => {
  const n = data.pos.length / 3, low = new Uint8Array(n), ix = data.x_openi, d = data.x_opend; if (!ix) return tri; for (let i = 0; i < ix.length; i++) if (d[i * 3 + 1] * 5e-5 < -.003) low[ix[i]] = 1;
  const V = data.headV, out = []; for (let t = 0; t < tri.length; t += 3) { const a = tri[t], b = tri[t + 1], c = tri[t + 2], q = low[V[a]] + low[V[b]] + low[V[c]]; if (data.headPart[a] !== 2 || q === 0 || q === 3) out.push(a, b, c); } return tri.constructor.from(out);
};

/** What each drawn corner of the head is, for its colour: the first ring of skin that turns in over the lips, and the corners of the mouth from inside, are the mouth's lining. As skin they showed as a bright cheek in an open mouth. */
export const lining = (data) => {
  if (data.lined) return data.lined; const { headV: V, headPart: part, headI: I, pos: P } = data, L = data.meta.land.lips.at, touch = new Set(), in_ = new Float32Array(P.length / 3), size = new Float32Array(P.length / 3), out = Uint8Array.from(part);
  for (let t = 0; t < I.length; t += 3) { const c = [I[t], I[t + 1], I[t + 2]], [a, b, d] = c.map((q) => V[q] * 3); if (c.some((q) => part[q] === 1)) for (const q of c) if (part[q] === 0) touch.add(V[q]); const ux = P[b] - P[a], uy = P[b + 1] - P[a + 1], uz = P[b + 2] - P[a + 2], vx = P[d] - P[a], vy = P[d + 1] - P[a + 1], vz = P[d + 2] - P[a + 2], x = uy * vz - uz * vy, l = Math.hypot(x, uz * vx - ux * vz, ux * vy - uy * vx); for (const q of [a, b, d]) { in_[q / 3] -= x * Math.sign(P[q]); size[q / 3] += l; } }
  // (by the corners it is known by facing the middle of the mouth)
  V.forEach((v, c) => { if (part[c] === 0 && Math.abs(P[v * 3 + 1] - L[1]) < .012 && (touch.has(v) || (in_[v] > .4 * size[v] && Math.abs(P[v * 3]) > .015 && P[v * 3 + 2] > L[2] - .06))) out[c] = 1; }); return data.lined = out;
};

/** How far every point goes, for each of MORE: { cheek: Float32Array, ... }. `nor`: which way is out at each point. Kept with the body's data. */
export const expressions = (data, nor) => {
  if (data.more) return data.more; const P = data.pos, n = P.length / 3, { land, eyes } = data.meta, E = eyes.left.at, L = land.lips.at, s = (E[1] - L[1]) / .0625, part = new Uint8Array(n).fill(255); data.headV.forEach((v, i) => { part[v] = data.headPart[i]; });
  const old = (k) => { const o = new Float32Array(n * 3), ix = data[`x_${k}i`], d = data[`x_${k}d`]; if (ix) for (let i = 0; i < ix.length; i++) for (let c = 0; c < 3; c++) o[ix[i] * 3 + c] = d[i * 3 + c] * 5e-5; return o; }, jaw = old("open"), smile = old("smile"), browUp = old("browUp");
  let corner = 0; for (let i = 0; i < n * 3; i += 3) if (smile[i + 1] > smile[corner + 1] && P[i] > 0) corner = i; const C = [P[corner] - .002 * s, P[corner + 1]];
  let edge = -9, low = 9, fore = -9; for (let i = 0; i < n; i++) if (Math.abs(P[i * 3]) < .005 && P[i * 3 + 2] > L[2] - .018) { const y = P[i * 3 + 1]; if (part[i] === 0 && Math.abs(P[i * 3]) < .003 && jaw[i * 3 + 1] < -.02 && y > edge && y < L[1] + .008) edge = y; if (part[i] === 2 && jaw[i * 3 + 1] > -.003 && y < low) low = y; if (part[i] === 2 && jaw[i * 3 + 1] < -.003) fore = Math.max(fore, P[i * 3 + 2]); }   // where the lips meet, how far down the upper teeth come, and how far forward the lower ones
  const out = Object.fromEntries(MORE.map((k) => [k, new Float32Array(n * 3)])), add = (k, i, x, y, z, bulge = 0) => { const o = out[k], a = i * 3; o[a] += x + nor[a] * bulge; o[a + 1] += y + nor[a + 1] * bulge; o[a + 2] += z + nor[a + 2] * bulge; }, brow = E[1] + .0175 * s;
  for (let i = 0; i < n; i++) {
    const x = P[i * 3], y = P[i * 3 + 1], z = P[i * 3 + 2], X = Math.abs(x), side = x < 0 ? -1 : 1, p = part[i], left = soft(-.005, .011, x), a = i * 3; if (p === 255 || z < .02 || y < L[1] - .06) continue;
    const deep = soft(L[1] - .036 * s, L[1] - .006 * s, y), crown = soft(L[1] - .021 * s, L[1] - .007 * s, y);   // (deep: what lies low under the teeth and the tongue goes down less than their crowns, or it would come out beneath the jaw; never so much less that a crown passes its own root)
    if (p === 2) { const under = jaw[a + 1] < -.003, back = soft(.007, .018, X), far = soft(0, .030 * s, fore - z); add("teeth", i, -x * (under ? .24 : .12) * back, under ? (-.0044 - .0095 * far) * s * deep : edge - .0026 * s - low, (under ? -.0015 : -.0003) - .0024 * back); continue; } if (p === 3) { add("teeth", i, -x * .12, (-.0075 * s - .55 * Math.max(0, y - L[1] + .012 * s)) * crown, -.0035 * s); continue; }
    const front = soft(.045, .085, z), u = hold(-jaw[a + 1] / .02);   // (u: 1 on the lower lip and the chin, 0 above the mouth)
    { const w = bell(X - E[0] - .003 * s, .0185 * s) * bell(y - (E[1] - .027 * s), (y > E[1] - .027 * s ? .0125 : .016) * s) * soft(E[1] - .009 * s, E[1] - .018 * s, y) * front, up = .0040 * s * w;
      // the fold from the side of the nose to the corner of the mouth, which the cheek pushes against
      const t = hold((L[1] + .021 * s - y) / (.022 * s)), fold = bell(X - (.0165 * s + (C[0] + .0055 * s - .0165 * s) * t), .0036 * s) * soft(L[1] - .006 * s, L[1] + .004 * s, y) * soft(L[1] + .027 * s, L[1] + .017 * s, y) * front * (p === 0);
      add("cheek", i, side * .0006 * s * w, up, 0, .0030 * s * w - .0013 * s * fold); add("smirk", i, side * .0006 * s * w * left * .7, up * left * .7, 0, (.0030 * w - .0013 * fold) * s * left * .7); }
    { const w = (1 - u) * bell(X, .0165 * s) * soft(L[1] + .019 * s, L[1] + .003 * s, y) * soft(L[2] - .035, L[2] - .012, z); add("lift", i, 0, .0034 * s * w, -.0006 * s * w); }
    { const w = bell(X - C[0], .0095 * s) * bell(y - C[1], .0105 * s) * front, c = bell(X, .013 * s) * bell(y - (L[1] - .019 * s), .009 * s) * (p === 0), m = bell(X, .014 * s) * bell(y - edge, .008 * s) * front; add("down", i, side * .0007 * s * w, -.0046 * s * w + .0012 * s * c + .0010 * s * m, 0, .0014 * s * c); }
    { const clear = 1 - (1 - soft(E[1] + .0085 * s, E[1] + .0150 * s, y)) * soft(.007 * s, .012 * s, X), w = bell(X - .0125 * s, .0115 * s) * bell(y - brow, .0135 * s) * clear * front, o = bell(X - .046 * s, .012 * s) * bell(y - brow, .010 * s) * clear * front; add("browIn", i, -side * .0014 * s * w * (X > .003), (.0074 * w - .0024 * o) * s, 0, .0006 * s * w); }
    for (let c = 0; c < 3; c++) { out.browL[a + c] += browUp[a + c] * left * 1.15; out.smirk[a + c] += smile[a + c] * left * .62; }
    { const w = u * bell(X, .0155 * s) * bell(y - (edge - .004 * s), .0085 * s) * soft(L[2] - .03, L[2] - .012, z); add("tuck", i, 0, .0034 * s * w, -.0052 * s * w); }
  }
  { // with the jaw all the way down, whatever of the lower teeth and the tongue would come through beneath it is lifted till it doesn't
    const at = (i, c) => P[i * 3 + c] + jaw[i * 3 + c], under = [], beneath = (I, V, skin) => { for (let t = 0; t < I.length; t += 3) if (skin(I[t])) { const v = [V[I[t]], V[I[t + 1]], V[I[t + 2]]]; if (!v.every((i) => P[i * 3 + 1] < L[1] - .008 * s && P[i * 3 + 1] > L[1] - .10 && P[i * 3 + 2] > -.02)) continue; const [a, b, c] = v, ux = at(b, 0) - at(a, 0), uy = at(b, 1) - at(a, 1), uz = at(b, 2) - at(a, 2), vx = at(c, 0) - at(a, 0), vy = at(c, 1) - at(a, 1), vz = at(c, 2) - at(a, 2), down = uz * vx - ux * vz; if (down < -.25 * Math.hypot(uy * vz - uz * vy, down, ux * vy - uy * vx)) under.push(v); } }; beneath(data.headI, data.headV, (c) => data.headPart[c] === 0); if (data.bodyI) beneath(data.bodyI, data.bodyV, () => true);   // (the underside alone, which is partly the body's: not the front of the chin, nor a cheek)
    for (let i = 0; i < n; i++) if (part[i] === 3 || (part[i] === 2 && jaw[i * 3 + 1] < -.003)) {
      const x = at(i, 0) + out.teeth[i * 3], z = at(i, 2) + out.teeth[i * 3 + 2]; let skin = -9; for (const [a, b, c] of under) { const ax = at(a, 0) - x, az = at(a, 2) - z, bx = at(b, 0) - x, bz = at(b, 2) - z, cx = at(c, 0) - x, cz = at(c, 2) - z, u = bx * cz - cx * bz, v = cx * az - ax * cz, w = ax * bz - bx * az, sum = u + v + w; if ((u >= 0 && v >= 0 && w >= 0 || u <= 0 && v <= 0 && w <= 0) && Math.abs(sum) > 1e-13) skin = Math.max(skin, (u * at(a, 1) + v * at(b, 1) + w * at(c, 1)) / sum); }
      const high = at(i, 1) + out.teeth[i * 3 + 1] - skin; if (part[i] === 2) { if (high < .010 * s && high > -.05) out.teeth[i * 3 + 1] += (.004 + .006 * Math.exp((high / s - .010) / .006)) * s - high; } else if (high < .0025 * s && high > -.0275) out.teeth[i * 3 + 1] += .0025 * s - high; }
  }
  // a lash goes with the skin it grows from
  if (data.lashOn) { const first = n - data.lashOn.length; for (const k of MORE) data.lashOn.forEach((r, j) => { for (let c = 0; c < 3; c++) out[k][(first + j) * 3 + c] = out[k][r * 3 + c]; }); }
  return data.more = out;
};

/** Everything this body's face can do, for each drawn corner of its head and its lashes: { names, head: [[how far it goes, how its facing changes], ...], lash }. Worked out once for each body, from the triangles round what moves (`tri`: all of them). */
export const facesOf = (data, tri) => {
  if (data.faced) return data.faced; const { meta } = data, n = data.pos.length / 3, base = normals(data.pos, tri, new Float32Array(n * 3)), more = expressions(data, base), far = [...meta.expr, ...MORE].map((k) => {
    const full = more[k] ? Float32Array.from(more[k]) : new Float32Array(n * 3), ix = data[`x_${k}i`] ?? [], d = data[`x_${k}d`]; for (let i = 0; i < ix.length; i++) for (let c = 0; c < 3; c++) full[ix[i] * 3 + c] = d[i * 3 + c] * 5e-5; return [k, full]; });
  const goes = new Uint8Array(n), turns = new Uint8Array(n), near = []; for (const [, full] of far) for (let i = 0; i < full.length; i++) if (full[i]) goes[(i / 3) | 0] = 1;
  for (let t = 0; t < tri.length; t += 3) if (goes[tri[t]] || goes[tri[t + 1]] || goes[tri[t + 2]]) turns[tri[t]] = turns[tri[t + 1]] = turns[tri[t + 2]] = 1; for (let t = 0; t < tri.length; t += 3) if (turns[tri[t]] || turns[tri[t + 1]] || turns[tri[t + 2]]) near.push(tri[t], tri[t + 1], tri[t + 2]);
  const round = Uint32Array.from(near), moved = new Float32Array(n * 3), nor = new Float32Array(n * 3), turn = new Float32Array(n * 3), out = { names: far.map(([k]) => k), head: [], lash: [] };
  for (const [, full] of far) {
    for (let i = 0; i < full.length; i++) moved[i] = data.pos[i] + full[i]; normals(moved, round, nor); for (let i = 0; i < n; i++) for (let c = i * 3; c < i * 3 + 3; c++) turn[c] = turns[i] ? nor[c] - base[c] : 0;
    for (const [list, V] of [[out.head, data.headV], [out.lash, data.lashV]]) list.push([full, turn].map((of) => spread(of, V, 3, new Float32Array(V.length * 3))));
  }
  return data.faced = out;
};

/** A face as it was asked for, with what goes with it: a smile is in the cheeks and the lids too, lids go with the eyes, teeth show once the lips part. Everything in `f` stays what it is; `to` is filled and given back. */
export const whole = (f, to = {}) => {
  const smile = hold(f.smile), half = hold(f.smirk), open = hold(f.open), shutL = hold(f.blinkL), shutR = hold(f.blinkR), y = Math.min(1, Math.max(-1, f.lookY || 0)), glad = Math.max(smile, half * .7) ** 1.25;
  for (const k of ["open", "wide", "round", "press", "tongue", "browUp", "frown", "down", "browIn", "browL", "tuck"]) to[k] = hold(f[k]);
  to.smile = smile; to.smirk = half; to.cheek = hold(Math.max(hold(f.cheek), .9 * glad) + .12 * hold(f.frown) * hold(f.narrow)); to.lift = hold(Math.max(hold(f.lift), .55 * smile * soft(.02, .16, open)));
  const wide = hold(f.stare), stare = hold(wide + .35 * Math.max(0, y)); to.blinkL = hold(shutL + .30 * Math.max(0, -y) * (1 - shutL)); to.blinkR = hold(shutR + .30 * Math.max(0, -y) * (1 - shutR));
  const awake = 1 - soft(.15, .9, Math.max(shutL, shutR)); to.narrow = hold(Math.max(hold(f.narrow), .36 * glad)) * awake; to.stare = stare * awake; to.teeth = hold(open * 5 + to.lift * 3 + to.round * 2 + to.wide + to.tuck * 2) * (1 - to.tongue); return to;
};
