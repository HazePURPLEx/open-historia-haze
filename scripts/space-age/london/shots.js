/*! Open Historia — London: the pictures shoot.mjs takes © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
const away = Math.PI;
export const BURSTS = [
  { at: [-190, 190, -560], hue: "#ff9326", tip: "#fff0c8", born: -.2, many: 520, fast: 170, tail: 1.5, wide: .55, life: 4.2, drop: 1.6 },
  { at: [40, 130, -520], hue: "#ff2438", tip: "#ffd9d2", born: .7, many: 420, fast: 120, tail: .7, wide: .5 },
  { at: [-60, 245, -640], hue: "#cfdcff", tip: "#ffffff", born: 1.1, many: 460, fast: 150, tail: .6, wide: .5 },
  { at: [150, 215, -600], hue: "#2a86ff", tip: "#d8ecff", born: .8, many: 420, fast: 130, tail: .7, wide: .5 },
  { at: [-330, 150, -600], hue: "#35d67a", tip: "#e2ffe9", born: .9, many: 340, fast: 105, tail: .6, wide: .5 },
  { at: [-20, 70, -470], hue: "#ffc46a", tip: "#ffffff", born: 1.75, many: 180, fast: 95, tail: .5, wide: .4, flat: 1.3, kind: "small" },
];
const FIRES = [{ way: [-.18, .22, -.95], hue: [.62, .36, .15] }, { way: [.12, .20, -.96], hue: [.40, .10, .10] }, { way: [.0, .3, -.94], hue: [.18, .20, .27] }];
const P = (drawn, name, x, z, turn, does, over, colour, more = {}) => ({ drawn, name, x, z, turn, does, age: more.age ?? 28, side: more.side, hair: more.hair, luck: more.luck ?? ((x * 7.3 + z * 3.1) % 1 + 1) % 1, umbrella: more.umbrella, face: { smile: .8, open: .25, ...more.face }, wear: { over, onepiece: "none", ...more.wear }, colours: { over: colour, ...more.colours } });
const W = (top, bottom, shoes, more = {}) => ({ top, bottom, shoes, ...more });
export const CROWD = [
  // The nearest three: one who points, one with an umbrella, one who cheers.
  P("her", "Priya Nair", -.75, -15.1, away + .45, "points", "coat", "camel", { side: 1, wear: W("jumper", "jeans", "boots", { scarf: "wound" }), colours: { top: "cream", bottom: "indigo", scarf: "wine", shoes: "brown" }, hair: "wavy" }),
  P("him", "Tom Ashworth", -1.5, -14.85, away + .9, "holds", "coat", "charcoal", { side: 1, umbrella: { colour: "#101114", lean: [.05, .34] }, wear: W("jumper", "jeans", "boots"), colours: { top: "navy", bottom: "black", shoes: "brown" } }),
  P("him", "Kofi Mensah", -2.7, -14.2, 1.05, "cheer", "bomber", "olive", { wear: W("hoodie", "jeans", "trainers", { hat: "beanie" }), colours: { top: "grey", bottom: "indigo", hat: "mustard" }, face: { open: .7 } }),
  P("her", "Sofia Marchetti", 1.35, -14.95, -.55, "sparkler", "coat", "red", { side: 0, wear: W("turtleneck", "jeans", "longboots"), colours: { top: "black", bottom: "black", shoes: "black" }, hair: "bob", face: { open: .25, smile: 1, squint: .3 } }),
  P("him", "Luke Brannigan", -4.05, -14.9, 1.35, "bottle", "leather", "brown", { wear: W("jumper", "jeans", "boots"), colours: { top: "grey", bottom: "indigo" }, face: { open: .8 } }),
  P("her", "Ella Whitcombe", -5.6, -15.2, -.9, "covers", "leather", "black", { wear: W("jumper", "jeans", "ankleboots"), colours: { top: "red", bottom: "black" }, hair: "ponytail", face: { open: .7, browUp: .6 } }),
  P("him", "Daniel Osei", -6.6, -15.0, 1.5, "round", "coat", "navy", { wear: W("turtleneck", "trousers", "smart"), colours: { top: "charcoal", bottom: "charcoal" }, face: { blinkL: 1, blinkR: 1, open: 0 } }),
  P("her", "Mei Lin Chu", -6.24, -15.0, -1.64, "neck", "coat", "wine", { wear: W("jumper", "jeans", "boots"), hair: "straight", face: { blinkL: 1, blinkR: 1, open: 0 } }),
  P("her", "Amara Bello", -7.7, -15.3, away - .2, "holds", "coat", "mustard", { side: 1, umbrella: { colour: "#7c1519", lean: [-.08, .30] }, wear: W("jumper", "jeans", "boots") }),
  P("him", "Yusuf Demir", -8.5, -15.3, away, "films", "bomber", "black", { wear: W("hoodie", "jeans", "trainers"), colours: { top: "charcoal" } }),
  P("him", "Oliver Pryce", -9.5, -14.8, away + .6, "cheer", "coat", "grey", { wear: W("shirt", "jeans", "boots", { scarf: "loose" }), colours: { scarf: "red" } }),
  // At the right edge, and behind the others.
  P("her", "Grace Okafor", 3.62, -15.25, away - .15, "films", "coat", "forest", { wear: W("jumper", "jeans", "boots", { hat: "beanie", scarf: "wound" }), colours: { hat: "cream", scarf: "cream", bottom: "indigo" }, hair: "wavy" }),
  P("him", "Marek Nowak", 4.25, -15.1, away + .55, "arm", "leather", "black", { side: 0, wear: W("hoodie", "jeans", "boots"), colours: { top: "grey", bottom: "indigo" } }),
  P("her", "Chloe Barnes", -4.4, -13.3, away - .5, "holds", "coat", "navy", { side: 1, umbrella: { colour: "#27456b", lean: [.06, .32] }, wear: W("jumper", "jeans", "boots"), hair: "wavy" }),
  P("him", "Ravi Chandra", -5.9, -13.0, 1.2, "one", "bomber", "wine", { side: 1, wear: W("jumper", "jeans", "trainers"), colours: { top: "cream" }, face: { open: .7 } }),
  P("her", "Hannah Lowe", -10.6, -15.3, away - .5, "one", "coat", "cream", { side: 1, wear: W("jumper", "jeans", "boots"), hair: "bun" }),
];
export const ME = { drawn: "him", name: "The one who came alone", age: 20, x: 0, z: -12.75, turn: away, luck: .4, wear: { over: "coat", top: "jumper", bottom: "jeans", shoes: "boots", onepiece: "none", hat: "none", glasses: "none" }, colours: { over: "charcoal", top: "black", bottom: "black", shoes: "black" }, skin: "light" };
const FULL = { place: "bridge", rows: CROWD, me: { ...ME, x: 3.2, z: -12.5, turn: -2.654 }, bursts: BURSTS, show: 2.1, fires: FIRES, glow: .03 };
const FEW = { place: "few", rows: [CROWD[0], CROWD[3], CROWD[4]], me: { ...ME, x: 3.2, z: -12.5, turn: -2.654 }, bursts: BURSTS, show: 2.1, fires: FIRES, glow: .03 };
export const SHOTS = {
  empty: { place: "empty", rows: [], bursts: BURSTS, eye: [0, 1.78, -10.9], to: [-1.2, 2.6, -40], show: 2.1, fires: FIRES },
  few: { ...FEW, eye: "mine", to: [-14, 3.2, -45], fov: 60 },
  rail: { ...FEW, eye: [1.2, 1.62, -15.2], to: [-.4, 1.05, -16.1], fov: 45 },
  coat: { ...FEW, eye: [-1.0, 1.75, -14.55], to: [-1.75, 1.45, -15.3], fov: 45 },
  spark: { ...FEW, eye: [1.0, 1.72, -13.4], to: [1.25, 1.55, -14.95], fov: 50 },
  bottle: { ...FEW, eye: [-2.4, 1.7, -13.6], to: [-3.6, 1.7, -14.9], fov: 50 },
  drops: { ...FEW, eye: [1.4, 1.7, -14.0], to: [-3, 2.0, -20], fov: 26 },
  ring: { ...FEW, eye: "mine", at: "ring", fov: 34 },
  paving: { ...FEW, eye: [.6, 1.2, -13.0], to: [-1.6, .1, -14.9], fov: 50 },
  frozen: { ...FULL, eye: "mine", to: [-14, 3.6, -45], fov: 62 },
  spray: { ...FULL, eye: [-2.6, 1.72, -13.2], to: [-3.75, 1.72, -14.9], fov: 46 },
  faces: { ...FULL, eye: [.1, 1.72, -13.9], to: [1.35, 1.56, -14.95], fov: 38 },
  hand: { ...FULL, eye: "mine", at: "ring", fov: 30 },
};
