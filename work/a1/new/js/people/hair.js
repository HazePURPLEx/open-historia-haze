// Hair: curved locks cut from one picture of fine strands. Each style is drawn twice from the same points: first the solid heart of every lock, which settles what lies in front of what,
// then only its thin edges and tips, laid over softly. So the ends are soft and nothing is drawn in the wrong order.
import { MeshStandardMaterial, MeshDepthMaterial, RGBADepthPacking, BufferGeometry, BufferAttribute, Mesh, Color, Vector3, DoubleSide, LessDepth, ShaderChunk } from "three";
import { skinned } from "./skeleton.js";

const LIT = ShaderChunk.lights_physical_pars_fragment, MAPS = ShaderChunk.lights_fragment_maps;
// light on hair comes in two streaks across the strands: a clear one nearer the root, and a wider one in the hair's own colour nearer the tip; and it glows when the light is behind it
const streaks = LIT.replace("reflectedLight.directSpecular += irradiance * specularBRDF * material.multiScatteringCompensation;", "").replace("reflectedLight.directDiffuse += irradiance * diffuseBRDF * ( 1.0 - F );", /* glsl */`
  { vec3 l = directLight.direction, H = normalize(l + geometryViewDir); float raw = dot(geometryNormal, l), nl = saturate((raw + .30) / 1.30), tl = dot(hairT, l);
    float a = dot(normalize(hairT + hairN * (-.10 + hairJ)), H), b = dot(normalize(hairT + hairN * (.13 + hairJ * 1.6)), H);
    float s1 = pow(max(1. - a * a, 0.), 110.) * smoothstep(-1., 0., a), s2 = pow(max(1. - b * b, 0.), 20.) * smoothstep(-1., 0., b), lit = smoothstep(-.18, .45, raw);
    float through = pow(saturate(dot(-geometryViewDir, l)), 5.) * hairThin;
    reflectedLight.directDiffuse += directLight.color * diffuseBRDF * (nl * mix(1., sqrt(max(1. - tl * tl, 0.)), .55) + through * 1.4) * mix(.45, 1., hairD);
    reflectedLight.directSpecular += directLight.color * lit * hairD * hairD * (hairS1 * s1 + hairS2 * s2); }`);
if (streaks === LIT) console.warn("people: this three.js has a different light chunk; hair will look plainer");

const VERT = /* glsl */`attribute vec3 tan; attribute vec4 ha; varying vec2 vP; varying vec3 vTan; varying vec4 vHa; uniform vec3 fall;`;
const move = (sh, u) => {
  Object.assign(sh.uniforms, u); skinned(sh);
  sh.vertexShader = sh.vertexShader.replace("#include <common>", "#include <common>\n" + VERT).replace("#include <begin_vertex>", "#include <begin_vertex>\nvP = uv; vHa = ha;").replace("#include <project_vertex>", /* glsl */`
    #ifdef USE_SKINNING
      transformed += (bindMatrixInverse * vec4(fall * ha.x, 0.)).xyz; vTan = normalize(normalMatrix * (bindMatrixInverse * vec4(qturn(dqR, tan), 0.)).xyz);
    #else
      transformed += fall * ha.x; vTan = normalize(normalMatrix * tan);
    #endif
    #include <project_vertex>`);
};
const COVER = /* glsl */`
  float cover(vec4 h) { vec2 g = fwidth(vP * 1024.); float far = max(0., log2(max(max(g.x, g.y), 1.))); return clamp(h.r * smoothstep(-.012, .05, vHa.w + (h.g - .5) * .07) * (1. + .30 * far), 0., 1.); }`;

const surface = (u, soft) => {
  const m = new MeshStandardMaterial({ roughness: .48, metalness: 0, side: DoubleSide, ...(soft ? { transparent: true, depthWrite: false, depthFunc: LessDepth } : { alphaTest: .5, alphaToCoverage: true }) });
  m.userData.u = u;
  m.onBeforeCompile = (sh) => {
    move(sh, u);
    sh.fragmentShader = sh.fragmentShader
      .replace("#include <common>", `#include <common>\nvarying vec2 vP; varying vec3 vTan; varying vec4 vHa; uniform sampler2D strips; uniform vec3 tint; uniform float shine; vec4 hs; vec3 hairT, hairN, hairS1, hairS2; float hairD, hairJ, hairThin;\n${COVER}`)
      .replace("#include <map_fragment>", /* glsl */`
        hs = texture2D(strips, vP); diffuseColor.a = cover(hs); ${soft ? "if (diffuseColor.a < .02) discard;" : ""}
        float along = vHa.w, lum = dot(tint, vec3(.30, .59, .11)), fair = smoothstep(.02, .30, lum);
        hairD = vHa.y * mix(.42, 1., smoothstep(.05, .85, hs.a)); hairThin = smoothstep(.35, 1., along) * .7 + .15;
        vec3 shade = tint * mix(1., mix(.62, 1.42, hs.g), .85) * (.86 + .28 * vHa.z);
        shade *= mix(mix(.62, .50, fair), 1., smoothstep(0., .30, along)) * mix(1., 1.16, smoothstep(.45, 1., along));       // darker roots, lighter ends
        shade = mix(shade, shade * mix(vec3(1.), vec3(1.06, .97, .84), fair), (1. - hs.g) * (1. - along * .6));              // fair hair is warmer in its depths
        diffuseColor.rgb = shade; hairJ = (hs.g - .5) * .20 + (vHa.z - .5) * .10;
        hairS1 = mix(vec3(1.), sqrt(tint), .35) * .085 * shine; hairS2 = (pow(tint, vec3(.62)) * .30 + .012) * shine;`)
      .replace("#include <normal_fragment_begin>", ShaderChunk.normal_fragment_begin.replace("float faceDirection = gl_FrontFacing ? 1.0 : - 1.0;", "float faceDirection = 1.;"))
      .replace("#include <normal_fragment_maps>", /* glsl */`
        { vec3 V = normalize(vViewPosition); float away = dot(normal, V); normal = normalize(normal + V * max(0., .12 - away));
          hairT = normalize(vTan); hairT = normalize(hairT - normal * dot(hairT, normal)); vec3 side = cross(hairT, normal);
          float e = 1. / 1024., rise = texture2D(strips, vP + vec2(e, 0.)).a - texture2D(strips, vP - vec2(e, 0.)).a; float turn = dFdx(vP.x) * dot(side, dFdx(-vViewPosition)) + dFdy(vP.x) * dot(side, dFdy(-vViewPosition)) < 0. ? -1. : 1.;
          hairN = normal; hairT = normalize(hairT + side * turn * (hs.b - .5) * .9); normal = normalize(normal - side * turn * rise * .55); }`)
      .replace("#include <lights_physical_pars_fragment>", streaks)
      .replace("#include <lights_fragment_maps>", MAPS.replaceAll("getIBLRadiance( geometryViewDir, geometryNormal,", "getIBLRadiance( geometryViewDir, normalize(mix(geometryNormal, normalize(cross(hairT, cross(geometryViewDir, hairT))), .55)),"))
      .replace("#include <aomap_fragment>", /* glsl */`
        reflectedLight.indirectDiffuse *= computeMultiBounceOcclusion(hairD, material.diffuseContribution); reflectedLight.indirectSpecular *= hairD * hairD * mix(vec3(1.), sqrt(tint), .6) * shine * .8;`);
  };
  m.customProgramCacheKey = () => "people-hair3-" + (soft ? "soft" : "solid"); return m;
};

/** The three materials of one head of hair. They share their colours, so setting `u.tint` once is enough. */
export const hairMaterials = (strips) => {
  const u = { strips: { value: strips }, tint: { value: new Color("#4b2c1b") }, shine: { value: 1 }, fall: { value: new Vector3() } };
  const shadow = new MeshDepthMaterial({ depthPacking: RGBADepthPacking, side: DoubleSide });
  shadow.onBeforeCompile = (sh) => { move(sh, u); sh.fragmentShader = sh.fragmentShader.replace("#include <common>", "#include <common>\nvarying vec2 vP; varying vec4 vHa; uniform sampler2D strips;").replace("#include <map_fragment>", "if (texture2D(strips, vP).r < .5) discard;"); };
  shadow.customProgramCacheKey = () => "people-hair3-shadow";
  return { u, solid: surface(u, false), soft: surface(u, true), shadow, dispose() { this.solid.dispose(); this.soft.dispose(); this.shadow.dispose(); } };
};

/** The points of a style, from its opened file. */
export const hairGeometry = (d) => {
  const g = new BufferGeometry(), at = (a, k, n) => new BufferAttribute(a, k, n), i8 = (a) => Int8Array.from(a);
  g.setIndex(at(Uint16Array.from(d.I), 1)); g.setAttribute("position", at(new Float32Array(d.pos), 3)); g.setAttribute("normal", at(i8(d.nor), 3, true)); g.setAttribute("tan", at(i8(d.tan), 3, true));
  g.setAttribute("uv", at(Float32Array.from(d.uv, (v) => v / 32767), 2)); g.setAttribute("ha", at(Uint8Array.from(d.ha), 4, true)); return g;
};
/** The two drawings of a style that does not bend (a still head); a living person gets the same two as skinned meshes. */
export const hairMeshes = (geo, mats, make = (g, m) => new Mesh(g, m)) => {
  const solid = make(geo, mats.solid), soft = make(geo, mats.soft); solid.castShadow = true; solid.receiveShadow = soft.receiveShadow = true; solid.customDepthMaterial = mats.shadow; soft.renderOrder = 2; return [solid, soft];
};
