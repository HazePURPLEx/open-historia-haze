/*! Open Historia — made worlds: one street of the Ordin in the rain © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// A trial: seventy metres of street between black towers, a tram and an armoury beside it, and the square with the tree of light it leads to. Target pictures 3 and 1 of docs/design/races/cities/ordin.md. ordin.js opens it: it brings the shapes, the wet ground, the rain, the tree and the soldiers.
import { CORNER } from "./ordinCorner.js";
import { ARMOURY, BRIDGES, SQUARE, STANDING, STREET, TRAM, TREE } from "./ordinPlan.js";

const ICE = "#e4eef6", WHITE = "#fff8ee", marks = [], lights = [], put = (shape, x, z, turn = 0, y = 0) => { const k = /^ordin(block|over|foot)/.test(shape) ? (put.many = (put.many || 0) + 1) : 0, back = k ? 0.03 + 0.011 * (k % 7) : 0; marks.push({ shape, at: [x + Math.cos(turn) * back, z + Math.sin(turn) * back], y: y - 0.0131 * ((k * 5) % 13), turn, wide: k ? 1.003 + 0.0011 * (k % 4) : 1, tall: 1 }); }, light = (x, y, z, strong, long = 0, hue = ICE) => lights.push([x, y, z, hue, strong, long]), SOUTH = -Math.PI / 2, NORTH = Math.PI / 2, mid = (STREET.west + STREET.east) / 2;
// (Neighbours never stand in quite the same plane: two walls in one plane flicker.)
// The two walls of the street, as far as one sees in the rain.
for (let k = 0, z = 0; z > STREET.sight + 6; z -= 12, k += 1) { put(`ordinover${(k * 5 + 2) % 6}`, STREET.east + 5, z); put(`ordinblock${(k * 7 + 1) % 6}`, STREET.west - 5, z, Math.PI); put("ordinfoot", STREET.west - 0.20, z, Math.PI); if (!CORNER.brow.includes(z)) put("ordinbrow", STREET.east, z); }
// (The first seven bays, their counter, the roof edge over them and the wall before them are the corner made in full detail: ordinCorner.js.)
put("ordincorner", STREET.east, 0); put("ordinpier4", STREET.east, -52); for (let z = 0; z > -620; z -= 12) { put("ordintrack", TRAM.x, z); put("ordinedge", STREET.kerb, z); }
light(STREET.kerb + 0.5, 0.9, -100, 1.0, 212);
// The armoury: three bays of rifles, then one with a suit of armour. Its window lights the street.
/** Where a body stands in the window: [x, z, how high over its floor]. */
export const SUITS = []; for (let k = 0, z = ARMOURY.z0 - ARMOURY.bay / 2; z > ARMOURY.z1; z -= ARMOURY.bay, k += 1) { const suit = k % 4 === 1 || k % 4 === 2; const close = k < CORNER.bays; if (!close) put(`ordinbay${suit ? 1 : 0}`, STREET.east, z); if (close ? [1, 5, 6].includes(k) : suit) SUITS.push([STREET.east + (close ? 0.64 : 1.06), z, close ? 0.176 : 0.222]); }
light(STREET.east + 0.4, 3.0, (ARMOURY.z0 + ARMOURY.z1) / 2, 3.4, ARMOURY.z0 - ARMOURY.z1, WHITE); light(STREET.east - 0.8, 4.4, (ARMOURY.z0 + ARMOURY.z1) / 2, 1.5, ARMOURY.z0 - ARMOURY.z1, WHITE);
// The tram, its nose to the south, where one comes from.
for (let k = 0; k < TRAM.cars; k += 1) put(k ? "ordincar" : "ordintram", TRAM.x, TRAM.z - k * TRAM.car);
light(TRAM.x, 2.5, TRAM.z - (TRAM.car * TRAM.cars) / 2, 3.2, TRAM.car * TRAM.cars, WHITE); for (let k = 0; k < TRAM.cars; k += 1) for (const d of TRAM.doors) light(STREET.kerb + 0.3, 2.2, TRAM.z - k * TRAM.car - d, 2.0, 1.6, WHITE);
// (Beyond it the walls stand back, and one sees the towers behind one another.)
for (let k = 0, z = STREET.sight - 12; z > -560; z -= 21, k += 1) { const out = STREET.back + 4 * (k % 3), far = STREET.back + 4 * ((k + 1) % 3); put(`ordinblock${(k * 5 + 3) % 6}`, STREET.east + out, z); put(`ordinblock${(k * 7 + 2) % 6}`, STREET.west - far, z, Math.PI); if (z > -200) { put("ordinfoot", STREET.east + out, z); put("ordinfoot", STREET.west - far, z, Math.PI); light(STREET.east + out - 0.8, 4.2, z, 0.9, 10); light(STREET.west - far + 0.8, 4.2, z, 0.9, 10); } }
for (const [k, [z, y]] of BRIDGES.entries()) put(`ordinbridge${k}`, mid, z, 0, y); put("ordinbar", (STREET.kerb + STREET.east) / 2, STREET.north - 0.4);
// (And at its end, where it goes into the haze, the heart of the city: towers before towers, each row a little fainter.)
for (const [k, [x, z, wide, tall]] of [[-34, -470, 17, 120], [30, -500, 15, 150], [-9, -600, 13, 190], [17, -640, 12, 235], [-52, -620, 20, 165], [54, -650, 21, 180], [-27, -760, 15, 300], [3, -800, 17, 255], [39, -790, 16, 330], [-70, -800, 22, 250], [84, -820, 24, 270], [-44, -960, 18, 400], [20, -980, 20, 460], [66, -980, 20, 380], [-12, -1000, 16, 340]].entries()) marks.push({ shape: `ordinmono${(k * 3 + 1) % 4}`, at: [x, z], y: -2, turn: (k % 3) * 0.3 - 0.3, wide, tall: tall + 2 });
// The square: galleries on three sides, walls over them, the slab in its middle.
const { x: X, z0, z1, gallery: G } = SQUARE; for (let z = z0 + 4; z < z1; z += 8) { put("ordingallery", G, z); put("ordingallery", -G, z, Math.PI); light(G + 4.5, 5.6, z, 1.5); light(-G - 4.5, 5.6, z, 1.5); } for (let x = -24; x <= 24; x += 8) { put("ordingallery", x, z1, NORTH); light(x, 5.6, z1 + 4.5, 1.5); }
for (let k = 0, z = z0 + 6; z < z1 + 10; z += 12, k += 1) { put(`ordinblock${(k * 5 + 1) % 6}`, G + 7, z); put(`ordinblock${(k * 5 + 4) % 6}`, -G - 7, z, Math.PI); } for (const [k, x] of [-36, -25, 25, 36].entries()) put(`ordinblock${(k * 5 + 3) % 6}`, x, z1 + 7, NORTH); for (let k = 0, z = z1 + 30; z < 420; z += 22, k += 1) { put(`ordinblock${(k * 5 + 1) % 6}`, 22 + 4 * (k % 2), z); put(`ordinblock${(k * 7 + 4) % 6}`, -22 - 4 * ((k + 1) % 2), z, Math.PI); }
// (Either side of the street's mouth.)
for (const [k, x] of [STREET.east + 6, STREET.east + 18, STREET.east + 30, STREET.west - 6, STREET.west - 18, STREET.west - 30].entries()) { /* (The first stands on the armoury. The towers stand back as far as those of the street.) */ put(`ordin${k ? "block" : "over"}${(k * 5 + 2) % 6}`, x + Math.sign(x) * 5.97, z0 + 0.9, SOUTH); put("ordinfoot", x, z0 + 0.8, SOUTH); light(x, 4.2, z0 + 1.6, 0.9, 1); }
put("ordinslab", TREE.x, TREE.z); light(TREE.x, 5.4, TREE.z, 4.5, 9, WHITE); for (const a of [0, 1, 2, 3, 4, 5]) light(TREE.x + Math.sin(a * 1.047) * 12, 5, TREE.z + Math.cos(a * 1.047) * 10, 1.9, 0, WHITE);

// (Whoever stands on the ground is walked round: ordinFolk.js.)
for (const [, x, z, , up] of STANDING) if (up < 0.1) put("ordinstand", x, z);

// Rain from a sky without a hole in it. Nothing shines through: what light there is comes from all over, and from the city below.
const cloud = (low, high) => `vec3 hangs(vec3 c,vec3 w){float y=max(w.y,0.);vec2 g=w.xz/(y+.22);vec4 a=texture2D(grain,g*.045+seconds*.0011),b=texture2D(grain,g*.13-seconds*.0017);float k=a.r*.65+b.g*.35;return mix(c,mix(${low},${high},smoothstep(.34,.68,k)),smoothstep(.02,.30,y)*.85);}`;
const lane = (along, more) => ({ shape: "ordincarrier", along, every: 15, speed: 5, ends: 40, half: 2, ...more });
const sky = {
  lamps: 0.55, glow: [1, 1, 1], teal: [0, 0, 0], top: "#98a2aa", rim: "#ccd3d8", warm: "#000000", fall: 2.6, far: 470, deep: 900, light: { colour: "#c6d6e2", strong: 2.4, from: [68, 200] }, suns: [{ from: [68, 200], colour: "#000000", wide: 0.0001 }], shade: ["#8fa2b0", "#5c6770", 6.5], clouds: null, hangs: cloud("vec3(.36,.39,.415)", "vec3(.70,.74,.77)"), film: { bright: 1.0, shine: 0.09 }, below: "#0b0f13",
};
export default {
  name: "A street of the Ordin", seed: 88, base: -14, skins: ["stone", "rock", "gravel", "slate"], land: [{ shape: "rolling", high: 0.6, wide: 300 }], ground: [{ colours: ["#0d1013", "#14181c"], wide: 60 }], grows: [], sky,
  dyes: { leaf: ["#15181b", "#3b4147"], bark: ["#15181b", "#3b4147"], shell: ["#8c939a", "#3b4147", "#aab2b9"], stone: ["#3b4147", "#8c939a"], metal: ["#3b4147", "#8c939a"], glass: ["#0e151b"], lamp: [ICE], tile: ["#15181b", "#3b4147"], wood: ["#3b4147", "#8c939a"], accent: [ICE], fan: ["#3b4147", "#8c939a"], soil: ["#0d1013"], pool: ["#0d1013"] },
  dusk: { lamps: 0.95, top: "#1d2226", rim: "#66717a", shade: ["#5d6971", "#20262b", 0.95], light: { colour: "#b4c0c9", strong: 0.6, dim: 0.9, from: [68, 200] }, hangs: cloud("vec3(.036,.042,.048)", "vec3(.135,.155,.172)"), far: 420, film: { bright: 1.0, shine: 0.11 } },
  night: { lamps: 1, top: "#0a0c0f", rim: "#272e35", shade: ["#253541", "#10161b", 0.6], light: { colour: "#86a4ba", strong: 0.3, dim: 0.8, from: [68, 200] }, hangs: cloud("vec3(.005,.008,.011)", "vec3(.030,.040,.049)"), far: 400, film: { bright: 1.05, shine: 0.12 } },
  lights: { all: lights, over: [-44, -200, 44, 100], byDay: true }, sheets: [{ at: 0 }],
  city: {
    foot: -2, reach: 1500, low: 70, every: 84, fill: 0.5, least: 30, far: 1500, marks, floors: [], places: [],
    districts: [["north", 0, -760, 420, 210], ["west", -520, -260, 340, 120], ["east", 540, -180, 340, 130], ["south", 0, 480, 360, 120]].map(([name, x, z, wide, high]) => ({ name, at: [x, z], wide, high, shapes: [0, 1, 2, 3].map((k) => [`ordinmono${k}`, 5 + k]) })),
    free: [{ along: [[mid, 420], [mid, -430]], wide: 64 }, { at: [0, 46], r: 66 }],
    ways: [
      { wide: STREET.east - STREET.kerb, paved: true, square: true, along: [[(STREET.east + STREET.kerb) / 2, 0, z0 + 4], [(STREET.east + STREET.kerb) / 2, 0, -30], [(STREET.east + STREET.kerb) / 2, 0, STREET.north]] }, { wide: X * 2, paved: true, square: true, along: [[0, 0, z0], [0, 0, (z0 + z1) / 2], [0, 0, z1 + 5]] },
      { wide: 3.6, paved: true, square: true, along: [[TRAM.x, 0, TRAM.z + 0.4], [TRAM.x, 0, TRAM.z - 20], [TRAM.x, 0, TRAM.z - TRAM.cars * TRAM.car + 0.1]] }, ...Array.from({ length: TRAM.cars }, (_, k) => TRAM.doors.map((d) => ({ wide: 2.9, paved: true, square: true, along: [[TRAM.x, 0, TRAM.z - k * TRAM.car - d], [TRAM.x + 2, 0, TRAM.z - k * TRAM.car - d], [TRAM.x + 4, 0, TRAM.z - k * TRAM.car - d]] }))).flat(),
    ],
lanes: [lane([[-13, 33, 420], [-13, 33, 260], [-13, 33, 120], [-13, 32, 46], [-9, 28, 8], [-1.2, 25, -36], [-1.2, 25, -90], [-1.2, 25, -250], [-1.2, 25, -560]]), lane([[4, 52, -560], [4, 52, -250], [4, 50, -90], [5, 46, -30], [10, 38, 10], [13, 33, 46], [13, 33, 120], [13, 33, 260], [13, 33, 420]])],
  },
};
