/*! Open Historia — the plants, animals and firs of other worlds, drawn round somebody © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// Which of them a world has is lifeWild.js's to say. Where each stands comes from squares like those of the stones (walk/strewn.js), so it is the same each time he comes by; only those
// round him are drawn, near ones finely and far ones plainly. The animals go about round the place where they live, on their own feet (gait.js), and are kept only while he is near.
// Nothing here hurts anybody and nothing is told to the save. Whoever draws the ground calls `near` before each picture and `moves` as time goes on: land/scene.js, walk/Walk.jsx.
import { BufferGeometry, CircleGeometry, Color, Group, InstancedBufferAttribute, InstancedMesh, Matrix4, Mesh, PointLight, Quaternion, ShaderMaterial, Skeleton, SkinnedMesh, Vector3, Vector4 } from "three";
import { firsOn, SWAMP, wildOn } from "../../../../runtime/space/age/lifeWild.js";
import { starWorld } from "../../../../runtime/space/age/stars.js";
import { themeOf } from "../../../../runtime/space/age/worldThemes.js";
import { cloudy, hash, step } from "../../ground/land.js";
import { WIDE } from "../../walk/solid.js";
import { createField } from "../../walk/strewn.js";
import { bringFlat, bringThing } from "./bring.js";
import { dyeOf } from "./dye.js";
import { createGait } from "./gait.js";
import { flatShape, flatStuff, shadowStuff, wildStuff } from "./stuff.js";
import { lampsReady } from "../../zoom/madeReady.js";

// `tall`: how high they grow, in metres, from and to; `cell`: one at most in a square so wide; `reach`: how far off they are still drawn; `grove`: how wide a wood of them is, and `part` how full; `leans`: in the wind, in its own height;
// `crooked`: how far from upright some stand; `glows`: how brightly, 1 as it came; `sunk`: how much of its height is under the ground; `varied`: they are of many builds;
// `sheer`: how much of the Sun its leaves let through;
// `tide`: it lives between the tides: how high over the water it stands, in metres, from and to (under 0: in a pool);
// `afar`: from how far off on it is drawn as a whole and no longer in its parts, and how far off it is still there like that, one in four: of a wood one sees from the air. (Only of what has such a shape: grown.js thingOf.)
// `bark`: how deep the bark one sees close by is, 0 for none; `trunk`: how wide it is where he walks, and `crown`: how high its middle and how wide it is, all in its own height.
const PLANTS = Object.freeze({
  mushroom: { tall: [6, 14], cell: 19, reach: 700, grove: 190, part: 0.62, leans: 0.008, trunk: 0.08, crown: [0.72, 0.42] },
  cone: { tall: [8, 20], cell: 23, reach: 800, grove: 230, part: 0.55, leans: 0.010, trunk: 0.13, crown: [0.6, 0.3] },
  jelly: { tall: [8, 16], cell: 20, reach: 750, grove: 210, part: 0.6, leans: 0.016, trunk: 0.09, crown: [0.72, 0.36] },
  tshelf: { tall: [7, 15], cell: 20, reach: 750, grove: 200, part: 0.6, leans: 0.007, trunk: 0.09, crown: [0.62, 0.45] },
  tspike: { tall: [7, 16], cell: 19, reach: 750, grove: 190, part: 0.6, leans: 0.007, trunk: 0.08, crown: [0.62, 0.34] },
  tshell: { tall: [6, 11], cell: 21, reach: 650, grove: 220, part: 0.55, leans: 0.005, trunk: 0.13, crown: [0.75, 0.5] },
  tbulb: { tall: [6, 14], cell: 18, reach: 700, grove: 180, part: 0.6, leans: 0.010, trunk: 0.07, crown: [0.65, 0.38] },
  tcap: { tall: [6, 13], cell: 19, reach: 700, grove: 200, part: 0.6, leans: 0.007, trunk: 0.12, crown: [0.75, 0.45] },
  tplum: { tall: [6, 13], cell: 18, reach: 700, grove: 190, part: 0.6, leans: 0.010, trunk: 0.09, crown: [0.65, 0.4] },
  tcrown: { tall: [6, 12], cell: 24, reach: 520, grove: 230, part: 0.5, leans: 0.007, trunk: 0.11, crown: [0.75, 0.55] },
  tbud: { tall: [6, 14], cell: 20, reach: 700, grove: 200, part: 0.58, leans: 0.007, trunk: 0.08, crown: [0.68, 0.36] },
  egg: { tall: [1.8, 3], cell: 13, reach: 260, grove: 90, part: 0.45, leans: 0.004, trunk: 0.42, crown: null },
  orb: { tall: [1.6, 2.6], cell: 7.5, reach: 230, grove: 80, part: 0.55, leans: 0.03, trunk: 0.34, crown: null },
  fingers: { tall: [1, 2], cell: 5.5, reach: 170, grove: 60, part: 0.5, leans: 0.05, trunk: 0.34, crown: null },
  crystals: { tall: [0.8, 1.6], cell: 6, reach: 170, grove: 55, part: 0.45, leans: 0.002, trunk: 0.45, crown: null },
  bloom: { tall: [0.3, 1.3], cell: 0.95, reach: 80, grove: 8, part: 0.8, sheer: 1, leans: 0.012, crooked: 0.16, trunk: 0.2, crown: null, tide: [-0.6, 0.55] },
  amethyst: { tall: [0.45, 1.25], cell: 1.7, reach: 90, grove: 14, part: 0.9, sheer: 0.4, leans: 0.003, crooked: 0.1, trunk: 0.35, crown: null, tide: [-0.75, 0.16] },
  lglobe: { tall: [6, 18], cell: 13, reach: 700, grove: 210, part: 0.8, leans: 0.012, trunk: 0.03, crown: [0.72, 0.4], bark: 0, glows: 1.6, afar: [180, 2000] },
  lcrook: { tall: [2, 5], cell: 11, reach: 380, grove: 100, part: 0.62, leans: 0.016, trunk: 0.05, crown: null, bark: 0, glows: 1.6 },
  lmoss: { tall: [0.35, 1], cell: 7, reach: 260, grove: 70, part: 0.6, leans: 0, trunk: 0.9, crown: null, bark: 0, glows: 1.5 },
  rtable: { tall: [7, 19], cell: 25, reach: 900, grove: 240, part: 0.8, leans: 0, trunk: 0.13, crown: [0.86, 0.62], bark: 0, afar: [300, 2600] },
  rfan: { tall: [4, 13], cell: 16, reach: 700, grove: 150, part: 0.62, leans: 0.006, trunk: 0.06, crown: [0.5, 0.42], bark: 0, afar: [140, 1800] },
  rhorn: { tall: [1.6, 4], cell: 9, reach: 420, grove: 90, part: 0.6, leans: 0, trunk: 0.5, crown: null, bark: 0 },
  rpipes: { tall: [3, 7], cell: 21, reach: 500, grove: 120, part: 0.45, leans: 0, trunk: 0.3, crown: null, bark: 0 },
  rdome: { tall: [0.9, 3.2], cell: 13, reach: 520, grove: 110, part: 0.5, leans: 0, trunk: 0.95, crown: null, bark: 0 },
  ember: { tall: [1.3, 2.6], cell: 7, reach: 300, grove: 80, part: 0.42, leans: 0.012, trunk: 0.14, crown: null, bark: 0, glows: 1.2 },
  inferno: { tall: [2.6, 4.2], cell: 95, reach: 420, grove: 300, part: 0.4, leans: 0.004, trunk: 0.28, crown: null, bark: 0, glows: 0.8, sunk: 0.02 },
  lily: { tall: [2.6, 5.2], cell: 12, reach: 420, grove: 110, part: 0.42, leans: 0.012, trunk: 0.08, crown: null, bark: 0, glows: 1.5, sunk: 0.03 },
  quantum: { tall: [1, 2.2], cell: 11, reach: 320, grove: 70, part: 0.4, leans: 0, trunk: 0.55, crown: null, bark: 0, glows: 1.5, sunk: 0.12 },
  maw: { tall: [1.9, 2.5], cell: 17, reach: 260, grove: 100, part: 0.42, leans: 0.01, trunk: 0.3, crown: null },
});
// How thick all of it stands on each kind of world.
const THICK = Object.freeze({ green: 1, sea: 0.85, rock: 0.45 });
// `cell`: one lives in a square so wide, at most; `pace`: metres a second; `roams`: how far from home; `shy`: how near he may come before it walks off; `over`: how high over the ground it hangs; `wide`: how much of its length he can't walk through;
// `herd`: how many go together, and `apart`: how far each keeps from the next, in metres.
// (`hide`: how deep the folds of its skin are where one stands before it, and how fine: stuff.js.)
const BEASTS = Object.freeze({
  beetle: { cell: 120, pace: 0.8, roams: 30, shy: 5.5, wide: 0.3 }, fly: { cell: 95, pace: 1.7, roams: 26, shy: 4.5, over: 1.3, wide: 0 }, giant: { cell: 170, pace: 0.75, roams: 55, wide: 0.22 }, croc: { cell: 110, pace: 0.55, roams: 16, wide: 0.24 },
  worm: { cell: 130, pace: 0, roams: 0, wide: 0.34 }, spider: { cell: 120, pace: 0.9, roams: 24, shy: 4.5, wide: 0.3 }, drifter: { cell: 80, pace: 0.35, roams: 20, over: 1.9, wide: 0 }, boar: { cell: 105, pace: 0.95, roams: 32, shy: 5, wide: 0.27 }, snail: { cell: 125, pace: 0.09, roams: 12, wide: 0.36 },
  titan: { cell: 230, pace: 0.95, roams: 60, shy: 5, wide: 0.31, herd: 6, apart: 5.5 }, lava: { cell: 240, pace: 0.7, roams: 50, shy: 4.5, wide: 0.34, herd: 5, apart: 6 },
  // (`hunts`: one of them to each herd of those. It has no place of its own.)
  wyvern: { cell: 240, pace: 11, roams: 0, over: 1, wide: 0, hunts: "lava" },
  rhino: { hide: [0.45, 2.2], cell: 250, pace: 0.9, roams: 55, shy: 5, wide: 0.3, herd: 5, apart: 5.5 },
  // (`stalks`: a pack to each herd of those. It goes round the herd STALKS.wide metres off, trots on, stands and looks, and every ROUND.every seconds comes as near as STALKS.near.)
  wolf: { cell: 250, pace: 4.2, roams: 0, shy: 9, wide: 0.24, herd: 4, apart: 3.4, stalks: "rhino" },
  icespider: { cell: 210, pace: 0.8, roams: 13, shy: 5, wide: 0.27 },
  reaper: { cell: 250, pace: 1.1, roams: 55, shy: 5, wide: 0.36, herd: 4, apart: 6.5 },
  // (`sits`: between two dives it comes down on a rise near the herd and sits there, until its time is up or he comes as near as `shy`.)
  dragon: { cell: 250, pace: 11, roams: 0, wide: 0.2, shy: 13, hunts: "reaper", sits: true },
  // (`wades`: how high over the water it still goes, in metres: under 0, into the pools. `aside`: it goes to its left, as crabs do.)
  glowcrab: { cell: 62, pace: 0.7, roams: 18, shy: 4, wide: 0.3, wades: -0.35, aside: true }, hermit: { cell: 95, pace: 0.4, roams: 16, wide: 0.3, wades: -0.35 }, slug: { cell: 78, pace: 0.12, roams: 10, wide: 0.2, wades: -0.6 },
});
// The hunter goes round over the middle of a herd, `wide` metres off and `high` up, and every `every` seconds comes down on it in `down` seconds, right over its middle `low` above the ground, where it hangs for a moment on its wings, and up on the other side. The herd sees it `warned` seconds before.
// One that sits comes down on its rise from `lands` to `sat`, seconds after its last dive, and is up in the air again from `leaves` to `gone`.
const STALKS = Object.freeze({ wide: 30, near: 12.5, turn: 0.042 });
const ROUND = Object.freeze({ every: 58, down: 11, warned: 9, wide: 34, high: 22, low: 5, turn: 0.31 }), SITS = Object.freeze({ every: 112, down: 11, warned: 9, wide: 42, high: 26, low: 6.5, turn: 0.25, lands: 14, sat: 27, leaves: 72, gone: 84 });
// What shines by night lights what stands beside it: its colour (that of what glows in its pictures), how strongly and how far for each metre it is high, and how high up in it the light is. LIGHTS of them at a time, the nearest.
const SHINES = Object.freeze({
  mushroom: ["#96ff5b", 35, 2.4, 0.5], cone: ["#ff9a7a", 25, 2, 0.45], jelly: ["#91ccff", 35, 2.2, 0.55], tshelf: ["#33acff", 35, 2.3, 0.4], tspike: ["#897cff", 25, 2, 0.5], tbulb: ["#517cff", 25, 2.1, 0.5], tplum: ["#bf63ff", 25, 2.1, 0.5], tbud: ["#ff4a2e", 15, 1.8, 0.55],
  lglobe: ["#d6f59a", 16, 2.2, 0.72], lcrook: ["#d6f59a", 14, 3, 0.55], lmoss: ["#d6f59a", 16, 5, 1.3],
  egg: ["#ff4b95", 8, 2.6, 1.15], orb: ["#2dd8ff", 16, 3.4, 1.2], fingers: ["#ff4333", 16, 3.6, 1.2], crystals: ["#2ed5ff", 20, 4.2, 1.25],
});
const LIGHTS = 6, LIT = 38;
const SEEN = 240, POOL = 4, NEAR_FIRS = 46, FIRS = 24, KINDS = 7, MOST_FLAT = 9000, MOST_AFAR = 6000;
// The snapper turns to whoever is so near, and snaps at whoever is nearer; how long one snap and the wait after it take; and which way its mouth looks in its file.
const TURNS = 8, SNAPS = 3.3, SNAP = 1.5, WAY = Math.atan2(-0.2425, 0.9701);
const UP = new Vector3(0, 1, 0), put = new Matrix4(), spin = new Quaternion(), tilt = new Quaternion(), where = new Vector3(), where2 = new Vector3(), big = new Vector3(), hue = new Color();
const saltOf = (text) => { let n = 7; for (const one of text) n = (Math.imul(n, 31) + one.charCodeAt(0)) & 0xffff; return n; }, id = (i, j) => (Math.imul(i, 73856093) ^ Math.imul(j, 19349663)) & 0x7ffffff, short = (a) => Math.atan2(Math.sin(a), Math.cos(a)), ease = (rate, dt) => 1 - Math.exp(-rate * dt);
// (Our own: spruces and pines, and last a dead trunk, one in fifty.)
const OURS = [0, 5, 14, 18, 10, 9, 21], DEAD = 0.02;
/** Which kinds of fir grow on a world: seven of the twenty-four, always the same ones. */
export const firKinds = (place) => { if (place === "earth") return OURS; const salt = saltOf(place), all = Array.from({ length: FIRS }, (_, n) => n); return all.map((n) => [hash(n, salt, 31), n]).sort((a, b) => a[0] - b[0]).slice(0, KINDS).map(([, n]) => n); };

// One shape set down many times. Each keeps its own turn and tint, however fine it is drawn.
const setDown = (shape, material, room, shade) => {
  const mesh = new InstancedMesh(shape, material, room); mesh.castShadow = shade; mesh.receiveShadow = true; mesh.frustumCulled = false; mesh.setColorAt(0, hue.setRGB(1, 1, 1)); mesh.setMatrixAt(0, put.makeTranslation(0, -1e5, 0)); mesh.count = 1;
  return { mesh, room, rows: [], fill(rows, tint = 0.3) { this.rows = rows.length > room ? rows.slice(0, room) : rows; mesh.count = this.rows.length; this.rows.forEach((one, n) => { mesh.setMatrixAt(n, put.compose(where.set(one.x, one.y - one.sinks, one.z), one.leans ? tilt.setFromAxisAngle(where2.set(Math.sin(one.id), 0, Math.cos(one.id)), one.leans).multiply(spin.setFromAxisAngle(UP, one.turn)) : spin.setFromAxisAngle(UP, one.turn), big.set(one.w ?? one.k, one.k, one.w ?? one.k))); const v = 1 - tint / 2 + tint * hash(one.id, 5, 91); mesh.setColorAt(n, hue.setRGB(v, v, v)); }); mesh.instanceMatrix.needsUpdate = mesh.instanceColor.needsUpdate = true; } };
};
// (The same shape with numbers of its own for each one of them, without keeping it twice.)
const alike = (shape) => { const g = new BufferGeometry(); for (const [name, one] of Object.entries(shape.attributes)) g.setAttribute(name, one); g.setIndex(shape.index); return g; };
/** The soft dark round under a body that goes about: one InstancedMesh of flat rounds, `much` dark in their middle. */
export const blobStuff = () => new ShaderMaterial({ transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -6, polygonOffsetUnits: -30, uniforms: { much: { value: 0.5 } }, vertexShader: "varying vec2 q;void main(){q=position.xz;gl_Position=projectionMatrix*modelViewMatrix*instanceMatrix*vec4(position,1.);}", fragmentShader: "varying vec2 q;uniform float much;void main(){float r=length(q);gl_FragColor=vec4(0.,0.,0.,much*smoothstep(1.,.15,r));}" });

/** `all`: what the rest of the picture is drawn with (walk/scene.js); `place`: which world; `bars`: its four, 0 to 1. Put `group` in the scene; it fills as the files come, and `ready` says when it has them all. */
export const createWild = ({ all, place, bars, turn = null }) => {
  let shines = false;
  const its = wildOn(place), dye = its.dye ? dyeOf({ ...its.dye, light: its.light }) : null, firs = firsOn(place, bars), group = new Group(), lights = new Group(), night = { value: 0 }, salt = saltOf(place), held = [], lit = [], plants = [], beasts = [], round = its.beasts.some(({ key }) => BEASTS[key].sits) ? SITS : ROUND, sooner = new Map(), rises = new Map(), rings = new Map(), lush = place === SWAMP ? 0.08 : 0, thick = lush ? 1.5 : THICK[starWorld(place)?.kind] ?? 1; // (A swamp is overgrown.)
  // (In a drowned land some of the trees stand in the pools, and the animals wade; nobody comes nearer to lava than this.)
  const bog = themeOf(place, bars)?.bog, wades = bog ? (bog.lava ? 0.6 : -0.3) : 0; let ready = false, gone = false, wood = null, blobs = null;
  let high = 0; let land = { height: () => 0, sea: () => -1e9, keepOff: () => 1e9, green: null, seed: 0 }, hole = null, last = null, busy = true, seconds = 0, looks = 0; const him = { x: 0, z: 0 };
  const water = (x, z) => (typeof land.sea === "function" ? land.sea(x, z) : land.sea), steep = (x, z, y) => Math.hypot(land.height(x + 2.5, z) - y, land.height(x, z + 2.5) - y) / 2.5, open = (rows) => (hole ? rows.filter(({ x, z, r }) => Math.hypot(x - hole.x, z - hole.z) > hole.r + r * 1.15) : rows);
  const grove = (x, z, wide, n) => step(0.44 - lush, 0.62 - lush, cloudy(x / wide + salt * 0.37 + land.seed * 0.71, z / wide - salt * 0.19, 11 + n, 3));

  // --- Where they stand
  const fieldOf = (one, n) => {
    const { tall: [least, most], cell, reach, part, grove: wide } = one.how, seed = 200 + n * 10, tall_ = one.it.high.y - one.it.low.y, across = Math.max(one.it.high.x - one.it.low.x, one.it.high.z - one.it.low.z) / tall_;
    const make = (x, z, i, j) => {
      const luck = hash(i, j, seed + salt + 3), there = part * thick; if (luck > there * 1.02) return null; if (luck > there * (0.03 + grove(x, z, wide, n)) || land.keepOff(x, z) < 9 || (land.green && thick > 0.5 && luck > there * (0.12 + 0.88 * land.green(x, z)))) return null;
      const y = land.height(x, z), over = y - water(x, z), { tide } = one.how; if (tide ? over < tide[0] || over > tide[1] : over < (wades && one.how.crown && hash(i, j, seed + salt + 8) < 0.4 ? wades : 0.35) || steep(x, z, y) > 0.55) return null; // (`varied`: slender ones, wide ones, and now and then one that broke off low.)
      const whole = least + (most - least) * hash(i, j, seed + salt + 4) ** 1.4, off = one.how.varied && hash(i, j, seed + salt + 9) < 0.16, tall = off ? whole * 0.42 : whole, build = one.how.varied ? (off ? 1.9 : 0.62 + 0.86 * hash(i, j, seed + salt + 10) ** 1.3) : 1; const k = tall / tall_, crooked = one.how.crooked ?? (one.how.crown ? 0.05 : 0); return { x, z, y, tall, k, w: k * build * (0.86 + 0.32 * hash(i, j, seed + salt + 6)), leans: crooked * hash(i, j, seed + salt + 7), r: (tall * build * across) / 2, turn: hash(i, j, seed + salt + 5) * 6.283, sinks: tall * (one.how.sunk ?? 0.015) + (one.it.low.y * tall) / tall_, id: id(i, j) };
    }, seeded = seed + (salt % 97); one.field = createField({ cell, reach, seed: seeded, make });
    // (Of those far off, one of every four squares: the same as stands there when he comes near, and `stays` says that it is that one.)
    const which = (a, b) => [a * 2 + (hash(a, b, seed + 7) < 0.5 ? 0 : 1), b * 2 + (hash(a, b, seed + 8) < 0.5 ? 0 : 1)]; one.wide = one.it.afar && createField({ cell: cell * 2, reach: one.how.afar[1], seed: seeded, make(_x, _z, a, b) { const [i, j] = which(a, b); return make((i + 0.1 + 0.8 * hash(i, j, seeded + 1)) * cell, (j + 0.1 + 0.8 * hash(i, j, seeded + 2)) * cell, i, j); } });
    one.stays = (row) => { const i = Math.floor(row.x / cell), j = Math.floor(row.z / cell), [a, b] = which(Math.floor(i / 2), Math.floor(j / 2)); return a === i && b === j; };
  };
  const forest = () => {
    if (!wood) return; const { kinds, wide } = wood; wood.field = createField({ cell: 8.6, reach: 950, seed: 300 + (salt % 97), make(x, z, i, j) {
      const luck = hash(i, j, salt + 303), there = firs * 0.95; if (luck > there || luck > there * (land.wooded ? land.wooded(x, z) : grove(x, z, 170, 9)) || land.keepOff(x, z) < 11) return null; if (land.green && luck > there * land.green(x, z) * (land.kinds ? land.kinds(x, z).firs : 1)) return null;
      const y = land.height(x, z); if (y < water(x, z) + 1 || steep(x, z, y) > (land.kinds ? 0.8 + 0.45 * hash(i, j, salt + 307) : 0.8)) return null; const one_ = hash(i, j, salt + 304), which = kinds === OURS ? (one_ < DEAD ? OURS.length - 1 : Math.floor(((one_ - DEAD) / (1 - DEAD)) * (OURS.length - 1))) : Math.floor(one_ * kinds.length), tall = 9 + 14 * hash(i, j, salt + 305) ** 1.3; return { x, z, y, tall, k: tall, w: tall, r: (tall * wide[which]) / 2, which, turn: hash(i, j, salt + 306) * 6.283, sinks: 0.25, id: id(i, j) };
    } });
  };
  const fields = () => [...[...plants, ...beasts, ...(wood ? [wood] : [])].map((one) => one.field), ...plants.filter((one) => one.wide).map((one) => one.wide)];
  const placed = () => { plants.forEach(fieldOf); forest(); beasts.forEach((one, n) => { const { cell } = one.how, seed = 400 + n * 10; one.field = createField({ cell, reach: SEEN, seed: seed + (salt % 97), make(x, z, i, j) { if (hash(i, j, salt + seed) > 0.8 || land.keepOff(x, z) < 25) return null; const y = land.height(x, z); if (y < water(x, z) + (one.how.wades ?? (wades || 0.3)) || steep(x, z, y) > 0.4) return null; return { x, z, y, r: 2, id: id(i, j) }; } }); for (const actor of one.actors) letGo(actor); }); for (const one of beasts) if (one.how.hunts || one.how.stalks) { one.prey = beasts.find(({ name }) => name === (one.how.hunts || one.how.stalks)); one.field = one.prey.field; } last = null; busy = true; looks = 0; };

  // --- Drawing what stands
  // Those that are drawn as a whole. They get fewer the further off, first down to one in four and then to none, so that no edge shows where they end, and coming down from high up one sees them come little by little.
  const beyond = ({ how, field, wide, stays }, x, z) => {
    const [from, to] = how.afar, ends = Math.min(how.reach, field.whole), last_ = Math.min(to, wide.whole), there = 1 - step(740, 890, high), luck = (row, salt_) => hash(row.id, salt_, 93), off = (row) => Math.hypot(row.x - x, row.z - z);
    return [...open(field.round(x, z, ends)).filter((row) => { const d = off(row); return d >= from && luck(row, 7) < there && (stays(row) || luck(row, 6) > step(from, ends, d)); }), ...open(wide.round(x, z, last_)).filter((row) => { const d = off(row); return d >= Math.max(from, ends) && luck(row, 7) < there && luck(row, 8) > step(last_ * 0.55, last_, d); })];
  };
  const draw = (x, z) => {
    for (const one of plants) {
      const { wide, how, field } = one, rows = open(field.round(x, z, wide ? how.afar[0] : undefined)).map((row) => [Math.hypot(row.x - x, row.z - z), row]).sort((a, b) => a[0] - b[0]), near = [], mid = [], far = [];
      for (const [d, row] of rows) (near.length < 12 && d < 9 + row.tall * 2.2 ? near : mid.length < 70 && d < 26 + row.tall * 9 ? mid : far).push(row);
      if (wide) one.sets[3].fill([...far.splice(one.sets[2].room), ...beyond(one, x, z)]);
      [near, mid, far].forEach((set, n) => one.sets[n].fill(set)); if (one.name === "maw") for (const set of one.sets) for (let n = 0; n < set.rows.length; n += 1) { const now = one.moods.get(set.rows[n].id); set.state.setXY(n, now?.aim || 0, now?.bite || 0); set.state.needsUpdate = true; }
    }
    if (!wood) return; const near = wood.kinds.map(() => []), far = []; for (const row of open(wood.field.round(x, z))) (Math.hypot(row.x - x, row.z - z) < NEAR_FIRS && near[row.which].length < 40 ? near[row.which] : far).push(row);
    near.forEach((rows, n) => { const { it, set } = wood.trees[n], tall = it.high.y - it.low.y; set.fill(rows.map((row) => ({ ...row, k: row.tall / tall, w: row.tall / tall, sinks: row.sinks + (it.low.y * row.tall) / tall }))); });
    const { flat, cell } = wood; flat.fill(far.map((row) => ({ ...row, w: row.tall * wood.wide[row.which] }))); flat.rows.forEach((row, n) => { const k = wood.kinds[row.which]; cell.setXY(n, k % 8, Math.floor(k / 8)); }); cell.needsUpdate = true;
  };

  // --- The snapper: each one near him looks at him, and snaps
  const mouths = (dt) => {
    const one = plants.find(({ name }) => name === "maw"); if (!one) return;
    for (const set of one.sets) for (let n = 0; n < set.rows.length; n += 1) {
      const row = set.rows[n], dx = him.x - row.x, dz = him.z - row.z, d = Math.hypot(dx, dz); let now = one.moods.get(row.id); if (d > TURNS && !now) continue; if (!now) { now = { aim: 0, bite: 0, t: SNAP * 0.6 }; one.moods.set(row.id, now); }
      const wants = d < TURNS ? Math.max(-2.5, Math.min(2.5, short(Math.atan2(dx, dz) - row.turn - WAY))) : 0; now.aim += (wants - now.aim) * ease(d < TURNS ? 3.2 : 0.8, dt); now.t = d < SNAPS || now.t < 0.55 ? (now.t + dt) % SNAP : SNAP * 0.75;
      // (Shut in a tenth of a second, held, and slowly open again.)
      const t = now.t, bite = t < 0.1 ? t / 0.1 : t < 0.24 ? 1 : Math.max(0, 1 - (t - 0.24) / 0.42); now.bite = d < SNAPS || t < 0.7 ? bite : 0; if (d > TURNS && Math.abs(now.aim) < 0.01) one.moods.delete(row.id); set.state.setXY(n, now.aim, now.bite); set.state.needsUpdate = true;
    }
  };

  // --- The light of those that glow. One that is no longer among the nearest goes out softly before its light is another's; by day there are none, and they cost nothing.
  const shine = (dt) => {
    if (lit.length && shines !== night.value > 0.02) { shines = night.value > 0.02; const lamps = lit.map(({ light }) => light); if (turn) turn(lamps, shines, () => gone); else for (const light of lamps) light.visible = shines; } if (!lit.length) return; if (night.value <= 0.02) { for (const { light } of lit) light.intensity = 0; return; }
    const best = plants.flatMap(({ name, sets }) => (SHINES[name] ? [sets[0], sets[1]].flatMap(({ rows }) => rows.map((row) => ({ row, name, by: Math.hypot(row.x - him.x, row.z - him.z) - row.tall }))) : [])).filter(({ by }) => by < LIT).sort((a, b) => a.by - b.by).slice(0, LIGHTS), want = new Set(best.map(({ row }) => row.id)), has = new Set(lit.map(({ on }) => on?.row.id)), next = best.filter(({ row }) => !has.has(row.id));
    for (const one of lit) {
      if (one.much < 0.01 && !want.has(one.on?.row.id)) { one.on = next.shift() || null; if (one.on) { const { row, name } = one.on, [tint, , reach, up] = SHINES[name]; one.light.color.set(its.light || tint); one.light.distance = 3 + row.tall * reach; one.light.position.set(row.x, row.y + row.tall * up, row.z); } }
      one.much += ((want.has(one.on?.row.id) ? 1 : 0) - one.much) * ease(4, dt); one.light.intensity = one.on ? one.much * night.value * SHINES[one.on.name][1] * one.on.row.tall : 0;
    }
  };

  // --- The animals
  const letGo = (actor) => { actor.row = null; actor.holds.visible = false; };
  // Which way its body points: ahead, or, where it goes to its left, a quarter round from that.
  const faces = ({ how }, { turn }) => (how.aside ? turn - Math.PI / 2 : turn);
  const lies = (actor) => { const { x, z } = actor, y = land.height(x, z), e = Math.max(0.6, actor.long * 0.35), sx = (land.height(x + e, z) - land.height(x - e, z)) / (2 * e), sz = (land.height(x, z + e) - land.height(x, z - e)) / (2 * e); actor.on = { x, z, y, sx, sz }; };
  const flat = ({ on }, x, z) => on.y + on.sx * (x - on.x) + on.sz * (z - on.z);
  // Ground near its place that it can stand on with all its feet: not the edge of a crack.
  const evenBy = (one, actor) => {
    const { x, z, long } = actor; for (let n = 0; n < 40; n += 1) { const r = n * 0.55, a = n * 2.4, to = n ? past(x + Math.sin(a) * r, z + Math.cos(a) * r, long * 0.28, false) : { x, z }; if (level(to.x, to.z, long, 0.45) && free(one, actor, to.x, to.z)) return to; } return { x, z };
  };
  const come = (one, actor, row) => { Object.assign(actor, { row, x: row.x, z: row.z, tried: null, turn: hash(row.id, 8, salt) * 6.283, goal: null, rests: 2 + 6 * hash(row.id, 9, salt), speed: 0, look: 0, late: 0 }); if (!one.how.hunts) Object.assign(actor, past(actor.x, actor.z, actor.long * 0.28, one.how.over)); if (!one.how.over && !one.how.hunts) Object.assign(actor, evenBy(one, actor)); actor.grown = seconds < 1.5 || Math.hypot(actor.x - him.x, actor.z - him.z) < 60 ? 1 : 0; actor.holds.visible = true; actor.holds.position.y = 0; actor.late = 0; actor.gait?.fresh(); lies(actor); };
  // A herd wanders as one: this is where its middle is by now, and each of it keeps a place of its own round that.
  const middle = (one, { x, z, herd }) => { if (one.how.stalks) return prowls(one.prey, { x, z, herd }); const t = seconds / 95, a = hash(herd, 1, salt) * 6.283, b = hash(herd, 2, salt) * 6.283, far = one.how.roams; return { x: x + far * 0.7 * (Math.sin(t + a) - Math.sin(a)), z: z + far * 0.7 * (Math.sin(t * 0.73 + b) - Math.sin(b)) }; };
  // A pack goes round the middle of its herd, and closes in while the herd stands in its ring.
  const prowls = (prey, home) => { const { x, z } = middle(prey, home), { herd } = home, { down } = hunt(herd), in_ = step(-0.6, 0.15, down) * (1 - step(0.75, 1, down)), a = seconds * STALKS.turn * (herd % 2 ? 1 : -1) + hash(herd, 7, salt) * 6.283, r = STALKS.wide + (STALKS.near - STALKS.wide) * in_; return { x: x + Math.sin(a) * r, z: z + Math.cos(a) * r }; };
  const herds = (one, rows) => { const { herd, apart } = one.how; return herd ? rows.flatMap((row) => Array.from({ length: herd }, (_, n) => { const a = n * 2.4 + hash(row.id, 3, salt) * 6.283, d = apart * 1.25 * Math.sqrt(n), side = { x: Math.sin(a) * d, z: Math.cos(a) * d }, own = { ...row, id: row.id * 16 + n + (one.how.stalks ? 8 : 0), herd: row.id, side }, at = middle(one, own); return { ...own, x: at.x + side.x, z: at.z + side.z, home: row }; })) : rows; };
  const hunt = (herd) => { const { every, down, warned } = round, t = seconds + hash(herd, 6, salt) * every + (sooner.get(herd) || 0), phase = t % every; return { t, phase, n: Math.floor(t / every), down: (phase - every + down) / down, near: phase > every - down - warned || (seconds > every && phase < 2) }; };
  const hunted = (one) => beasts.some(({ how }) => how.hunts === one.name || how.stalks === one.name);
  // The rise it sits on this time: the highest level place some way off its herd, another one each time (null: there is none, and it stays in the air).
  const rise = (herd, at, n, long) => {
    const key = `${herd} ${n}`; if (!rises.has(key)) { let best = null; for (let k = 0; k < 18; k += 1) { const a = hash(herd, n, 20 + k) * 6.283, d = 36 + 44 * hash(herd, n, 50 + k), x = at.x + Math.sin(a) * d, z = at.z + Math.cos(a) * d, y = land.height(x, z); if ((!best || y > best.y) && land.keepOff(x, z) > 20 && y > water(x, z) + 0.8 && level(x, z, long)) best = { x, z, y }; } rises.set(key, best); }
    return rises.get(key);
  };
  // How far it has let go of the ground: only then does it rise.
  const off = (sits) => 1 - step(0.9, 0.998, sits);
  // Where the hunter over a herd is, `on` seconds from now. `sits`: 0 in the air to 1 on its rise.
  const soars = (prey, { home, herd }, on = 0, long = 0) => {
    const { every: EVERY, down: DOWN } = round, was = hunt(herd), t = was.t + on, n = Math.floor(t / EVERY), u = Math.max(0, (t % EVERY - EVERY + DOWN) / DOWN), v = 2 * u - 1, s = 0.5 + 0.2 * v + 0.3 * v ** 3, { x, z } = middle(prey, { ...home, herd }), a = t * round.turn + n * Math.PI + hash(herd, 7, salt) * 6.283, r = round.wide * Math.cos(Math.PI * s), low = Math.sin(Math.PI * s) ** 2, over = (round.high + 4 * Math.sin(t * 0.17)) * (1 - low) + round.low * low, at = { x: x + Math.sin(a) * r, z: z + Math.cos(a) * r };
    let y = Math.max(land.height(x, z) + over, land.height(at.x, at.z) + round.low * 0.8), sits = 0; const its_ = round.lands && rise(herd, { x, z }, n, long), p = t % EVERY;
    if (its_) { sits = step(round.lands, round.sat, p) * (1 - step(round.leaves, round.gone, p)); at.x += (its_.x - at.x) * sits; at.z += (its_.z - at.z) * sits; const up = (1 - sits) * off(sits); y = Math.max(its_.y + (y - its_.y) * up, land.height(at.x, at.z) + up * long * 0.5); }
    return { ...at, y, sits, dives: u > 0 && u < 0.36 ? Math.min(1, Math.sin((Math.PI * u) / 0.36) * 1.3) : 0, hangs: u > 0.3 && u < 0.72 ? 1 : 0 };
  };
  const flies = (one, actor, dt) => {
    const { row, holds, long } = actor, now = soars(one.prey, row, 0, long), next = soars(one.prey, row, 0.15, long), dx = next.x - now.x, dz = next.z - now.z, way = Math.hypot(dx, dz), sitting = way < 0.12, d = Math.hypot(him.x - now.x, him.z - now.z), first = actor.flown === undefined, aloft = off(now.sits), slow = step(0.45, 0.95, now.sits);
    // (On its rise it turns to its herd.)
    const prey = sitting ? middle(one.prey, { ...row.home, herd: row.herd }) : null, turn = prey ? Math.atan2(prey.x - now.x, prey.z - now.z) : Math.atan2(dx, dz), up = (next.y - now.y) / Math.max(0.01, way); if (first) Object.assign(actor, { turn, flown: row.id % 7, flaps: 0, dives: 0, leans: 0, climbs: 0 });
    const most = one.how.sits ? 0.45 + 2.2 * aloft : Infinity, spun = Math.max(-most, Math.min(most, short(turn - actor.turn) * (sitting ? 1.2 : 1 / dt))); actor.turn += spun * dt; actor.speed = way / 0.15; actor.leans += (Math.max(-0.9, Math.min(0.9, -spun * 1.5)) * (1 - slow) - actor.leans) * ease(2.5, dt); actor.climbs += ((Math.max(-1, Math.min(0.8, up)) * (1 - slow) + 0.45 * slow * aloft) - actor.climbs) * ease(4, dt); actor.dives += (now.dives - actor.dives) * ease(5, dt);
    actor.flaps += (Math.max(0, Math.min(1, 0.12 + 0.75 * Math.max(0, Math.sin(seconds * 0.55 + row.id)) + 2.2 * actor.climbs + now.hangs + 1.4 * slow)) - actor.flaps) * ease(3, dt); actor.flown += dt * (3.6 + 2.4 * actor.flaps); actor.x = now.x; actor.z = now.z; actor.aloft = one.how.sits ? aloft : 1;
    if (actor.aloft === 1) actor.on = { x: now.x, z: now.z, y: now.y, sx: 0, sz: 0 }; else if (Math.hypot(actor.x - actor.on.x, actor.z - actor.on.z) > 0.3 || actor.on.y !== land.height(actor.on.x, actor.on.z)) lies(actor);
    holds.position.set(now.x, first || Math.abs(holds.position.y - now.y) > 6 ? now.y : holds.position.y + (now.y - holds.position.y) * ease(6, dt), now.z); holds.quaternion.setFromAxisAngle(UP, actor.turn).multiply(tilt.setFromAxisAngle(where.set(1, 0, 0), -Math.atan(actor.climbs) * 0.85)).multiply(spin.setFromAxisAngle(where.set(0, 0, 1), actor.leans));
    if (actor.aloft < 1) holds.quaternion.premultiply(tilt.setFromUnitVectors(UP, where.set(-actor.on.sx * (1 - aloft), 1, -actor.on.sz * (1 - aloft)).normalize()));
    if (sitting && d < one.how.shy + long * 0.3) { const { phase } = hunt(row.herd); if (phase > round.sat && phase < round.leaves) sooner.set(row.herd, (sooner.get(row.herd) || 0) + round.leaves - phase); }
    const fine = d < long * 7 ? 0 : d < long * 28 ? 1 : 2; if (actor.fine !== fine) { actor.fine = fine; actor.mesh.geometry = actor.shade.geometry = one.it.fine[fine]; } const down = actor.aloft < 0.5;
   
    actor.gait.pose(dt, { speed: down ? 0 : actor.speed / actor.k, turn: down ? spun : 0, aloft: actor.aloft, floor: down && d < 60 ? land.height : null, flown: actor.flown, flaps: actor.flaps, dives: actor.dives });
  };
  const free = (one, actor, x, z) => { const y = land.height(x, z); return land.keepOff(x, z) > 7 && (one.how.over || y > water(x, z) + (one.how.wades ?? (wades || 0.15))) && Math.hypot(land.height(x + 1, z) - y, land.height(x, z + 1) - y) < 0.75; };
  // (`most`: how uneven it may be, 1 is as much as it still walks over.)
  // Whether something `long` metres long stands level there, and not across an edge or half up a wall.
  const level = (x, z, long, most = 1) => { const r = long * 0.5, y = land.height(x, z), a = land.height(x + r, z), b = land.height(x - r, z), c = land.height(x, z + r), e = land.height(x, z - r); return Math.max(Math.abs(a + b - 2 * y), Math.abs(c + e - 2 * y)) < 0.13 * long * most && Math.hypot(a - b, c - e) < 1.3 * r * most; };
  // (Asked again only once it has gone on a little, or turned.)
  const goesOn = (actor, x, z) => { const { tried } = actor; if (!tried || Math.hypot(x - tried.x, z - tried.z) > 0.4) { const here = level(actor.x, actor.z, actor.long); actor.tried = { x, z, well: !here || level(x, z, actor.long) }; } return actor.tried.well; };
  const settle = () => { for (const one of beasts) {
    for (const actor of one.actors) if (actor.row && (Math.hypot(actor.x - him.x, actor.z - him.z) > SEEN * 1.2 || (hole && Math.hypot(actor.x - hole.x, actor.z - hole.z) < hole.r))) letGo(actor);
    const has = new Set(one.actors.map(({ row }) => row?.id)), rows = open(one.how.hunts ? one.field.round(him.x, him.z).map((row) => ({ ...row, id: row.id * 16 + 15, herd: row.id, home: row })) : herds(one, one.field.round(him.x, him.z))).filter((row) => !has.has(row.id) && (!row.herd || one.how.hunts || free(one, null, row.x, row.z)) && (one.how.over || one.how.hunts || level(row.x, row.z, one.actors[0].long))).map((row) => [Math.hypot(row.x - him.x, row.z - him.z), row]).sort((a, b) => a[0] - b[0]);
    for (const [d, row] of rows) { let actor = one.actors.find((each) => !each.row); if (!actor) { const [off, last_] = one.actors.map((each) => [Math.hypot(each.x - him.x, each.z - him.z), each]).sort((a, b) => b[0] - a[0])[0]; if (off < d + 50) break; actor = last_; } come(one, actor, row); }
  } };
  // How far from its middle those of a herd stand in their ring: so far that they fit in it side by side, back to back.
  const ringOf = ({ how, actors }) => { const long = Math.max(...actors.map((each) => each.long)), wide = Math.max(...actors.map((each) => each.wide)); return Math.max(long * 0.84, long * 0.5 + (how.herd * wide * 1.05) / Math.PI); };
  // It is small when it comes, far off, and grows to its size within a second or two: so nobody sees it spring up.
  const grows = (actor, dt) => { const { holds } = actor, d = Math.hypot(actor.x - him.x, actor.z - him.z); actor.grown = Math.min(1, actor.grown + dt / 1.5); const k = Math.max(0.001, step(0, 1, actor.grown) * (1 - step(SEEN * 0.93, SEEN * 1.06, d))); if (k !== holds.scale.x) { holds.scale.setScalar(k); if (k < 1) actor.gait?.fresh(); } };
  // Which way out of the ring each of them looks: they stand in it in the order in which they stood round their middle, so that nobody has to go through another.
  const slotOf = (one, { row }) => {
    const n = Math.round((hunt(row.herd).t + 3) / round.every), was = rings.get(row.herd); if (was?.n === n && was.of.has(row.id)) return was.of.get(row.id);
    const at = middle(one, { ...row.home, herd: row.herd }), all_ = one.actors.filter((each) => each.row?.herd === row.herd).map((each) => [Math.atan2(each.x - at.x, each.z - at.z), each.row.id]).sort((a, b) => a[0] - b[0]), wide = 6.283 / Math.max(all_.length, one.how.herd), first = all_.reduce((sum, [a], k) => sum + a - k * wide, 0) / all_.length;
    rings.set(row.herd, { n, of: new Map(all_.map(([, id_], k) => [id_, first + k * wide])) }); return rings.get(row.herd).of.get(row.id);
  };
  // Who stands in its way: it goes round them, on the side it is on already, and slower the nearer they are.
  const minds = (actor, toward, pace, d) => {
    if (d > 130) return [toward, pace]; let turns = 0, slow = 1; for (const { how, actors } of beasts) if (!how.over) for (const other of actors) {
      if (other === actor || !other.row || other.aloft > 0) continue; const dx = other.x - actor.x, dz = other.z - actor.z, far = Math.hypot(dx, dz), reach = (actor.long + other.long) * 0.8; if (far > reach || far < 1e-6) continue; const a = short(Math.atan2(dx, dz) - toward); if (Math.abs(a) > 1.3) continue;
      const near_ = 1 - far / reach; turns -= (Math.abs(a) < 0.05 ? (actor.row.id % 2 ? 1 : -1) : Math.sign(a)) * Math.min(1.4, 3 * near_) * (1 - Math.abs(a) / 1.8); if (Math.abs(a) < 0.7) slow = Math.min(slow, Math.max(0.3, 1.25 - 1.6 * near_));
    }
    return [toward + Math.max(-1.6, Math.min(1.6, turns)), pace * slow];
  };
  const goes = (one, actor, dt) => {
    grows(actor, dt);
    if (one.how.hunts) { flies(one, actor, dt); return; }
    const { how } = one, dx = him.x - actor.x, dz = him.z - actor.z, d = Math.hypot(dx, dz), { row } = actor; let pace = 0, toward = null;
    if (how.shy && d < how.shy + actor.long * 0.5 && !actor.flees) { const a = Math.atan2(-dx, -dz) + (hash(row.id, Math.round(seconds), 3) - 0.5) * 0.8; actor.goal = { x: actor.x + Math.sin(a) * 13, z: actor.z + Math.cos(a) * 13 }; actor.flees = 6; }
    if (actor.flees) actor.flees = Math.max(0, actor.flees - dt);
    // (With the hunter above them they close up into a ring, horns outward, and wait.)
    const ring = row.herd && hunted(one) && hunt(row.herd).near ? slotOf(one, actor) : null;
    if (ring !== null) { const at = middle(one, { ...row.home, herd: row.herd }), out = ringOf(one), x = at.x + Math.sin(ring) * out, z = at.z + Math.cos(ring) * out, off_ = Math.hypot(x - actor.x, z - actor.z); if (off_ > (actor.rings ? 2.5 : 0.9) && free(one, actor, x, z)) { actor.rings = false; toward = Math.atan2(x - actor.x, z - actor.z); pace = how.pace * 2.4; } else { actor.rings = true; toward = ring; } actor.goal = null; actor.rests = 3; }
    else if (how.stalks && !actor.flees) { const at = middle(one, { ...row.home, herd: row.herd }), x = at.x + row.side.x, z = at.z + row.side.z, off_ = Math.hypot(x - actor.x, z - actor.z), prey = one.prey.actors.find((each) => each.row?.herd === row.herd); if (off_ > (actor.trots ? 1.4 : 4 + 4 * hash(row.id, Math.floor(seconds / 9), 5))) { actor.trots = true; toward = Math.atan2(x - actor.x, z - actor.z); pace = Math.min(how.pace, 1.2 + off_ * 0.4); } else { actor.trots = false; if (prey) toward = Math.atan2(prey.x - actor.x, prey.z - actor.z); } actor.goal = null; }
    else if (!actor.goal && row.herd) { actor.rests -= dt; if (actor.rests <= 0) { const n = Math.round(seconds * 10), at = middle(one, { ...row.home, herd: row.herd }), x = at.x + row.side.x + (hash(row.id, n, 1) - 0.5) * how.apart * 0.7, z = at.z + row.side.z + (hash(row.id, n, 2) - 0.5) * how.apart * 0.7; if (Math.hypot(x - actor.x, z - actor.z) > actor.long && free(one, actor, x, z)) actor.goal = { x, z }; else actor.rests = 2; } }
    else if (!actor.goal && how.roams) { actor.rests -= dt; if (actor.rests <= 0) { const n = Math.round(seconds * 10), a = hash(row.id, n, 1) * 6.283, r = how.roams * Math.sqrt(hash(row.id, n, 2)); actor.goal = { x: row.x + Math.sin(a) * r, z: row.z + Math.cos(a) * r }; if (!free(one, actor, actor.goal.x, actor.goal.z)) { actor.goal = null; actor.rests = 0.5; } } }
    if (actor.goal) { const gx = actor.goal.x - actor.x, gz = actor.goal.z - actor.z; if (Math.hypot(gx, gz) < 0.6 + actor.long * 0.25) { actor.goal = null; actor.rests = 3 + 9 * hash(row.id, Math.round(seconds), 4); } else { toward = Math.atan2(gx, gz); pace = how.pace * (actor.flees ? 1.7 : 1); } }
    else if (!how.pace && d < 16) toward = Math.atan2(dx, dz);
    if (toward !== null && pace && !how.over) [toward, pace] = minds(actor, toward, pace, d);
    const off = toward === null ? 0 : short(toward - actor.turn), quick = Math.min(1.1, 0.35 + how.pace * 0.6) * (how.stalks ? 1 + Math.min(1, actor.speed) : how.herd ? 0.6 : 1), turns = Math.max(-quick, Math.min(quick, off * 1.6)); actor.turn += turns * dt; actor.speed += (pace * Math.max(0, Math.cos(off)) ** 2 - actor.speed) * ease(2.5, dt); if (actor.speed < 0.003) actor.speed = 0;
    if (actor.speed) {
      const nx = actor.x + Math.sin(actor.turn) * actor.speed * dt, nz = actor.z + Math.cos(actor.turn) * actor.speed * dt, ahead = actor.long * 0.5; if ((!free(one, actor, nx + Math.sin(actor.turn) * ahead, nz + Math.cos(actor.turn) * ahead) && free(one, actor, actor.x, actor.z)) || (!how.over && !goesOn(actor, nx + Math.sin(actor.turn) * ahead * 0.6, nz + Math.cos(actor.turn) * ahead * 0.6))) { actor.goal = null; actor.rests = 0.6; actor.speed = 0; }
      else { const to = past(nx, nz, how.over ? actor.wide * 0.8 : actor.long * 0.28, how.over);
        if (row.herd) for (const other of how.stalks ? [...one.actors, ...one.prey.actors] : one.actors) if (other !== actor && other.row) { const ax = to.x - other.x, az = to.z - other.z, far = Math.hypot(ax, az), its_ = !one.actors.includes(other), least = its_ ? (actor.long + other.long) * 0.62 : actor.long * 0.95; if (far < least && far > 1e-6) { const k = Math.min(dt * (its_ ? 5 : 0.8), least - far) / far; to.x += ax * k; to.z += az * k; } } { const px = to.x - nx, pz = to.z - nz, far = Math.hypot(px, pz), most = (1.2 + actor.speed) * dt; if (far > most) { to.x = nx + (px / far) * most; to.z = nz + (pz / far) * most; } } if (d < 90 && !how.over && Math.hypot(to.x - nx, to.z - nz) > actor.speed * dt * 0.9 + 1e-4) { actor.goal = null; actor.rests = 0.4; } const pushed = Math.abs(to.x - nx) + Math.abs(to.z - nz) > 1e-4; if ((!row.herd || free(one, actor, to.x, to.z) || !free(one, actor, actor.x, actor.z)) && (how.over || !pushed || level(to.x, to.z, actor.long) || !level(actor.x, actor.z, actor.long))) { actor.x = to.x; actor.z = to.z; } }
    }
    if (Math.hypot(actor.x - actor.on.x, actor.z - actor.on.z) > 0.5) lies(actor);
    // (It looks round at him.)
    const looks_ = d < 13 ? Math.max(-1, Math.min(1, short(Math.atan2(dx, dz) - faces(one, actor)))) : 0; actor.look += (looks_ - actor.look) * ease(2, dt);
    const { holds, on } = actor, over = how.over || 0, y = flat(actor, actor.x, actor.z) + (over ? over * (1 + 0.12 * Math.sin(seconds * 0.7 + row.id)) : 0); holds.position.set(actor.x, holds.position.y && Math.abs(holds.position.y - y) < 1 ? holds.position.y + (y - holds.position.y) * ease(8, dt) : y, actor.z);
    if (!over) tilt.setFromUnitVectors(UP, where.set(-on.sx, 1, -on.sz).normalize()); else tilt.identity(); holds.quaternion.slerp(tilt.multiply(spin.setFromAxisAngle(UP, faces(one, actor))), d < 0 ? 1 : ease(9, dt));
    const fine = d < actor.long * 7 ? 0 : d < actor.long * 28 ? 1 : 2; if (actor.fine !== fine) { actor.fine = fine; actor.mesh.geometry = actor.shade.geometry = one.it.fine[fine]; }
    if (actor.breath) actor.breath.value += dt * (actor.speed ? 1.5 : 1); if (!actor.gait) { actor.moves.value += dt * (actor.speed ? 1 : 0.6); return; } actor.late += dt; if (d > 90 && actor.late < 0.07) return;
    actor.gait.pose(actor.late, { speed: actor.speed / actor.k, turn: turns, looks: actor.look, floor: d < 60 && !over ? land.height : null }); actor.late = 0;
  };
  // Its shadow lies where the Sun throws it, in its own shape: beside its feet, or far off over the land, and paler, the higher it flies.
  const casts = (actor) => {
    const { x: sx, y: sy, z: sz } = all.toSun.value, { shade } = actor; shade.visible = Boolean(actor.row) && sy > 0.1 && night.value < 0.9; if (!shade.visible) return; const body = actor.holds.position; let { x, z } = body; for (let k = 0; k < 3; k += 1) { const high = Math.max(0, body.y - land.height(x, z)) / sy; x = body.x - sx * high; z = body.z - sz * high; }
    // (It is flat, so it lies on the slope that the land has from its feet to the end of it, and is paler where the land breaks off below it: there it would hang in the air.)
    const wide = Math.hypot(sx, sz) || 1, tall = actor.tall * (wide / sy), r = Math.max(actor.long * 0.4, tall * 0.5), a = -sx / wide, b = -sz / wide, mx = x + a * tall * 0.5, mz = z + b * tall * 0.5, at = (u, v) => land.height(mx + a * u - b * v, mz + b * u + a * v);
    const h1 = at(r, 0), h2 = at(-r, 0), w = actor.long * 0.35, h3 = at(0, w), h4 = at(0, -w), y = (h1 + h2 + h3 + h4) / 4, up = (h1 - h2) / (2 * r), side = (h3 - h4) / (2 * w), ax = up * a - side * b, az = up * b + side * a, rough = Math.max(Math.abs(at(0, 0) - y), Math.abs(h1 + h2 - 2 * y), Math.abs(at(r * 0.6, w) - y - up * r * 0.6 - side * w), Math.abs(at(r * 0.6, -w) - y - up * r * 0.6 + side * w)), { x: ox, y: oy, z: oz } = where2.setFromMatrixPosition(group.matrixWorld);
    const off_ = Math.hypot(x - him.x, z - him.z); shade.visible = off_ < 140; actor.lie.value.set(ax, az, y - ax * mx - az * mz + oy - ax * ox - az * oz, (1 - 0.85 * step(0.05, 0.16, rough / actor.long)) * (0.62 - 0.4 * step(8, 30, body.y - y)) * step(0.1, 0.24, sy) * (1 - night.value) * (1 - step(110, 140, off_)));
  };
  const shades = () => {
    let n = 0; if (!blobs) return; const room = blobs.instanceMatrix.count; for (const one of beasts) for (const actor of one.actors) if (casts(actor), actor.aloft > 0.5) continue; else if (actor.row && !(one.how.hunts && !one.how.sits) && Math.hypot(actor.x - him.x, actor.z - him.z) < 90) { const { on } = actor, w = actor.wide * (one.how.over ? 0.8 : 1.15), l = actor.deep * (one.how.over ? 0.8 : 1.15); tilt.setFromUnitVectors(UP, where.set(-on.sx, 1, -on.sz).normalize()).multiply(spin.setFromAxisAngle(UP, faces(one, actor))); blobs.setMatrixAt(n, put.compose(where.set(actor.x, flat(actor, actor.x, actor.z) + 0.04, actor.z), tilt, big.set(w, 1, l))); n += 1;
      // (And a small dark one right under each foot, so that one sees it stand.)
      if (actor.gait && !one.how.over && Math.hypot(actor.x - him.x, actor.z - him.z) < 40) { const { x: ox, z: oz } = where2.setFromMatrixPosition(group.matrixWorld); actor.holds.updateMatrixWorld(true); for (const { bone, tip, leg } of actor.gait.soles) { if (n >= room) break; const { x: wx, z: wz } = where2.copy(tip).applyMatrix4(bone.matrixWorld), x = wx - ox, z = wz - oz, wide = actor.long * 0.055 * (leg ? 1 - 0.6 * leg.high : 0.8); blobs.setMatrixAt(n, put.compose(where.set(x, land.height(x, z) + 0.05, z), tilt, big.set(wide, 1, wide * 1.3))); n += 1; } }
    }
    blobs.count = n; blobs.visible = n > 0; blobs.instanceMatrix.needsUpdate = true; blobs.material.uniforms.much.value = 0.62 * (1 - 0.7 * night.value);
  };

  // --- What stands in the way: of him, and of the animals
  const trunks = (x, z, r) => { for (let again = 0; again < 3; again += 1) { let moved = false; const push = (one, w) => { const dx = x - one.x, dz = z - one.z, d = Math.hypot(dx, dz); if (d < w + r - 1e-6 && d > 1e-9) { x = one.x + (dx / d) * (w + r); z = one.z + (dz / d) * (w + r); moved = true; } }; for (const { field, how } of plants) for (const one of open(field.round(x, z, 4 + r))) push(one, one.tall * how.trunk); if (wood) for (const one of open(wood.field.round(x, z, 2 + r))) push(one, one.tall * 0.022); if (!moved) break; } return { x, z }; };

  // An animal goes round trunks, and round stones as well if it walks.
  const past = (x, z, r, over) => { const to = trunks(x, z, r); return over || !land.stones ? to : land.stones(to.x, to.z, r); };

  const bring = async () => {
    const some = (list) => Promise.all(list.map((one) => bringThing(one).catch((error) => { console.warn("[wild]", error); return null; }))), kinds = firs ? firKinds(place) : [], [rooted, going, trees, sheet] = await Promise.all([some(its.plants.map(({ key }) => key)), some(its.beasts.map(({ key }) => key)), some(kinds.map((n) => `fir${String(n + 1).padStart(2, "0")}`)), firs ? bringFlat().catch(() => null) : null]); if (gone) return;
    for (const it of rooted) if (it) { const { name } = it, how = { ...PLANTS[name], ...its.grows?.[name] }, maw = name === "maw", stuff = wildStuff(all, it, { night, wind: how.leans, kind: maw ? "maw" : "", bark: how.bark ?? (how.crown ? 1 : 0.4), dye, glows: how.glows ?? 1, sheer: how.sheer }), one = { name, it, how, moods: new Map() }; one.sets = [14, 72, Math.min(900, Math.round(4.5e5 / (it.fine[2].index.count / 3)))].map((room, n) => { const shape = maw ? alike(it.fine[n]) : it.fine[n], set = setDown(shape, stuff, room, n < 2); if (maw) { set.state = new InstancedBufferAttribute(new Float32Array(room * 2), 2); shape.setAttribute("state", set.state); } held.push(set.mesh); group.add(set.mesh); return set; }); if (it.afar) { const set = setDown(it.afar, stuff, MOST_AFAR, false); one.sets.push(set); held.push(set.mesh); group.add(set.mesh); } held.push(stuff); plants.push(one); }
    for (const it of going) if (it) {
      const { name } = it, dyed = its.owns ? null : dye, how = BEASTS[name], { long } = its.beasts.find(({ key }) => key === name), size = it.high.clone().sub(it.low), one = { name, it, how, actors: [] }, breathes = name === "lava", skin = () => { const stuff = wildStuff(all, it, { night, kind: breathes || name === "wyvern" || name === "dragon" ? name : its.skin || "", many: false, dye: dyed, hide: how.hide }); held.push(stuff); return stuff; }, shared = it.bones && !breathes && skin();
      for (let n = 0; n < (how.herd ? how.herd * 2 : how.hunts ? 2 : POOL); n += 1) { const k = (long * (0.85 + 0.3 * hash(n, salt, 41))) / Math.max(size.x, size.y, size.z), holds = new Group(), inner = new Group(), actor = { long: k * size.z, tall: k * size.y, wide: (k * size.x) / 2, deep: (k * size.z) / 2, k, holds, row: null }; if (it.bones) { actor.gait = createGait(name, it.bones, { on: group, low: it.low.y }); const own = shared || skin(); if (breathes) { actor.breath = own.userData.moves; actor.breath.value = n * 1.7; } actor.mesh = new SkinnedMesh(it.fine[0], own); inner.add(actor.gait.root); } else { const stuff = wildStuff(all, it, { night, kind: name, many: false, dye: dyed, hide: how.hide }); held.push(stuff); actor.moves = stuff.userData.moves; actor.moves.value = n * 7; actor.mesh = new Mesh(it.fine[0], stuff); }
        { actor.lie = { value: new Vector4() }; const stuff = shadowStuff(all.toSun, actor.lie); held.push(stuff); actor.shade = it.bones ? new SkinnedMesh(it.fine[1], stuff) : new Mesh(it.fine[1], stuff); actor.shade.frustumCulled = false; actor.shade.visible = false; actor.shade.renderOrder = 1; inner.add(actor.shade); }
        inner.add(actor.mesh); inner.scale.setScalar(k); inner.position.y = how.over ? 0 : -it.low.y * k; holds.add(inner); holds.updateMatrixWorld(true); if (actor.gait) { const skeleton = new Skeleton(actor.gait.bones); actor.mesh.bind(skeleton, actor.mesh.matrixWorld); actor.shade.bind(skeleton, actor.shade.matrixWorld); held.push(skeleton); } actor.mesh.frustumCulled = false; actor.mesh.renderOrder = 6; actor.mesh.receiveShadow = true; holds.visible = false; group.add(holds); one.actors.push(actor); }
      beasts.push(one);
    }
    if (firs && sheet && trees.every(Boolean)) { const stuff = trees.map((it) => wildStuff(all, it, { night, wind: 0.012, glows: 0, dull: true })), shape = flatShape(), leaf = flatStuff(all, sheet), flat_ = setDown(shape, leaf, MOST_FLAT, false), cell = new InstancedBufferAttribute(new Float32Array(MOST_FLAT * 2), 2); shape.setAttribute("cell", cell); wood = { kinds, wide: trees.map(({ low, high }) => Math.max(high.x - low.x, high.z - low.z) / (high.y - low.y)), trees: trees.map((it, n) => ({ it, set: setDown(it.fine[0], stuff[n], 40, true) })), flat: flat_, cell }; group.add(flat_.mesh, ...wood.trees.map(({ set }) => set.mesh)); held.push(...stuff, shape, leaf, flat_.mesh, ...wood.trees.map(({ set }) => set.mesh)); }
    if (plants.some(({ name }) => SHINES[name])) for (let n = 0; n < LIGHTS; n += 1) { const light = new PointLight("#ffffff", 0, 1, 2); light.visible = false; lights.add(light); lit.push({ light, on: null, much: 0 }); }
    if (beasts.length) { const round = new CircleGeometry(1, 24); round.rotateX(-Math.PI / 2); blobs = new InstancedMesh(round, blobStuff(), its.beasts.length * POOL * 3 + 120); blobs.frustumCulled = false; blobs.count = 0; blobs.renderOrder = 2; group.add(blobs); held.push(round, blobs.material, blobs); } if (dye) held.push(dye.map);
    for (const one of beasts.filter(({ how }) => (how.hunts || how.stalks) && !beasts.some(({ name }) => name === (how.hunts || how.stalks)))) beasts.splice(beasts.indexOf(one), 1);
    placed();
  };
  const any = its.plants.length || its.beasts.length || firs > 0, comes = any ? bring().catch((error) => { console.warn("[wild]", error); }).then(() => { ready = true; }) : Promise.resolve(); if (!any) ready = true;
  return {
    group, /** The light of those that glow. Never hidden with them: everything there is drawn with something made for so many lamps and no other number (zoom/madeReady.js lampsReady). */ lights,
    /** Whether he is near enough to see any of them. */ set seen(is) { group.visible = is; if (!is) for (const { light } of lit) light.intensity = 0; },
    get ready() { return ready; }, comes, /** Whether this world has any of them. */ any: Boolean(any), its,
    /** Whose ground they stand on, counted from where he is now: { height(x, z), sea, keepOff(x, z), green(x, z) or null, seed }, as walk/strewn.js has it, and stones(x, z, r): that place moved out of the stones there. */
    from(where_) { land = { ...land, ...where_ }; if (ready) placed(); },
    /** One animal of each kind is seen while the graphics card gets everything (land/scene.js): or it would get their colours only when the first of them comes into sight, and the picture would stand still for that. */
    shown(is) { for (const { actors } of beasts) if (!actors[0].row) actors[0].holds.visible = is; },
    hole(where_) { if (where_ === hole || (where_ && hole && Math.hypot(where_.x - hole.x, where_.z - hole.z) < 0.01)) return; hole = where_; last = null; },
    ahead(x, z, ms) { if (busy && ready) { const until = performance.now() + ms; for (const one of fields()) if (!one.work(x, z, until, () => performance.now())) return; } },
    /** He is at x, z, `over` metres above the ground. `now`: everything at once. Says whether what casts a shadow has changed. */
    near(x, z, now = false, ms = 2, over = 0) {
      him.x = x; him.z = z; if (!any || !ready) return false; const rises = Math.abs(over - high) > 15 && Math.max(over, high) > 700; if (rises || over < 700) high = over; const was = busy, until = now ? Infinity : performance.now() + ms; busy = false; for (const one of fields()) if (!one.work(x, z, until, () => performance.now())) { busy = true; break; }
      if (now || !last || rises || (was && !busy) || Math.hypot(x - last.x, z - last.z) > 6) { last = { x, z }; draw(x, z); if (now) settle(); return true; } return false;
    },
    /** Time goes on: the animals go about, and the mouths snap at whoever stands at x, z. `sun`: how high the Sun stands (its way's y), where the light doesn't come from it by night. */
    moves(dt, x, z, sun = all.toSun.value.y) { night.value = 1 - step(-0.09, 0.14, sun); if (!ready || !any || !(dt > 0)) return; him.x = x; him.z = z; const t = Math.min(0.1, dt); seconds += t; looks -= t; if (looks <= 0) { looks = 0.7; settle(); } mouths(t); shine(t); for (const one of beasts) for (const actor of one.actors) if (actor.row) goes(one, actor, t); shades(); },
    /** Out of the way of the trunks, and of the animals. */
    clear(x, z, r = WIDE) { if (!ready || !any) return { x, z }; const to = trunks(x, z, r); for (const one of beasts) if (one.how.wide) for (const actor of one.actors) if (actor.row) { const dx = to.x - actor.x, dz = to.z - actor.z, d = Math.hypot(dx, dz), w = actor.long * one.how.wide + r; if (d < w && d > 1e-6) { to.x = actor.x + (dx / d) * w; to.z = actor.z + (dz / d) * w; } } return to; },
    /** Whether a place { x, y, z } is in the crown of one of them. */
    leaves({ x, y, z }) { if (!ready || !any) return false; for (const { field, how } of plants) if (how.crown) for (const one of open(field.round(x, z, 9))) if (Math.hypot(one.x - x, one.y + one.tall * how.crown[0] - y, one.z - z) < one.tall * how.crown[1] + 0.4) return true; return Boolean(wood) && open(wood.field.round(x, z, 8)).some((one) => { const up = (y - one.y) / one.tall; return up > 0.1 && up < 1.02 && Math.hypot(one.x - x, one.z - z) < one.r * (1.1 - up) + 0.4; }); },
    get beasts() { return beasts.flatMap(({ name, actors }) => actors.filter(({ row }) => row).map((actor) => ({ name, x: actor.x, y: actor.on.y, z: actor.z, turn: actor.turn, speed: actor.speed, long: actor.long }))); }, stand: (name, x, z, far = 1e9) => { const one = plants.find((each) => each.name === name) || (name === "fir" ? wood : null); return one ? open(one.field.round(x, z)).filter((row) => Math.hypot(row.x - x, row.z - z) < far) : []; },
    dispose() { gone = true; for (const one of held) one.dispose?.(); },
  };
};

/** The same round a city on foot whose land walk/scene.js draws itself: what it needs of `walk` and gives back to it, so that nobody walks through a trunk there either. `edge`: nothing stands beyond it. */
export const wildRound = (walk, { place, bars, seed }) => {
  const wild = createWild({ all: walk.all, place, bars, turn: (lamps, on, gone) => { void lampsReady(walk.renderer, walk.scene, walk.camera, lamps, on, { gone }); } }), { solid, edge } = walk; if (!wild.any) return wild;
  wild.from({ height: (x, z) => walk.ground(x, z), sea: walk.sea, seed, keepOff: (x, z) => (Math.max(Math.abs(x), Math.abs(z)) > edge - 20 ? 0 : walk.land.beside(x, z)) }); walk.scene.add(wild.group, wild.lights);
  walk.solid = () => { const its = solid(); return { ...its, clear(x, z, r, ...how) { const a = its.clear(x, z, r, ...how), b = wild.clear(a.x, a.z, r); return b.x === a.x && b.z === a.z ? a : its.clear(b.x, b.z, r, ...how); } }; }; return wild;
};
