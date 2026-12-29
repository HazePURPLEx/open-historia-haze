/*! Open Historia — the towns of the Naiun as they are seen from over the water © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// For a world whose theme has `isle` (runtime/space/age/worldThemes.js; open/isle.js has its ground). Beside the island stands the town somebody walks through (deep/), tree by tree where deep/plan.js has them and of the same stuff, but in simple shapes (coarse.js). Water lies between it and whoever looks:
// red goes first, blue last. Far out other towns are only a shine on the sea. Nobody dives into it from here: into the town he walks from his ship (Game/Space/cities/).
import { AdditiveBlending, Color, DataTexture, Group, InstancedBufferAttribute, InstancedMesh, LinearFilter, Matrix4, Mesh, PlaneGeometry, ShaderMaterial, Vector3, Vector4 } from "three";
import { hash } from "../ground/land.js";
import { coarse } from "./coarse.js";
import { NAIUN } from "./deep/look.js";
import { cityParts, groundHome, lampStalk, smallTrees, STALKS } from "./deep/parts.js";
import { BEYOND, HOMES, RIM, TREES } from "./deep/plan.js";
import { createStuff } from "./stuff.js";

const V = (x = 0, y = 0, z = 0) => new Vector3(x, y, z), TURN = Math.PI * 2;
/** How far light comes through this sea, for red, green and blue: how much of it is gone after a metre; and what the water itself adds. */
const SEEN = `uniform vec4 seaAt;
vec3 seenUnder(vec3 c,vec3 at,vec3 eye){vec3 v=eye-at;float under=max(0.,seaAt.x-at.y),l=length(v)*clamp(under/max(.01,v.y),0.,1.);l=min(l,under*3.);return seenFar(c*exp(-vec3(.060,.0125,.0085)*l)+vec3(.0008,.0060,.0125)*(1.-exp(-.03*l)),at,eye);}
`;
// (A shine that hangs in the water round each light, and the same laid flat on the sea for what is too far off to be seen itself.)
const FRAGMENT = "uniform vec3 tone;varying vec2 p;varying float on;void main(){float r=length(p);if(r>1.)discard;gl_FragColor=vec4(tone*((exp(-r*r*4.)-.0183)*.20+.30*exp(-r*r*46.))*on,1.);}";
const shineStuff = (tone) => new ShaderMaterial({ transparent: true, depthWrite: false, depthTest: true, blending: AdditiveBlending, uniforms: { tone: { value: tone } }, vertexShader: "attribute vec4 spot;attribute float bright;varying vec2 p;varying float on;void main(){p=position.xy;vec4 v=viewMatrix*modelMatrix*vec4(spot.xyz,1.);float l=length(v.xyz),big=max(spot.w,l*.0022);v.xy+=position.xy*big;v.xyz*=1.-min(spot.w*.5,l*.3)/l;gl_Position=projectionMatrix*v;on=bright*spot.w*spot.w/(big*big);}", fragmentShader: FRAGMENT });
const flatStuff = (tone) => new ShaderMaterial({ transparent: true, depthWrite: false, blending: AdditiveBlending, uniforms: { tone: { value: tone } }, vertexShader: "attribute vec4 spot;attribute float bright;varying vec2 p;varying float on;void main(){p=position.xy;vec4 v=viewMatrix*modelMatrix*vec4(spot.x+position.x*spot.w,spot.y,spot.z+position.y*spot.w,1.);float l=length(v.xyz);v.xyz*=1.-min(3.,l*.002)/l;gl_Position=projectionMatrix*v;on=bright*exp(-l*.00006);}", fragmentShader: "uniform vec3 tone;varying vec2 p;varying float on;void main(){float r=length(p);if(r>1.)discard;gl_FragColor=vec4(tone*((exp(-r*r*3.4)-.033)*.16+.22*exp(-r*r*26.))*on,1.);}" });
// (What comes up through the water's skin over the town: how much light there is at each place, wider the deeper it comes from, and the waves break it.)
const SPAN = 460, FINE = 128;
const lightMap = (lights, floor) => {
  const field = new Float32Array(FINE * FINE); for (const one of lights) { const wide = 14 + (floor - one.y) * 0.42, much = one.much * one.big * one.big / (wide * wide); for (let j = 0; j < FINE; j += 1) for (let i = 0; i < FINE; i += 1) { const r = (((i + 0.5) / FINE * 2 - 1) * SPAN - one.x) ** 2 + (((j + 0.5) / FINE * 2 - 1) * SPAN - one.z) ** 2; if (r < wide * wide * 9) field[j * FINE + i] += much * Math.exp(-r / (wide * wide)); } }
  const top = Math.max(...field) || 1, made = new Uint8Array(FINE * FINE * 4); field.forEach((v, n) => made.set([Math.round(255 * Math.sqrt(v / top)), 0, 0, 255], n * 4)); const map = new DataTexture(made, FINE, FINE); map.minFilter = map.magFilter = LinearFilter; map.needsUpdate = true; return map;
};
const skinStuff = (tone, map, time) => new ShaderMaterial({ transparent: true, depthWrite: false, blending: AdditiveBlending, uniforms: { tone: { value: tone }, map: { value: map }, time }, vertexShader: "varying vec3 at;varying vec3 eye;void main(){vec4 w=modelMatrix*vec4(position,1.);at=position;eye=(inverse(modelMatrix)*vec4(cameraPosition,1.)).xyz;vec4 v=viewMatrix*w;float l=length(v.xyz);v.xyz*=1.-min(2.,l*.004)/l;gl_Position=projectionMatrix*v;}", fragmentShader: `uniform vec3 tone;uniform sampler2D map;uniform float time;varying vec3 at;varying vec3 eye;
float h_(vec2 p){p=fract(p*vec2(.1031,.1030));p+=dot(p,p.yx+33.33);return fract((p.x+p.y)*p.x);}
float n_(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h_(i),h_(i+vec2(1.,0.)),f.x),mix(h_(i+vec2(0.,1.)),h_(i+1.),f.x),f.y);}
void main(){vec3 v=eye-at;float l=length(v),up=abs(v.y)/l,w=max(fwidth(at.x),fwidth(at.z));vec2 slant=v.xz/max(.02,abs(v.y))*58.;slant*=min(1.,150./max(1.,length(slant)));float a=n_(at.xz*.23+vec2(time*.35,time*.21)),b=n_(at.zx*.61-vec2(time*.5,-time*.33)),c=n_(at.xz*1.7+vec2(-time*.8,time*.6));
vec2 off=vec2(a-.5,b-.5)*30.*exp(-w*.9);float m=texture2D(map,(at.xz-slant+off)/${(SPAN * 2).toFixed(1)}+.5).r;m*=m;float side=max(abs(at.x),abs(at.z))/${SPAN.toFixed(1)};
float glint=mix(1.,.55+1.5*pow(1.-abs(2.*mix(b,c,.4)-1.),4.),exp(-w*1.6));gl_FragColor=vec4(tone*m*glint*(.05+.95*(1.-pow(1.-up,5.)))*.40*smoothstep(1.,.8,side),1.);}` });
/** Where the other towns lie, in metres east and south of this one, each with its lights: they follow the edges of the deeps, in long bent chains. */
export const chains = () => {
  const spots = []; for (let n = 0; n < 15; n += 1) {
    let a = hash(n, 1, 71) * TURN; const off = 1500 + 21000 * hash(n, 2, 71) ** 1.35, way = (n / 15) * TURN + 0.5 * hash(n, 3, 71); let x = Math.sin(way) * off, z = -Math.cos(way) * off; const many = 9 + Math.floor(20 * hash(n, 4, 71)), size = 0.75 + 0.9 * hash(n, 5, 71);
    for (let k = 0; k < many; k += 1) { a += (hash(n, k, 72) - 0.5) * 0.9; const step = (90 + 190 * hash(n, k, 73)) * size; x += Math.sin(a) * step; z -= Math.cos(a) * step; if (Math.hypot(x, z) < 1100) continue; spots.push({ x, z, big: (34 + 120 * hash(n, k, 74) ** 3) * size, much: 0.45 + 0.85 * hash(n, k, 75) }); if (hash(n, k, 76) > 0.55) spots.push({ x: x + 60 * (hash(n, k, 77) - 0.5) * 3, z: z + 60 * (hash(n, k, 78) - 0.5) * 3, big: 24 * size, much: 0.8 }); }
  }
  return spots;
};
/** `all`: what the rest of the picture is drawn with (scene.js); `heights`: open/height.js; `theme`. Put `group` in the scene and say with `from({ site })` where everything is counted from (land/way.js siteOn). */
export const createDrownedTown = (all, heights, theme) => {
  const its = theme.isle, group = new Group(), town = new Group(), seaAt = { value: new Vector4(0, 0, 0, 0) }, held = [], lights = [], put = new Matrix4(), here = V(0, -1e9, 0), tone = new Color("#7cd8f5");
  const stuff = createStuff({ ...all, day: { value: 0.25 }, seaAt }, { extra: { ...NAIUN, key: "deep-under", head: `${NAIUN.head}${SEEN}`, kinds: `${NAIUN.kinds}\nglow*=3.2;c*=1.6;`, seen: "seenUnder" } }); held.push(stuff);
  const add = (shape, rows = null) => { const mesh = rows ? new InstancedMesh(shape, stuff, rows.length) : new Mesh(shape, stuff); mesh.frustumCulled = false; mesh.castShadow = false; mesh.receiveShadow = false; if (rows) rows.forEach((one, n) => mesh.setMatrixAt(n, put.makeRotationY(-one.turn).scale(V(one.s || 1, one.s || 1, one.s || 1)).setPosition(one.x, one.y || 0, one.z))); town.add(mesh); held.push(shape); return mesh; };
  const lit = (from, one) => { const k = one.s || 1, c = Math.cos(-one.turn) * k, s = Math.sin(-one.turn) * k; for (const shine of from) lights.push({ big: shine.big * k, much: shine.much, x: one.x + shine.x * c + shine.z * s, y: shine.y * k + (one.y || 0), z: one.z - shine.x * s + shine.z * c }); };
  { const made = cityParts(); add(coarse(made.shapes, 0.35)); lit(made.lights, { x: 0, z: 0, turn: 0 }); }
  const near = BEYOND.filter(({ x, z }) => Math.hypot(x, z) < 205 && z < 60); smallTrees(0.8, true).forEach((made, kind) => { const rows = [...TREES, ...near].filter((one) => one.kind === kind); if (!rows.length) return; add(coarse(made.shapes, 0.25), rows); for (const one of rows) lit(made.lights, one); });
  { const made = groundHome(0.4, true); add(coarse(made.shapes, 0.2), HOMES); for (const one of HOMES) lit(made.lights, one); } { const made = lampStalk(true); add(made.shapes[0], STALKS); for (const one of STALKS) lit(made.lights, one); }
  const shine = (rows, made, order) => { const card = new PlaneGeometry(2, 2), spot = new Float32Array(rows.length * 4), bright = new Float32Array(rows.length); rows.forEach((one, n) => { spot.set([one.x, one.y, one.z, one.big], n * 4); bright[n] = one.much; }); card.setAttribute("spot", new InstancedBufferAttribute(spot, 4)); card.setAttribute("bright", new InstancedBufferAttribute(bright, 1)); const mesh = new InstancedMesh(card, made, rows.length); mesh.frustumCulled = false; mesh.renderOrder = order; town.add(mesh); held.push(card, made, mesh); };
  shine(chains().map((one) => ({ ...one, y: its.floor + 0.4 - (one.x * one.x + one.z * one.z) / (2 * heights.radius) })), flatStuff(tone), 6); shine(lights, shineStuff(tone), -1); // (The light in the water is drawn before the sea, so that the sea lies over it.)
  { const skin = new PlaneGeometry(SPAN * 2, SPAN * 2).rotateX(-Math.PI / 2), map = lightMap(lights, its.floor), made = skinStuff(tone, map, all.seconds), mesh = new Mesh(skin, made); mesh.position.y = its.floor + 0.25; mesh.renderOrder = 7; mesh.frustumCulled = false; town.add(mesh); held.push(skin, map, made); }
  group.add(town);
  return {
    group, ready: true,
    from({ site }) {
      const back = site.turn.clone().invert(), it = heights.isles.nearest(...V(0, 1, 0).applyQuaternion(site.turn)), [y, e, s] = [it.up, it.east, it.south].map((way) => V(...way).applyQuaternion(back));
      here.copy(y).multiplyScalar(heights.radius + heights.sea).addScaledVector(e, its.town[0]).addScaledVector(s, its.town[1]).y -= site.radius; seaAt.value.x = here.y; group.visible = here.length() < 60000 && y.y > 0; town.position.copy(here).addScaledVector(y, -its.floor + 0.12); town.quaternion.setFromRotationMatrix(put.makeBasis(e, y, s)); town.updateMatrixWorld(true);
    },
    /** (It lies under water: nothing of it is in anybody's way.) */
    stands: () => 0, clear: (x, z) => ({ x, z }),
    dispose() { for (const one of held) one.dispose(); },
  };
};
