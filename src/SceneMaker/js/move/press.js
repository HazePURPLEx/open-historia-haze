// What presses on somebody's clothes, hair and skin: the other one's arms, hands, legs and head, and their own hands. Cloth dents under a hand, a
// skirt goes round a knee, hair moves off a shoulder. Nothing in here is for looking at: it is a handful of round bars a picture, and a few lines for
// the graphics card that move every corner of a garment out of them. The same sum is here in plain numbers too, for measuring.
//
//   const press = createPress();           // one for each person: { value: Float32Array } to give to their materials as the uniform `bars`
//   fill(press, pair, who)                 // once a picture, after the two are posed (the mover does this)
//   PRESS_PARS, and PRESS.cloth / .skirt / .hair / .skin   // pieces of GLSL: the first beside the other declarations, one of the others
//                                             right after a corner has gone with its bones (`transformed`, `objectNormal`)
import { addMul, lerp, mix, put, set, spin, sub, v3 } from "./math.js";

// In five lots, each with a ball round it, so that a corner that is near nothing is done with at once: legs, one arm, the other, own arms.
const LOTS = [[0, 4], [4, 12], [12, 20], [20, 27], [27, 34]];
export const BARS = 34; // [x, y, z, how thick] at both ends; thick 0: none. Thick below nought: a leg, which can also come from inside a skirt; a thigh is always followed by its shin.
const BALLS = BARS * 2 + 11;
export const createPress = () => ({ value: new Float32Array(BARS * 8 + 64) });

export const PRESS_PARS = /* glsl */`
uniform vec4 bars[${BARS * 2 + 16}];
#define CORE ${BARS * 2}
#define BALLS ${BARS * 2 + 11}
const ivec2 LOTS[5] = ivec2[5](${LOTS.map(([a, b]) => `ivec2(${a}, ${b})`).join(", ")});
// How far a corner has to go along \`way\` to be out of everything that presses there; \`hair\`: straight away from it instead.
vec3 pressed(vec3 p, vec3 n, float most, bool loose, bool hair) {
  // (Somebody else's leg against a skirt: the cloth it meets all goes the one way, from that leg's hip towards the middle of her, till it is past the
  // leg, and what is beside it is drawn along; what was in front stays in front. Her own legs stop it.)
  if (loose && bars[BALLS].w > 0.) { vec3 o = p - bars[BALLS].xyz; float reach = bars[BALLS].w + .45; if (dot(o, o) < reach * reach) { vec3 down = bars[CORE + 1].xyz - bars[CORE].xyz; down /= max(length(down), 1e-3); for (int i = 0; i < 4; i++) {
    vec4 a = bars[i * 2], b = bars[i * 2 + 1]; if (a.w == 0.) continue; vec3 f = bars[CORE].xyz - bars[(i - (i & 1)) * 2].xyz; f -= down * dot(f, down); float fl = length(f), sure = smoothstep(.03, .10, fl); f /= max(fl, 1e-3);
    vec3 d = b.xyz - a.xyz, m = p - a.xyz; float dd = max(dot(d, d), 1e-6), t = clamp(dot(m, d) / dd, 0., 1.), r = mix(abs(a.w), abs(b.w), t) + .008; vec3 q = m - d * dot(m, d) / dd, e = f - d * (dot(f, d) / dd); float g = max(dot(e, e), .12), k = dot(q, e) / g, by = max(dot(q, q) - k * k * g, 0.), at = (dot(m, d) - k * dot(f, d)) / dd;
    float end = (i & 1) == 1 ? 1.45 : 1.05; if (at < -.05 || at > end || by > (r + .12) * (r + .12)) continue; float R = sqrt(max(r * r - by, 0.) / g); if (k >= R + .03) continue; float s = (R + .03 * exp((k - R - .03) / .06) - k) * (1. - smoothstep(r, r + .12, sqrt(by))); if (s <= 0.) continue; s = min(s, .42) * sure;
    for (int j = 0; j < 4; j++) { vec4 a2 = bars[CORE + 3 + j * 2], b2 = bars[CORE + 4 + j * 2]; if (a2.w == 0.) continue; vec3 d2 = b2.xyz - a2.xyz, m2 = p - a2.xyz; float d3 = max(dot(d2, d2), 1e-6), r2 = mix(a2.w, b2.w, clamp(dot(m2, d2) / d3, 0., 1.)); vec3 q2 = m2 - d2 * dot(m2, d2) / d3, e2 = f - d2 * (dot(f, d2) / d3); float g2 = max(dot(e2, e2), .12), k2 = -dot(q2, e2) / g2, by2 = dot(q2, q2) - k2 * k2 * g2, at2 = (dot(m2, d2) + k2 * dot(f, d2)) / d3; if (k2 <= 0. || by2 >= r2 * r2 || at2 < -.1 || at2 > 1.1) continue; s = min(s, max(k2 - sqrt((r2 * r2 - by2) / g2), 0.)); }
    p += f * s; } } }
  // (A skirt is full of folds: all of it at one side of her goes the same way, towards the line down the middle of her and no further.)
  float room = most; if (loose) { vec3 best = vec3(9.); for (int i = 0; i < 2; i++) { vec3 a = bars[CORE + i].xyz, d = bars[CORE + 1 + i].xyz - a, m = p - a; m -= d * clamp(dot(m, d) / max(dot(d, d), 1e-6), i == 0 ? -.4 : 0., 1.); if (dot(m, m) < dot(best, best)) best = m; } float l = length(best); if (l > .02) n = best / l; room = min(most, max(l - .03, 0.)); } float inward = 0., outward = 0.; vec3 aside = vec3(0.);
  for (int j = hair || loose ? 1 : 0; j < 5; j++) { vec4 ball = bars[BALLS + j]; vec3 off = p - ball.xyz; float reach = ball.w + (loose ? .27 : 0.); if (ball.w <= 0. || dot(off, off) > reach * reach) continue; for (int i = LOTS[j].x; i < LOTS[j].y; i++) {
    vec4 a = bars[i * 2], b = bars[i * 2 + 1]; if (a.w == 0.) continue; 
    vec3 d = b.xyz - a.xyz, m = p - a.xyz; float dd = max(dot(d, d), 1e-6), t = clamp(dot(m, d) / dd, 0., 1.), r = mix(abs(a.w), abs(b.w), t); vec3 q = m - d * t; float l = dot(q, q);
    vec3 f = n - d * (dot(n, d) / dd); float g = max(dot(f, f), .12), k = dot(q, f) / g;
    if (loose) { // a skirt in front of a hand that has come in goes right round behind it, and draws the cloth beside it along
      const float soft = .05; if (k > .10 || k < -r) continue; float at = (dot(m, d) - k * dot(n, d)) / dd, by = l - k * k * g; if (at < -.05 || at > 1.05 || by > (r + soft) * (r + soft)) continue;
      r += .005; float s = by < r * r ? k + sqrt((r * r - by) / g) : k * (1. - smoothstep(r, r + soft, sqrt(by))); inward = max(inward, s); continue; }
    if (l >= r * r) continue; if (hair) { float s = sqrt(l) + 1e-5; aside += q / s * (r - s); continue; }
    // (Cloth goes in under whoever touches it, never out over their fingers; it only goes out over an arm that is well inside it, as a sleeve does.)
    float s = sqrt(max(k * k + (r * r - l) / g, 0.)); if (k > (j > 2 || most < .02 ? 0. : .012)) outward = max(outward, s - k); else inward = max(inward, s + k);
  } }
  if (loose && inward > outward) for (int i = 0; i < 4; i++) { // it stops at her own legs
    vec4 a = bars[CORE + 3 + i * 2], b = bars[CORE + 4 + i * 2]; if (a.w == 0.) continue; vec3 d = b.xyz - a.xyz, m = p - a.xyz; float dd = max(dot(d, d), 1e-6), t = clamp(dot(m, d) / dd, 0., 1.), r = mix(a.w, b.w, t); vec3 q = m - d * t, f = n - d * (dot(n, d) / dd); float g = max(dot(f, f), .12), k = dot(q, f) / g, by = dot(q, q) - k * k * g, at = (dot(m, d) - k * dot(n, d)) / dd; if (k <= 0. || by >= r * r || at < -.1 || at > 1.1) continue; room = min(room, max(k - sqrt((r * r - by) / g), 0.)); }
  if (hair) return p + aside; return p + n * (outward > inward ? min(outward, most) : -min(inward, room));
}`;
export const PRESS = { cloth: "transformed = pressed(transformed, normalize(objectNormal), .045, false, false);", skirt: "transformed = pressed(transformed, normalize(objectNormal), .24, true, false);", hair: "transformed = pressed(transformed, vec3(0., 1., 0.), 0., false, true);", skin: "transformed = pressed(transformed, normalize(objectNormal), .016, false, false);" };
// The same for one corner, in numbers. `kind`: a key of PRESS.
export const pressed = (bars, kind, p, n, o) => {
  if (kind === "skirt" && bars[BALLS * 4 + 3] > 0) { const c = BARS * 8, D = [0, 1, 2].map((j) => bars[c + 4 + j] - bars[c + j]), dl = Math.max(Math.hypot(...D), 1e-3), u = D.map((v) => v / dl), at3 = (x, y) => x[0] * y[0] + x[1] * y[1] + x[2] * y[2]; p = [p[0], p[1], p[2]]; for (let i = 0; i < 4; i += 1) {
    const a = i * 8, h = (i - (i & 1)) * 8; if (bars[a + 3] === 0) continue; let f = [0, 1, 2].map((j) => bars[c + j] - bars[h + j]); const fu = at3(f, u); f = f.map((v, j) => v - u[j] * fu); const fl = Math.hypot(...f), v0 = Math.min(1, Math.max(0, (fl - .03) / .07)), sure = v0 * v0 * (3 - 2 * v0); f = f.map((v) => v / Math.max(fl, 1e-3));
    // k: how far past the bar already; by: how far beside it; at: where along it.
    const line = (b, way) => { const d = [0, 1, 2].map((j) => bars[b + 4 + j] - bars[b + j]), m = [0, 1, 2].map((j) => p[j] - bars[b + j]), dd = Math.max(at3(d, d), 1e-6), md = at3(m, d), fd = at3(f, d), t = Math.min(1, Math.max(0, md / dd)), r = mix(Math.abs(bars[b + 3]), Math.abs(bars[b + 7]), t), q = m.map((v, j) => v - d[j] * md / dd), e = f.map((v, j) => v - d[j] * fd / dd), g = Math.max(at3(e, e), .12), k = way * at3(q, e) / g; return { r, g, k, by: Math.max(at3(q, q) - k * k * g, 0), at: (md - way * k * fd) / dd }; };
    const L = line(a, 1), r = L.r + .008; if (L.at < -.05 || L.at > (i & 1 ? 1.45 : 1.05) || L.by > (r + .12) ** 2) continue; const v = Math.min(1, Math.max(0, (Math.sqrt(L.by) - r) / .12)); const R = Math.sqrt(Math.max(r * r - L.by, 0) / L.g); if (L.k >= R + .03) continue; let s = (R + .03 * Math.exp((L.k - R - .03) / .06) - L.k) * (1 - v * v * (3 - 2 * v)); if (s <= 0) continue; s = Math.min(s, .42) * sure;
    for (let j = 0; j < 4; j += 1) { const b = c + 12 + j * 8; if (!bars[b + 3]) continue; const O = line(b, -1); if (O.k <= 0 || O.by >= O.r * O.r || O.at < -.1 || O.at > 1.1) continue; s = Math.min(s, Math.max(O.k - Math.sqrt((O.r * O.r - O.by) / O.g), 0)); }
    for (let j = 0; j < 3; j += 1) p[j] += f[j] * s; } }
  const most = kind === "cloth" ? .045 : kind === "skirt" ? .24 : .016, hair = kind === "hair"; let room = most; if (kind === "skirt") { let bx = 9, by_ = 0, bz = 0, bl = 81; for (let i = 0; i < 2; i += 1) { const c = BARS * 8 + i * 4, dx = bars[c + 4] - bars[c], dy = bars[c + 5] - bars[c + 1], dz = bars[c + 6] - bars[c + 2]; let x = p[0] - bars[c], y = p[1] - bars[c + 1], z = p[2] - bars[c + 2]; const t = Math.min(1, Math.max(i ? 0 : -.4, (x * dx + y * dy + z * dz) / Math.max(dx * dx + dy * dy + dz * dz, 1e-6))); x -= dx * t; y -= dy * t; z -= dz * t; const l = x * x + y * y + z * z; if (l < bl) { bl = l; bx = x; by_ = y; bz = z; } } const l = Math.sqrt(bl); if (l > .02) n = [bx / l, by_ / l, bz / l]; room = Math.min(most, Math.max(l - .03, 0)); } let inw = 0, outw = 0; const add = [0, 0, 0];
  for (let i = 0; i < BARS; i += 1) { const a = i * 8, w = bars[a + 3]; if (w === 0) continue; if (w < 0 && (hair || kind === "skirt")) continue; const dx = bars[a + 4] - bars[a], dy = bars[a + 5] - bars[a + 1], dz = bars[a + 6] - bars[a + 2], mx = p[0] - bars[a], my = p[1] - bars[a + 1], mz = p[2] - bars[a + 2], dd = Math.max(dx * dx + dy * dy + dz * dz, 1e-6), md = mx * dx + my * dy + mz * dz, t = Math.min(1, Math.max(0, md / dd)), r = mix(Math.abs(w), Math.abs(bars[a + 7]), t), qx = mx - dx * t, qy = my - dy * t, qz = mz - dz * t, l = qx * qx + qy * qy + qz * qz, nn = n[0] * dx + n[1] * dy + n[2] * dz, nd = nn / dd, fx = n[0] - dx * nd, fy = n[1] - dy * nd, fz = n[2] - dz * nd, g = Math.max(fx * fx + fy * fy + fz * fz, .12); const k = (qx * fx + qy * fy + qz * fz) / g;
    if (kind === "skirt") { const soft = .05; if (k > .1 || k < -r) continue; const at = (md - k * nn) / dd, by = l - k * k * g; if (at < -.05 || at > 1.05 || by > (r + soft) ** 2) continue; const r2 = r + .005, v = (Math.sqrt(Math.max(by, 0)) - r2) / soft, s = by < r2 * r2 ? k + Math.sqrt((r2 * r2 - by) / g) : k * (1 - v * v * (3 - 2 * v)); inw = Math.max(inw, s); continue; }
    if (l >= r * r) continue; if (hair) { const s = Math.sqrt(l) + 1e-5; add[0] += qx / s * (r - s); add[1] += qy / s * (r - s); add[2] += qz / s * (r - s); continue; } const s = Math.sqrt(Math.max(k * k + (r * r - l) / g, 0)); if (k > (i >= LOTS[3][0] || kind === "skin" ? 0 : .012)) outw = Math.max(outw, s - k); else inw = Math.max(inw, s + k); }
  if (kind === "skirt" && inw > outw) for (let i = 0; i < 4; i += 1) { const a = BARS * 8 + 12 + i * 8; if (!bars[a + 3]) continue; const dx = bars[a + 4] - bars[a], dy = bars[a + 5] - bars[a + 1], dz = bars[a + 6] - bars[a + 2], mx = p[0] - bars[a], my = p[1] - bars[a + 1], mz = p[2] - bars[a + 2], dd = Math.max(dx * dx + dy * dy + dz * dz, 1e-6), md = mx * dx + my * dy + mz * dz, t = Math.min(1, Math.max(0, md / dd)), r = mix(bars[a + 3], bars[a + 7], t), qx = mx - dx * t, qy = my - dy * t, qz = mz - dz * t, nn = n[0] * dx + n[1] * dy + n[2] * dz, fx = n[0] - dx * nn / dd, fy = n[1] - dy * nn / dd, fz = n[2] - dz * nn / dd, g = Math.max(fx * fx + fy * fy + fz * fz, .12), k = (qx * fx + qy * fy + qz * fz) / g, by = qx * qx + qy * qy + qz * qz - k * k * g, at = (md - k * nn) / dd; if (k <= 0 || by >= r * r || at < -.1 || at > 1.1) continue; room = Math.min(room, Math.max(k - Math.sqrt((r * r - by) / g), 0)); }
  const go = hair ? 0 : outw > inw ? Math.min(outw, most) : -Math.min(inw, room); o[0] = p[0] + add[0] + n[0] * go; o[1] = p[1] + add[1] + n[1] * go; o[2] = p[2] + add[2] + n[2] * go; return o; };

// The bars that `who` feels: the other's legs, arms, hands and head; and their own forearms and hands.
const BACK = v3(0, 0, -.035), a = v3(), b = v3(), c = v3(), ends = [v3(), v3(), v3()];
export const fill = (press, pair, who) => {
  const out = press.value, B = pair.b[who], O = pair.b[1 - who]; out.fill(0, 0, BARS * 8); let n = 0; const bar = (p, q, r0, r1, leg) => { const i = n * 8, s = leg ? -1 : 1; n += 1; out[i] = p[0]; out[i + 1] = p[1]; out[i + 2] = p[2]; out[i + 3] = r0 * s; out[i + 4] = q[0]; out[i + 5] = q[1]; out[i + 6] = q[2]; out[i + 7] = r1 * s; };
  const hand = (X, k) => { const A = X.a[k], wr = X.wrist[k]; put(c, X.P[A.fingers[6]]); lerp(a, wr, c, .3); bar(a, c, A.thick * .95, A.thick * .82); for (let f = 0; f < 5; f += 1) { X.digit(k, f, ends); bar(X.P[A.fingers[f * 3 + (f ? 0 : 1)]], ends[2], A.fine[f] * 1.08, A.fine[f] * .85); } };
  if (O?.a && O.cover?.tubes && pair.together) { const C = O.cover; for (let k = 0; k < 2; k += 1) { bar(O.hipJ[k], O.knee[k], C.thick(7 + k, .3), C.thick(7 + k, .95), true); bar(O.knee[k], O.ankle[k], C.thick(9 + k, .1), C.thick(9 + k, .85), true); } for (let k = 0; k < 2; k += 1) { lerp(a, O.sh[k], O.elbow[k], .3); bar(a, O.elbow[k], C.thick(3 + k, .4), C.thick(3 + k, .95)); bar(O.elbow[k], O.wrist[k], C.thick(5 + k, .1), C.thick(5 + k, .95)); hand(O, k); } }
  n = LOTS[3][0]; if (B?.a && B.cover?.tubes) for (let k = 0; k < 2; k += 1) { lerp(a, B.elbow[k], B.wrist[k], .45); bar(a, B.wrist[k], B.cover.thick(5 + k, .5), B.cover.thick(5 + k, .95)); hand(B, k); }
  LOTS.forEach(([from, to], j) => { const e = (BARS * 2 + 11 + j) * 4; let x = 0, y = 0, z = 0, w = 0; for (let i = from * 2; i < to * 2; i += 1) if (out[i * 4 + 3]) { x += out[i * 4]; y += out[i * 4 + 1]; z += out[i * 4 + 2]; w += 1; } if (!w) { out[e + 3] = 0; return; } x /= w; y /= w; z /= w; let far = 0; for (let i = from * 2; i < to * 2; i += 1) if (out[i * 4 + 3]) far = Math.max(far, Math.hypot(out[i * 4] - x, out[i * 4 + 1] - y, out[i * 4 + 2] - z) + Math.abs(out[i * 4 + 3])); out[e] = x; out[e + 1] = y; out[e + 2] = z; out[e + 3] = far; });
  // The line down the middle of them, from the hips to between the knees and on to the feet, a little towards the back.
  if (B?.a) { spin(c, B.Q[0], BACK); lerp(b, B.knee[0], B.knee[1], .5); lerp(a, B.ankle[0], B.ankle[1], .5); const i = BARS * 8; for (let q = 0; q < 3; q += 1) { out[i + q] = B.H[q] + c[q]; out[i + 4 + q] = b[q] + c[q] * .6; out[i + 8 + q] = a[q] + c[q] * .3; }
    if (B.cover?.tubes) for (let k = 0; k < 2; k += 1) for (let j = 0; j < 2; j += 1) { const e = BARS * 8 + 12 + (k * 2 + j) * 8, p = j ? B.knee[k] : B.hipJ[k], q = j ? B.ankle[k] : B.knee[k]; for (let c0 = 0; c0 < 3; c0 += 1) { out[e + c0] = p[c0]; out[e + 4 + c0] = q[c0]; } out[e + 3] = B.cover.thick(7 + k + j * 2, .2) + (j ? .034 : .02); out[e + 7] = B.cover.thick(7 + k + j * 2, .95) + (j ? .02 : .034); } } return press; };
void addMul; void set; void sub;
// Puts it into a material that is already made (three's own kinds, or ones made from them): `press` as above, `kind` a key of PRESS. For materials
// that only draw depth (shadows) too, so that nothing throws the shadow of cloth that has moved away.
export const pressOn = (mat, press, kind) => {
  if (!mat || mat.userData.press) return mat; mat.userData.press = press; const was = mat.onBeforeCompile, key = mat.customProgramCacheKey(), flat = mat.isMeshDepthMaterial || mat.isMeshDistanceMaterial;
  mat.onBeforeCompile = (sh, r) => { was.call(mat, sh, r); sh.uniforms.bars = press; sh.vertexShader = sh.vertexShader.replace("#include <common>", `#include <common>\n${PRESS_PARS}`).replace("#include <project_vertex>", `${flat ? "vec3 objectNormal = normal;\n#ifdef USE_SKINNING\nobjectNormal = qturn(dqR, objectNormal);\n#endif\n" : ""}${PRESS[kind]}\n#include <project_vertex>`); };
  mat.customProgramCacheKey = () => `${key}-pressed-${kind}`; mat.needsUpdate = true; return mat; };
