/*! Open Historia — the command room of the government, behind the great window over its doors © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// Laid out like the owner's own model of a command centre: a wall of screens, bent desks before it in two rows, the hinder one higher. walk/seatInside.js sets it into the house.
// Metres, as there: x along the front, y up from the paving, z out to the square, the window at 0.
import { AdditiveBlending, BufferGeometry, CanvasTexture, Color, Float32BufferAttribute, FrontSide, Mesh, MeshBasicMaterial, ShaderMaterial, SphereGeometry, SRGBColorSpace } from "three";
import { KIND, circle } from "../walk/shapes.js";
import { drawScreens, HIGH, spotOf, WIDE } from "./commandScreens.js";

const { metal, lamp, paint, panel, cloth, trodden } = KIND, STEEL = "#8d9499", GREY = "#2b3035", BLACK = "#15181b", PALE = "#cfd3d4", BLUE = "#58b8f0", AMBER = "#ff9a3c", SEAT = "#56616a", CARPET = "#262c31";
/** The floor of the room and how much higher its hinder half lies. */
export const UP = 6.62; const STEP = 0.9, EDGE = -3.55, BACK = -9.2, TABLE = [0, -5.5], SIDE = 4.36, GLOBE = [0, 9.95, -5.5, 0.98];

// The screens: where the middle of each stands, how wide and high, which way it looks (`turn` from the square towards x, `tip` upwards), and how much it is bent (its radius).
const WALL = Object.freeze([
  { show: "map", at: [0, 11.93, -8.62], w: 6.1, h: 3.43, bend: 11 },
  ...[-1, 1].flatMap((e) => [0, 1, 2].map((n) => ({ show: [0, 3, 1, 6, 4, 2][n + (e > 0 ? 3 : 0)], at: [e * 3.86, 10.8 + n * 1.13, -8.24], w: 1.24, h: 1.08, turn: -e * 0.42 }))),
  ...[0, 1].flatMap((row) => [-2.5, -1.5, -0.5, 0.5, 1.5, 2.5].map((n, k) => ({ show: [5, 2, 7, 0, 4, 1, 3, 6, 5, 1, 7, 4][k + row * 6], at: [n * 1.03, 9.66 - row * 0.94, -8.62 + n * n * 0.045], w: 0.99, h: 0.865, turn: -n * 0.093 }))),
  ...[-1, 1].flatMap((e) => [-6.9, -5.0, -3.1].map((z, n) => ({ show: [7, 5, 3, 1, 6, 0][n + (e > 0 ? 3 : 0)], at: [e * 5.36, 11.75, z], w: 1.6, h: 1.4, turn: -e * 1.5708, tip: -0.12 }))),
]);
// Bent desks: the middle of the bow, its radius, how far it goes to each side, the floor under it, and how many sit at it.
const DESKS = Object.freeze([{ x: -2.75, z: -4.35, r: 1.75, half: 0.86, y: UP, seats: 2 }, { x: 2.75, z: -4.35, r: 1.75, half: 0.86, y: UP, seats: 2 }, { x: 0, z: 1.35, r: 4.1, half: 0.86, y: UP + STEP, seats: 5 }]);
const seatsOf = ({ half, seats }) => Array.from({ length: seats }, (_, n) => -half + ((n + 0.5) / seats) * half * 2), round = ({ x, z }, a, r) => [x + Math.sin(a) * r, z - Math.cos(a) * r];
const MONITORS = DESKS.flatMap((desk, d) => seatsOf(desk).flatMap((a, n) => [-1, 1].map((s) => { const b = a + (s * 0.325) / desk.r, [x, z] = round(desk, b, desk.r + 0.13); return { show: (d * 3 + n * 2 + (s > 0 ? 1 : 0) + (n > 1 ? 1 : 0)) % 8, at: [x, desk.y + 1.09, z], w: 0.6, h: 0.36, turn: -b - s * 0.06, tip: 0.1, bend: 1.4 }; })));

// A point of a screen, `u` and `v` from 0 to 1, and `out` before it.
const pointOn = ({ at: [x, y, z], w, h, turn = 0, tip = 0, bend = 0 }, u, v, out = 0) => { const a = (u - 0.5) * w, up = (v - 0.5) * h, deep = out + (bend ? (a * a) / (2 * bend) : 0), Y = up * Math.cos(tip) + deep * Math.sin(tip), Z = deep * Math.cos(tip) - up * Math.sin(tip), c = Math.cos(turn), s = Math.sin(turn); return [x + a * c + Z * s, y + Y, z - a * s + Z * c]; };
const caseOf = (b, one, edge, deep, hex = BLACK) => { const wide = { ...one, w: one.w + edge * 2, h: one.h + edge * 2 }, nu = one.bend ? 14 : 1; b.sheet((u, v) => pointOn(wide, u, v, -0.012), nu, 1, paint, hex, { thick: deep }); };

const chair = (b, x, y, z, turn) => {
  const c = Math.cos(turn), s = Math.sin(turn), at = (px, py, pz) => [x + px * c + pz * s, y + py, z - px * s + pz * c];
  for (let n = 0; n < 5; n += 1) { const a = n * 1.2566 + 0.3, p = [Math.sin(a) * 0.29, Math.cos(a) * 0.29]; b.bar(at(0, 0.11, 0), at(p[0], 0.07, p[1]), 0.022, metal, STEEL, { sides: 6, r2: 0.014 }).bar(at(p[0] - 0.02, 0.03, p[1]), at(p[0] + 0.02, 0.03, p[1]), 0.03, paint, BLACK, { sides: 10 }); }
  b.bar(at(0, 0.1, 0), at(0, 0.44, 0), 0.028, metal, STEEL, { sides: 10 });
  const pad = (up) => (u, v) => { const X = u * 2 - 1, Z = v * 2 - 1, k = Math.sqrt(Math.max(0, (1 - X ** 6) * (1 - Z ** 6))); return at(X * 0.245, 0.48 + up * 0.045 * k ** 0.6 + (up > 0 ? 0.012 * X * X : 0), -Z * 0.235 * up); }; b.sheet(pad(1), 10, 10, cloth, SEAT).sheet(pad(-1), 8, 8, paint, BLACK);
  // (The back leans a little and holds the back of whoever sits there; a rest for the head.)
  const lean = (u, v) => { const X = u * 2 - 1, wide = 0.225 * (0.86 + 0.2 * Math.sin(Math.PI * Math.min(1, v * 0.9 + 0.15))); return at(X * wide, 0.56 + v * 0.58, 0.2 + v * 0.1 - 0.06 * X * X - 0.03 * Math.sin(v * Math.PI)); }; b.sheet((u, v) => lean(1 - u, v), 8, 10, cloth, SEAT, { thick: 0.045, inner: [paint, BLACK] }); b.sheet((u, v) => { const [X, V] = [u * 2 - 1, v]; return at(-X * 0.13, 1.2 + V * 0.13, 0.27 - 0.025 * X * X); }, 6, 3, cloth, SEAT, { thick: 0.05, inner: [paint, BLACK] }); b.bar(at(0, 0.44, 0.08), at(0, 0.72, 0.25), 0.02, metal, STEEL).bar(at(0, 1.1, 0.32), at(0, 1.24, 0.315), 0.014, metal, STEEL);
  for (const e of [-1, 1]) b.bar(at(e * 0.27, 0.47, 0.02), at(e * 0.28, 0.67, 0.02), 0.014, metal, STEEL).bar(at(e * 0.28, 0.685, -0.13), at(e * 0.28, 0.685, 0.13), 0.026, paint, BLACK, { sides: 8 });
};
const desk = (b, one, d) => {
  const { r, half, y, seats } = one, many = 14 * seats, arc = (R, Y) => (u) => { const [x, z] = round(one, -half + u * half * 2, R); return [x, Y, z]; }, strip = (from, to, kind, hex, n = many) => b.sheet((u, v) => { const p = from(u), q = to(u); return p.map((w, k) => w + (q[k] - w) * v); }, n, 1, kind, hex);
  // The top, its rounded edge, the skirt towards the wall with a line of light, and the shelf the screens stand on.
  strip(arc(r - 0.36, y + 0.74), arc(r + 0.02, y + 0.74), panel, PALE); strip(arc(r - 0.36, y + 0.70), arc(r - 0.36, y + 0.74), paint, BLACK); strip(arc(r + 0.02, y + 0.70), arc(r - 0.36, y + 0.70), paint, GREY);
  strip(arc(r + 0.02, y + 0.74), arc(r + 0.02, y + 0.83), paint, BLACK); strip(arc(r + 0.02, y + 0.83), arc(r + 0.34, y + 0.83), paint, GREY); strip(arc(r + 0.34, y + 0.83), arc(r + 0.34, y), panel, GREY); strip(arc(r + 0.343, y + 0.63), arc(r + 0.343, y + 0.61), lamp, BLUE); strip(arc(r + 0.1, y), arc(r + 0.1, y + 0.7), paint, GREY);
  for (const e of [0, 1]) { const row = [arc(r - 0.3, y)(e), arc(r + 0.34, y)(e), arc(r + 0.34, y + 0.83)(e), arc(r + 0.02, y + 0.83)(e), arc(r - 0.3, y + 0.74)(e)]; b.quad([row[0], row[1], row[2], row[4]], paint, GREY, { both: true }).quad([row[4], row[2], row[3], row[4]], paint, GREY, { both: true }); }
  seatsOf(one).forEach((a, n) => {
    const [x, z] = round(one, a, r - 0.86); chair(b, x, y, z, -a + (n % 2 ? 0.22 : -0.16) * (1 + d * 0.4));
    // (Keys, a mouse and a cup.)
    const on = (da, R, Y) => { const [px, pz] = round(one, a + da / r, R); return [px, y + Y, pz]; }; b.box(...on(0, r - 0.2, 0).filter((_, k) => k !== 1), 0.21, 0.065, y + 0.741, y + 0.757, paint, BLACK, { turn: a, r: 0.012 }); const [mx, , mz] = on(0.3, r - 0.2, 0); b.box(mx, mz, 0.03, 0.05, y + 0.741, y + 0.765, paint, BLACK, { turn: a, r: 0.028 }); if ((n + d) % 2) { const [cx, , cz] = on(-0.33, r - 0.13, 0); b.lathe(cx, cz, [[y + 0.741, 0.032], [y + 0.83, 0.04], [y + 0.83, 0.035], [y + 0.76, 0.03], [y + 0.76, 0.001]], paint, n % 3 ? PALE : AMBER, { sides: 16 }); }
  });
};

/** The room, without its walls: they are the house's. `b`: builder of walk/shapes.js. */
export const layCommand = (b, { wide, rear }) => {
  // The floor in two heights, with steps between them and a rail along the edge.
  b.quad([[-wide, UP, -0.36], [wide, UP, -0.36], [wide, UP, rear], [-wide, UP, rear]], trodden, CARPET).box(0, (EDGE - 0.4) / 2, SIDE, (-0.4 - EDGE) / 2, UP, UP + STEP, panel, GREY, { top: trodden, lid: CARPET }).box(0, EDGE - 0.003, SIDE - 0.1, 0.006, UP + STEP - 0.06, UP + STEP - 0.035, lamp, BLUE).box(0, EDGE + 0.02, SIDE, 0.03, UP + STEP, UP + STEP + 0.012, metal, STEEL);
  for (const e of [-1, 1]) { for (let n = 0; n < 4; n += 1) b.box(e * 3.84, EDGE - 0.14 - (3 - n) * 0.28, 0.5, 0.14, UP, UP + (n + 1) * 0.18, panel, GREY).box(e * 3.84, EDGE - 0.275 - (3 - n) * 0.28, 0.5, 0.008, UP + (n + 1) * 0.18 - 0.03, UP + (n + 1) * 0.18 + 0.002, metal, STEEL); }
  b.bar([-3.35, UP + STEP + 0.95, EDGE + 0.06], [3.35, UP + STEP + 0.95, EDGE + 0.06], 0.024, metal, STEEL, { sides: 10 }).bar([-3.35, UP + STEP + 0.5, EDGE + 0.06], [3.35, UP + STEP + 0.5, EDGE + 0.06], 0.012, metal, STEEL); for (let n = 0; n < 7; n += 1) { const x = -3.35 + (n * 6.7) / 6; b.bar([x, UP + STEP, EDGE + 0.06], [x, UP + STEP + 0.95, EDGE + 0.06], 0.018, metal, STEEL, { sides: 8 }); }
  // What the screens hang on: a dark wall with ribs, a shelf of machines at its foot.
  b.box(0, rear + 0.05, 4.4, 0.05, UP + 0.6, 13.72, paint, GREY); for (let n = 0; n < 22; n += 1) { const x = -4.2 + n * 0.4; b.box(x, rear + 0.13, 0.06, 0.04, UP + 0.8, Math.abs(x) > 3 ? 10.2 : 8.3, paint, BLACK); } for (const y of [8.14, 9.17, 10.14, 13.7]) b.box(0, rear + 0.2, 4.35, 0.03, y, y + 0.05, metal, STEEL);
  for (let n = 0; n < 9; n += 1) { const x = -4 + n; b.box(x, rear + 0.42, 0.47, 0.3, UP, UP + 0.86, paint, GREY, { r: 0.02 }).box(x, rear + 0.725, 0.4, 0.004, UP + 0.08, UP + 0.78, paint, BLACK); for (let k = 0; k < 5; k += 1) for (let i = 0; i < 6; i += 1) { const luck = Math.abs(Math.sin(n * 13.7 + k * 5.1 + i * 2.3)); if (luck > 0.35) b.box(x - 0.33 + i * 0.055, rear + 0.731, 0.012, 0.003, UP + 0.16 + k * 0.13, UP + 0.175 + k * 0.13, lamp, luck > 0.93 ? AMBER : BLUE); } }
  for (const one of WALL) caseOf(b, one, 0.035, 0.07); for (const one of MONITORS) { caseOf(b, one, 0.012, 0.022); const foot = pointOn(one, 0.5, 0.35, -0.05), [x, , z] = pointOn(one, 0.5, 0, -0.07), y = one.at[1] - 0.26; b.bar([x, y, z], foot, 0.014, metal, STEEL, { sides: 8 }).box(x, z, 0.1, 0.07, y, y + 0.01, metal, STEEL, { turn: -one.turn, r: 0.02 }); }
  DESKS.forEach((one, d) => desk(b, one, d));
  // The table with the world over it.
  b.lathe(...TABLE, [[UP, 0.62], [UP + 0.06, 0.62], [UP + 0.12, 0.5], [UP + 0.62, 0.42], [UP + 0.78, 0.86], [UP + 0.9, 0.92], [UP + 0.93, 0.9], [UP + 0.93, 0.001]], paint, BLACK, { sides: 48 }).lathe(...TABLE, [[UP + 0.93, 0.80], [UP + 0.945, 0.80], [UP + 0.945, 0.76], [UP + 0.93, 0.76]], lamp, BLUE, { sides: 48 }).lathe(...TABLE, [[UP + 0.80, 0.885], [UP + 0.83, 0.9], [UP + 0.86, 0.912]], metal, STEEL, { sides: 48 }).block(circle(...TABLE, 0.3, 32), UP + 0.93, UP + 0.95, metal, STEEL);
  // (Light goes up from the table into the world.)
  b.lathe(...TABLE, [[UP + 0.95, 0.24], [UP + 0.99, 0.22], [UP + 0.99, 0.001]], lamp, BLUE, { sides: 32 });
  // On the galleries racks full of machines, and between the beams lines of light, soft, so that the screens stay the brightest.
  for (const e of [-1, 1]) for (let n = 0; n < 4; n += 1) { const z = -3.1 - n * 1.62; b.box(e * 5.24, z, 0.22, 0.62, 9.85, 10.85, paint, BLACK, { r: 0.02 }); for (let k = 0; k < 5; k += 1) { b.box(e * 5.015, z, 0.006, 0.56, 9.96 + k * 0.17, 10.06 + k * 0.17, metal, GREY); for (let i = 0; i < 7; i += 1) { const luck = Math.abs(Math.sin(n * 7.7 + k * 3.1 + i * 9.3 + e)); if (luck > 0.4) b.box(e * 5.007, z - 0.42 + i * 0.07, 0.004, 0.014, 10.0 + k * 0.17, 10.02 + k * 0.17, lamp, luck > 0.95 ? AMBER : BLUE); } } }
  return b;
};

const onScreens = (all) => {
  const position = [], uv = [], index = []; for (const one of all) { const [X, Y, W, H] = spotOf(one.show), nu = one.bend ? 14 : 1, first = position.length / 3; for (let j = 0; j <= 1; j += 1) for (let i = 0; i <= nu; i += 1) { position.push(...pointOn(one, i / nu, j)); uv.push((X + (W * i) / nu) / WIDE, 1 - (Y + H * (1 - j)) / HIGH); } for (let i = 0; i < nu; i += 1) { const a = first + i, d = a + nu + 1; index.push(a, a + 1, d + 1, a, d + 1, d); } }
  const g = new BufferGeometry(); g.setAttribute("position", new Float32BufferAttribute(position, 3)); g.setAttribute("uv", new Float32BufferAttribute(uv, 2)); g.setIndex(index); return g;
};
// The world over the table: thin light, brighter towards its edge, with its lines and its land.
const worldStuff = () => new ShaderMaterial({ transparent: true, depthWrite: false, blending: AdditiveBlending, side: FrontSide, vertexShader: "varying vec3 vP,vN,vE;void main(){vP=normal;vec4 q=modelMatrix*vec4(position,1.);vN=normalize(mat3(modelMatrix)*normal);vE=cameraPosition-q.xyz;gl_Position=projectionMatrix*viewMatrix*q;}",
  fragmentShader: `precision highp float;varying vec3 vP,vN,vE;float h(vec3 p){return fract(sin(dot(p,vec3(127.1,311.7,74.7)))*43758.5453);}float no(vec3 p){vec3 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(mix(h(i),h(i+vec3(1,0,0)),f.x),mix(h(i+vec3(0,1,0)),h(i+vec3(1,1,0)),f.x),f.y),mix(mix(h(i+vec3(0,0,1)),h(i+vec3(1,0,1)),f.x),mix(h(i+vec3(0,1,1)),h(i+vec3(1,1,1)),f.x),f.y),f.z);}
  float line(float v,float many){float d=abs(fract(v*many)-.5),w=fwidth(v*many);return 1.-smoothstep(.0,1.6*w+.012,.5-d);}
  void main(){float lat=asin(clamp(vP.y,-1.,1.))/3.14159,lon=atan(vP.x,vP.z)/6.28318;float n=no(vP*2.6)*.6+no(vP*6.)*.28+no(vP*14.)*.12,land=smoothstep(.5,.515,n),coast=1.-smoothstep(.0,.016,abs(n-.507)),steps=line(n,18.)*land;float edge=pow(1.-abs(dot(normalize(vN),normalize(vE))),2.2);
  float net=max(line(lat,12.),line(lon,24.)*smoothstep(.5,.42,abs(lat)));vec3 c=vec3(.16,.52,.85)*(.05+.80*edge+.18*net+.20*land+.30*steps)+vec3(.65,.9,1.)*coast*.6;gl_FragColor=vec4(c,1.);}` });

/** The screens and the world over the table: { meshes, dispose }. `place`: the house's own place in the town; `town`: { plots, seed }; `haze`: lays the air of the town over a material. */
export const commandLights = ({ place, town, haze: inAir }) => {
  const picture = new CanvasTexture(drawScreens(document.createElement("canvas"), town)); picture.colorSpace = SRGBColorSpace; picture.anisotropy = 8;
  const shape = onScreens([...WALL, ...MONITORS]), stuff = inAir(new MeshBasicMaterial({ map: picture, color: new Color(2.2, 2.2, 2.2) })), ball = new SphereGeometry(GLOBE[3], 64, 40).translate(...GLOBE.slice(0, 3)), haze = worldStuff(), meshes = [new Mesh(shape, stuff), new Mesh(ball, haze)]; meshes[1].renderOrder = 2; for (const mesh of meshes) mesh.applyMatrix4(place);
  return { meshes, dispose() { for (const one of [picture, shape, stuff, ball, haze]) one.dispose(); } };
};
/** What the screens throw into the room, for the light of what stands in it (GLSL: `vIn` where it is, `n` which way it looks). */
export const GLOW = `if(vIn.y>${UP.toFixed(2)}-.05){vec3 to=vec3(clamp(vIn.x,-2.8,2.8),clamp(vIn.y,9.2,13.),-8.5)-vIn;float d=length(to);to/=max(d,.01);float face=.22+.78*max(0.,dot(n,to));reflectedLight.indirectDiffuse+=diffuseColor.rgb*vec3(.22,.55,.95)*face*1.5/(1.+d*d*.09);reflectedLight.indirectSpecular+=spec*vec3(.25,.6,1.)*pow(max(0.,dot(reflect(-v,n),to)),6.)*(1.-rough_)*1.2;}`;
