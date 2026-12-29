/*! Open Historia — the towns of the Naiun as they are seen from over the water © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// For a world whose theme has `isle` (runtime/space/age/worldThemes.js; open/isle.js has its ground). Beside the island stands the town somebody walks through (deep/), tree by tree where deep/plan.js has them and of the same stuff, but in simple shapes (coarse.js). Water lies between it and whoever looks:
// red goes first, blue last. Far out other towns are only a shine on the sea. Nobody dives into it from here: into the town he walks from his ship (Game/Space/cities/).
import { AdditiveBlending, Color, Group, InstancedBufferAttribute, InstancedMesh, Matrix4, Mesh, PlaneGeometry, ShaderMaterial, Vector3, Vector4 } from "three";
import { hash } from "../ground/land.js";
import { isleRound } from "../open/isle.js";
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
  const its = theme.isle, group = new Group(), town = new Group(), frame = isleRound(() => 0, its, heights.radius), seaAt = { value: new Vector4(0, 0, 0, 0) }, held = [], lights = [], put = new Matrix4(), here = V(0, -1e9, 0), tone = new Color("#7cd8f5"), up = V(...frame.up), east = V(...frame.east), south = V(...frame.south);
  const stuff = createStuff({ ...all, day: { value: 0.25 }, seaAt }, { extra: { ...NAIUN, key: "deep-under", head: `${NAIUN.head}${SEEN}`, kinds: `${NAIUN.kinds}\nglow*=2.1;c*=1.4;`, seen: "seenUnder" } }); held.push(stuff);
  const add = (shape, rows = null) => { const mesh = rows ? new InstancedMesh(shape, stuff, rows.length) : new Mesh(shape, stuff); mesh.frustumCulled = false; mesh.castShadow = false; mesh.receiveShadow = false; if (rows) rows.forEach((one, n) => mesh.setMatrixAt(n, put.makeRotationY(-one.turn).scale(V(one.s || 1, one.s || 1, one.s || 1)).setPosition(one.x, one.y || 0, one.z))); town.add(mesh); held.push(shape); return mesh; };
  const lit = (from, one) => { const k = one.s || 1, c = Math.cos(-one.turn) * k, s = Math.sin(-one.turn) * k; for (const shine of from) lights.push({ big: shine.big * k, much: shine.much, x: one.x + shine.x * c + shine.z * s, y: shine.y * k + (one.y || 0), z: one.z - shine.x * s + shine.z * c }); };
  { const made = cityParts(); add(coarse(made.shapes, 0.35)); lit(made.lights, { x: 0, z: 0, turn: 0 }); }
  const near = BEYOND.filter(({ x, z }) => Math.hypot(x, z) < 205 && z < 60); smallTrees(0.8, true).forEach((made, kind) => { const rows = [...TREES, ...near].filter((one) => one.kind === kind); if (!rows.length) return; add(coarse(made.shapes, 0.25), rows); for (const one of rows) lit(made.lights, one); });
  { const made = groundHome(0.4, true); add(coarse(made.shapes, 0.2), HOMES); for (const one of HOMES) lit(made.lights, one); } { const made = lampStalk(true); add(made.shapes[0], STALKS); for (const one of STALKS) lit(made.lights, one); }
  lights.push({ x: 0, y: 34, z: 0, big: 78, much: 1.5 }, { x: 0, y: 6, z: 0, big: RIM * 0.8, much: 0.7 });
  const shine = (rows, made) => { const card = new PlaneGeometry(2, 2), spot = new Float32Array(rows.length * 4), bright = new Float32Array(rows.length); rows.forEach((one, n) => { spot.set([one.x, one.y, one.z, one.big], n * 4); bright[n] = one.much; }); card.setAttribute("spot", new InstancedBufferAttribute(spot, 4)); card.setAttribute("bright", new InstancedBufferAttribute(bright, 1)); const mesh = new InstancedMesh(card, made, rows.length); mesh.frustumCulled = false; mesh.renderOrder = 6; town.add(mesh); held.push(card, made, mesh); };
  shine(chains().map((one) => ({ ...one, y: its.floor + 0.4 - (one.x * one.x + one.z * one.z) / (2 * heights.radius) })), flatStuff(tone)); shine(lights, shineStuff(tone)); group.add(town);
  return {
    group, ready: true,
    from({ site }) {
      const back = site.turn.clone().invert(), y = up.clone().applyQuaternion(back), e = east.clone().applyQuaternion(back), s = south.clone().applyQuaternion(back), water = heights.at(up.x, up.y, up.z, 1, false).water;
      here.copy(y).multiplyScalar(heights.radius + water).addScaledVector(e, its.town[0]).addScaledVector(s, its.town[1]).y -= site.radius; seaAt.value.x = here.y; group.visible = here.length() < 60000 && y.y > 0; town.position.copy(here).addScaledVector(y, -its.floor + 0.12); town.quaternion.setFromRotationMatrix(put.makeBasis(e, y, s)); town.updateMatrixWorld(true);
    },
    /** (It lies under water: nothing of it is in anybody's way.) */
    stands: () => 0, clear: (x, z) => ({ x, z }),
    dispose() { for (const one of held) one.dispose(); },
  };
};
