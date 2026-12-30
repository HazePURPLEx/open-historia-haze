// Skin, cloth, hair, eyes and lashes. All are three's own standard material with a few lines put in, so room lights, shadows and fog work as for anything else.
import { SCALES_AT, scalesOff } from "./scales.js"; import { MeshStandardMaterial, MeshDepthMaterial, MeshDistanceMaterial, RGBADepthPacking, Color, DataTexture, RGBAFormat, UnsignedByteType, LinearFilter, LinearMipmapLinearFilter, RepeatWrapping, ClampToEdgeWrapping, DoubleSide, Vector2, Vector3, Vector4, ShaderChunk, NoColorSpace, CustomBlending, AdditiveBlending, OneFactor, ZeroFactor, NoBlending } from "three";
import { skinned } from "./skeleton.js";
import { PRESS_PARS, PRESS } from "../move/press.js";

export const picture = (data, size, repeat) => {
  const t = new DataTexture(data, size, size, RGBAFormat, UnsignedByteType);
  t.colorSpace = NoColorSpace; t.magFilter = LinearFilter; t.minFilter = LinearMipmapLinearFilter; t.generateMipmaps = true; t.anisotropy = 4;
  t.wrapS = t.wrapT = repeat ? RepeatWrapping : ClampToEdgeWrapping; t.needsUpdate = true; return t;
};
export const flat = (r, g, b, a) => picture(new Uint8Array([r, g, b, a]), 1);

const FRAME = /* glsl */`
mat3 frameOf(vec3 eye, vec3 N, vec2 uv) {
  vec3 q0 = dFdx(eye), q1 = dFdy(eye); vec2 a = dFdx(uv), b = dFdy(uv);
  vec3 q1p = cross(q1, N), q0p = cross(N, q0), T = q1p * a.x + q0p * b.x, B = q1p * a.y + q0p * b.y;
  float d = max(dot(T, T), dot(B, B)); float s = d < 1e-20 ? 0. : inversesqrt(d);   // (what is sewn on has one place on the picture, not a stretch of it)
  return mat3(T * s, B * s, N);
}`;
// light that wraps a little round the edge of skin, reddest where it fades: the direct light's cosine is changed for the diffuse part only
const LIT = ShaderChunk.lights_physical_pars_fragment;
const softLight = LIT.replace("reflectedLight.directDiffuse += irradiance * diffuseBRDF * ( 1.0 - F );", /* glsl */`
  // red light has travelled furthest under the skin, so it sees the smoother surface
  vec3 raw = mix(vec3(dot(geometryNormal, directLight.direction)), vec3(dot(smoothN, directLight.direction)), vec3(.80, .52, .36) * SOFT);
  vec3 w = vec3(.37, .225, .175) * SOFT;
  vec3 soft = clamp((raw + w) / ((1. + w) * (1. + w)), 0., 1.);
  reflectedLight.directDiffuse += soft * directLight.color * diffuseBRDF * (1. - F);
#ifdef TIGHT
  // thin skin, the ears', lets light from behind through, red; and the finest down on it catches light that comes along it (at the very edge of a finger the colour can come out a hair below nothing, which has no root: one such point was a white block in a close-up)
  reflectedLight.directDiffuse += directLight.color * diffuseBRDF * vec3(1.1, .34, .20) * (thinSkin * saturate(-raw.r) * .15) + directLight.color * sqrt(max(diffuseBRDF, vec3(0.))) * soft * (.055 * pow(1. - saturate(dot(smoothN, geometryViewDir)), 3.));
  { PhysicalMaterial wet = material; wet.roughness = max(material.roughness * .46, .14); reflectedLight.directSpecular += irradiance * BRDF_GGX(directLight.direction, geometryViewDir, geometryNormal, wet) * tight; }
#endif`);
// hair: a narrow clear streak and a wide one in the hair's own colour, both across the strands, and light that comes round and a little through it
const strands = LIT.replace("reflectedLight.directSpecular += irradiance * specularBRDF * material.multiScatteringCompensation;", "").replace("reflectedLight.directDiffuse += irradiance * diffuseBRDF * ( 1.0 - F );", /* glsl */`
  { vec3 H = normalize(directLight.direction + geometryViewDir); float raw = dot(geometryNormal, directLight.direction), nl = saturate((raw + .35) / 1.35), tl = dot(hairT, directLight.direction);
    float a = dot(normalize(hairT + geometryNormal * (.08 + hairJ)), H), b = dot(normalize(hairT - geometryNormal * (.12 - hairJ)), H); float s1 = pow(max(1. - a * a, 0.), 80.), s2 = pow(max(1. - b * b, 0.), 14.);
    float back = pow(saturate(dot(-geometryViewDir, directLight.direction)), 5.) * hairThin;
    reflectedLight.directDiffuse += directLight.color * diffuseBRDF * (nl * nl * mix(1., sqrt(max(1. - tl * tl, 0.)), .6) * 1.12 + back) * hairD;
    reflectedLight.directSpecular += directLight.color * smoothstep(-.15, .55, raw) * hairD * hairD * (hairS1 * s1 + hairS2 * s2); }`);
// where a shadow ends on skin its edge is red, as light has gone a little way in under it. `reach`: a lamp on the far side of a head doesn't shine through it (table lamps throw no shadows, and lit the rims of the lids from behind)
const LIGHTS = ShaderChunk.lights_fragment_begin, bled = LIGHTS.replace(/directLight\.color \*= \( directLight\.visible && receiveShadow \) \? (getShadow\([^;]*\)) : 1\.0;/g, "if (directLight.visible && receiveShadow) directLight.color *= pow(vec3($1), vec3(.64, .94, 1.08));").replace(/RE_Direct\( directLight/g, "directLight.color *= reach(directLight.direction); RE_Direct( directLight");
// The soft edge of a shadow is made of five looks at it, turned another way at each dot, which shows on a smooth forehead as a fine mesh: on a face there are sixteen more wherever an edge is
const CAST = ShaderChunk.shadowmap_pars_fragment, smoother = CAST.replace(/(vogelDiskSample\( 4, 5, phi \) \* radius, shadowCoord\.z \) \)\s*\) \* 0\.2;)/, "$1\nif (shadow > .01 && shadow < .99) { float more = 0.; for (int i = 0; i < 16; i++) more += texture(shadowMap, vec3(shadowCoord.xy + vogelDiskSample(i, 16, phi) * radius, shadowCoord.z)); shadow = shadow * .16 + more * .0525; }");
// a lamp that a strand is turned away from, and that doesn't shine through it to the eye either, gives it nothing (`strands`), so nobody asks whether it is in the shade
const shaded = LIGHTS.replaceAll("( directLight.visible && receiveShadow )", "( directLight.visible && receiveShadow && ( dot( geometryNormal, directLight.direction ) > - .35 || dot( geometryViewDir, directLight.direction ) < 0. ) )");
if (softLight === LIT || bled === LIGHTS || shaded === LIGHTS || smoother === CAST) console.warn("people: this three.js has a different light chunk; skin will look a little harder");

/** put: { head (declarations), colour, normal, rough, ao } pieces of GLSL */
// `press`: what pushes on this person's cloth, hair and skin (js/move/press.js); a corner outside every bar stays where it is
// `arm`: how much a corner belongs to an arm or a hand: their own arm is one of the bars, and must not burst its own sleeve. `deep`: how far inside whatever is
// worn over it a garment stays when something presses on both.
// `high`: how much of what is cut long is above the waist, where it lies on them as a top does and gives way like one, and not as a skirt.
const PUSHED = PRESS_PARS + "\nattribute float arm, high; uniform float deep;", long = (kind) => kind === "skirt" || kind === "coat", push = (kind, n = "objectNormal") => kind === "hair" ? PRESS.hair : `{ vec3 was = transformed; ${long(kind) ? `if (high < 1.) { ${PRESS[kind].replace("objectNormal", n)} } if (high > 0.) { vec3 low = transformed; transformed = was; ${PRESS.cloth.replace("objectNormal", n)} transformed = mix(low, transformed, high); }` : PRESS[kind].replace("objectNormal", n)} transformed = mix(transformed, was, arm); transformed -= normalize(${n}) * deep * smoothstep(0., .010, distance(transformed, was)); }`;
const pushed = (kind, bars, deep = 0) => bars ? { bars, deep: { value: deep }, pars: PUSHED, line: push(kind) } : null;
// What lies under a garment is drawn a little further off than it is, so that the garment always wins, in any pose.
const BEHIND = (v) => `{ vec4 far = projectionMatrix * vec4(mvPosition.xy, mvPosition.z - ${v}, 1.); gl_Position.z = far.z / far.w * gl_Position.w; }`;
export const build = (params, put, uniforms, key, more) => {
  const press = more?.push; if (press) { uniforms.bars = press.bars; uniforms.deep = press.deep; }
  const mat = new MeshStandardMaterial(params);
  mat.userData.u = uniforms; if (more?.defines) mat.defines = { ...mat.defines, ...more.defines };
  mat.onBeforeCompile = (sh) => {
    Object.assign(sh.uniforms, uniforms);
    if (!more?.still) skinned(sh);
    sh.vertexShader = sh.vertexShader.replace("#include <common>", `#include <common>\nvarying vec2 vP; ${press?.pars ?? ""} ${put.vhead ?? ""}`).replace("#include <begin_vertex>", `#include <begin_vertex>\nvP = uv; ${put.vertex ?? ""}`)
      .replace("#include <project_vertex>", `${put.after ?? ""}\n${press?.line ?? ""}\n#include <project_vertex>\n${put.behind ?? ""}${put.last ?? ""}`).replace("#include <normal_vertex>", `#include <normal_vertex>\n${put.turn ?? ""}`);
    sh.fragmentShader = sh.fragmentShader
      .replace("#include <common>", `#include <common>\nvarying vec2 vP; vec3 smoothN; ${FRAME}\n${put.head ?? ""}`)
      .replace("#include <map_fragment>", put.colour ?? "")
      .replace("#include <alphatest_fragment>", put.cut ?? "#include <alphatest_fragment>")
      .replace("#include <normal_fragment_maps>", `smoothN = normal; ${put.normal ?? ""}`)
      .replace("#include <roughnessmap_fragment>", `float roughnessFactor = roughness;\n${put.rough ?? ""}`)
      .replace("#include <aomap_fragment>", put.ao ?? "")
      .replace("#include <lights_physical_pars_fragment>", put.hair ? strands : put.soft ? `#define SOFT ${put.soft}\n${put.tight ? "#define TIGHT\n" : ""}${softLight}` : "#include <lights_physical_pars_fragment>")
      .replace("#include <shadowmap_pars_fragment>", put.tight ? smoother : "#include <shadowmap_pars_fragment>").replace("#include <lights_fragment_begin>", put.tight ? bled : put.hair ? shaded : "#include <lights_fragment_begin>")
      .replace("#include <opaque_fragment>", `${put.end ?? ""}\n#include <opaque_fragment>`);
  };
  mat.customProgramCacheKey = () => "people-" + key + (press ? "-" + press.line.length : "");
  return mat;
};
const AO = (v) => /* glsl */`
  { float ao = ${v};
    reflectedLight.indirectDiffuse *= computeMultiBounceOcclusion(ao, material.diffuseContribution);
    reflectedLight.indirectSpecular *= ao * ao; reflectedLight.directSpecular *= mix(1., ao, .7); reflectedLight.directDiffuse *= mix(1., ao, .45); }`;

// What a skin can have on it besides its own colour, worked out from where on the body a point is, so that it runs on over every seam:
// 1 freckles, 2 spots, 3 stripes, 4 scales, 5 marble, 6 veins. Gives (how much of the second colour, how deep a groove). hideSet: how much, size, shine, glow.
// (Windows' compiler writes out every loop whose end it knows, at every place it is asked for, and stood still for six seconds over it. So the loops here go to a number it can't know, `hideStill`, which is always 0, and each kind of noise is asked for in as few places as can be.)
export const HIDE_AT = /* glsl */`
uniform int hideKind; uniform highp int hideStill; uniform vec3 hideB, hideGlow; uniform vec4 hideSet; vec2 hideP;
vec3 hh(vec3 p) { p = fract(p * vec3(.1031, .1030, .0973)); p += dot(p, p.yxz + 33.33); return fract((p.xxy + p.yxx) * p.zyx); }
float hn(vec3 p) { vec3 i = floor(p), f = fract(p); f = f * f * (3. - 2. * f); float a = 0.; for (int k = 0; k < 8 + hideStill; k++) { vec3 o = vec3(k & 1, (k >> 1) & 1, k >> 2), w = mix(1. - f, f, o); a += hh(i + o).x * w.x * w.y * w.z; } return a; }
vec3 hc(vec3 p) { vec3 i = floor(p), f = fract(p); float a = 9., b = 9., id = 0.; for (int k = 0; k < 27 + hideStill; k++) { vec3 o = vec3(k / 9, (k / 3) % 3, k % 3) - 1., h = hh(i + o), d = o + h * .85 - f; float e = dot(d, d); if (hideKind == 2) { e = max(0., sqrt(e) + .30 * (1. - h.y)); e *= e; } if (e < a) { b = a; a = e; id = h.y; } else if (e < b) b = e; } return vec3(sqrt(a), sqrt(b), id); }
` + SCALES_AT + /* glsl */`vec2 hideAt(vec3 p) {
  float s = hideSet.y, back = smoothstep(.06, -.10, p.z), n = hn(p * 7. / s), m = 0.; vec3 c = vec3(0.), q = p, w = vec3(0.), g = vec3(0.); vec2 to = vec2(0.);
  if (hideKind < 3 || hideKind == 4) c = hc((hideKind == 1 ? p * 150. : hideKind == 2 ? p * 21. : p * vec3(1., .72, 1.) * 78.) / s);
  else {
    if (hideKind == 3) q = p * 16. / s + 3.;
    else { bool marble = hideKind == 5; q = p * (marble ? 6. : 11.) / s; for (int k = 0; k < 3 + hideStill; k++) { vec3 on = vec3(k == 0, k == 1, k == 2); w += on * hn(marble ? q + dot(on, vec3(3.1, 7.7, 11.3)) : q * 1.3 + dot(on, vec3(0., 5., 9.))); } q += (marble ? 2.2 : .9) * w; }
    for (int k = 0; k < (hideKind > 5 ? 5 : 1) + hideStill; k++) { vec3 on = vec3(k == 1, k == 2, k == 3); float one = hn(k == 4 ? q * 2.3 + 4. : q + on * .06); if (k == 0) m = one; else if (k == 4) n = one; else g += on * (one - m); }
  }
  if (hideKind == 1) to.x = smoothstep(.36, .16, c.x) * step(.45, c.z) * smoothstep(.35, .7, n + .25 * (1. - back)) * .8;
  else if (hideKind == 2) to.x = smoothstep(.55, .45, c.x + (n - .5) * .16) * (.82 + .18 * back);   // (hc has already put on how much smaller each spot is than the biggest: the spot that reaches furthest counts, or a small one beside a big one cuts it off straight)
  else if (hideKind == 3) { float side = abs(p.x) * 9., v = (p.y * 58. + side * 1.6 * sign(back + .5) + (n - .5) * 7.) / s, k = abs(fract(v / 3.1416) - .5) * 2.; to.x = smoothstep(.50, .60, k * (.80 + .35 * m)) * (.84 + .16 * back); }
  else if (hideKind == 4) to = vec2(.35 + .65 * c.z * smoothstep(.25, .8, n), smoothstep(.16, .02, c.y - c.x));
  else if (hideKind == 5) to.x = smoothstep(.38, .62, m);
  else { float v = abs(m - .5) / max(length(g) / .06, .35), u = abs(n - .5), wide = min(fwidth(n), .12);   // (never thinner than a point of the picture, but fainter, or from afar the fine ones are rows of dots)
    to.x = max(smoothstep(.060, .018, v), .55 * smoothstep(.016 + wide, .003, u) * .016 / (.016 + wide * .5)); }
  return to;
}`;
const HIDE = /* glsl */`
varying vec3 vRest; uniform float aged, freckled, carved, lively; uniform sampler2D lines; uniform vec3 beautyAt; uniform vec4 scarAt; vec4 oldS;` + HIDE_AT;
/** The front of the neck under the chin has the neck itself between it and a light from behind. The lamps throw no shadow, so without this they draw a thin bright line down the side of the throat.
    `THROAT_AT`: how much a corner is of it, by where it is from the foot of the neck, in metres; `THROAT_BY`: how much of a light from there reaches it. */
export const THROAT_AT = "varying vec3 vAhead; varying float vThroat; float atThroat(vec3 q) { return smoothstep(-.035, -.005, q.y) * smoothstep(-.014, .010, q.z - .4 * q.y) * smoothstep(.085, .060, abs(q.x)); }\n", THROAT_BY = "varying vec3 vAhead; varying float vThroat; float pastNeck(vec3 l) { return 1. - vThroat * smoothstep(-.1, -.5, dot(normalize(vAhead), l)); }\n";
export const HIDES = ["none", "freckles", "spots", "stripes", "scales", "marble", "veins"];
// Pores: small pits in the skin, only worked out when somebody is close enough for them to be seen.
// `eased`: how red or how cool a place is begins softly, not at a line that can be seen
const PORES = /* glsl */`
  float eased(float v) { v = max(v + .035, 0.); return min(v * v / (v + .11), 1.); }
  float hash3(vec3 p) { p = fract(p * vec3(.1031, .1030, .0973)); p += dot(p, p.yxz + 33.33); return fract((p.x + p.y) * p.z); }
  vec4 pits(vec3 x) { vec3 i = floor(x), f = fract(x), u = f * f * (3. - 2. * f), d = 6. * f * (1. - f);
    float a = hash3(i), b = hash3(i + vec3(1,0,0)), c = hash3(i + vec3(0,1,0)), e = hash3(i + vec3(1,1,0)), g = hash3(i + vec3(0,0,1)), h = hash3(i + vec3(1,0,1)), k = hash3(i + vec3(0,1,1)), l = hash3(i + vec3(1,1,1));
    float k1 = b - a, k2 = c - a, k3 = g - a, k4 = a - b - c + e, k5 = a - c - g + k, k6 = a - b - g + h, k7 = -a + b + c - e + g - h - k + l;
    return vec4(d * vec3(k1 + k4 * u.y + k6 * u.z + k7 * u.y * u.z, k2 + k5 * u.z + k4 * u.x + k7 * u.z * u.x, k3 + k6 * u.x + k5 * u.y + k7 * u.x * u.y), a + k1 * u.x + k2 * u.y + k3 * u.z + k4 * u.x * u.y + k5 * u.y * u.z + k6 * u.z * u.x + k7 * u.x * u.y * u.z); }`;
/** Age, freckles, a beauty mark and a scar, on the head alone (see #marks in people.js). */
const marksOf = () => ({ lines: { value: null }, aged: { value: 0 }, freckled: { value: 0 }, carved: { value: 0 }, lively: { value: 0 }, beautyAt: { value: new Vector3() }, scarAt: { value: new Vector4() } });
// Where on a body its colour changes, from its own joints as it was made (metres; hers, his): `red` more blood, `c` a little lighter or darker, `s.a` more shine
const BODIED = /* glsl */`
#ifdef BODY
  float bones_, throat_;
  float near3(vec3 p, vec3 at, vec3 wide) { vec3 q = (p - at) / wide; return exp(-dot(q, q)); }
  float along(vec3 p, vec3 a, vec3 b, float wide) { vec3 d = b - a; float t = clamp(dot(p - a, d) / dot(d, d), 0., 1.); return exp(-pow(distance(p, a + d * t) / wide, 2.)); }
  void bodied(vec3 rest, float him, float patch_, inout float red, inout vec3 c, inout vec4 s) {
    vec3 p = vec3(abs(rest.x), rest.yz);
    float knee = near3(p, mix(vec3(.140, .520, .095), vec3(.147, .565, .085), him), vec3(.050, .062, .050)), behind = near3(p, mix(vec3(.140, .526, -.010), vec3(.147, .570, -.025), him), vec3(.05, .05, .03));
    float elbow = near3(p, mix(vec3(.335, 1.195, -.012), vec3(.375, 1.315, -.040), him), vec3(.040, .040, .034));
    float knuckle = along(p, mix(vec3(.468, 1.040, .243), vec3(.527, 1.165, .275), him), mix(vec3(.489, 1.018, .203), vec3(.553, 1.133, .225), him), .013), middle = along(p, mix(vec3(.472, 1.016, .262), vec3(.531, 1.138, .300), him), mix(vec3(.493, .992, .210), vec3(.556, 1.106, .235), him), .010);
    float tip = along(p, mix(vec3(.462, .978, .292), vec3(.519, 1.096, .336), him), mix(vec3(.486, .958, .222), vec3(.549, 1.066, .250), him), .024) + near3(p, mix(vec3(.394, 1.026, .268), vec3(.441, 1.153, .302), him), vec3(.020));
    float shoulder = near3(p, mix(vec3(.160, 1.418, .020), vec3(.208, 1.548, 0.), him), vec3(.062, .046, .062)), chest = near3(p, mix(vec3(0., 1.335, .100), vec3(0., 1.470, .100), him), vec3(.095, .070, .080));
    float foot = near3(p, vec3(mix(.178, .200, him), .02, .20), vec3(.06, .035, .05)) + near3(p, vec3(mix(.171, .193, him), .03, -.045), vec3(.045, .045, .035));
    float outer = smoothstep(-.6, .9, patch_ * 2.) * .5 + .5;   // (never as a disc: broken up by the skin's own patches)
    red += outer * (.62 * knee + .70 * elbow + .62 * knuckle + .42 * middle + .60 * tip + .34 * shoulder + .30 * chest + .55 * foot) - .10 * behind;
    c *= 1. - .10 * knee - .13 * elbow - .10 * knuckle - .07 * middle;
    // shins catch the light a little more than what is soft
    s.a = clamp(s.a + .16 * near3(p, mix(vec3(.150, .34, .075), vec3(.160, .37, .065), him), vec3(.022, .14, .035)), 0., 1.);
  }
  // What stands out under the skin of a throat and a hand, in millimetres: the collarbones and the hollows over them, the notch between, the two cords of the neck, the cords on the back of a hand
  float flat2(vec2 p, vec2 a, vec2 b, float wide) { vec2 d = b - a; float t = clamp(dot(p - a, d) / dot(d, d), 0., 1.), q = distance(p, a + d * t) / wide; return exp(-q * q); }
  float boned(vec3 rest, float him) {
    vec3 p = vec3(abs(rest.x), rest.yz); p = mix(p, vec3(p.x * .84, p.y - .1335, p.z), him); float h = 0.;
    if (p.y > 1.30 && p.y < 1.52 && p.x < .19) { float front = smoothstep(-.02, .03, p.z), y = p.y - (1.3835 + .012 * smoothstep(.02, .075, p.x) + .010 * smoothstep(.075, .13, p.x)), ends = smoothstep(.006, .020, p.x) * smoothstep(.165, .115, p.x);
      h += front * ends * (3.4 * exp(-pow(y / .0125, 2.)) - 2.2 * exp(-pow((y - .027) / .017, 2.)) * smoothstep(.030, .055, p.x) - 1.0 * exp(-pow((y + .026) / .018, 2.)));
      h -= front * 2.4 * exp(-dot(vec2(p.x, p.y - 1.398) / vec2(.0145, .0165), vec2(p.x, p.y - 1.398) / vec2(.0145, .0165)));
      h += front * 1.5 * flat2(p.xy, vec2(.0200, 1.402), vec2(.052, 1.505), .0115) * smoothstep(1.392, 1.418, p.y); }
    return h * smoothstep(1.468, 1.415, p.y);   // (gone where one of his heads begins, or its edge would show)
  }
#endif`;
export const skinMaterial = (maps, share, bars) => {
  const u = share ? { ...share, skinC: { value: maps.c }, skinM: { value: maps.m }, muscle: { value: new Vector2(.2, .2) }, raised: { value: new Vector2() }, pit: { value: new Vector3(9, 9, 9) }, throat: { value: new Vector2(9, 9) }, skirted: { value: new Vector2(9, 0) }, beside: { value: new Vector3(9, 0, 0) }, shorts: { value: new Vector4(0, 0, 0, 9) } } : { skinA: { value: maps.a }, skinB: { value: maps.b }, skinD: { value: maps.d }, brows: { value: maps.e }, grain: { value: maps.f }, browAt: { value: new Vector4(...(maps.eye ?? [.028, 1.583, .089]), maps.him ? 1 : 0) }, own: { value: new Vector2() }, tone: { value: new Color("#dcae90") }, hairTone: { value: new Color("#2b1c14") }, brow: { value: 1 }, scalp: { value: 0 }, edged: { value: 0 }, parting: { value: new Vector4() }, beard: { value: 0 },
    paint: { value: new Vector4() }, lipTone: { value: new Color("#9c3f45") }, lidTone: { value: new Color("#6b4a3c") }, hideKind: { value: 0 }, hideB: { value: new Color("#1f3d5c") }, hideGlow: { value: new Color("#7fe3ff") }, hideSet: { value: new Vector4(.6, 1, .5, 0) }, ...scalesOff() };
  if (!share) Object.assign(u, marksOf());
  return build({ roughness: .5, metalness: 0 }, {
    // beside: a hand that hangs beside a very wide skirt, from just past the wrist (x, as she was made) on, is drawn so many metres nearer: it swung into the pleats and was gone (and so is a sleeve, `arms` of clothMaterial). Only while it hangs, lower than the hip
    // skirted: from this height up a leg lies under a wide skirt, and is drawn so many metres further off, so that a calf that swings back stays behind the cloth (people.js, `strides`); and somebody's thighs on whom it lies when they sit. Their arms never
    // vRest3: where this bit of skin is on the body as it was made (metres, before sliders and bones), for patterns that must stay put
    behind: `#ifdef BODY\n${BEHIND("(max(tucked, min(beardy * 4., .63) * step(beardy, .2)) * .010 + .030 * up + skirted.y * smoothstep(skirted.x, skirted.x + .06, rest.y) * step(abs(rest.x), .28) * step(rest.y, 1.) - beside.y * smoothstep(beside.x, beside.x + .03, abs(rest.x)) * (1. - smoothstep(beside.z, beside.z + .10, transformed.y)))")}\n#endif`, vhead: "varying vec3 vRest, vFaces; uniform float scalp, edged; attribute float part, scalpy, beardy, edge; attribute vec3 rest; varying float vPart, vScalp, vBeard, vEdge; varying vec3 vRest3;\n#ifdef BODY\nuniform vec2 raised, throat, skirted; uniform vec3 pit, beside; attribute vec3 nail; varying vec3 vNail;\n" + THROAT_AT + "#else\nuniform vec4 browAt; varying vec4 vOut;\n#endif\n", turn: `#ifndef BODY
 { vec3 o = rest - vec3(0., browAt.y + .02, browAt.z - .07); o.y = max(o.y, -.05); vOut = vec4(normalMatrix * qturn(dqR, normalize(o)), smoothstep(-.115, -.075, rest.y - browAt.y)); }
#endif`, vertex: "vRest = position; vFaces = normal; vEdge = edge; vPart = part * 255.; vScalp = scalpy; vBeard = beardy; vRest3 = rest;\n#ifdef BODY\n vNail = nail; vThroat = atThroat(vec3(rest.x, rest.yz - throat)); vAhead = normalMatrix * qturn(dqR, vec3(0., 0., 1.)); float lifted = (position.x > 0. ? raised.x : raised.y) * smoothstep(.095, .135, abs(position.x)), tucked = beardy < .2 ? beardy * mix(1., 6.4, lifted) : beardy, up = beardy > 0. ? min(1., tucked * 2.2) * max(.3, lifted) * (1. - smoothstep(.20, .30, distance(vec3(abs(position.x), position.yz), pit))) : 0.;   // (a lifted arm takes the skin of the shoulder along further than the cloth: it stays behind the edge of an armhole. Beside the neck it no longer does (besideNeck, nape.js), and behind a neckline one would look into the dark)\n transformed -= normal * (tucked * .0065 + .004 * up);\n#else\n transformed -= normal * smoothstep(.25, .95, scalpy) * step(.5, scalp) * mix(1., smoothstep(.58, .95, edge), min(edged, 1.)) * step(edged, 1.5) * .006;   // (the scalp draws in under hair, and not at its edge, where that would be seen, nor under hair cut close)\n#endif\n",
    head: "varying float vPart, vScalp, vBeard, vEdge; varying vec3 vRest3; uniform float edged; uniform sampler2D skinA, skinB, skinC, skinD, skinM, brows, grain; uniform vec4 browAt; uniform vec2 own; uniform vec2 muscle; uniform vec4 paint; vec4 cMu, sD; float kMu, tight; uniform vec3 tone, hairTone, lipTone, lidTone; uniform vec4 parting; uniform float brow, scalp, beard; vec4 sA, sB; float inMouth, teeth, onScalp, mottle, thinSkin, rested;\n#ifdef BODY\n varying vec3 vNail; uniform vec4 shorts;\n" + THROAT_BY + "float reach(vec3 l) { return pastNeck(l); }\n#else\n varying vec4 vOut; float reach(vec3 l) { return mix(1., smoothstep(-.42, .10, dot(normalize(vOut.xyz), l)), vOut.w); }\n#endif\n" + HIDE + PORES + BODIED,
    colour: /* glsl */`
      #ifdef BODY
 vec4 c4 = texture2D(skinC, vP); sA = vec4(c4.rg, 0., 0.); sB = vec4(.5, .5, c4.b, c4.a * .72); sD = vec4(0.); cMu = texture2D(skinM, vP); kMu = mix(muscle.x, muscle.y, cMu.a); sB.b *= mix(1., cMu.b, kMu * .6); sA.r *= mix(1., cMu.b * .25 + .75, kMu * .5);
#else
 sA = texture2D(skinA, vP); sB = texture2D(skinB, vP); sD = texture2D(skinD, vP);
 // lively: the crescent under the outer half of the eye is painted into everybody's skin and looks tired on a shape that hasn't got it
 rested = 0.; if (lively > 0.) { vec2 q = vec2(abs(vRest3.x) - browAt.x - .0100, vRest3.y - browAt.y + .0085); rested = lively * smoothstep(1.2, .65, length(q / vec2(.0205, .0095))) * smoothstep(-.0022, -.0045, vRest3.y - browAt.y + .28 * max(0., abs(vRest3.x) - browAt.x - .006)) * smoothstep(.02, .04, vRest3.z); sA.r = mix(sA.r, .505, .75 * rested); sB.b = mix(sB.b, 1., .75 * rested);
  // and the red of her fuller lower lip goes to its own edge at the ends, where the painted one stopped short and left it pale
  float x = abs(vRest3.x), y = vRest3.y - browAt.y, low = mix(-.0690, -.0628, smoothstep(.0120, .0222, x)); sA.a = max(sA.a, .92 * lively * smoothstep(0., .0016, y - low) * smoothstep(-.0610, -.0618, y) * smoothstep(.0100, .0135, x) * smoothstep(.0226, .0204, x) * smoothstep(.006, .012, vRest3.z - browAt.z) * (1. - smoothstep(.4, .6, vPart))); }
#endif

      teeth = smoothstep(1.5, 1.9, vPart) * (1. - smoothstep(2.1, 2.5, vPart)); inMouth = smoothstep(.5, .9, vPart) * (1. - teeth);
#ifndef BODY
      { vec3 q = (vec3(abs(vRest3.x), vRest3.yz) - browAt.xyz - vec3(-.0226, -.0388, .0315)) / vec3(.0054, .0044, .0092); if (browAt.w > .5 && vRest3.y > browAt.y - .048 && vRest3.y < browAt.y - .030) inMouth = max(inMouth * .68, smoothstep(1.12, .56, length(q))) * step(.02, inMouth + smoothstep(1.12, .56, length(q))); }   // (the dark in his nostrils thins out by its distance from the middle, not from point to point, which gave it corners)
#endif
      { vec3 c = tone; float lum = dot(tone, vec3(.33)), red = (sA.g - .5) * 2., cool = red, deep = smoothstep(.50, .05, lum), him = browAt.w, palm = 0.; vec4 g1 = vec4(.5, .5, 0., 0.); float spots = 0.; thinSkin = 0.;
#ifdef BODY
        palm = vScalp; throat_ = smoothstep(1.27, 1.34, vRest3.y - .1335 * him) * smoothstep(.21, .13, abs(vRest3.x)) * mix(.45, .95, deep); sA.r = mix(sA.r, .5, .8 * throat_); red = mix(red, .16, .8 * throat_); cool = mix(cool, 0., throat_);
#endif
        onScalp = 0.;
        // the palest skin is still not white, and the darkest still has its own warm colour; the insides of the hands stay pale
        c *= mix(vec3(1.), vec3(.88, .745, .672), smoothstep(.22, .70, lum)); c *= 1. + vec3(2.95, 2.60, 1.85) * exp(lum * -30.); c = mix(c, mix(c, vec3(.62, .40, .29), .55) * 1.12, palm * deep); c = mix(c, c * vec3(1.05, .93, .90), palm * (1. - deep));
        c *= pow(2. * sA.r, mix(1., 1.30, deep));
#ifdef BODY
        // no skin is one flat colour: soft patches a thumb wide, a little redder or yellower, and a fine grain within them
        { float wide = pits(vRest3 * 55.).w - .5, fine = pits(vRest3 * 330. + 3.).w - .5, seen = smoothstep(.0045, .0012, length(fwidth(vRest3))); mottle = fine * seen; red += wide * .30; c *= 1. + .10 * mottle;
          // and the blood of a body is nearer the skin in some places than in others: knees, elbows, knuckles and fingertips, the tops of the shoulders, the chest under the throat, heels and toes
          bones_ = 0.; if (him < .5) bodied(vRest3, him, wide, red, c, sB);   /* (hers alone: he has been shown none of a man's) */ bones_ = boned(vRest3, him); c *= 1. + .040 * clamp(bones_, -5., 0.); sB.a *= 1. - mix(.17, .245, deep) * clamp(bones_, 0., 4.); bones_ *= mix(1., .75, deep);
          sB.a = mix(sB.a, .06, throat_); mottle *= 1. - .7 * throat_; }   // (the shine painted into the skin is in patches: on a throat, and on dark skin most, they looked like smears)
#else
        { vec2 q = vec2(atan(vRest3.x, vRest3.z + .015) * .092, vRest3.y); g1 = texture2D(grain, q / .024 + own); vec4 g2 = texture2D(grain, q / .080 + own.yx); mottle = (g1.r - .5) * 1.4; float wide = (g2.g - .5) * 2.; red += wide * .15 * (1. + aged) + (g2.r - .5) * .12; c *= (1. + .085 * mottle) * (1. + .028 * wide); spots = g2.a; thinSkin = smoothstep(.066, .073, abs(vRest3.x)) * step(vScalp, .5); }
        c = mix(c, c * mix(mix(vec3(.80, .58, .42), vec3(.80, .66, .52), aged), vec3(.66, .60, .56), deep), spots * mix(.62, .36, deep) * (.30 + .70 * smoothstep(-.05, .35, red)) * (1. + .7 * aged));
#endif
#ifndef BODY
        // (faces) lines of age, freckles, a beauty mark, a scar. Older skin is a little sallow, and thin and dark under the eyes
        oldS = vec4(0.); if (aged + freckled > 0.) { vec4 g = texture2D(lines, vP); oldS = vec4((g.rg - .5) * 2. * aged, g.b * aged, aged); c *= mix(vec3(1.), vec3(.60, .49, .45), min(1., oldS.z * 1.25)); { vec2 q = (vec2(abs(vRest3.x), vRest3.y) - browAt.xy + vec2(-.001, .0165)) / vec2(.0175, .0095); c *= mix(vec3(1.), vec3(.74, .64, .66), aged * .8 * smoothstep(1., .1, length(q)) * step(.05, vRest3.z)); } red += oldS.z * .25; c = mix(c, c * mix(vec3(.74, .55, .42), vec3(.62, .55, .52), deep), g.a * min(1., freckled + .25 * aged)); }
        if (vRest3.z > .03) { if (beautyAt.z > 0.) c = mix(c, vec3(.10, .045, .03), .88 * smoothstep(1.25, .75, distance(vRest3.xy, beautyAt.xy) / beautyAt.z)); if (scarAt.x != scarAt.z) { vec2 a = scarAt.xy, b = scarAt.zw - a, q = vRest3.xy - a; float t = clamp(dot(q, b) / dot(b, b), 0., 1.), w = .0014 * (.35 + .65 * sin(3.1416 * clamp(t, .04, .96))), d = length(q - b * t + .0004 * sin(t * 9.) * normalize(vec2(-b.y, b.x))) / w; c = mix(c, c * vec3(.90, .56, .54), .75 * smoothstep(1.7, 1., d)); c = mix(c, c * vec3(1.18, 1.52, 1.55) + .05, .85 * smoothstep(.9, .3, d)); } }
#endif
        red += .10 * aged; float gold = smoothstep(2.1, 2.8, tone.r / max(tone.b, .001)) * (1. - deep); red *= mix(1., .55, smoothstep(.42, .16, lum)) * mix(1., .50, gold); c *= mix(vec3(1.), vec3(.93, 1.015, 1.15), smoothstep(.006, .050, lum) * smoothstep(.27, .15, lum)); c *= mix(vec3(1.), vec3(.985, 1.005, .95), gold * smoothstep(.25, .42, lum));
        #ifdef BODY
 red -= .16 * gold;
#endif
        c *= mix(vec3(1.), vec3(.95, .915, .86), aged); c = mix(c, c * mix(vec3(1.02, .66, .64), vec3(1.12, .90, .80), deep), eased(red));  c = mix(c, c * mix(vec3(.92, .962, .968), vec3(.93, .945, .95), deep), eased(-cool * 1.5));   // (cool only where a face is, at jaw and temples: in patches it looks like bruises)
        c = mix(c, c * mix(vec3(.80, .68, .66), vec3(.72), deep), sD.a * paint.z * .34); c = mix(c, mix(c * vec3(1.03, .60, .62), vec3(.62, .17, .15), .16 + .10 * deep), sD.b * paint.z * .22);
        c = mix(c, mix(lidTone, c * lidTone * 1.7, .45), sD.g * paint.y * .80); float inner = 1.;
#ifndef BODY
 inner = mix(.12, 1., smoothstep(-.0135, -.001, abs(vRest3.x) - browAt.x));   // (liner is drawn from the middle of the lid outwards; carried into the inner corner it makes anybody look cross)
#endif
        c = mix(c, vec3(.010, .007, .007), sD.r * paint.x * .96 * inner);
        if (scaled > 0.) { scalesAt(vRest, scaled); c = scaleSkin * mix(1., clamp(dot(c, vec3(.33)) / dot(tone, vec3(.33)), .4, 1.4), .6); }
        hideP = vec2(0.); if (hideKind > 0) { hideP = hideAt(vRest) * (1. - max(inMouth, teeth)); c = mix(c, hideB * (.30 + 1.4 * sA.r) * (1. - .25 * hideP.y), hideP.x * hideSet.x); c *= 1. - .35 * hideP.y * hideSet.x; }
        float lip = sA.a; // lips are the skin's own colour with more blood in it, his a good deal less than hers; lipstick covers that, deeper on deep skin; they pale with age
        vec3 lc = c * mix(mix(vec3(.88, .55, .53), vec3(.92, .68, .65), him), mix(vec3(1.10, .74, .74), vec3(1.02, .82, .80), him), deep); lc = mix(lc, c * vec3(.99, .84, .84), .45 * aged); lc = mix(lc, mix(lipTone, lipTone * vec3(.42, .34, .36) + c * .25, deep) * 2. * sA.r * (.9 + .2 * g1.r), paint.w * .80);
#ifndef BODY
        { float mid = vRest3.y - browAt.y + mix(.0614, .0659, him), side = abs(vRest3.x); lc *= mix(vec3(1.), vec3(.40, .27, .27), smoothstep(.0018, .0002, abs(mid)) * smoothstep(.027, .019, side) * .72); lc *= mix(1., .86, smoothstep(.0004, .0026, mid)); lc *= 1. + .14 * smoothstep(.0045, .001, abs(mid + .0052)) * smoothstep(.012, .002, side) * (1. - him); }
#endif
        c = mix(c, lc, lip);
#ifndef BODY
        float onHead = smoothstep(.02, .5, vScalp), worn = step(.5, scalp), h = sA.b * mix(1., mix(1., smoothstep(.80, 1., vScalp), smoothstep(.0, .02, vScalp)), worn) * mix(1., smoothstep(edged > 2.5 ? .06 : .34, .62, vEdge), worn * step(.05, vEdge) * smoothstep(.0, .06, vScalp)); onScalp = onHead * h * worn; { float bare = worn * step(.05, vEdge) * smoothstep(.62, edged > 2.5 ? .06 : .34, vEdge) * smoothstep(0., .4, vScalp); sB.b = mix(sB.b, .98, bare); c *= mix(1., .505 / clamp(sA.r, .34, .505), bare); }   // (skin cut bare under a fade is skin, not the shaded skin under hair)   // (under hair only the top is painted, well behind any hairline)
        if (worn < .5) onHead = smoothstep(.0, 1., vScalp) * smoothstep(-.108, -.050, vRest3.y - browAt.y); float pale = step(1.5, edged) * smoothstep(.04, .30, dot(hairTone, vec3(.30, .59, .11))); c = mix(c, hairTone * mix(.75, mix(.30, .80, pale), worn), clamp(h * scalp * onHead, 0., 1.)); sB.a *= 1. - onScalp;
#ifndef BODY
        // carved: the shade that a face's bones throw, for the heads laid on scans: beside the nose, under the lower lip and the jaw, a little over the eyes; none under the eyes or in the cheek, where it aged them. Places are the head's own as it was modelled, from the eye
        if (carved > 0. && vPart < .5) { vec2 q = vec2(abs(vRest3.x), vRest3.y) - vec2(0., browAt.y); float front = smoothstep(browAt.z - .075, browAt.z - .030, vRest3.z);
          float beside = exp(-pow((q.x - .0125) / .0042, 2.)) * smoothstep(-.036, -.026, q.y) * smoothstep(.012, -.002, q.y), lip = exp(-pow(q.x / .0125, 2.) - pow((q.y + .0745) / .0040, 2.)), hollow = exp(-pow((q.x - .0225) / .0150, 2.) - pow((q.y - .0125) / .0048, 2.)) + .7 * exp(-pow((q.x - .0115) / .0050, 2.) - pow((q.y - .0050) / .0085, 2.)), jaw = smoothstep(-.070, -.092, q.y - .35 * max(0., q.x - .02)) * .5;
          c *= mix(vec3(1.), vec3(.64, .54, .50), carved * front * clamp(beside * .34 + lip * .26 + hollow * .16 + jaw * .40, 0., .6)); }
#endif
#ifndef BODY
        // lively: skin that is not one even sheet, for heads that ask for it (family_best.py): faint patches of blood and of shade a finger wide and a grain wide, and pores a little darker than what is round them. No lines
        if (lively > 0. && vPart < .5) { float clear_ = lively * (1. - .75 * lip) * (1. - onScalp), px_ = length(fwidth(vRest3)), a = pits(vRest3 * 38. + 5.).w - .5, b = pits(vRest3 * 105. + 9.).w - .5, d = (pits(vRest3 * 290.).w - .5) * smoothstep(.0028, .0009, px_), e = smoothstep(.60, .86, pits(vRest3 * 980. + 2.).w) * smoothstep(.0011, .00035, px_), nose = smoothstep(.034, .010, abs(vRest3.x)) * smoothstep(-.050, -.030, vRest3.y - browAt.y) * smoothstep(.012, -.012, vRest3.y - browAt.y);
          c *= 1. + clear_ * (.050 * a + .070 * b + .050 * d); c = mix(c, c * vec3(1.05, .84, .82), clear_ * clamp(.42 * b + .34 * a + .30 * d + .10, 0., .5)); c = mix(c, c * vec3(1.01, 1.02, .93), clear_ * clamp(-.5 * b - .3 * a, 0., .4)); c *= 1. - clear_ * e * (.075 + .085 * nose); sB.a = clamp(sB.a + clear_ * (.16 * d + .12 * b - .20 * e), 0., 1.); }
#endif
        // brows, hair by hair (tools/scene-maker-faces/skin.py: brows): of the hair's own colour, fair hair's a little deeper, black hair's a little softer
        float fairHair = smoothstep(.06, .42, dot(hairTone, vec3(.33))), fairBrow = smoothstep(.04, .22, dot(hairTone, vec3(.33)));
        if (vRest3.z > browAt.z - .035) { float in_ = (abs(vRest3.x) - browAt.x + .026) / .066; vec4 b4 = texture2D(brows, (vec2(abs(vRest3.x), vRest3.y) - browAt.xy - vec2(-.026, .004 - .020 * max(0., brow - 1.))) / vec2(.066, .032 * (1. + 1.1 * max(0., brow - 1.)))); vec2 b2 = mix(b4.rg, b4.ba, him); b2.x *= smoothstep(.06 + .08 * b2.y, .29, in_);   // (its inner end fades in hair by hair)
          vec3 bt = hairTone * mix(mix(vec3(1.), vec3(.115, .085, .065), fairBrow), vec3(.24, .175, .125), smoothstep(.12, .55, dot(hairTone, vec3(.33)))); c = mix(c, bt * mix(.62, 1.45, b2.y) + c * mix(.03, .10, fairBrow), clamp(b2.x * brow * (1.18 + .9 * max(0., brow - 1.)), 0., .96)); sB.a *= 1. - .6 * b2.x; }
        // a beard under the skin and just out of it: first a soft shadow, then short fine hairs in it
        if (vBeard > .01 && beard > 0.) { float a = h * (1. - onHead) * vBeard * beard * mix(1., 2.3 - 2. * smoothstep(.063, .068, abs(vRest3.x)), smoothstep(.5, 1., beard)), grown = smoothstep(.45, .9, beard); vec3 ht = hairTone * mix(vec3(1.), vec3(.62, .55, .48), fairHair);
          c = mix(c, c * mix(vec3(.62, .62, .66), vec3(.60, .58, .58), deep) + ht * .16, clamp(a * mix(.95, .3, grown), 0., 1.)); c = mix(c, ht + c * .10, clamp(a * grown * 1.05 + g1.b * clamp(a * 2.1, 0., .85), 0., .95)); sB.a *= 1. - clamp(a * 1.6, 0., .8); }
        // under hair the skin has the hair's colour, and at its edge that thins out grain by grain, as short hairs do (0 for a style that says nothing of its edge); a parting is a fine line of bare skin
        if (vEdge > .05) { vec3 g = vRest3 * vec3(1500., 420., 1500.); float n = mix(.5, pits(g).w * .6 + pits(g * 2.3).w * .4, smoothstep(.0011, .0004, length(fwidth(vRest3)))), off = (.5 - vEdge) * 40., much = worn * (.94 * smoothstep(3., -7., off + (n - .5) * 5.));
          if (parting.w > 0.) { float t = clamp((vRest3.z - parting.z) / .11, 0., 1.); much *= 1. - .62 * smoothstep(.0021, .0006, abs(vRest3.x - mix(parting.y, parting.x, t))) * step(parting.w, vRest3.y) * step(parting.z, vRest3.z); }
          c = mix(c, hairTone * mix(.70, .88, smoothstep(.05, .5, dot(hairTone, vec3(.33)))) + tone * .03, much); onScalp = max(onScalp, much * .9); }
#endif
#ifndef BODY
        { vec3 q = (vec3(abs(vRest3.x), vRest3.yz) - browAt.xyz - vec3(-.0207, -.0408, .022)) / vec3(.0052, .0026, .0085); c *= mix(vec3(1.), vec3(.30, .20, .18), smoothstep(1.15, .55, length(q)) * (1. - him) * (1. - inMouth)); }   // (the wall inside her nostrils is in the dark: lit, it stood out as a bright crescent)
#endif
        c = mix(c, vRest3.y > browAt.y - .048 ? c * vec3(.34, .20, .18) : vec3(.30, .085, .08), inMouth);   // (nostrils are dark, not pink)
        c = mix(c, vec3(.74, .70, .62), teeth);
#ifndef BODY
        if (carved > 0. && teeth > .5) { float y = vRest3.y - browAt.y, gum = max(smoothstep(-.0662, -.0676, y), smoothstep(-.0540, -.0526, y)); c = mix(c * mix(vec3(1.), vec3(.86, .80, .70), smoothstep(.006, .024, abs(vRest3.x))), mix(vec3(.24, .075, .07), vec3(.46, .17, .15), smoothstep(browAt.z - .004, browAt.z + .012, vRest3.z)), gum); }   // (heads laid on scans: the gum is not a tooth, and teeth are yellower further back)
#endif
        
#ifndef BODY
        sB.a *= 1. - .28 * aged;
#endif
        sB.a = min(1., sB.a + lip * .10 * paint.w + sD.g * paint.y * .10); tight = (.05 + .55 * smoothstep(.26, .80, sB.a)) * (1. - onScalp) * (1. - inMouth);
#ifdef BODY
        tight *= 1. - .85 * throat_;
        // a nail: smoother and rosier than the skin, pale at its root, and paler again where it stands free of the finger
        if (vNail.x > .5) { float v = vNail.y, u2 = vNail.z * vNail.z, soft_ = max(.02, fwidth(v)), bed = dot(c, vec3(.33)); vec3 n = mix(c * vec3(1.10, .90, .88), mix(vec3(.66, .40, .35), vec3(.36, .22, .19), deep), mix(.45, .22, him)); n = mix(n, n * 1.12 + .03, smoothstep(.16, .04, v - .06 * u2) * .8);
          n = mix(n, mix(vec3(.80, .71, .64), vec3(.62, .50, .43), deep), mix(.72, .38, him) * smoothstep(-soft_, soft_, v - .84 + .10 * u2)); c = n * mix(.86, 1., smoothstep(1.02, .82, abs(vNail.z))); }
        // shorts sewn into a short skirt (their colour, and how high up on the thigh they end): sitting, one looks in under it from in front
        if (abs(vRest3.x) < .26 && vRest3.y < 1.05) { float on = smoothstep(-.6, .6, (vRest3.y - shorts.w) / max(fwidth(vRest3.y), 1e-5)); c = mix(c, shorts.rgb, on); tight *= 1. - on; sB.a *= 1. - on; mottle *= 1. - on; }
#endif
        diffuseColor.rgb = c; }`,
    rough: "roughnessFactor = mix(.80, .43, sB.a) - .10 * mottle; roughnessFactor = clamp(roughnessFactor + (.5 - hideSet.z) * .62 + .10 * hideP.y, .10, .95); if (scaled > 0.) roughnessFactor = max(roughnessFactor, .62); roughnessFactor = mix(roughnessFactor, .30, teeth); roughnessFactor = mix(roughnessFactor, .62, inMouth);\n#ifdef BODY\n roughnessFactor = mix(roughnessFactor, mix(.22, .40, browAt.w), step(.5, vNail.x));\n#endif\n",
    end: "if (hideSet.w > 0.) outgoingLight += hideGlow * hideSet.w * (hideKind > 0 ? hideP.x * 1.1 : .22 * pow(1. - saturate(dot(normal, geometryViewDir)), 2.)) * (1. - max(inMouth, teeth));",
    normal: /* glsl */`{ vec2 s = (sB.rg - .5) * 2.;
#ifdef BODY
 s += (cMu.rg - .5) * 1.2 * kMu; s *= 1. - .75 * throat_;
#else
 s *= 1. - .85 * rested; s += oldS.xy * 2.15;   // (faces: lines of age)
#endif
 if (vPart < .5) { mat3 f = frameOf(-vViewPosition, normal, vP); normal = normalize(f * normalize(vec3(s, 1.)));
#ifdef BODY
   { float h = bones_ * .001; vec3 px_ = dFdx(-vViewPosition), py_ = dFdy(-vViewPosition), r1 = cross(py_, normal), r2 = cross(normal, px_); float det = dot(px_, r1); normal = normalize(abs(det) * normal - sign(det) * (dFdx(h) * r1 + dFdy(h) * r2)); }
#endif
   if (scaled > 0.) { normal = scalesTurn(normal, -vViewPosition, vRest); roughnessFactor = scalesDull(roughnessFactor, normal); }
   float px = length(fwidth(vRest3)), near = smoothstep(.0011, .00025, px) * (1. - sA.a) * (1. - onScalp); if (near > .01) { vec4 p = pits(vRest3 * 1450.) + .5 * pits(vRest3 * 3100. + 7.); vec3 g = p.xyz * near * (.030 + .065 * sB.a) * (1. + .6 * oldS.w) * (1. + .55 * lively); normal = normalize(normal - (g - normal * dot(g, normal))); tight *= mix(1., .55 + .9 * smoothstep(.45, .95, p.w), near); } } }`,
    tight: true, ao: AO("sB.b * mix(1., .42, max(inMouth * step(vPart, 1.5), 0.)) * mix(1., .75, teeth)") + "if (scaled > 0.) reflectedLight.directSpecular *= .30; reflectedLight.directSpecular *= 1. - .95 * onScalp; reflectedLight.indirectSpecular *= 1. - .95 * onScalp;", soft: "1.0",
  }, u, share ? "body" : "skin", { defines: share ? { BODY: "" } : null, push: share && pushed("skin", bars, .009) });
};

export const FABRICS = { cotton: [0, .90, .10, 1], jersey: [1, .92, .14, 1], knit: [2, .95, .30, 1], denim: [3, .86, .05, 1], wool: [4, .93, .25, 1], satin: [5, .60, .20, 1], crepe: [0, .80, .20, 1], leather: [6, .48, 0, 1], rubber: [7, .75, 0, 1] };
// Patterns woven or printed in a second colour, in metres on the cloth as it was cut, so that they are the same size on everything and everybody.
export const PATTERNS = ["plain", "pinstripe", "stripes", "hoops", "check", "tartan", "dots"];
const PRINT = /* glsl */`uniform int print; uniform vec3 ink; uniform float side;
  float bar(float x, float every, float wide, float aa) { float d = abs(fract(x / every) - .5) * every; return mix(1. - smoothstep(wide * .5 - aa, wide * .5 + aa, d), wide / every, smoothstep(.25, .6, aa / every)); }
  float printed(vec2 p) { vec2 w = fwidth(p) * .75 + 1e-6;
    if (print == 1) return bar(p.x, .016, .0011, w.x) * .7; if (print == 2) return bar(p.x, .0125, .0046, w.x); if (print == 3) return bar(p.y, .030, .011, w.y);
    if (print == 4) return (bar(p.x, .018, .009, w.x) + bar(p.y, .018, .009, w.y)) * .5;
    if (print == 5) return clamp((bar(p.x, .058, .022, w.x) + bar(p.y, .058, .022, w.y)) * .42 + (bar(p.x + .017, .058, .0024, w.x) + bar(p.y + .017, .058, .0024, w.y)) * .45, 0., 1.);
    vec2 q = p / .017; q.x += step(1., mod(q.y, 2.)) * .5; float d = length(fract(q) - .5) * .017, a = max(w.x, w.y); return mix(1. - smoothstep(.0032 - a, .0032 + a, d), .11, smoothstep(.25, .6, a / .017)); }`;
const LAP = 'attribute vec4 lapv; uniform vec2 lap;', LAID = 'transformed += lapv.xyz * mix(lap.y, lap.x, lapv.w);';
// `front`: it is drawn as if it lay that much nearer (or, below nought, farther) than it does, so that what is worn beneath stays beneath; `low`: the same, but only below a height (a coat over a skirt; higher up, hair lies on it), and not when they sit: hands lie there then.
// `upper`: the upper half of a long sleeve that hangs beside a waistcoat is drawn so many metres (y) nearer below a height (x): it lies in the waistcoat's side there. Not when the arm is lifted.
// `straps`: from this height up a sleeveless one is drawn a little nearer than it lies: in the hollows by the collarbone the skin came through its straps, and they looked broken. `thin`: how much nearer; thin ones more, as the skin folds up over them where an arm is held out.
// `raised`: how far each arm is lifted (left, right), 0 as it hangs. The shade under an arm was made with the arm down, and goes as it is lifted, and the cloth there, which then faces the floor, is lit as from the side (no light comes up from a floor here, and it looked like a stain); `pit` is where that is
// `silk`: 1 for satin, whose shine is of the cloth's own colour, where that of leather or rubber is the lamp's.
// `worn`: how much a leather jacket has been worn: broad soft creases as well as its grain, dull in the hollows and a little brighter on top. All of one shine it looked like plastic.
// `falls`: a loose top (`falls` in its file). Where it bends sharply a sliver of it can end up turned round: it is still its outside, and is lit as that, or thin dark lines would show there.
// `own`: a picture of its own colours, for a garment made from a finished model. It takes the place of the chosen colour, and what was the light and dark of the pattern (cM.a) says what is metal.
export const clothMaterial = (map, weave, lap, bars, loose, own = null) => {
  // (a loose top goes down inside a skirt's waistband: from there on none of it is drawn nearer than it lies, or its button strip would show through the band)
  const u = { clothMap: { value: map }, weave: { value: weave }, tint: { value: new Color("#888") }, tint2: { value: new Color("#eee") }, tint3: { value: new Color("#ddd") }, kind: { value: new Vector2(0, 0) }, fuzz: { value: .1 }, silk: { value: 0 }, worn: { value: 0 }, rough: { value: .9 }, tile: { value: 12 }, fade: { value: 0 }, detail: { value: .6 }, cutY: { value: -9 }, arms: { value: new Vector2() }, upper: { value: new Vector2() }, folds: { value: 9 }, print: { value: 0 }, ink: { value: new Color("#eee") }, side: { value: 1 }, shorts: { value: new Vector4(0, 0, 0, 9) }, ahead: { value: 0 }, front: { value: 0 }, straps: { value: 9 }, thin: { value: .006 }, falls: { value: 0 }, hangs: { value: 0 }, ...(own && { own: { value: own } }), low: { value: new Vector2(0, 0) }, raised: { value: new Vector2() }, pit: { value: new Vector3(9, 9, 9) }, ...(lap && { lap }) };
  return build({ roughness: .9, metalness: 0, side: DoubleSide }, {
    vhead: "attribute float part, inner; varying float vPart, vRest, vLift; uniform vec2 arms, upper; uniform float ahead, front, hangs, cutY, falls, straps, thin; uniform vec2 low, raised; uniform vec3 pit;" + (lap ? LAP : ""), behind: BEHIND("(" + (lap ? "min(1., inner * (1. + .7 * hangs * max(lap.x, lap.y)))" : "inner") + " * .012 - (ahead * step(.5, vPart) + front) * (falls > 0. ? smoothstep(cutY + .055, cutY + .080, position.y) : smoothstep(cutY + .006, cutY + .024, position.y)) - thin * smoothstep(straps - .03, straps, position.y) - arms.y * smoothstep(.33, .43, abs(position.x)) * (1. - smoothstep(arms.x, arms.x + .10, transformed.y)) - upper.y * (1. - smoothstep(.05, .35, position.x > 0. ? raised.x : raised.y)) * smoothstep(.182, .200, abs(position.x)) * (1. - smoothstep(.40, .46, abs(position.x))) * (1. - smoothstep(upper.x, upper.x + .08, transformed.y)) - low.x * (1. - smoothstep(low.y - .12, low.y, position.y))" + (lap ? " * (1. - max(lap.x, lap.y))" : "") + ")"), vertex: "vPart = part * 255.; vRest = cutY > 0. && abs(position.x) > .33 ? 9. : position.y; vLift = (position.x > 0. ? raised.x : raised.y) * (1. - smoothstep(.07, .19, distance(vec3(abs(position.x), position.yz), pit))); transformed -= normal * inner * .006;" + (lap ? LAID : ""),
    head: "varying float vPart, vRest, vLift; bool outer; uniform float cutY, falls, folds; uniform vec4 shorts; uniform sampler2D clothMap, weave; uniform vec3 tint, tint2, tint3; uniform vec2 kind; uniform float fuzz, silk, worn, rough, tile, fade, detail; vec4 cM, wV, wide;\n#ifdef OWN\nuniform sampler2D own;\n#endif\n float isTrim, isHard, flatly; vec3 fuzzC;" + PRINT,
    colour: /* glsl */`
      if (vRest < cutY + (falls > 0. ? .050 * step(1.5, vPart) : 0.)) discard;   // (a loose top goes on down inside a skirt's waistband, #waist in people.js; its buttons there would stand out through it. Never a sleeve, vRest: as she was made her arms hang out beside her, and a cuff ends lower than a high waistband: it was cut off aslant)
      outer = gl_FrontFacing || dot(normalize(vNormal), normalize(vViewPosition)) > (vRest > folds ? -.25 : 0.);   // (folds: from this height up, in the legs of long trousers: at the edge of a fold a hair of it is past the eye already, and is the outside still, or a thin dark line ran along it. Not where one can look inside: a hem, a cuff, a skirt, shorts: seen nearly along it, that got dark patches)
      // flatly: 0 where the picture is drawn out along a narrow strip (the stand inside a collar, a turned edge): its grain is stripes there, and a lamp lit them up
      { vec3 p = dFdx(vViewPosition), q = dFdy(vViewPosition); vec2 a = dFdx(vP), b = dFdy(vP); float even = 2. * abs(a.x * b.y - a.y * b.x) * length(cross(p, q)) / max(dot(a, a) * dot(q, q) - 2. * dot(a, b) * dot(p, q) + dot(b, b) * dot(p, p), 1e-20); flatly = smoothstep(.10, .32, even); }
      cM = texture2D(clothMap, vP); 
      #ifndef OWN
        cM.a = mix(.5, cM.a, flatly);
      #endif
      isTrim = smoothstep(.5, .9, vPart) * (1. - smoothstep(1.1, 1.5, vPart)); isHard = smoothstep(1.5, 1.9, vPart);
      { vec2 kd = kind;
        #ifdef OWN
          kd = mix(kind, vec2(.75, 0.), step(.5, isTrim));   // (the second, dull cloth is denim)
        #endif
        wV = textureGrad(weave, fract(vP * tile) * .24 + .005 + kd, dFdx(vP * tile) * .24, dFdy(vP * tile) * .24);
        wide = worn > 0. ? textureGrad(weave, fract(vP * tile * .13) * .24 + .005 + kd, dFdx(vP * tile) * .0312, dFdy(vP * tile) * .0312) : vec4(.5);
        vec3 c = mix(mix(print > 0 ? mix(tint, ink, printed(vP * side)) : tint, tint2, isTrim), tint3, isHard); float sh = cM.a * 2.;
        c = mix(c * min(sh, 1.), c + (vec3(1.) - c) * .55, max(sh - 1., 0.));
        
        #ifdef OWN
          isHard = cM.a; c = texture2D(own, vP).rgb;
        #endif
        c *= mix(1., .55 + .9 * wV.b, detail * (1. - isHard) * flatly); c *= outer ? 1. : .62; if (shorts.w < 8. && vRest < 1.04) c = shorts.rgb; fuzzC = c;   // (what is worn beneath a skirt with shorts of its own: the lower part is those)
        diffuseColor.rgb = c; }`,
    rough: "\n#ifdef OWN\n roughnessFactor = mix(mix(rough, .92, isTrim), .4, isHard);\n#else\n roughnessFactor = mix(clamp(rough + worn * ((.5 - wV.b) * .4 + (.5 - wide.b) * .45), .3, 1.), .4, isHard);\n#endif\n if (!outer) roughnessFactor = max(roughnessFactor, .92); roughnessFactor = mix(max(roughnessFactor, .86), roughnessFactor, flatly);",   // (the inside is lining, neither shiny nor grained as the outside is. With colours of its own the second kind of cloth is a dull one: jeans under leathers)
    normal: /* glsl */`
      #ifdef OWN
        metalnessFactor = isHard * .9;
      #endif
      if (outer && !gl_FrontFacing) smoothN = normal = -normal; { vec2 s = ((cM.rg - .5) * 3. + (wV.rg - .5) * 1.4 * detail * (1. - isHard) + (wide.rg - .5) * worn * .16 * (1. - isHard)) * (outer ? flatly : 0.); mat3 f = frameOf(-vViewPosition, normal, vP); normal = normalize(f * normalize(vec3(s, 1.))); vec3 up = viewMatrix[1].xyz; normal = normalize(normal - up * min(dot(normal, up), 0.) * vLift * .95 + 1e-5); }`,
    ao: AO("max(mix(.30, 1., pow(mix(cM.b, 1., vLift), .8)), outer ? 0. : .62)") + /* glsl */`{ float rim = pow(1. - saturate(dot(normal, geometryViewDir)), 3.); vec3 L = reflectedLight.directDiffuse + reflectedLight.indirectDiffuse; reflectedLight.indirectDiffuse += L * rim * fuzz * 2.2; if (silk > 0.) { vec3 own_ = fuzzC / max(max(fuzzC.r, max(fuzzC.g, fuzzC.b)), .001); reflectedLight.directSpecular *= mix(vec3(1.), own_, .65) * 1.15; } }`,
    soft: ".25",
  }, u, (lap ? "skirt" : "cloth") + (own ? "-own" : ""), { push: pushed(loose || "cloth", bars), ...(own && { defines: { OWN: "" } }) });
};

// Each lock is cut out softly by the card's own corners-within-a-dot (alpha to coverage), so locks need no sorting and are drawn once. What is written into the picture itself is
// always solid (the blending keeps its fourth number at 1): half-solid dots in it were lit up by the page behind and glittered.
/** Seen close, the nearest solid lock at every point is looked for first (stage/locks.js), and what lies behind it isn't lit: most of what a head of hair cost was locks nobody sees. `size` is 0 where that isn't done. */
export const FRONT = { front: { value: null }, size: { value: 0 } };
const HIDDEN = /* glsl */`{ float z = hairZ.z + (groove * .8 + own * .2) * .0048 * (1. - solid) * (1. - vHa.w);
      #ifdef FIRST
        if (diffuseColor.a < .98) discard; gl_FragDepth = clamp((hairZ.x * z + hairZ.y) / -z * .5 + .5, 0., 1.); gl_FragColor = vec4(1.); return; /*first*/
      #endif
      if (z < hairBack) discard; }
      `;
// (asked first of all: a dot that is behind even with the most its strand can stand out is out before its strands are looked at)
const BEHIND_HAIR = /* glsl */`
      #ifndef FIRST
        hairBack = -1e9; if (frontSize > 0.) { ivec2 p = ivec2(gl_FragCoord.xy); float d = max(texelFetch(front, p, 0).r, max(max(texelFetchOffset(front, p, 0, ivec2(1, 0)).r, texelFetchOffset(front, p, 0, ivec2(-1, 0)).r), max(texelFetchOffset(front, p, 0, ivec2(0, 1)).r, texelFetchOffset(front, p, 0, ivec2(0, -1)).r)));
          if (d < 1.) hairBack = -hairZ.y / (d * 2. - 1. + hairZ.x) - .0004; if (hairZ.z + .0048 * (1. - solid) * (1. - vHa.w) < hairBack) discard; }
      #endif`;
export const hairMaterial = (strips, bars, first = null) => {
  const u = first ?? { front: FRONT.front, frontSize: FRONT.size, strips: { value: strips }, tint: { value: new Color("#4b2c1b") }, fall: { value: new Vector3() }, solid: { value: 0 }, rooted: { value: new Vector2() }, glow: { value: new Color(0, 0, 0) }, glowHow: { value: 0 } };   // (rooted: over how much of a lock, from its root, its strands begin one after another, and how many points the smooth base under the locks has, where that is a tenth as far; solid: every lock of it is a body of its own and lies beside the next, so none has to part from another strand by strand)
  if (!first) { const t = u.tint.value, made = (f, v = new Vector3()) => ({ get value() { return f(v); } }), soft = (a, b, x) => { const k = Math.min(1, Math.max(0, (x - a) / (b - a))); return k * k * (3 - 2 * k); };   // (what only hangs on the colour is worked out once a picture, not at every dot of it)
    u.tintDeep = made((v) => v.set(t.r ** 1.45, t.g ** 1.6, t.b ** 1.75)); u.tintWarm = made((v) => v.set(t.r ** .75, t.g ** .75, t.b ** .75)); u.tintRoot = made((v) => v.set(Math.sqrt(t.r), Math.sqrt(t.g), Math.sqrt(t.b)));
    u.tintIs = made((v) => { const lum = t.r * .3 + t.g * .59 + t.b * .11; return v.set(soft(.03, .35, lum), 1 - soft(.012, .075, lum), 0); }); }   // (how fair, how dark)
  const m = build({ roughness: .6, metalness: 0, side: DoubleSide, alphaTest: .3, alphaToCoverage: true, blending: CustomBlending, blendSrc: OneFactor, blendDst: ZeroFactor, blendSrcAlpha: ZeroFactor, blendDstAlpha: OneFactor }, {
    vhead: "attribute vec3 tan; attribute vec4 ha; varying vec3 vTan, hairZ; varying vec4 vHa; uniform vec3 fall; uniform float solid; uniform vec2 rooted; varying float vRoot;", vertex: "vHa = ha; vRoot = float(gl_VertexID) < rooted.y ? rooted.x * .1 : rooted.x;",
    after: "transformed += (bindMatrixInverse * vec4(fall * ha.x, 0.)).xyz;", turn: "vTan = normalize(normalMatrix * (bindMatrixInverse * vec4(qturn(dqR, tan), 0.)).xyz);",
    // two locks may run through each other: each is taken for up to 1 mm nearer or farther than it is, by its own number, so that one of them wins and they do not flicker
    last: "hairZ = vec3(projectionMatrix[2][2], projectionMatrix[3][2], mvPosition.z + (fract(ha.z * 37.) - .5) * .002 * (1. - solid) * (1. - ha.w)); gl_Position.z = (hairZ.x * hairZ.z + hairZ.y) / -hairZ.z * gl_Position.w;",
    // and every strand lies nearer by as much as it is round, and a little more by itself (never farther, or skin would show through), so that where two locks go through each other they part strand by strand, never in one straight cut
    end: "{ float z = hairZ.z + (groove * .8 + own * .2) * .0048 * (1. - solid) * (1. - vHa.w); gl_FragDepth = clamp((hairZ.x * z + hairZ.y) / -z * .5 + .5, 0., 1.); }",
    head: "varying vec3 vTan, hairZ; varying vec4 vHa; varying float vRoot; uniform float solid; uniform sampler2D strips; uniform highp sampler2D front; uniform float frontSize; uniform vec3 tint, tintDeep, tintWarm, tintRoot, tintIs, glow; uniform int glowHow; vec4 hs; vec3 hairT, hairS1, hairS2; float hairD, hairJ, hairF, hairR, hairN, hairFar, hairThin, hairBack, own, groove; float hairOf(float n) { float p = fract(n * .1031); p *= p + 33.33; return fract(p * (p + p)); }",
    // ha: how freely it swings, how open it lies (1 outside), the lock's own number, and how near the edge of the hair it is (1 at it, 0 from 20 mm in)
    colour: /* glsl */`${BEHIND_HAIR}
      hs = texture2D(strips, vP); own = fract(sin(floor(vP.x * 360.) * 12.9898) * 43758.5453); float far = max(0., log2(max(length(dFdx(vP * 1024.)), length(dFdy(vP * 1024.)))));
      { float in_ = (1. - vHa.w) * 20.; diffuseColor.a = clamp(hs.r * (1.15 + .22 * far) - .10, 0., 1.) * smoothstep(-1.5, 2.5, in_ - own * own * 9.) * (vRoot > 0. ? smoothstep(own * vRoot - .2 * vRoot, own * vRoot + .1 * vRoot, vP.y) : 1.); }   // (at the edge of the hair every strand begins at a place of its own, and so along a lock that begins there, or its root is cut off square)
      hairN = clamp(log2(.42 / max(fwidth(vP.x), 1e-6)), 6., 10.); hairFar = min(far * .5, 1.); groove = smoothstep(.30, .92, hs.a);`,
    rough: "", normal: /* glsl */`{   // (its colour is only worked out here, once what lies behind other hair is out: that is most of it)
      // A lock is light on the round of it and dark in the gaps: fair hair goes from brown or deep gold there to its own colour on top, never one pale colour all over.
      float fair = tintIs.x, tone = mix(hs.g, .5, .30 * hairFar), top = smoothstep(.12, .80, vHa.y * mix(.40, 1., groove));
      hairD = mix(mix(.42, .40, fair), 1., vHa.y) * mix(mix(.70, .60, fair), 1., groove); hairJ = (hs.g - .5) * .22 + (vHa.z - .5) * .10; hairThin = .22 * smoothstep(.3, 1., vP.y) + .04;
      vec3 deep = tintDeep * mix(vec3(1.08, 1., .80), vec3(1.16, .96, .80), solid * fair) * mix(.30, .56, fair) + vec3(.0085, .0062, .0048) * (1. - fair), c = mix(deep, tint * 1.14 + vec3(.014, .012, .0105) * (1. - fair), top) * mix(mix(.62, .76, fair), mix(1.38, 1.24, fair), tone) * (.90 + .20 * vHa.z);
      { float o = floor(hairN), t = hairN - o, a1 = vP.x * exp2(o), a2 = a1 * 2., f1 = smoothstep(0., 1., fract(a1)), f2 = smoothstep(0., 1., fract(a2)); a1 = floor(a1); a2 = floor(a2);
        float n1_ = mix(hairOf(a1), hairOf(a1 + 1.), f1), n2_ = mix(hairOf(a2), hairOf(a2 + 1.), f2);
        hairF = (mix(n1_, n2_, t) - .5) * (1. - .5 * step(hairN, 6.)); c *= 1. + hairF * mix(.55, .95, fair); hairJ += hairF * mix(.10, .30, fair); hairR = mix(1.1, .40, fair); }   // (every strand of a lock has a shade of its own, as fine as can be seen from there, and lies to the light in its own way: or a lock is one smooth ribbon, in fair hair above all)
      { float k = (.25 + 2.2 * tone * tone) * top, dark = tintIs.y; hairS1 = (vec3(mix(.030, .011, dark)) + tint * .035) * k; hairS2 = (tintWarm * mix(.13, .085, dark) + vec3(.015, .0138, .0125) * (1. - .5 * fair) * (1. - .62 * dark)) * k; } diffuseColor.rgb = c; }
      normal *= faceDirection; hairT = normalize(vTan); {   // (a lock is lit by the way the hair lies, whichever side of it is seen)
      vec3 side = normalize(cross(normal, hairT)); { float x = vP.x * 16. - 13.; hairT = normalize(hairT + side * mix(-.7, .7, smoothstep(.4, .6, x)) * step(0., x) * step(x, 1.)); }   // (a plait, the right half of the seventh strip: its strands cross at a slant, to the left on one half of it and to the right on the other. Lit as if they ran straight down it, all braids side by side shone from one height on and were a dark band above that)
      normal = normalize(normal + side * ((hs.b - .5) * hairR + hairF * (1.3 - hairR)) * (1. - .5 * hairFar)); hairT = normalize(hairT + normal * (hs.g - .5) * .12); }`,
    cut: /* glsl */`${HIDDEN}{ float n = fract(52.9829189 * fract(dot(floor(gl_FragCoord.xy), vec2(.06711056, .00583715)))); diffuseColor.a = clamp(diffuseColor.a + (n - .5) * .24 * step(diffuseColor.a, .98), 0., 1.); if (diffuseColor.a < .14) discard; }`,
    ao: /* glsl */`reflectedLight.indirectDiffuse *= computeMultiBounceOcclusion(hairD, material.diffuseContribution); reflectedLight.indirectSpecular *= hairD * hairD * .6 * mix(vec3(1.), tintRoot, .62);
      if (glowHow > 0) { float g = 0.;   // (light of its own, of the hair of other worlds: 1 towards its ends, 2 in some of its hairs, 3 in small stars)
        if (glowHow == 1) g = smoothstep(.30, .80, vP.y + (own - .5) * .30) * (.35 + .65 * groove) * (.6 + .4 * vHa.y);
        else if (glowHow == 2) g = step(fract(vHa.z * 7.31), .30) * smoothstep(.55, .95, own) * smoothstep(.05, .35, vP.y) * (.45 + .55 * sin(vP.y * 9. + vHa.z * 40.));
        else { vec2 at = vec2(fract(vP.x * 8.) * 2., vP.y * 34.) + vHa.z * 61., c = floor(at), f = fract(at) - .5; float r = hairOf(c.x * 17.3 + c.y * 3.1 + floor(vHa.z * 255.)); g = step(r, .075) * smoothstep(.42, .04, length(f * vec2(1.1, 1.))) * 1.6; }
        totalEmissiveRadiance += glow * max(g, 0.) * groove; }`, hair: true,
  }, u, first ? "hair-first" : "hair", { push: pushed("hair", bars), defines: first ? { FIRST: 1 } : null });
  if (first) { m.alphaToCoverage = false; m.blending = NoBlending; const whole = m.onBeforeCompile; m.onBeforeCompile = (sh) => { whole(sh); sh.fragmentShader = sh.fragmentShader.split("/*first*/")[0] + "\n#endif\n} }"; }; }   // (nothing after that is needed, so it is ready at once)
  else { const f = m.userData.first = hairMaterial(strips, bars, u); m.addEventListener("dispose", () => f.dispose()); }
  return m;
};

/** `front`: how much nearer it is drawn than it is, below `cutY` (a necklace that lies over a top: the top is itself drawn nearer than it is). */
export const metalMaterial = (colour, still) => build({ color: colour, roughness: .28, metalness: 1 }, still ? {} : { vhead: "uniform float front, cutY;", behind: BEHIND("(-front * (1. - smoothstep(cutY - .012, cutY, position.y)))") }, still ? {} : { front: { value: 0 }, cutY: { value: 9 } }, still ? "metal-still" : "metal", { still });
/** The lens of glasses. Clear glass only adds what it mirrors to what is seen through it, so it never darkens it. */
export const glassMaterial = (dark) => new MeshStandardMaterial(dark ? { color: "#0d0c0b", roughness: .12, metalness: 0, transparent: true, opacity: .88, depthWrite: false } : { color: "#000000", roughness: .06, metalness: 0, transparent: true, opacity: .45, blending: AdditiveBlending, depthWrite: false });

// `tone`: their skin's: in a dark face the same white looks far brighter, and the lids and the brow throw less light back on it
export const eyeMaterial = (tone = new Color("#dcae90")) => {
  const u = { iris: { value: new Color("#5f3a1e") }, look: { value: new Vector2() }, lively: { value: 0 }, tone: tone.isColor ? { value: tone } : tone };
  return build({ roughness: .12, metalness: 0 }, {
    vhead: "varying vec3 vE;", vertex: "vE = position;",
    head: /* glsl */`varying vec3 vE; uniform vec3 iris, tone; uniform vec2 look; uniform float lively; float lidShade, glint;
      float h1(float n) { return fract(sin(n * 127.1) * 43758.5453); }
      float n1(float x, float m) { float i = floor(x), f = fract(x); f = f * f * (3. - 2. * f); return mix(h1(mod(i, m)), h1(mod(i + 1., m)), f); }`,
    colour: /* glsl */`{
      vec3 e = normalize(vE); float r = acos(clamp(e.z, -1., 1.)) / .445, a = atan(e.y, e.x) / 6.2831853 + .5;
      // the iris sits behind the clear front, so it slides a little against its rim
      float fib = n1(a * 60., 60.) * .45 + n1(a * 130. + r * 2., 130.) * .35 + n1(a * 270., 270.) * .2, ring = n1(r * 9. + fib * 2., 64.);
      // the white is no white: ivory by the iris, redder and darker into the corners, and all of its upper part lies in the lid's shadow
      vec3 white = mix(vec3(.345, .308, .275), vec3(.25, .155, .13), smoothstep(1.15, 2.35, r)); white *= mix(vec3(.56, .51, .47), vec3(1.), smoothstep(.02, .30, dot(tone, vec3(.33)))); white *= 1. - .13 * smoothstep(.55, .75, n1(a * 40. + r * 5., 40.)) * smoothstep(1.2, 2.2, r);
      float up = e.y + look.y * e.z; lidShade = mix(.16, 1., smoothstep(.40, -.06, up)) * mix(.62, 1., smoothstep(2.5, 1.2, r));
      // dark at the rim and by the pupil, lightest low down across from the light: that is what gives it depth
      vec3 ir = iris * (.42 + 1.05 * fib) * (.80 + .36 * ring); ir = mix(ir * 1.35 + iris * vec3(.28, .16, .04), ir, smoothstep(.40, .66, r)); ir *= mix(1.45, .55, smoothstep(-.33, .28, e.y + .35 * e.x)); ir *= mix(1., .22, smoothstep(.66, .98, r)); ir = mix(vec3(dot(ir, vec3(.3, .55, .15))), ir, .70) * .76;
      if (lively > 0.) { vec3 br = iris * (.50 + 1.25 * fib) * (.84 + .30 * ring); br = mix(br * 1.25 + iris * vec3(.42, .24, .05), br, smoothstep(.42, .70, r)); br *= mix(1.55, .78, smoothstep(-.33, .28, e.y + .35 * e.x)); br *= mix(1., .16, smoothstep(.80, .985, r)); br = mix(br * vec3(.74, .98, .92), br * vec3(1.06, .96, .80), smoothstep(.86, .46, r)); br = mix(vec3(dot(br, vec3(.3, .55, .15))), br, .66); ir = mix(ir, br * .86, lively); white = mix(white, white * 1.14, lively); }   // (clear eyes: brighter, warmer by the pupil and cooler outside, with a narrow dark rim)
      vec3 c = mix(ir, white, smoothstep(mix(.90, .955, lively), mix(1.12, 1.07, lively), r)); c = mix(vec3(.004), c, smoothstep(mix(.37, .385, lively), mix(.45, .425, lively), r));
      glint = smoothstep(.085, .050, length(vec2(e.x + look.x + .13, (up - .13) * 1.2))) * .75 + smoothstep(.055, .02, length(vec2(e.x + look.x - .14, up + .15))) * .12;
      diffuseColor.rgb = c * mix(.55, 1., lidShade); }`,
    rough: "", ao: AO("lidShade") + "reflectedLight.directSpecular *= lidShade; reflectedLight.directSpecular += vec3(glint) * min(.6, 4. * dot(reflectedLight.indirectDiffuse / max(diffuseColor.rgb, vec3(.02)), vec3(.33)));", soft: ".5",
  }, u, "eye", { still: true });
};

// `full`: mascara. 0 their own lashes, 1 longer, thicker and black
// A lash is finer than a dot of the picture unless seen from very near: farther off it is as pale as the little of the dot it fills, or the lashes would be black specks.
// The lower lashes (`low`) are short and fine: they only take a little of the lash's colour, and mascara leaves them as they are.
export const lashMaterial = (tone) => build({ color: "#ffffff", roughness: .55, side: DoubleSide }, { vhead: "attribute vec3 grow; attribute float low; uniform float full; varying float vLow;", vertex: "transformed += grow * (full * 1.25 - .55) * (1. - low); vLow = low;", head: "varying float vLow; uniform float full; uniform vec3 lashTone, tone;", colour: "diffuseColor.rgb = mix(mix(mix(lashTone, tone * vec3(.55, .42, .36), .42), vec3(.010, .007, .006), clamp(full * 1.1, 0., .88)), tone * vec3(.66, .54, .49), vLow * .85); diffuseColor.rgb = mix(diffuseColor.rgb, tone * vec3(.30, .20, .16), .62 * smoothstep(.00010, .00045, length(fwidth(vViewPosition))));", ao: "reflectedLight.directSpecular *= .12; reflectedLight.indirectSpecular *= .4;" }, { full: { value: 0 }, lashTone: { value: new Color("#1a0f0a") }, tone }, "lash");

// Shadows: one set for each person, so that cloth pushed aside throws its shadow from where it is.
const pushedShadow = (sh, kind, bars) => { if (!bars) return; sh.uniforms.bars = bars; sh.uniforms.deep = { value: 0 }; sh.vertexShader = sh.vertexShader.replace("#include <common>", "#include <common>\n" + PUSHED).replace("#include <project_vertex>", push(kind, "qturn(dqR, normal)") + "\n#include <project_vertex>"); };
export const hairShadow = (strips, bars) => {
  const m = new MeshDepthMaterial({ depthPacking: RGBADepthPacking, side: DoubleSide });
  m.onBeforeCompile = (sh) => { skinned(sh); pushedShadow(sh, "hair", bars); sh.uniforms.strips = { value: strips }; sh.vertexShader = sh.vertexShader.replace("#include <common>", "#include <common>\nvarying vec2 vP;").replace("#include <begin_vertex>", "#include <begin_vertex>\nvP = uv;"); sh.fragmentShader = sh.fragmentShader.replace("#include <common>", "#include <common>\nvarying vec2 vP; uniform sampler2D strips;").replace("#include <map_fragment>", "if (texture2D(strips, vP).r < .4) discard;"); };
  m.customProgramCacheKey = () => "people-hair-shadow"; return m;
};
export const clothShadow = (lap, bars, loose) => {
  const m = new MeshDepthMaterial({ depthPacking: RGBADepthPacking, side: DoubleSide });
  m.onBeforeCompile = (sh) => { skinned(sh); pushedShadow(sh, loose || "cloth", bars); if (lap) { sh.uniforms.lap = lap; sh.vertexShader = sh.vertexShader.replace("#include <common>", "#include <common>\n" + LAP).replace("#include <begin_vertex>", "#include <begin_vertex>\n" + LAID); } };
  m.customProgramCacheKey = () => `people-cloth-shadow-${!!lap}-${loose || ""}`; return m;
};
/** A leg under a wide skirt (`skirted`, skinMaterial) throws no shadow on the cloth from outside either. For lamps far off. */
export const underSkirt = (mat, skirted) => {
  const was = mat.onBeforeCompile, key = mat.customProgramCacheKey(); mat.onBeforeCompile = (sh, r) => { was.call(mat, sh, r); sh.uniforms.skirted = skirted; sh.vertexShader = sh.vertexShader.replace("#include <common>", "#include <common>\nattribute vec3 rest; uniform vec2 skirted;").replace("#include <project_vertex>", `#include <project_vertex>\n${BEHIND("(skirted.y * smoothstep(skirted.x, skirted.x + .06, rest.y))")}`); };
  mat.customProgramCacheKey = () => `${key}-skirted`; return mat;
};
export const shadowMaterials = () => {
  const depth = new MeshDepthMaterial({ depthPacking: RGBADepthPacking }), dist = new MeshDistanceMaterial();
  for (const m of [depth, dist]) { m.onBeforeCompile = skinned; m.customProgramCacheKey = () => "people-shadow"; }
  return { depth, dist };
};
