// What presses on somebody's clothes, hair and skin: the other one's arms, hands, legs and head, and their own hands. Cloth dents under a hand, a
// skirt goes round a knee, hair moves off a shoulder. Nothing in here is for looking at: it is a handful of round bars a picture, and a few lines for
// the graphics card that move every corner of a garment out of them. The same sum is here in plain numbers too, for measuring.
//
//   const press = createPress();           // one for each person: { value: Float32Array } to give to their materials as the uniform `bars`
//   fill(press, pair, who)                 // once a picture, after the two are posed (the mover does this)
//   PRESS_PARS, and PRESS.cloth / .skirt / .hair / .skin   // pieces of GLSL: the first beside the other declarations, one of the others
//                                             right after a corner has gone with its bones (`transformed`, `objectNormal`)
import { addMul, lerp, mix, put, set, sub, v3 } from "./math.js";

export const BARS = 26; // [x, y, z, how thick] at both ends; thick 0: none. Thick below nought: a leg, which can also come from inside a skirt; a thigh is always followed by its shin.
export const createPress = () => ({ value: new Float32Array(BARS * 8) });

export const PRESS_PARS = /* glsl */`
uniform vec4 bars[${BARS * 2}];
// How far a corner has to go along \`way\` to be out of everything that presses there; \`hair\`: straight away from it instead.
vec3 pressed(vec3 p, vec3 n, float most, bool loose, bool hair) {
  float inward = 0., outward = 0.; vec3 aside = vec3(0.), hip = vec3(0.); bool shin = false;
  for (int i = 0; i < ${BARS}; i++) {
    vec4 a = bars[i * 2], b = bars[i * 2 + 1]; if (a.w == 0.) break; bool leg = a.w < 0.; if (leg) { if (!shin) hip = a.xyz; shin = !shin; if (hair) continue; }
    vec3 d = b.xyz - a.xyz, m = p - a.xyz; float t = clamp(dot(m, d) / max(dot(d, d), 1e-6), 0., 1.), r = mix(abs(a.w), abs(b.w), t); vec3 q = m - d * t; float l = dot(q, q); if (l >= r * r) continue;
    if (hair) { float s = sqrt(l) + 1e-5; aside += q / s * (r - s); continue; }
    vec3 f = n - d * (dot(n, d) / max(dot(d, d), 1e-6)); float g = max(dot(f, f), .12), k = dot(q, f) / g, s = sqrt(max(k * k + (r * r - l) / g, 0.)); bool under = loose && leg ? dot(n, p - hip) > 0. : k > 0.; if (under) outward = max(outward, s - k); else inward = max(inward, s + k);
  }
  if (hair) return p + aside; return p + n * (outward > inward ? min(outward, most) : -min(inward, most));
}`;
export const PRESS = { cloth: "transformed = pressed(transformed, normalize(objectNormal), .045, false, false);", skirt: "transformed = pressed(transformed, normalize(objectNormal), .20, true, false);", hair: "transformed = pressed(transformed, vec3(0., 1., 0.), 0., false, true);", skin: "transformed = pressed(transformed, normalize(objectNormal), .016, false, false);" };
// The same for one corner, in numbers. `kind`: a key of PRESS.
export const pressed = (bars, kind, p, n, o) => {
  const most = kind === "cloth" ? .045 : kind === "skirt" ? .2 : .016, hair = kind === "hair"; let inw = 0, outw = 0; const add = [0, 0, 0]; let hx = 0, hy = 0, hz = 0, shin = false;
  for (let i = 0; i < BARS; i += 1) { const a = i * 8, w = bars[a + 3]; if (w === 0) break; const leg = w < 0; if (leg) { if (!shin) { hx = bars[a]; hy = bars[a + 1]; hz = bars[a + 2]; } shin = !shin; if (hair) continue; } const dx = bars[a + 4] - bars[a], dy = bars[a + 5] - bars[a + 1], dz = bars[a + 6] - bars[a + 2], mx = p[0] - bars[a], my = p[1] - bars[a + 1], mz = p[2] - bars[a + 2], t = Math.min(1, Math.max(0, (mx * dx + my * dy + mz * dz) / Math.max(dx * dx + dy * dy + dz * dz, 1e-6))), r = mix(Math.abs(w), Math.abs(bars[a + 7]), t), qx = mx - dx * t, qy = my - dy * t, qz = mz - dz * t, l = qx * qx + qy * qy + qz * qz; if (l >= r * r) continue; if (hair) { const s = Math.sqrt(l) + 1e-5; add[0] += qx / s * (r - s); add[1] += qy / s * (r - s); add[2] += qz / s * (r - s); continue; } const nd = (n[0] * dx + n[1] * dy + n[2] * dz) / Math.max(dx * dx + dy * dy + dz * dz, 1e-6), fx = n[0] - dx * nd, fy = n[1] - dy * nd, fz = n[2] - dz * nd, g = Math.max(fx * fx + fy * fy + fz * fz, .12), k = (qx * fx + qy * fy + qz * fz) / g, s = Math.sqrt(Math.max(k * k + (r * r - l) / g, 0)); if (kind === "skirt" && leg ? n[0] * (p[0] - hx) + n[1] * (p[1] - hy) + n[2] * (p[2] - hz) > 0 : k > 0) outw = Math.max(outw, s - k); else inw = Math.max(inw, s + k); }
  const go = hair ? 0 : outw > inw ? Math.min(outw, most) : -Math.min(inw, most); o[0] = p[0] + add[0] + n[0] * go; o[1] = p[1] + add[1] + n[1] * go; o[2] = p[2] + add[2] + n[2] * go; return o; };

// The bars that `who` feels: the other's legs, arms, hands and head; and their own forearms and hands.
const a = v3(), b = v3(), c = v3(), ends = [v3(), v3(), v3()], tip = [[v3(), v3()], [v3(), v3()], [v3(), v3()]];
export const fill = (press, pair, who) => {
  const out = press.value, B = pair.b[who], O = pair.b[1 - who]; let n = 0; const bar = (p, q, r0, r1, leg) => { if (n >= BARS) return; const i = n * 8, s = leg ? -1 : 1; n += 1; out[i] = p[0]; out[i + 1] = p[1]; out[i + 2] = p[2]; out[i + 3] = r0 * s; out[i + 4] = q[0]; out[i + 5] = q[1]; out[i + 6] = q[2]; out[i + 7] = r1 * s; };
  const hand = (X, k) => { const A = X.a[k], wr = X.wrist[k]; for (const f of [1, 2, 4]) { X.digit(k, f, ends); put(c, X.P[A.fingers[f * 3]]); if (f === 2) { lerp(a, wr, c, .35); bar(a, c, A.thick * .92, A.thick * .8); } bar(c, ends[0], A.fine[f] * 1.05, A.fine[f]); bar(ends[0], ends[2], A.fine[f], A.fine[f] * .8); } };
  if (O?.a && O.cover?.tubes && pair.together) { const C = O.cover; for (let k = 0; k < 2; k += 1) { bar(O.hipJ[k], O.knee[k], C.thick(7 + k, .3), C.thick(7 + k, .95), true); bar(O.knee[k], O.ankle[k], C.thick(9 + k, .1), C.thick(9 + k, .85), true); bar(O.elbow[k], O.wrist[k], C.thick(5 + k, .1), C.thick(5 + k, .95)); hand(O, k); } lerp(a, O.sh[0], O.elbow[0], .3); bar(a, O.elbow[0], C.thick(3, .4), C.thick(3, .95)); lerp(a, O.sh[1], O.elbow[1], .3); bar(a, O.elbow[1], C.thick(4, .4), C.thick(4, .95)); }
  if (B?.a && B.cover?.tubes) for (let k = 0; k < 2; k += 1) { const A = B.a[k]; lerp(a, B.elbow[k], B.wrist[k], .45); bar(a, B.wrist[k], B.cover.thick(5 + k, .5), B.cover.thick(5 + k, .95)); B.digit(k, 3, ends); lerp(b, B.wrist[k], B.P[A.fingers[9]], .5); if (n < BARS) bar(b, ends[2], A.thick, A.fine[3]); }
  for (let i = n * 8; i < out.length; i += 1) out[i] = 0; return press; };
void addMul; void set; void sub; void tip;
