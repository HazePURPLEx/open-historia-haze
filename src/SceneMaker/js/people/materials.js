// Skin, cloth, hair, eyes and lashes. All are three's own standard material with a few lines put in, so room lights, shadows and fog work as for anything else.
import { MeshStandardMaterial, MeshDepthMaterial, MeshDistanceMaterial, RGBADepthPacking, Color, DataTexture, RGBAFormat, UnsignedByteType, LinearFilter, LinearMipmapLinearFilter, RepeatWrapping, ClampToEdgeWrapping, DoubleSide, Vector2, Vector3, Vector4, ShaderChunk, NoColorSpace } from "three";
import { skinned } from "./skeleton.js";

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
  float d = max(dot(T, T), dot(B, B)); float s = d == 0. ? 0. : inversesqrt(d);
  return mat3(T * s, B * s, N);
}`;
// light that wraps a little round the edge of skin, reddest where it fades: the direct light's cosine is changed for the diffuse part only
const LIT = ShaderChunk.lights_physical_pars_fragment;
const softLight = LIT.replace("reflectedLight.directDiffuse += irradiance * diffuseBRDF * ( 1.0 - F );", /* glsl */`
  float raw = dot(geometryNormal, directLight.direction);
  vec3 w = vec3(.42, .17, .10) * SOFT;
  vec3 soft = clamp((raw + w) / ((1. + w) * (1. + w)), 0., 1.);
  reflectedLight.directDiffuse += soft * directLight.color * diffuseBRDF * (1. - F);`);
// hair: two streaks along each strand, one clear and one in the hair's own colour, and light that comes round it
const strands = LIT.replace("reflectedLight.directSpecular += irradiance * specularBRDF * material.multiScatteringCompensation;", "").replace("reflectedLight.directDiffuse += irradiance * diffuseBRDF * ( 1.0 - F );", /* glsl */`
  { vec3 H = normalize(directLight.direction + geometryViewDir); float nl = saturate((dot(geometryNormal, directLight.direction) + .28) / 1.28), tl = dot(hairT, directLight.direction);
    float a = dot(normalize(hairT + geometryNormal * .10), H), b = dot(normalize(hairT - geometryNormal * .14), H); float s1 = pow(max(1. - a * a, 0.), 70.), s2 = pow(max(1. - b * b, 0.), 14.);
    float back = pow(saturate(dot(-geometryViewDir, directLight.direction)), 6.) * .55;
    reflectedLight.directDiffuse += directLight.color * diffuseBRDF * (nl * mix(1., sqrt(max(1. - tl * tl, 0.)), .5) + back);
    reflectedLight.directSpecular += directLight.color * nl * hairD * (vec3(.030) * s1 + material.diffuseColor * .15 * s2); }`);
if (softLight === LIT) console.warn("people: this three.js has a different light chunk; skin will look a little harder");

/** put: { head (declarations), colour, normal, rough, ao } pieces of GLSL */
const build = (params, put, uniforms, key, more) => {
  const mat = new MeshStandardMaterial(params);
  mat.userData.u = uniforms; if (more?.defines) mat.defines = { ...mat.defines, ...more.defines };
  mat.onBeforeCompile = (sh) => {
    Object.assign(sh.uniforms, uniforms);
    if (!more?.still) skinned(sh);
    sh.vertexShader = sh.vertexShader.replace("#include <common>", `#include <common>\nvarying vec2 vP; ${put.vhead ?? ""}`).replace("#include <begin_vertex>", `#include <begin_vertex>\nvP = uv; ${put.vertex ?? ""}`)
      .replace("#include <project_vertex>", `${put.after ?? ""}\n#include <project_vertex>`).replace("#include <normal_vertex>", `#include <normal_vertex>\n${put.turn ?? ""}`);
    sh.fragmentShader = sh.fragmentShader
      .replace("#include <common>", `#include <common>\nvarying vec2 vP; ${FRAME}\n${put.head ?? ""}`)
      .replace("#include <map_fragment>", put.colour ?? "")
      .replace("#include <alphatest_fragment>", put.cut ?? "#include <alphatest_fragment>")
      .replace("#include <normal_fragment_maps>", put.normal ?? "")
      .replace("#include <roughnessmap_fragment>", `float roughnessFactor = roughness;\n${put.rough ?? ""}`)
      .replace("#include <aomap_fragment>", put.ao ?? "")
      .replace("#include <lights_physical_pars_fragment>", put.hair ? strands : put.soft ? `#define SOFT ${put.soft}\n${softLight}` : "#include <lights_physical_pars_fragment>")
      .replace("#include <opaque_fragment>", `${put.end ?? ""}\n#include <opaque_fragment>`);
  };
  mat.customProgramCacheKey = () => "people-" + key;
  return mat;
};
const AO = (v) => /* glsl */`
  { float ao = ${v};
    reflectedLight.indirectDiffuse *= computeMultiBounceOcclusion(ao, material.diffuseContribution);
    reflectedLight.indirectSpecular *= ao * ao; reflectedLight.directSpecular *= mix(1., ao, .7); reflectedLight.directDiffuse *= mix(1., ao, .45); }`;

// What a skin can have on it besides its own colour, worked out from where on the body a point is, so that it runs on over every seam:
// 1 freckles, 2 spots, 3 stripes, 4 scales, 5 marble, 6 veins. Gives (how much of the second colour, how deep a groove). hideSet: how much, size, shine, glow.
const HIDE = /* glsl */`
varying vec3 vRest; uniform int hideKind; uniform vec3 hideB, hideGlow; uniform vec4 hideSet; vec2 hideP;
vec3 hh(vec3 p) { p = fract(p * vec3(.1031, .1030, .0973)); p += dot(p, p.yxz + 33.33); return fract((p.xxy + p.yxx) * p.zyx); }
float hn(vec3 p) { vec3 i = floor(p), f = fract(p); f = f * f * (3. - 2. * f); float a = 0.; for (int k = 0; k < 8; k++) { vec3 o = vec3(k & 1, (k >> 1) & 1, k >> 2), w = mix(1. - f, f, o); a += hh(i + o).x * w.x * w.y * w.z; } return a; }
vec3 hc(vec3 p) { vec3 i = floor(p), f = fract(p); float a = 9., b = 9., id = 0.; for (int x = -1; x <= 1; x++) for (int y = -1; y <= 1; y++) for (int z = -1; z <= 1; z++) { vec3 o = vec3(x, y, z), h = hh(i + o), d = o + h * .85 - f; float e = dot(d, d); if (e < a) { b = a; a = e; id = h.y; } else if (e < b) b = e; } return vec3(sqrt(a), sqrt(b), id); }
vec2 hideAt(vec3 p) {
  float s = hideSet.y, back = smoothstep(.06, -.10, p.z), n = hn(p * 7. / s);
  if (hideKind == 1) { vec3 c = hc(p * 150. / s); return vec2(smoothstep(.36, .16, c.x) * step(.45, c.z) * smoothstep(.35, .7, n + .25 * (1. - back)) * .8, 0.); }
  if (hideKind == 2) { vec3 c = hc(p * 21. / s); float r = .20 + .30 * c.z; return vec2(smoothstep(r + .05, r - .05, c.x + (n - .5) * .16) * (.82 + .18 * back), 0.); }
  if (hideKind == 3) { float side = abs(p.x) * 9., w = (p.y * 58. + side * 1.6 * sign(back + .5) + (n - .5) * 7.) / s, k = abs(fract(w / 3.1416) - .5) * 2.; return vec2(smoothstep(.50, .60, k * (.80 + .35 * hn(p * 16. / s + 3.))) * (.84 + .16 * back), 0.); }
  if (hideKind == 4) { vec3 c = hc(p * vec3(1., .72, 1.) * 78. / s); float e = c.y - c.x; return vec2(.35 + .65 * c.z * smoothstep(.25, .8, n), smoothstep(.16, .02, e)); }
  if (hideKind == 5) { vec3 q = p * 6. / s; float m = hn(q + 2.2 * vec3(hn(q + 3.1), hn(q + 7.7), hn(q + 11.3))); return vec2(smoothstep(.38, .62, m), 0.); }
  vec3 q = p * 11. / s; q += .9 * vec3(hn(q * 1.3), hn(q * 1.3 + 5.), hn(q * 1.3 + 9.)); float e = .06, a = hn(q), g = length(vec3(hn(q + vec3(e, 0., 0.)), hn(q + vec3(0., e, 0.)), hn(q + vec3(0., 0., e))) - a) / e, v = abs(a - .5) / max(g, .35), u = abs(hn(q * 2.3 + 4.) - .5); return vec2(max(smoothstep(.060, .018, v), .55 * smoothstep(.016, .003, u)), 0.);
}`;
export const HIDES = ["none", "freckles", "spots", "stripes", "scales", "marble", "veins"];
export const skinMaterial = (maps, share) => {
  const u = share ? { ...share, skinC: { value: maps.c }, skinM: { value: maps.m }, muscle: { value: new Vector2(.2, .2) } } : { skinA: { value: maps.a }, skinB: { value: maps.b }, tone: { value: new Color("#dcae90") }, hairTone: { value: new Color("#2b1c14") }, brow: { value: 1 }, scalp: { value: 0 }, makeup: { value: 0 }, beard: { value: 0 }, hideKind: { value: 0 }, hideB: { value: new Color("#1f3d5c") }, hideGlow: { value: new Color("#7fe3ff") }, hideSet: { value: new Vector4(.6, 1, .5, 0) } };
  return build({ roughness: .5, metalness: 0 }, {
    vhead: "varying vec3 vRest; uniform float scalp; attribute float part, scalpy, beardy; varying float vPart, vScalp, vBeard;", vertex: "vRest = position; vPart = part * 255.; vScalp = scalpy; vBeard = beardy;\n#ifdef BODY\n transformed -= normal * beardy * .0065;\n#else\n transformed -= normal * smoothstep(.25, .95, scalpy) * step(.5, scalp) * .007;   // (the scalp draws in under hair)\n#endif\n",
    head: "varying float vPart, vScalp, vBeard; uniform sampler2D skinA, skinB, skinC, skinM; uniform vec2 muscle; vec4 cMu; float kMu; uniform vec3 tone, hairTone; uniform float brow, scalp, makeup, beard; vec4 sA, sB; float inMouth, teeth, onScalp;" + HIDE,
    colour: /* glsl */`
      #ifdef BODY
 vec4 c4 = texture2D(skinC, vP); sA = vec4(c4.rg, 0., 0.); sB = vec4(.5, .5, c4.b, c4.a); cMu = texture2D(skinM, vP); kMu = mix(muscle.x, muscle.y, cMu.a); sB.b *= mix(1., cMu.b, kMu * .6); sA.r *= mix(1., cMu.b * .25 + .75, kMu * .5);
#else
 sA = texture2D(skinA, vP); sB = texture2D(skinB, vP);
#endif

      teeth = smoothstep(1.5, 1.9, vPart) * (1. - smoothstep(2.1, 2.5, vPart)); inMouth = smoothstep(.5, .9, vPart) * (1. - teeth);
      { vec3 c = tone; float red = (sA.g - .5) * 2., deep = smoothstep(.62, .06, dot(tone, vec3(.33))), palm = 0.;
#ifdef BODY
        palm = vScalp;
#endif
        onScalp = 0.;
        // darker skin is warmer in its shade and shows its red less; the insides of the hands stay pale
        c *= mix(vec3(1.), vec3(1.10, .98, .90), deep); c = mix(c, mix(c, vec3(.62, .40, .29), .55) * 1.12, palm * deep); c = mix(c, c * vec3(1.05, .93, .90), palm * (1. - deep));
        c *= pow(2. * sA.r, mix(1., 1.35, deep));
        c = mix(c, c * mix(vec3(1.06, .72, .70), vec3(1.20, .80, .74), deep), clamp(red * (1. + .7 * makeup), 0., 1.) * mix(1., .85, deep)); c = mix(c, c * vec3(.94, 1.01, 1.0), clamp(-red, 0., 1.));
        hideP = vec2(0.); if (hideKind > 0) { hideP = hideAt(vRest) * (1. - max(inMouth, teeth)); c = mix(c, hideB * (.30 + 1.4 * sA.r) * (1. - .25 * hideP.y), hideP.x * hideSet.x); c *= 1. - .35 * hideP.y * hideSet.x; }
        float lip = sA.a; vec3 lc = mix(mix(vec3(.60, .255, .235), tone * vec3(.78, .52, .52), .55), tone * vec3(1.32, .84, .86) + vec3(.035, .008, .010), deep); lc = mix(lc, mix(vec3(.46, .075, .095), vec3(.34, .05, .07), deep), makeup * .8); c = mix(c, lc * 2. * sA.r, lip * mix(.82, .94, makeup));
#ifndef BODY
        float onHead = smoothstep(.02, .5, vScalp), worn = step(.5, scalp), h = sA.b * mix(1., mix(1., smoothstep(.80, 1., vScalp), smoothstep(.0, .02, vScalp)), worn); onScalp = onHead * h * worn;   // (under hair only the top is painted, well behind any hairline)
        vec3 browTone = mix(hairTone, vec3(.115, .070, .040), .72 * smoothstep(.12, .45, dot(hairTone, vec3(.33))));
        c = mix(c, mix(browTone, hairTone, onHead) * mix(mix(.8, .9, vBeard), mix(.75, .30, worn), onHead) + tone * .02 * (1. - onHead), clamp(h * mix(mix(brow, beard, vBeard), scalp, onHead), 0., 1.)); sB.a *= 1. - onScalp;
#endif
        c = mix(c, vec3(.36, .10, .095) , inMouth); c = mix(c, vec3(.74, .70, .62), teeth);
        diffuseColor.rgb = c; }`,
    rough: "roughnessFactor = mix(.74, .40, sB.a) - .10 * smoothstep(.62, .06, dot(tone, vec3(.33))); roughnessFactor = clamp(roughnessFactor + (.5 - hideSet.z) * .62 + .10 * hideP.y, .10, .95); roughnessFactor = mix(roughnessFactor, .28, max(inMouth, teeth));",
    end: "if (hideSet.w > 0.) outgoingLight += hideGlow * hideSet.w * (hideKind > 0 ? hideP.x * 1.1 : .22 * pow(1. - saturate(dot(normal, geometryViewDir)), 2.)) * (1. - max(inMouth, teeth));",
    normal: /* glsl */`{ vec2 s = (sB.rg - .5) * 2.;
#ifdef BODY
 s += (cMu.rg - .5) * 1.2 * kMu;
#endif
 if (vPart < .5) { mat3 f = frameOf(-vViewPosition, normal, vP); normal = normalize(f * normalize(vec3(s, 1.))); } }`,
    ao: AO("sB.b * mix(1., .42, max(inMouth * step(vPart, 1.5), 0.)) * mix(1., .75, teeth)") + "reflectedLight.directSpecular *= 1. - .95 * onScalp; reflectedLight.indirectSpecular *= 1. - .95 * onScalp;", soft: "1.0",
  }, u, share ? "body" : "skin", { defines: share ? { BODY: "" } : null });
};

export const FABRICS = { cotton: [0, .90, .10, 1], jersey: [1, .92, .14, 1], knit: [2, .95, .30, 1], denim: [3, .86, .05, 1], wool: [4, .93, .25, 1], satin: [5, .52, .08, 1], crepe: [0, .66, .16, 1], leather: [6, .48, 0, 1], rubber: [7, .75, 0, 1] };
const LAP = 'attribute vec4 lapv; uniform vec2 lap;', LAID = 'transformed += lapv.xyz * mix(lap.y, lap.x, lapv.w);';
export const clothMaterial = (map, weave, lap) => {
  const u = { clothMap: { value: map }, weave: { value: weave }, tint: { value: new Color("#888") }, tint2: { value: new Color("#eee") }, tint3: { value: new Color("#ddd") }, kind: { value: new Vector2(0, 0) }, fuzz: { value: .1 }, rough: { value: .9 }, tile: { value: 12 }, fade: { value: 0 }, detail: { value: .6 }, cutY: { value: -9 }, ...(lap && { lap }) };
  return build({ roughness: .9, metalness: 0, side: DoubleSide }, {
    vhead: "attribute float part; varying float vPart, vRest;" + (lap ? LAP : ""), vertex: "vPart = part * 255.; vRest = position.y;" + (lap ? LAID : ""),
    head: "varying float vPart, vRest; uniform float cutY; uniform sampler2D clothMap, weave; uniform vec3 tint, tint2, tint3; uniform vec2 kind; uniform float fuzz, rough, tile, fade, detail; vec4 cM, wV; float isTrim, isHard; vec3 fuzzC;",
    colour: /* glsl */`
      if (vRest < cutY) discard;
      cM = texture2D(clothMap, vP); isTrim = smoothstep(.5, .9, vPart) * (1. - smoothstep(1.1, 1.5, vPart)); isHard = smoothstep(1.5, 1.9, vPart);
      { wV = textureGrad(weave, fract(vP * tile) * .24 + .005 + kind, dFdx(vP * tile) * .24, dFdy(vP * tile) * .24);
        vec3 c = mix(mix(tint, tint2, isTrim), tint3, isHard); float sh = cM.a * 2.;
        c = mix(c * min(sh, 1.), c + (vec3(1.) - c) * .55, max(sh - 1., 0.));
        c *= mix(1., .55 + .9 * wV.b, detail * (1. - isHard)); c *= gl_FrontFacing ? 1. : .62; fuzzC = c;
        diffuseColor.rgb = c; }`,
    rough: "roughnessFactor = mix(rough, .4, isHard);",
    normal: /* glsl */`{ vec2 s = (cM.rg - .5) * 3. + (wV.rg - .5) * 1.4 * detail * (1. - isHard); mat3 f = frameOf(-vViewPosition, normal, vP); normal = normalize(f * normalize(vec3(s, 1.))); }`,
    ao: AO("max(mix(.30, 1., pow(cM.b, .8)), gl_FrontFacing ? 0. : .62)") + /* glsl */`{ float rim = pow(1. - saturate(dot(normal, geometryViewDir)), 3.); vec3 L = reflectedLight.directDiffuse + reflectedLight.indirectDiffuse; reflectedLight.indirectDiffuse += L * rim * fuzz * 2.2; }`,
    soft: ".25",
  }, u, lap ? "skirt" : "cloth");
};

export const hairMaterial = (strips) => {
  const u = { strips: { value: strips }, tint: { value: new Color("#4b2c1b") }, fall: { value: new Vector3() } };
  const m = build({ roughness: .62, metalness: 0, side: DoubleSide, alphaTest: .38, alphaToCoverage: true }, {
    vhead: "attribute vec3 tan; attribute vec4 ha; varying vec3 vTan; varying vec4 vHa; uniform vec3 fall;", vertex: "vHa = ha;",
    after: "transformed += (bindMatrixInverse * vec4(fall * ha.x, 0.)).xyz;", turn: "vTan = normalize(normalMatrix * (bindMatrixInverse * vec4(qturn(dqR, tan), 0.)).xyz);",
    head: "varying vec3 vTan; varying vec4 vHa; uniform sampler2D strips; uniform vec3 tint; vec4 hs; vec3 hairT; float hairD;",
    colour: /* glsl */`
      hs = texture2D(strips, vP); { vec2 g = fwidth(vP * 512.); diffuseColor.a = hs.r * smoothstep(-.01, .15, vP.y + (hs.g - .5) * .12) * (1. + .35 * max(0., log2(max(max(g.x, g.y), 1.)))); }
      hairD = vHa.y * mix(.62, 1., hs.a); diffuseColor.rgb = tint * (.62 + 1.45 * hs.g) * (.95 + .10 * vHa.z) * mix(.90, 1.10, smoothstep(0., .9, vP.y)) * mix(vec3(1.), mix(vec3(.80, .74, .66), vec3(1.), hs.g), smoothstep(.25, .6, dot(tint, vec3(.33))));`,
    rough: "", normal: /* glsl */`normal *= faceDirection; hairT = normalize(vTan); {   // (a lock is lit by the way the hair lies, whichever side of it is seen)
      vec3 side = normalize(cross(normal, hairT)); normal = normalize(normal + side * (hs.b - .5) * 1.1); hairT = normalize(hairT + normal * (vHa.z - .5) * .07 + normal * (hs.g - .5) * .22); }`,
    // where a lock starts and along its edges it thins out grain by grain instead of ending in a hard line
    cut: /* glsl */`{ float n = fract(52.9829189 * fract(dot(floor(gl_FragCoord.xy), vec2(.06711056, .00583715)))), w = max(fwidth(diffuseColor.a), .12) * .5; float k = mix(.55, .22, smoothstep(.05, .25, vP.y));
      diffuseColor.a = smoothstep(alphaTest - w, alphaTest + w, diffuseColor.a + (n - .5) * k); if (diffuseColor.a < .1) discard; }`,
    ao: AO("hairD") + "reflectedLight.indirectSpecular *= .55;", hair: true,
  }, u, "hair");
  return m;
};

export const metalMaterial = (colour, still) => build({ color: colour, roughness: .28, metalness: 1 }, {}, {}, still ? "metal-still" : "metal", { still });
export const glassMaterial = () => new MeshStandardMaterial({ color: "#dfe8ee", roughness: .04, metalness: 0, transparent: true, opacity: .10, depthWrite: false });

export const eyeMaterial = () => {
  const u = { iris: { value: new Color("#5f3a1e") }, look: { value: new Vector2() } };
  return build({ roughness: .12, metalness: 0 }, {
    vhead: "varying vec3 vE;", vertex: "vE = position;",
    head: /* glsl */`varying vec3 vE; uniform vec3 iris; uniform vec2 look; float lidShade, glint;
      float h1(float n) { return fract(sin(n * 127.1) * 43758.5453); }
      float n1(float x, float m) { float i = floor(x), f = fract(x); f = f * f * (3. - 2. * f); return mix(h1(mod(i, m)), h1(mod(i + 1., m)), f); }`,
    colour: /* glsl */`{
      vec3 e = normalize(vE); float r = acos(clamp(e.z, -1., 1.)) / .485, a = atan(e.y, e.x) / 6.2831853 + .5;
      // the iris sits behind the clear front, so it slides a little against its rim
      float fib = n1(a * 60., 60.) * .45 + n1(a * 130. + r * 2., 130.) * .35 + n1(a * 270., 270.) * .2, ring = n1(r * 9. + fib * 2., 64.);
      vec3 white = mix(vec3(.62, .585, .555), vec3(.50, .34, .30), smoothstep(1.25, 2.5, r)); white *= 1. - .10 * smoothstep(.55, .75, n1(a * 40. + r * 5., 40.)) * smoothstep(1.2, 2.2, r);
      float up = e.y + look.y * e.z; lidShade = mix(.36, 1., smoothstep(.40, .02, up)) * mix(.72, 1., smoothstep(2.6, 1.5, r));
      vec3 ir = iris * (.50 + 1.15 * fib) * (.82 + .36 * ring); ir = mix(ir * 1.5 + iris * vec3(.30, .18, .04), ir, smoothstep(.36, .62, r)); ir *= mix(1.25, .75, smoothstep(-.35, .35, e.y)); ir = mix(ir, iris * .10, smoothstep(.76, .99, r));
      vec3 c = mix(ir, white, smoothstep(.93, 1.10, r)); c = mix(vec3(.004), c, smoothstep(.32, .39, r));
      glint = smoothstep(.115, .075, length(vec2(e.x + look.x + .13, (up - .17) * 1.25))) * .9 + smoothstep(.055, .03, length(vec2(e.x + look.x - .15, up + .15))) * .22;
      diffuseColor.rgb = c * mix(.55, 1., lidShade); }`,
    rough: "", ao: AO("lidShade") + "reflectedLight.directSpecular *= lidShade; reflectedLight.directSpecular += vec3(glint) * min(.6, 4. * dot(reflectedLight.indirectDiffuse / max(diffuseColor.rgb, vec3(.02)), vec3(.33)));", soft: ".5",
  }, u, "eye", { still: true });
};

export const lashMaterial = () => build({ color: "#120b08", roughness: .9, side: DoubleSide, alphaTest: .3, alphaToCoverage: true }, {
  colour: /* glsl */`{ float low = step(vP.x, .5), n = mix(92., 60., low), t = vP.y * mix(1.25, 3., low), a = 0.;
    for (int k = 0; k < 2; k++) { float x = vP.x * n + float(k) * .5, i = floor(x) + float(k) * 57., r = fract(sin(i * 91.7) * 437.5), c = .5 + (r - .5) * .4 + (fract(r * 7.3) - .5) * .9 * t, wide = mix(.42, .05, t), w = abs(fract(x) - c), l = .5 + .5 * r; a = max(a, (1. - smoothstep(wide, wide + max(.10, fwidth(x)), w)) * (1. - smoothstep(l * .8, l, t))); }
    a = mix(max(a * .9, 1. - smoothstep(.06, .16, t)), 0., low); diffuseColor.a = a; }`,
}, {}, "lash");

export const hairShadow = (strips) => {
  const m = new MeshDepthMaterial({ depthPacking: RGBADepthPacking, side: DoubleSide });
  m.onBeforeCompile = (sh) => { skinned(sh); sh.uniforms.strips = { value: strips }; sh.vertexShader = sh.vertexShader.replace("#include <common>", "#include <common>\nvarying vec2 vP;").replace("#include <begin_vertex>", "#include <begin_vertex>\nvP = uv;"); sh.fragmentShader = sh.fragmentShader.replace("#include <common>", "#include <common>\nvarying vec2 vP; uniform sampler2D strips;").replace("#include <map_fragment>", "if (texture2D(strips, vP).r < .4) discard;"); };
  m.customProgramCacheKey = () => "people-hair-shadow"; return m;
};
export const skirtShadow = (lap) => {
  const m = new MeshDepthMaterial({ depthPacking: RGBADepthPacking, side: DoubleSide });
  m.onBeforeCompile = (sh) => { skinned(sh); sh.uniforms.lap = lap; sh.vertexShader = sh.vertexShader.replace("#include <common>", "#include <common>\n" + LAP).replace("#include <begin_vertex>", "#include <begin_vertex>\n" + LAID); };
  m.customProgramCacheKey = () => "people-skirt-shadow"; return m;
};
export const shadowMaterials = () => {
  const depth = new MeshDepthMaterial({ depthPacking: RGBADepthPacking }), dist = new MeshDistanceMaterial();
  for (const m of [depth, dist]) { m.onBeforeCompile = skinned; m.customProgramCacheKey = () => "people-shadow"; }
  return { depth, dist };
};
