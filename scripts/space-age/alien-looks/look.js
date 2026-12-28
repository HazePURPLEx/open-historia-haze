/*! Open Historia — how the alien races are lit and drawn, for the design pictures © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// Design only: nothing in the game opens this. `three`'s own physical material (which the game has too), with skins worked out from where a point is.
import * as THREE from "three";
import { NOISE } from "../../../src/Game/Space/works/real/kit.js";

export const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z);
export const load = async (name) => {
  const all = await (await fetch(`bin/${name}.bin`)).arrayBuffer(), { many, faces } = JSON.parse(new TextDecoder().decode(new Uint8Array(all, 0, 64))), g = new THREE.BufferGeometry(); let at = 64;
  for (const [key, n] of [["position", 3], ["normal", 3], ["paint", 4], ["how", 4]]) { g.setAttribute(key, new THREE.BufferAttribute(new Float32Array(all, at, many * n), n)); at += many * n * 4; }
  g.setIndex(new THREE.BufferAttribute(new Uint32Array(all, at, faces * 3), 1)); g.computeBoundingSphere(); return g;
};
// The skins, by the number `kind` of a point: 0 plain, 1 hide, 2 carved horn, 3 cloth, 4 insect shell, 5 pearl, 6 old stone. Each gives a height; the light follows it.
const SKIN = `${NOISE}
  float cells(vec3 p) { vec3 i = floor(p), f = fract(p); float a = 9., b = 9.; for (int x = -1; x <= 1; x++) for (int y = -1; y <= 1; y++) for (int z = -1; z <= 1; z++) { vec3 g = vec3(x, y, z), o = vec3(dice(i + g), dice(i + g + 31.7), dice(i + g + 71.3)), r = g + o - f; float d = dot(r, r); if (d < a) { b = a; a = d; } else if (d < b) b = d; } return sqrt(b) - sqrt(a); }
  // Oaths: rows of short straight strokes, cut into the horn.
  float line(vec2 q, vec2 a, vec2 b) { vec2 p = q - a, d = b - a; return length(p - d * clamp(dot(p, d) / dot(d, d), 0., 1.)); }
  float oaths(vec2 q) { vec2 id = floor(q), f = fract(q); float s = dice(vec3(id, 1.)), t = dice(vec3(id, 2.)), u = dice(vec3(id, 3.)); if (dice(vec3(id.y, 5., 5.)) < .25 || dice(vec3(floor(id.x / 4.), id.y, 9.)) < .18) return 1.; float d = line(f, vec2(.3 + .3 * floor(s * 2.), .12), vec2(.3 + .3 * floor(s * 2.), .86)); if (t > .3) d = min(d, line(f, vec2(.2, .2 + .6 * t), vec2(.8, .2 + .6 * u))); if (u > .5) d = min(d, line(f, vec2(.3, .86), vec2(.8, .5))); if (s > .7) d = min(d, line(f, vec2(.78, .15), vec2(.78, .6))); return d; }
  float oathsOn(vec3 p, vec3 a) { return a.y > a.x && a.y > a.z ? oaths(p.zx * 15.) : a.x > a.z ? oaths(p.zy * 15.) : oaths(p.xy * 15.); }
  float high(vec3 p, float kind, vec3 a) {
    if (kind < .5) return cloudy(p * 40., 3) * .4;
    if (kind < 1.5) return .9 * smoothstep(0., .25, cells(p * vec3(30., 24., 30.) + cloudy(p * 6., 2) * 2.5)) * (.35 + cloudy(p * 3., 2)) + .3 * smoothstep(0., .25, cells(p * 75.)) + 1.6 * cloudy(p * 7., 4);
    if (kind < 2.5) return 1.3 * cloudy(p * vec3(12., 12., 30.), 4) + .3 * cloudy(p * 90., 2) + 1.1 * smoothstep(.055, .12, oathsOn(p, a)) - .9 * smoothstep(.06, .0, abs(cloudy(p * 5., 2) - .5) * 1.2) * step(.5, wave(p * 3.));
    if (kind < 3.5) return .5 * sin(p.y * 900.) * sin(p.z * 900.) + 1.2 * cloudy(p * vec3(20., 5., 26.), 3);
    if (kind < 4.5) return .5 * smoothstep(0., .3, cells(p * 34.)) + .8 * cloudy(p * 16., 4) + .25 * smoothstep(.2, .0, cells(p * 90.));
    if (kind < 5.5) return .22 * sin((p.y * 1.2 - p.z * .8 + cloudy(p * 4., 3) * .5) * 170.) + 1.1 * cloudy(p * 16., 4);
    if (kind < 6.5) return 2.2 * cloudy(p * 11., 6) + .35 * smoothstep(.0, .05, cells(p * 4. + cloudy(p * 9., 3))); return .5 * cloudy(p * 60., 3) - 1.4 * smoothstep(.6, .64, cloudy(p * 13., 5)) + .8 * smoothstep(.055, .12, oathsOn(p, a)); }`;
// `rich`: how deep the skin's marks are; `glow`: the colour of its own light; `through`: what light looks like that has gone through thin skin.
export const skin = ({ rich = 1, scale = 1, glow = [1, 0.5, 0.15], through = [0, 0, 0], pearl = 0, wet = 0, house = null, ...more } = {}) => {
  const m = new THREE.MeshPhysicalMaterial({ color: 0xffffff, roughness: 0.6, metalness: 0, iridescence: pearl, iridescenceIOR: 1.6, iridescenceThicknessMinimum: 180, iridescenceThicknessMaximum: 420, clearcoat: wet, clearcoatRoughness: 0.18, ...more });
  m.onBeforeCompile = (s) => {
    s.uniforms.glow2 = { value: V(...glow) }; s.uniforms.through = { value: V(...through) }; s.uniforms.house = { value: V(...(house || [-1, 0, 0])) };
    s.vertexShader = s.vertexShader.replace("void main() {", "attribute vec4 paint, how; varying vec4 vPaint, vHow; varying vec3 vSpot, vFace; varying mat3 normalMatrix_;\nvoid main() { normalMatrix_ = normalMatrix; vPaint = paint; vHow = how; vSpot = position; vFace = normal;");
    s.fragmentShader = s.fragmentShader.replace("void main() {", `varying vec4 vPaint, vHow; varying vec3 vSpot, vFace; varying mat3 normalMatrix_; uniform vec3 glow2, through, house; ${SKIN}\nvoid main() { float kind_ = floor(vHow.w + .001), deep_ = fract(vHow.w + .001); vec3 spot = vSpot * ${scale.toFixed(3)}, side_ = abs(vFace); float open_ = vPaint.a, high_ = high(spot, kind_, side_);`)
      .replace("#include <color_fragment>", `vec3 own_ = vPaint.rgb; ${house ? "if ((kind_ == 3. || kind_ == 7.) && own_.r > own_.g * 4.) own_ = house * (own_.r / .17);" : ""} { float t = cloudy(spot * 7., 4), u = cloudy(spot * 45., 3); own_ *= (.72 + .36 * t + .3 * u); if (kind_ == 1.) own_ *= .62 + .42 * high_ / 1.6; if (kind_ == 2.) { float cut_ = smoothstep(.11, .05, oathsOn(spot, side_)); own_ = mix(own_, vec3(.022, .014, .01), cut_ * .85); } if (kind_ == 6.) own_ *= .5 + .4 * high_; if (kind_ == 7.) { float worn = smoothstep(.59, .63, cloudy(spot * 13., 5)); own_ = mix(own_, vec3(.1, .085, .07), worn); own_ = mix(own_, vec3(.42, .27, .1), smoothstep(.1, .05, oathsOn(spot, side_)) * .9); } } diffuseColor.rgb = own_ * mix(.35, 1., open_);`)
      .replace("#include <roughnessmap_fragment>", "float roughnessFactor = clamp(vHow.x + (cloudy(spot * 24., 3) - .5) * .3, .05, 1.);")
      .replace("#include <metalnessmap_fragment>", "float metalnessFactor = vHow.y;")
      .replace("#include <normal_fragment_maps>", `{ float e = max(.0012, length(fwidth(spot)) * .6), keep = 1. - smoothstep(.006, .04, e); vec3 g = vec3(high(spot + vec3(e, 0., 0.), kind_, side_), high(spot + vec3(0., e, 0.), kind_, side_), high(spot + vec3(0., 0., e), kind_, side_)) - high_; g /= e; vec3 n_ = normalize(vFace); g -= n_ * dot(g, n_); vec3 to_ = normalize(normalMatrix_ * normalize(n_ - g * ${(rich * 0.012).toFixed(5)} * deep_ * keep)); normal = gl_FrontFacing ? to_ : -to_; }`)
      .replace("#include <emissivemap_fragment>", "totalEmissiveRadiance += glow2 * vHow.z * (.6 + .8 * cloudy(spot * 12., 3)); totalEmissiveRadiance += through * own_ * pow(1. - abs(dot(normalize(vNormal), normalize(vViewPosition))), 2.) * open_;")
      .replace("#include <aomap_fragment>", "reflectedLight.indirectDiffuse *= open_ * open_; reflectedLight.indirectSpecular *= open_ * open_; reflectedLight.directSpecular *= mix(.3, 1., open_);");
  }; return m;
};
// What the skins mirror: a sky with one soft bright side, worked out once.
export const airOf = (renderer, { top = [0.35, 0.45, 0.6], low = [0.12, 0.1, 0.09], key = [6, 5.4, 4.6], way = [-0.6, 0.6, 0.5], rim = [1.2, 1.6, 2.4], back = [0.8, 0.35, -0.7] } = {}) => {
  const room = new THREE.Scene(), m = new THREE.ShaderMaterial({ side: THREE.BackSide, uniforms: Object.fromEntries(Object.entries({ top, low, key, way, rim, back }).map(([k, v]) => [k, { value: k === "way" || k === "back" ? V(...v).normalize() : V(...v) }])), vertexShader: "varying vec3 d; void main() { d = position; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }", fragmentShader: "varying vec3 d; uniform vec3 top, low, key, way, rim, back; void main() { vec3 n = normalize(d); vec3 c = mix(low, top, smoothstep(-.25, .5, n.y)); c += key * smoothstep(.72, .95, dot(n, way)) + rim * smoothstep(.75, .95, dot(n, back)); gl_FragColor = vec4(c, 1.); }" });
  room.add(new THREE.Mesh(new THREE.SphereGeometry(10, 48, 32), m)); const make = new THREE.PMREMGenerator(renderer), got = make.fromScene(room, 0.02).texture; return got;
};
export const sunOf = (scene, { way = [-3, 4, 2.6], tint = 0xfff0dc, much = 3.2, reach = 3, at = [0, 1, 0], map = 4096 } = {}) => { const one = new THREE.DirectionalLight(tint, much); one.position.set(...at).add(V(...way).normalize().multiplyScalar(reach * 3)); one.target.position.set(...at); one.castShadow = true; one.shadow.mapSize.set(map, map); one.shadow.radius = 5; one.shadow.bias = -0.0006; one.shadow.normalBias = reach * 0.004; Object.assign(one.shadow.camera, { left: -reach, right: reach, top: reach, bottom: -reach, near: 0.01, far: reach * 7 }); scene.add(one, one.target); return one; };
export const drawer = (canvas, w, h, much = 1) => { const r = new THREE.WebGLRenderer({ canvas, antialias: true, preserveDrawingBuffer: true }); r.setPixelRatio(1); r.setSize(w, h, false); r.toneMapping = THREE.ACESFilmicToneMapping; r.toneMappingExposure = much; r.shadowMap.enabled = true; r.shadowMap.type = THREE.PCFShadowMap; return r; };
export const solidOf = (g, m) => { const one = new THREE.Mesh(g, m); one.castShadow = one.receiveShadow = true; return one; };
