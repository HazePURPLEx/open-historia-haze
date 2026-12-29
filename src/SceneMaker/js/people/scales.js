// Scales on the skin, as they are drawn (skin.js: whose, and how they get onto a face).
import { Color } from "three";

// Drawn on the skin itself (materials.js, heads.js), by where on the body a point is, so that they run on over every seam: from three sides, each as far as the skin faces it.
// Small on face and neck, larger from the collarbones down. `scaleTilt`: how they slope; `scaleDeep`: how light a place of a scale is (dark between them); `scaleSkin`: their colour on the body, paler in front, darker behind, no two quite alike.
export const SCALES_AT = /* glsl */`
uniform float scaled; uniform sampler2D scaleMap; uniform vec3 scaleC[3]; varying vec3 vFaces; vec3 scaleTilt, scaleSkin; float scaleDeep;
vec4 scales3(vec3 p, vec3 w) { vec3 a = texture2D(scaleMap, vec2(p.z, -p.y)).rgb, b = texture2D(scaleMap, vec2(p.x, -p.y) + .37).rgb, c = texture2D(scaleMap, p.xz + .71).rgb; vec2 u = a.gb * 3.2 - 1.6, v = b.gb * 3.2 - 1.6, t = c.gb * 3.2 - 1.6; return vec4(-(w.x * vec3(0., u.y, u.x) + w.y * vec3(t.x, 0., -t.y) + w.z * vec3(v, 0.)), a.r * w.x + c.r * w.y + b.r * w.z); }
void scalesAt(vec3 p, float foot) {
  vec3 n = normalize(vFaces), w = pow(abs(n), vec3(7.)); w /= w.x + w.y + w.z; float big = smoothstep(.030, -.010, p.y - foot); vec4 f = mix(scales3(p / .064, w), scales3((p + .013) / .115, w), big); scaleTilt = f.xyz; scaleDeep = f.w;
  float front = smoothstep(.1, .9, n.z - .25 * abs(n.x)) * smoothstep(.10, .05, abs(p.x)), back = smoothstep(.1, -.7, n.z), t = clamp(.40 + .28 * front - .16 * back + .20 * (hn(p * 26.) - .5) + .16 * (hn(p * 110. + 4.) - .5) + .95 * (f.w - .42), 0., 1.);
  scaleSkin = (t < .5 ? mix(scaleC[0], scaleC[1], t * 2.) : mix(scaleC[1], scaleC[2], t * 2. - 1.)) * mix(.30, 1., smoothstep(.10, .36, f.w)); }
// (turned as they slope: less where one looks along the skin, and none where a scale is as small as a point of the picture; and what glitters from point to point is made duller by just as much)
vec3 scalesTurn(vec3 n, vec3 at, vec3 p) { vec3 a = dFdx(at), b = dFdy(at), r1 = cross(b, n), r2 = cross(n, a); float det = dot(a, r1), much = 1.05 * smoothstep(0., .45, dot(n, normalize(-at))) * smoothstep(.0022, .0007, length(fwidth(p))); return normalize(abs(det) * n - much * sign(det) * (dot(scaleTilt, dFdx(p)) * r1 + dot(scaleTilt, dFdy(p)) * r2)); }
float scalesDull(float rough, vec3 n) { vec3 a = dFdx(n), b = dFdy(n); return sqrt(sqrt(min(1., pow(rough, 4.) + min(.30, .5 * (dot(a, a) + dot(b, b)))))); }
`;
const DARK = () => [0, 1, 2].map(() => new Color(0, 0, 0));
/** Their uniforms, for a skin without any. `scaled`: how high the foot of the neck is, 0 for none. */
export const scalesOff = () => ({ scaled: { value: 0 }, scaleMap: { value: null }, scaleC: { value: DARK() } });
/** Their three colours, from dark to light, dyed as the skin of the face is (`by`, in heads.js). */
export const scaleColours = (u, meta, by) => { const W = [.30, .59, .11], light = (c) => W.reduce((s, w, i) => s + w * c[i], 0), own = new Color(meta.skin).toArray(), much = by.every((v) => v === 1) ? 0 : .68 * (1 - Math.min(1, light(by))); meta.scaly.forEach((hex, i) => { const c = new Color(hex).toArray(), l = light(c) / light(own); u.scaleC.value[i].setRGB(...c.map((v, k) => (v + (own[k] * l - v) * much) * by[k])); }); };
