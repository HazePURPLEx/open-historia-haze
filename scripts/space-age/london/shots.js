/*! Open Historia — London: the pictures shoot.mjs takes © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
const away = Math.PI;
import { selvesOf } from "../../../src/Game/Space/london/selves.js";
export const BURSTS = [
  { at: [-190, 190, -560], hue: "#ff9326", tip: "#fff0c8", born: -.2, many: 520, fast: 170, tail: 1.5, wide: .55, life: 4.2, drop: 1.6 },
  { at: [40, 130, -520], hue: "#ff2438", tip: "#ffd9d2", born: .7, many: 420, fast: 120, tail: .7, wide: .5 },
  { at: [-60, 245, -640], hue: "#cfdcff", tip: "#ffffff", born: 1.1, many: 460, fast: 150, tail: .6, wide: .5 },
  { at: [150, 215, -600], hue: "#2a86ff", tip: "#d8ecff", born: .8, many: 420, fast: 130, tail: .7, wide: .5 },
  { at: [-330, 150, -600], hue: "#35d67a", tip: "#e2ffe9", born: .9, many: 340, fast: 105, tail: .6, wide: .5 },
  { at: [-20, 70, -470], hue: "#ffc46a", tip: "#ffffff", born: 1.75, many: 180, fast: 95, tail: .5, wide: .4, flat: 1.3, kind: "small" },
];
export const FIRES = [{ way: [-.18, .22, -.95], hue: [.62, .36, .15] }, { way: [.12, .20, -.96], hue: [.40, .10, .10] }, { way: [.0, .3, -.94], hue: [.18, .20, .27] }];
// Who is on the bridge: [drawn, name, x, z, turn, arms, over, its colour, more].
const LAUGH = { smile: 1, open: .5, wide: .45, cheek: .9, narrow: .4, browUp: .3, blinkL: .34, blinkR: .34 }, SHOUT = { smile: .9, open: .72, wide: .6, cheek: .8, browUp: .5, blinkL: .16, blinkR: .16 }, SMILE = { smile: 1, open: .3, cheek: .6, narrow: .2, browUp: .2 }, JOY = { smile: 1, open: .8, wide: .7, cheek: 1, narrow: .4, browUp: .5, blinkL: .3, blinkR: .3 }, CHEER = { smile: 1, open: .33, wide: .2, lift: .8, cheek: 1, narrow: .5, browUp: .2, blinkL: .12, blinkR: .12 }, WORRIED = { browIn: 1, browUp: .4, blinkL: .1, blinkR: .1, down: .3, open: .12 }, KISS = { blinkL: 1, blinkR: 1, round: .35, press: .2, smile: .15 };
const P = (drawn, name, x, z, turn, arms, over, colour, { face = LAUGH, wear, colours, age = 28, ...more } = {}) => ({ drawn, name, x, z, turn, arms, age, luck: more.luck ?? (((x * 7.3 + z * 3.1) % 1) + 1) % 1, face, wear: { over, onepiece: "none", top: "jumper", bottom: "jeans", shoes: "boots", ...wear }, colours: { over: colour, shoes: "black", bottom: "indigo", ...colours }, ...more });
export const CROWD = [
  // Three friends arm in arm, turned from the rail to one another: she holds a sparkler, he shouts, the third laughs at the sky.
  P("her", "Sofia Marchetti", .92, -14.72, -.05, ["spark", "behind"], "coat", "red", { wear: { top: "turtleneck", shoes: "longboots" }, colours: { top: "black", bottom: "black", shoes: "black" }, hair: "bob", face: LAUGH, head: [14, 10, 8], tilt: 4, swing: [.05, .02, .03] }),
  P("him", "Luke Brannigan", .30, -14.80, .35, ["over", "fist"], "leather", "brown", { colours: { top: "grey" }, face: SHOUT, head: [18, 12, -6], tilt: -3 }),
  P("her", "Ella Whitcombe", -.30, -14.62, .55, ["behind", "toast"], "leather", "black", { wear: { shoes: "ankleboots" }, colours: { top: "red", bottom: "black" }, hair: "ponytail", face: LAUGH, head: [-10, 16, 10], swing: [-.08, .04, .02] }),
  // One in the middle of a jump.
  P("him", "Kofi Mensah", -1.35, -13.75, 1.05, ["high", "fist"], "bomber", "olive", { wear: { top: "hoodie", shoes: "trainers", hat: "beanie" }, colours: { top: "grey", hat: "mustard" }, face: JOY, jump: .34, head: [10, 14, 0] }),
  // Two who kiss at the rail.
  P("him", "Daniel Osei", -1.42, -15.18, 1.42, ["waist", "waist"], "coat", "navy", { wear: { top: "turtleneck", bottom: "trousers", shoes: "smart" }, colours: { top: "charcoal", bottom: "charcoal" }, face: KISS, head: [0, -14, 14], bends: 5 }),
  P("her", "Mei Lin Chu", -1.07, -15.15, -1.72, ["neck", "neck"], "coat", "wine", { hair: "straight", face: KISS, head: [0, 16, 12], bends: 3 }),
  // The bottle, and who gets wet.
  P("him", "Marek Nowak", -2.55, -14.75, 1.25, ["bottle", "bottle"], "leather", "black", { wear: { top: "hoodie" }, colours: { top: "grey" }, face: SHOUT, head: [0, 6, 0], lean: -4 }),
  P("her", "Chloe Barnes", -2.75, -13.95, 2.0, ["mouth", "high"], "coat", "grey", { hair: "wavy", face: LAUGH, head: [-14, 8, -8], swing: [.07, .03, -.03], lean: -5 }),
  P("her", "Priya Nair", -2.15, -15.3, Math.PI + .2, ["hangs", "sky"], "coat", "camel", { wear: { scarf: "wound" }, colours: { scarf: "wine", shoes: "brown" }, hair: "wavy", face: SHOUT, head: [10, 16, 0], swing: [.05, .02, .02] }),
  P("him", "Tom Ashworth", -3.0, -15.3, Math.PI - .25, ["over", "shaft"], "coat", "charcoal", { umbrella: { colour: "#101114", lean: [.05, .30] }, colours: { top: "navy", bottom: "black" }, face: SMILE, head: [0, 14, 0] }),
  P("her", "Amara Bello", -3.55, -15.25, Math.PI + .3, ["over", "phone"], "coat", "mustard", { hair: "bun", face: LAUGH, head: [8, 14, 6] }),
  P("him", "Yusuf Demir", -3.5, -14.2, 1.5, ["wide", "wide"], "bomber", "black", { wear: { top: "hoodie", shoes: "trainers" }, colours: { top: "charcoal" }, face: SHOUT, head: [8, 10, 6] }),
  P("him", "Ravi Chandra", -4.3, -14.75, 1.1, ["fist", "cup"], "bomber", "wine", { wear: { shoes: "trainers" }, colours: { top: "cream" }, face: SHOUT }),
  P("her", "Hannah Lowe", -4.55, -15.3, Math.PI - .1, ["high", "high"], "coat", "forest", { hair: "ponytail", face: SHOUT, head: [0, 16, 0], swing: [.06, .03, .03] }),
  P("him", "Oliver Pryce", -5.3, -15.2, Math.PI + .2, ["over", "phone"], "coat", "grey", { wear: { top: "shirt", scarf: "loose" }, colours: { scarf: "red" }, face: LAUGH, head: [0, 14, 0] }),
  P("her", "Ines Duarte", -5.9, -15.15, Math.PI - .3, ["shaft", "over"], "coat", "navy", { umbrella: { colour: "#7c1519", lean: [-.06, .28] }, face: SMILE, hair: "bob" }),
  P("him", "Ben Hartley", -5.2, -13.9, .9, ["hangs", "toast"], "coat", "camel", { face: LAUGH, head: [10, 6, 0] }),
  P("her", "Zoe Kim", -6.0, -14.1, 1.3, ["fist", "fist"], "leather", "brown", { hair: "straight", face: SHOUT, jump: .22, swing: [.0, .10, .0] }),
  P("him", "Sam Oyelaran", -7.0, -14.9, 1.2, ["high", "over"], "coat", "charcoal", { face: SHOUT }),
  P("her", "Freya Lund", -7.6, -15.2, Math.PI + .1, ["hangs", "phone"], "coat", "red", { wear: { hat: "beanie" }, colours: { hat: "cream" }, hair: "wavy", face: LAUGH }),
  P("him", "Jack Doyle", -8.7, -14.8, 1.5, ["fist", "fist"], "bomber", "navy", { face: SHOUT }),
  P("her", "Nadia Haddad", -9.6, -15.1, Math.PI, ["shaft", "hangs"], "coat", "oat", { umbrella: { colour: "#27456b", lean: [0, .28] }, face: SMILE }),
  // To the right of the gap: two close together, one of them films.
  P("her", "Grace Okafor", 3.72, -15.22, Math.PI - .12, ["over", "phone"], "coat", "forest", { wear: { hat: "beanie", scarf: "wound" }, colours: { hat: "cream", scarf: "cream" }, hair: "wavy", face: LAUGH, head: [-4, 14, -4], swing: [-.05, .02, .03] }),
  P("him", "Leo Whitaker", 4.24, -15.12, Math.PI + .25, ["hangs", "over"], "leather", "black", { wear: { top: "hoodie" }, colours: { top: "grey" }, face: LAUGH, head: [-22, 6, 8], tilt: 4 }),
];
export const ME = { drawn: "him", name: "The one who came alone", age: 20, x: 0, z: -12.75, turn: away, luck: .4, wear: { over: "coat", top: "jumper", bottom: "jeans", shoes: "boots", onepiece: "none", hat: "none", glasses: "none" }, colours: { over: "charcoal", top: "black", bottom: "black", shoes: "black" }, skin: "fair" };
const HERE = { me: { ...ME, x: 3.2, z: -12.5, turn: -2.654 }, bursts: BURSTS, show: 2.1, fires: FIRES, glow: .016 }, FULL = { ...HERE, place: "bridge", rows: CROWD }, FEW = { ...HERE, place: "few", rows: CROWD.slice(0, 4) }, NONE = { ...HERE, place: "none", rows: [] };
// Who is out on Kingsland Road at ten to midnight. (turn 0 comes towards him; `walks`: how fast, and where in the step.)
export const OUT = [
  // A couple under one umbrella: he holds it between them.
  P("her", "Mei Lin Chu", 8.42, -24.05, .06, ["hangs", "behind"], "coat", "wine", { walks: { speed: 1.25, step: .18 }, hair: "straight", face: LAUGH, head: [24, 2, 4] }),
  P("him", "Daniel Osei", 7.86, -24.0, .02, ["shaft", "hangs"], "coat", "navy", { umbrella: { colour: "#7c1519", lean: [.16, -.02] }, walks: { speed: 1.25, step: .66 }, wear: { top: "turtleneck", bottom: "trousers", shoes: "smart" }, colours: { top: "charcoal", bottom: "charcoal" }, face: LAUGH, head: [-22, 2, 0] }),
  // By the travel agent's: they sing.
  P("him", "Marek Nowak", 9.75, -29.4, .50, ["over", "fist"], "leather", "black", { wear: { top: "hoodie", glasses: "none" }, colours: { top: "grey" }, face: CHEER, head: [-19, 1, -5], party: "#1f8a5a" }),
  P("her", "Priya Nair", 10.42, -29.75, .05, ["cup", "over"], "coat", "camel", { wear: { scarf: "wound" }, colours: { scarf: "wine", shoes: "brown" }, hair: "wavy", face: { ...CHEER, browUp: .5, narrow: .3 }, head: [-8, 0, 7], party: "#c22a5a" }),
  P("her", "Ella Whitcombe", 11.05, -29.3, -.52, ["spark", "toast"], "leather", "black", { wear: { shoes: "ankleboots" }, colours: { top: "red", bottom: "black" }, hair: "ponytail", face: CHEER, head: [10, 0, 9] }),
  // Five in a row come up the road arm in arm.
  P("him", "Luke Brannigan", 3.9, -29.6, .10, ["over", "high"], "bomber", "olive", { wear: { top: "hoodie", shoes: "trainers" }, colours: { top: "grey" }, walks: { speed: 1.0, step: .1 }, face: SHOUT, head: [10, 10, 0], party: "#d9a21c" }),
  P("her", "Sofia Marchetti", 4.55, -29.5, .06, ["over", "over"], "coat", "red", { colours: { top: "black", bottom: "black" }, walks: { speed: 1.0, step: .55 }, hair: "bob", face: LAUGH, head: [-8, 12, 6] }),
  P("him", "Kofi Mensah", 5.2, -29.55, .02, ["over", "over"], "coat", "charcoal", { wear: { hat: "beanie" }, colours: { top: "cream", hat: "mustard" }, walks: { speed: 1.0, step: .2 }, face: SHOUT, head: [6, 16, 0] }),
  P("her", "Chloe Barnes", 5.85, -29.5, -.04, ["spark", "over"], "coat", "cream", { walks: { speed: 1.0, step: .7 }, hair: "wavy", face: LAUGH, head: [-10, 8, -4], party: "#2a62b8" }),
  // At the barber's: a sparkler each; somebody films them.
  P("him", "Yusuf Demir", 11.0, -36.3, -.5, ["spark", "wide"], "bomber", "black", { wear: { top: "hoodie", shoes: "trainers" }, colours: { top: "charcoal" }, face: SHOUT, head: [8, 10, 6] }),
  P("her", "Amara Bello", 10.3, -36.8, .3, ["wide", "spark"], "coat", "mustard", { hair: "bun", face: LAUGH, head: [-8, 12, 6], party: "#c2241c" }),
  P("him", "Oliver Pryce", 9.5, -34.9, 2.5, ["hangs", "phone"], "coat", "grey", { wear: { top: "shirt", scarf: "loose" }, colours: { scarf: "red" }, face: LAUGH }),
  // Outside the cafe bar over the road, and outside the cafe he passes first.
  P("her", "Hannah Lowe", -10.6, -20.6, 1.2, ["toast", "hangs"], "coat", "forest", { hair: "ponytail", face: LAUGH, party: "#d9a21c" }), P("him", "Ben Hartley", -9.8, -21.2, .5, ["cup", "over"], "coat", "camel", { face: LAUGH }), P("her", "Zoe Kim", -10.2, -22.1, .3, ["fist", "cup"], "leather", "brown", { hair: "straight", face: SHOUT, party: "#1f8a5a" }),
  P("him", "Ravi Chandra", 10.9, -9.2, -.9, ["cup", "over"], "bomber", "wine", { wear: { shoes: "trainers" }, colours: { top: "cream" }, face: SHOUT, party: "#2a62b8" }), P("her", "Freya Lund", 10.4, -10.0, -.2, ["over", "toast"], "coat", "red", { wear: { hat: "beanie" }, colours: { hat: "cream" }, hair: "wavy", face: LAUGH }), P("him", "Jack Doyle", 9.7, -9.6, .7, ["hangs", "fist"], "bomber", "navy", { face: SHOUT }),
  // And those who are on their way.
  P("him", "Tom Ashworth", 7.9, -38.5, Math.PI, ["hangs", "shaft"], "coat", "charcoal", { umbrella: { colour: "#1f3f7a", lean: [0, .05] }, walks: { speed: 1.4, step: .4 }, colours: { top: "navy", bottom: "black" }, face: SMILE }),
  P("her", "Ines Duarte", -9.8, -31.5, .1, ["hangs", "shaft"], "coat", "navy", { umbrella: { colour: "#a81c1c", lean: [.05, .05] }, walks: { speed: 1.2, step: .3 }, hair: "bob", face: LAUGH }),
  P("him", "Leo Whitaker", 8.7, -46.0, .05, ["over", "hangs"], "leather", "black", { wear: { top: "hoodie" }, colours: { top: "grey" }, walks: { speed: 1.15, step: .1 }, face: LAUGH }), P("her", "Grace Okafor", 9.3, -46.0, 0, ["hangs", "over"], "coat", "forest", { wear: { hat: "beanie", scarf: "wound" }, colours: { hat: "cream", scarf: "cream" }, walks: { speed: 1.15, step: .6 }, hair: "wavy", face: LAUGH }),
  // He who asks whether one is all right.
  P("him", "Alan Reid", 9.0, -47.2, .05, ["shaft", "hangs"], "coat", "brown", { asks: true, umbrella: { colour: "#2b3a2e", lean: [.12, -.02] }, age: 58, wear: { top: "shirt", bottom: "trousers", shoes: "smart", scarf: "loose" }, colours: { top: "white", bottom: "charcoal", scarf: "grey" }, wet: .2, face: WORRIED, head: [0, 0, 0] }),
];
export const DRIVES = [{ kind: "cab", at: [1.9, -36.5], turn: Math.PI / 2 }, { kind: "bus", at: [-3.5, -44], turn: -Math.PI / 2 }, { kind: "hatch", colour: "#8b9096", at: [-3.4, -28.5], turn: -Math.PI / 2 }, { kind: "cab", at: [-3.4, -58], turn: -Math.PI / 2 }, { kind: "saloon", colour: "#1c2a44", at: [2.0, -47], turn: Math.PI / 2 }, { kind: "van", colour: "#d8d8d4", at: [2.0, -58], turn: Math.PI / 2 }];
const STREET = { place: "street", bursts: [], show: 2, seconds: 12, rows: OUT, drives: DRIVES }, EMPTY = { ...STREET, place: "empty street", rows: [] };
export const BELOW = [
  P("her", "Sofia Marchetti", -1.5, -15.2, .5, ["spark", "over"], "coat", "red", { colours: { bottom: "black" }, hair: "bob", face: LAUGH, party: "#d9a21c" }), P("him", "Luke Brannigan", -.8, -15.5, -.1, ["over", "spark"], "leather", "brown", { face: SHOUT }), P("her", "Ella Whitcombe", -.1, -15.2, -.6, ["hangs", "spark"], "coat", "cream", { hair: "ponytail", face: LAUGH, party: "#c22a5a" }),
  P("him", "Tom Ashworth", 2.6, -13.6, -1.3, ["hangs", "shaft"], "coat", "charcoal", { umbrella: { colour: "#a81c1c", lean: [0, .06] }, walks: { speed: 1.3, step: .2 } }), P("her", "Amara Bello", 3.2, -14.2, -1.3, ["hangs", "hangs"], "coat", "mustard", { walks: { speed: 1.3, step: .7 }, hair: "bun", face: LAUGH }), P("him", "Yusuf Demir", -3.6, -18.4, 1.2, ["wide", "fist"], "bomber", "olive", { face: SHOUT }), P("her", "Hannah Lowe", -3.0, -18.9, .6, ["toast", "over"], "coat", "forest", { hair: "ponytail", face: LAUGH, party: "#2a62b8" }),
];
const FLAT = { place: "flat", bursts: [], show: 2, seconds: 12, rows: BELOW };
export const CHARGED = { ...HERE.me, other: "lifts", reach: [-.02, .10, .74], palm: 60 };
// The three he has been and he himself stand between him and the rail (selves.js).
export const HERE_HE_IS = [2.35, -13.62], SELVES = selvesOf(ME, { x: HERE_HE_IS[0], z: HERE_HE_IS[1] });
const WIDE = { eye: "mine", to: [-14, 3.6, -45], fov: 62 }, HAND = { eye: "mine", at: "ring", fov: 30 };
export const SHOTS = {
  alone: { ...NONE, ...WIDE }, rail: { ...NONE, me: null, eye: [1.7, 1.42, -15.1], to: [.2, .98, -16.05], fov: 40 }, hand: { ...NONE, ...HAND },
  spark: { ...NONE, me: CHARGED, place: "spark", eye: "mine", to: [-2.2, .9, -19], fov: 72, charge: [3, 1] }, lightning: { ...FULL, me: CHARGED, place: "lightning", eye: "mine", to: [-2.6, 1.0, -19], fov: 72, charge: [3, 1] },
  selves: { ...NONE, place: "selves", me: null, rows: SELVES.slice(0, 3), eye: [2.35, 1.74, -13.62], to: [2.35, 1.42, -16], fov: 66 }, three: { ...FULL, place: "three", rows: [...CROWD, ...SELVES.slice(0, 3)], eye: [2.35, 1.74, -13.62], to: [2.35, 1.42, -16], fov: 66 },
  paragon: { ...NONE, place: "selves", me: null, rows: SELVES.slice(0, 3), eye: [2.35, 1.74, -13.62], to: [HERE_HE_IS[0] + 1.0, 1.70, HERE_HE_IS[1] - 1.42], fov: 17 },
  warlord: { ...NONE, place: "selves", me: null, rows: SELVES.slice(0, 3), eye: [2.35, 1.74, -13.62], to: [2.35, 1.35, -15.12], fov: 40 },
  self: { ...FULL, place: "selves-self", rows: [...CROWD, ...SELVES.map((row) => (row.kind === "warlord" ? { ...row, x: row.x - .44, z: row.z - .22, rests: 1 } : row.kind === "self" ? { ...row, says: 1 } : row))], eye: [2.35, 1.74, -13.62], to: [2.35, 1.50, -16], fov: 66 },
  himself: { ...NONE, place: "selves-self", rows: [...SELVES.map((row) => (row.kind === "warlord" ? { ...row, x: row.x - .44, z: row.z - .22, rests: 1 } : row.kind === "self" ? { ...row, says: 1 } : row))], eye: [2.35, 1.74, -13.62], to: [2.35, 1.50, -16], fov: 66 },
  picture: { ...STREET, eye: [10.15, 1.70, -26.75], to: [10.42, 1.46, -29.45], fov: 38 },
  asks: { ...STREET, rows: OUT.map((row) => (row.asks ? { ...row, z: -43.6, turn: .16, head: [14, 0, 0] } : row)), place: "asks street", eye: [9.75, 1.70, -41.5], to: [9.0, 1.52, -43.6], fov: 50 },
  few: { ...FEW, ...WIDE }, friends: { ...FEW, eye: [1.5, 1.66, -12.9], to: [.2, 1.45, -14.8], fov: 44 },
  frozen: { ...FULL, ...WIDE }, party: { ...FULL, eye: [1.0, 1.70, -12.6], to: [-1.0, 1.45, -14.8], fov: 50 }, along: { ...FULL, eye: [-1.9, 1.74, -11.6], to: [-7, 1.45, -15.0], fov: 46 }, coat: { ...FULL, eye: [1.15, 1.52, -13.75], to: [.55, 1.30, -14.75], fov: 34 }, ring: { ...FULL, ...HAND },
  walk: { ...STREET, eye: [9.2, 1.75, -17.4], to: [8.0, 2.45, -42], fov: 62 }, across: { ...STREET, eye: [8.6, 1.85, -12], to: [-12, 2.8, -24], fov: 58 }, glass: { ...EMPTY, eye: [11.30, 1.52, -44.15], to: [12.75, .98, -44.55], fov: 64 }, fruit: { ...EMPTY, eye: [9.9, 1.8, -23.6], to: [12.2, 1.25, -26.6], fov: 55 },
  room: { ...FLAT, eye: [.55, 1.60, -.75], to: [-.28, 1.12, -4.4], fov: 66 }, table: { ...FLAT, eye: [.10, 1.22, -3.62], to: [-.06, .84, -4.22], fov: 50 }, robot: { ...FLAT, eye: [.06, 1.06, -3.90], to: [-.10, .93, -4.24], fov: 42 },
  kettle: { ...FLAT, eye: [-1.02, 1.34, -2.50], to: [-1.62, 1.0, -2.66], fov: 48 }, bed: { ...FLAT, eye: [-.35, 1.60, -1.5], to: [1.5, .70, -3.1], fov: 60 }, door: { ...FLAT, eye: [.75, 1.60, -3.3], to: [-.75, .95, 0], fov: 58 }, window: { ...FLAT, eye: [-.05, 1.58, -4.12], to: [.05, 1.15, -7], fov: 62 },
  // The photograph on the flat's worktop, taken in daylight: prints.py puts it on its sheet (mum.jpg).
  mum: { place: "mum", bursts: BURSTS, show: 0, portrait: "#8fa08a", me: null, rows: [P("her", "Ella Whitcombe", 0, -12, .12, ["hangs", "hangs"], "none", "navy", { age: 54, skin: "fair", hair: "bob", face: { ...SMILE, open: .2 }, wear: { top: "jumper" }, colours: { top: "wine" }, head: [4, 2, 6], colour: "grey" })], eye: [.05, 1.62, -10.75], to: [.02, 1.585, -12], fov: 21 },
};
