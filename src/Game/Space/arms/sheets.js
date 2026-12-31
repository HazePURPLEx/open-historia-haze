/*! Open Historia — a sheet for each weapon: how it alone sounds, kicks, flashes, breaks walls and wounds © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// The owner, 31 December 2026, asked for dozens and dozens of weapons that each feel like themselves. Here every look of runtime/carriedArms.js has a row. What a row leaves out is as its kind has it (feel.js FEEL, and EDGE for blades), so a new
// weapon can be a row with nothing in it, and is made its own one word at a time. What each word means stands in feel.js.
// Only looks and sounds: a row changes no harm, speed or reach (those are ARMS in runtime/carriedArms.js, by kind). A test says so when a weapon has no row, a word is unknown or a sound is missing.
//   `sound`: the shot in public/audio/arms it is heard by (scripts/space-age/sound/arms.py SHOTS, BEAMS); `pitch`: how much higher (over 1) or deeper it is played.
import { EDGE, FEEL } from "./feel.js";

export const SHEETS = Object.freeze({
  pistol: {
    plain: {},
    calibrator: { sound: "calibrator", back: 0.80, up: 1.9, stiff: 380, damp: 27, flash: { big: 0.15, light: 30 }, wall: { hole: 0.075, chips: 5 } },
    hazard: { sound: "hazard", back: 1.15, up: 2.6, roll: 1.9, damp: 17, flash: { big: 0.21, light: 38 }, smokes: 0.15, wall: { hole: 0.095, chips: 9, dust: 1.8 }, hard: 0.55 },
    abyss: { sound: "abyss", back: 1.3, up: 2.7, stiff: 250, damp: 19, view: [0.22, 0.10, 0.28], wide: 0.7, flash: { big: 0.25, light: 48, reach: 19 }, smokes: 0.1, wall: { hole: 0.12, chips: 11, big: 0.046, dust: 1.9, crater: 0.44 }, hard: 0.75, wound: 0.09, scorch: true },
  },
  shotgun: {
    plain: {},
    compact: { sound: "compact", back: 1.9, up: 2.2, stiff: 260, flash: { big: 0.29, light: 70 }, wall: { chips: 3, dust: 0.6 } },
    field: { sound: "field", back: 2.4, up: 1.9, stiff: 210, damp: 18, view: [0.40, 0.14, 0.48], flash: { big: 0.36, light: 84 }, wall: { hole: 0.08, big: 0.055, crater: 0.58 }, hard: 0.48 },
    forge: { sound: "forge", back: 2.7, up: 2.3, stiff: 180, damp: 16, view: [0.46, 0.18, 0.56], wide: 1.5, flash: { big: 0.44, light: 105, reach: 28 }, smokes: 0.05, wall: { hole: 0.085, big: 0.06, dust: 1, crater: 0.64 }, hard: 0.55, scorch: true, throws: 5 },
  },
  rifle: {
    plain: {},
    patrol: { sound: "patrol", back: 1.25, up: 1.0, stiff: 330, damp: 23, flash: { big: 0.22 } },
    warden: { sound: "warden", back: 1.45, up: 1.15, flash: { big: 0.25, light: 50 }, wall: { hole: 0.105, chips: 9 }, hard: 0.8 },
    reef: { sound: "reef", back: 0.85, up: 0.7, roll: 0.5, damp: 25, view: [0.12, 0.06, 0.16], flash: { big: 0.16, light: 26 }, smokes: 0.8, wall: { hole: 0.07, chips: 5, big: 0.030, dust: 0.9, crater: 0.34 }, hard: 0.6, wound: 0.06 },
    bellows: { sound: "bellows", back: 1.8, up: 1.45, stiff: 230, damp: 18, view: [0.27, 0.13, 0.36], wide: 0.9, flash: { big: 0.31, light: 62, reach: 23 }, smokes: 0.25, wall: { hole: 0.13, chips: 11, big: 0.052, dust: 2.2, crater: 0.52 }, hard: 0.95, wound: 0.09, scorch: true },
    lintel: { sound: "lintel", back: 1.7, up: 0.85, roll: 0.6, stiff: 250, flash: { big: 0.26 }, wall: { hole: 0.12, chips: 12, big: 0.050, dust: 2.1, crater: 0.50 }, hard: 0.95 },
    broker: { sound: "broker", back: 1.1, up: 1.15, stiff: 340, damp: 22, flash: { big: 0.20, light: 42 }, wall: { hole: 0.085, chips: 7 }, hard: 0.65 },
    salvage: { sound: "salvage", back: 1.6, up: 1.3, yaw: 0.9, roll: 1.6, damp: 16, wanders: 0.5, flash: { big: 0.27, light: 54 }, smokes: 0.3, wall: { chips: 10, dust: 2.1 } },
    moon: { sound: "moon", back: 1.2, up: 0.9, damp: 24, flash: { big: 0.21, light: 40 }, smokes: 0.8, wall: { hole: 0.095, chips: 7, dust: 1.2 }, hard: 0.8, scorch: true },
  },
  long: {
    plain: {},
    longreach: { sound: "longreach", back: 2.35, up: 2.0, stiff: 220, damp: 20, flash: { big: 0.34, light: 90 } },
    willow: { sound: "willow", back: 2.1, up: 2.3, damp: 16, flash: { big: 0.28, light: 72 }, wall: { hole: 0.14, chips: 17, big: 0.075, dust: 2.6, crater: 0.58 } },
    rose: { sound: "rose", back: 2.2, up: 1.8, flash: { big: 0.33, light: 88 }, wall: { hole: 0.15, chips: 18 }, scorch: true },
  },
  coil: {
    plain: {},
    railgun: { sound: "railgun", back: 1.9, up: 1.4, flash: { big: 0.30, light: 95 }, wall: { hole: 0.13, chips: 16, crater: 0.55 } },
    quantum: { sound: "quantum", back: 1.4, up: 1.1, stiff: 280, flash: { big: 0.24, light: 78 }, wall: { chips: 10, melts: 0.21 } },
    undertow: { sound: "undertow", back: 2.1, up: 1.2, stiff: 190, damp: 17, view: [0.32, 0.12, 0.42], flash: { big: 0.29, light: 80 }, wall: { chips: 17, big: 0.07, dust: 2.6, crater: 0.60 }, hard: 1.3 },
    current: { sound: "current", back: 1.2, up: 1.0, damp: 24, view: [0.20, 0.08, 0.26], flash: { big: 0.21, light: 66 }, wall: { hole: 0.10, chips: 9, dust: 1.4, crater: 0.42, melts: 0.14 }, hard: 0.95 },
    slab: { sound: "slab", back: 2.4, up: 1.3, roll: 0.6, stiff: 190, damp: 19, view: [0.36, 0.10, 0.44], wide: 1.5, flash: { big: 0.30, light: 90 }, wall: { hole: 0.15, chips: 20, big: 0.075, dust: 3, crater: 0.66 }, hard: 1.4 },
    wheel: { sound: "wheel", back: 1.55, up: 1.5, roll: 1.7, stiff: 260, flash: { big: 0.25, light: 80 } },
    ash: { sound: "ash", back: 1.8, up: 1.5, flash: { big: 0.31, light: 92 }, smokes: 0.05, wall: { chips: 15, dust: 2.8, melts: 0.20 }, wound: 0.09 },
  },
  beam: {
    plain: {},
    pulse: { sound: "pulse", flash: { big: 0.13, light: 10 }, wall: { melts: 0.13 } },
    storm: { sound: "storm", flash: { big: 0.15, light: 12 }, wall: { melts: 0.15, seam: 0.050 } },
    crucible: { sound: "crucible", flash: { big: 0.17, light: 14 }, smokes: 0.2, wall: { melts: 0.19, seam: 0.066 }, wound: 0.042 },
    tempest: { sound: "tempest", flash: { big: 0.16, light: 15 }, wall: { melts: 0.12, seam: 0.034 } },
    tide: { sound: "tide", flash: { big: 0.11, light: 8 }, smokes: 0.8, wall: { melts: 0.10, seam: 0.032 }, wound: 0.027 },
    furnace: { sound: "furnace", flash: { big: 0.19, light: 16 }, smokes: 0.1, wall: { melts: 0.21, seam: 0.074 }, wound: 0.046 },
    lantern: { sound: "lantern", flash: { big: 0.10, light: 9 }, wall: { melts: 0.11, seam: 0.036 } },
    wing: { sound: "wing", flash: { big: 0.10, light: 8 }, smokes: 0.8, wall: { melts: 0.10, seam: 0.030 }, wound: 0.027 },
  },
  launcher: { plain: {} },
  nuke: { plain: {} },
  blade: {
    plain: {},
    knife: { pitch: 1.28, slash: [0.26, 0.030], bites: [0.09, 0.16, 0.26], wound: 0.042 },
    laser: {},
    rift: { pitch: 1.05, slash: [0.54, 0.038] },
    rune: { pitch: 0.86, slash: [0.60, 0.050], bites: [0.17, 0.28, 0.48], wound: 0.062 },
    winged: { pitch: 1.12, slash: [0.52, 0.034], bites: [0.12, 0.20, 0.36] },
    jade: { pitch: 0.90, slash: [0.48, 0.050], bites: [0.16, 0.24, 0.46] },
    wave: { pitch: 1.08, slash: [0.58, 0.036] },
    thorned: { pitch: 0.82, slash: [0.56, 0.062], bites: [0.18, 0.30, 0.52], wound: 0.070 },
    prism: { pitch: 1.18, slash: [0.50, 0.032], bites: [0.11, 0.20, 0.34], wound: 0.048 },
    gilded: { pitch: 0.94, slash: [0.52, 0.046] },
    sabre: { pitch: 1.0, slash: [0.60, 0.040], bites: [0.13, 0.28, 0.40] },
  },
});

const own = (all, key) => (Object.hasOwn(all, key ?? "") ? all[key] : null);
/** A row laid over what its kind has. `flash`, `wall` and `blast` are laid over word by word. */
const laid = (base, row) => { const all = { ...base }; for (const [word, value] of Object.entries(row || {})) all[word] = value && typeof value === "object" && !Array.isArray(value) ? Object.freeze({ ...base[word], ...value }) : value; return Object.freeze(all); };
const made = new Map(), once = (key, make) => { if (!made.has(key)) made.set(key, make()); return made.get(key); };
/** How a weapon feels: its kind, and over it its own row. null where its kind has no feel of its own. */
export const feelOf = (kind, look = "") => { const base = own(FEEL, kind); if (!base) return null; const row = own(own(SHEETS, kind) || {}, look); return row ? once(`${kind} ${look}`, () => laid(base, row)) : base; };
/** How a blade cuts. */
export const edgeOf = (look = "") => { const base = own(EDGE, look) || EDGE.steel, row = own(SHEETS.blade, look); return row ? once(`blade ${look}`, () => laid(base, row)) : base; };
