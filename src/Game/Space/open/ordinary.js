/*! Open Historia — the land of every ordinary world, and what stands on it © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// Most worlds round other stars have no theme of their own (runtime/space/age/worldThemes.js). What such a world looks like comes from the kind it is (world/worldTypes.js) and from its own name: its kind says which shapes of land and
// which things can be there, its name which of them are, how large and how close together. So it is the same each time he comes back, nothing of it is kept, and two of one kind still differ. All of it takes the colours the world is painted with. Pure.
import { sameDice } from "../../../runtime/space/age/galaxyShape.js";
import { homeWorlds } from "../../../runtime/space/age/homes.js";
import { landsOn } from "../../../runtime/space/age/lands.js";
import { seedOf } from "../../../runtime/space/age/madeGround.js";
import { themeOf } from "../../../runtime/space/age/worldThemes.js";
import { placeAt } from "../../../runtime/space/places.js";
import { typeOf } from "../world/worldTypes.js";
import { LAYERS } from "./canyons.js";
import { marksOf } from "./landforms.js";

const span = (dice, [from, to]) => from + (to - from) * dice();
// The shapes of land: how far apart and how high or deep, in metres, from and to. The first ones are cut as in canyons.js, dunes.js and `tables` of height.js, those under `forms` in landforms.js.
const LAND = Object.freeze({
  canyons: { canyons: { apart: [3000, 6400], deep: [130, 300] } }, ravines: { canyons: { apart: [1500, 2600], deep: [60, 120] } }, dunes: { dunes: { apart: [380, 760], high: [40, 100] } }, low: { dunes: { apart: [240, 420], high: [10, 24] } },
  tables: { tables: { apart: [900, 2200], high: [120, 330] } }, pillars: { tables: { apart: [300, 560], high: [60, 150] } }, hills: {},
  blades: { forms: { blades: { apart: [230, 420], tall: [80, 170] } } }, slates: { forms: { blades: { apart: [120, 260], tall: [40, 95] } } }, ridges: { forms: { ridges: { apart: [480, 900], tall: [30, 64] } } }, cracks: { forms: { cracks: { apart: [34, 70], deep: [18, 34] } } },
  pan: { forms: { pan: { hills: [0, 0] } } }, saltHills: { forms: { pan: { hills: [50, 120] } } }, flows: { forms: { flows: { tall: [9, 19] } } }, cones: { forms: { cones: { apart: [5200, 8200], tall: [420, 760] } } }, hornitos: { forms: { cones: { apart: [2600, 3800], tall: [170, 300] } } },
  valleys: { forms: { valleys: { apart: [2600, 4600], tall: [150, 330] } } }, tors: { forms: { tors: { apart: [90, 170], tall: [9, 26] } } }, bays: { forms: { bays: { apart: [2200, 3600], stacks: [30, 60], high: [30, 70] } } }, stacks: { forms: { bays: { apart: [1900, 3000], stacks: [60, 130], high: [70, 150] } } },
});
// By the name of its kind: `land`: what it may have (one of each list); `things`: what may stand there, by the keys of walk/scatter.js (a list: one of them).
const KIND = Object.freeze({
  "red desert": { land: [["dunes", "tables"], ["dunes", "pillars"], ["tables"], ["canyons"]], things: ["mesa", "sandstone"] },
  "yellow sands": { land: [["dunes"], ["dunes", "tables"], ["dunes", "pillars"]], things: ["sandstone", "mesa"] },
  "layered canyons": { land: [["canyons"], ["canyons", "pillars"], ["ravines", "tables"]], things: ["mesa", "sandstone"] },
  "copper hills": { land: [["pillars"], ["tables"], ["ravines"]], things: ["sandstone", "darkrock"] },
  "salt flats": { land: [["pan"], ["saltHills"]], things: ["salt"] },
  "black basalt": { land: [["flows", "cones", "slates"], ["flows", "slates"], ["flows", "hornitos", "slates"]], things: ["darkrock", "spires"] },
  "iron plains": { land: [["flows", "slates"], ["hornitos", "slates"], ["slates", "tors"]], things: ["darkrock", "mesa"] },
  "half dark, half bright": { land: [["ravines"], ["slates"], ["canyons"]], things: ["darkrock", "sandstone"] },
  "grey-blue slate": { land: [["slates"], ["slates", "ravines"]], things: ["darkrock", "mesa"] },
  "cratered plains": { land: [["hills"], ["hills", "tors"]], things: ["darkrock", "sandstone"] },
  "blue glaciers": { land: [["blades", "cracks"], ["ridges", "cracks"], ["blades", "ridges"]], things: ["icefall", "crystals"] },
  snowball: { land: [["ridges"], ["ridges", "blades"]], things: ["icefall", "crystals"] },
  "cracked shell": { land: [["ravines"], ["ridges", "cracks"]], things: ["icefall", "crystals"] },
  "frozen plains": { land: [["ridges"], ["blades"]], things: ["icefall", "sandstone"] },
  "dirty ice": { land: [["blades"], ["ridges", "cracks"]], things: ["darkrock", "icefall"] },
  "rivers of fire": { land: [["flows", "cones"], ["flows", "hornitos"]], things: ["spires", "darkrock"] },
  "a black crust": { land: [["flows", "hornitos"], ["flows"]], things: ["spires", "darkrock"] },
  sulphur: { land: [["flows", "hornitos"], ["flows", "cones"]], things: ["salt", "spires"] },
  // (The home of the Liss, which has no theme: a low green coast on warm shallow water.)
  "the home of the Liss": { land: [["bays"]], things: [["tcrown", "tshell", "tshelf"], "sandstone"] },
  "half melted": { land: [["flows", "cones"], ["flows"]], things: ["spires", "darkrock"] },
});
// (One whose kind isn't in the list, like the exotic ones: by what it is at all.)
const ELSE = Object.freeze({ rock: KIND["cratered plains"], lava: KIND["a black crust"], ice: KIND["blue glaciers"], sea: { land: [["stacks"], ["bays"], ["stacks", "tors"]], things: ["darkrock", "sandstone"] }, green: { land: [["valleys", "tors"], ["valleys"], ["valleys", "tors"]], things: [["tcrown", "tshell", "tshelf"], "darkrock"] } });
// How much of the made hills is kept beside each, and whether there are no small craters there.
const CALM = Object.freeze({ blades: 0.3, slates: 0.3, ridges: 0.25, cracks: 0.3, pan: 0.1, saltHills: 0.1, flows: 0.2, cones: 0.2, hornitos: 0.25, valleys: 0.55, tors: 0.6, bays: 0.6, stacks: 0.6 });

const light = (hex) => [1, 3, 5].map((at) => (parseInt(hex.slice(at, at + 2), 16) / 255) ** 2.2), mix = (a, b, t) => a.map((v, n) => v + (b[n] - v) * t), times = (a, k) => a.map((v) => v * k);
/** The layers of its rock (canyons.js LAYERS), in the colours it is painted with: low ground, middle, high, and patches. */
const layersOf = (paint, dice) => { const [low, mid, high, patch] = paint.map(light), pale = Math.floor(dice() * 9), dark = (pale + 2 + Math.floor(dice() * 5)) % 9; return LAYERS.map(([thick, soft], n) => { const t = dice(), hard = n === pale ? mix(mid, high, 0.75) : n === dark ? mix(low, patch, 0.6) : mix(mix(low, mid, 0.55 + 0.45 * t), high, 0.22 * dice()); return [thick, soft, times(mix(hard, low, 0.35), 0.72), times(hard, 0.95)]; }); };
// The one colour of its stones, round 1.
const toneOf = ([low, mid]) => { const c = mix(light(low), light(mid), 0.4), all = c[0] * 0.35 + c[1] * 0.5 + c[2] * 0.15; return c.map((v) => v / Math.max(1e-3, all)); };
// The homes of other peoples whose land is made here as well, by the look they have from space (world/exotic.js HOME_LOOKS). The others have a theme, or are as they were.
// `paint`: the colours of its rock and stones, where those it has from space are the ones of its sea.
const HOMES = Object.freeze({ "p:r165-3:3": { home: "liss", kind: "the home of the Liss", paint: ["#8f8468", "#aca184", "#d8d2b0", "#5a8a5c"] } });
let homes = null; const kept = new Map();
/** What an ordinary world is like, or null for one with a look of its own, somebody's home, a giant's moon and those round our Sun: { key, marks: its landing places (landforms.js), layers, tables, canyons, dunes, forms: how its land is shaped (open/height.js), ice, embers, salt: the colours of its ground where that is of ice (glacier.js), of lava (embers.js) or of salt (saltpan.js), or null, stony: what its loose stones are of (walk/outdoors.js), things: [{ name, much, big }] (walk/scatter.js), strews({ lng, lat }): a number of its own for each place he comes down at, so that the same rocks don't lie there in the same spots on every world }. */
export const ordinaryOf = (place) => {
  if (kept.has(place)) return kept.get(place); const one = placeAt(place); homes ||= new Set(homeWorlds()); let its = null;
  if (one?.star && one.kind && one.kind !== "giant" && !one.moonship && place.startsWith("p:") && !themeOf(place) && (!homes.has(place) || HOMES[place])) {
    const its_ = HOMES[place], type = its_ || typeOf(one), kind = KIND[its_?.kind || type.name] || ELSE[one.kind], dice = sameDice(seedOf(`${place}/land`)), shapes = kind.land[Math.floor(dice() * kind.land.length)], land = {}; if (!kind || !type.paint) return null;
    const drawn = (numbers) => Object.fromEntries(Object.entries(numbers).map(([key, range]) => [key, Math.round(span(dice, range))]));
    for (const shape of shapes) for (const [name, its] of Object.entries(LAND[shape])) if (name === "forms") { land.forms ||= {}; for (const [form, numbers] of Object.entries(its)) land.forms[form] = drawn(numbers); } else land[name] = drawn(its);
    const marks = marksOf(landsOn(place), landsOn(place).map(() => dice()));
    if (land.forms) Object.assign(land.forms, { calm: Math.min(...shapes.map((shape) => CALM[shape] ?? 1)), smooth: !land.forms.tors || one.kind === "green" || one.kind === "sea", hot: one.kind === "lava", ice: one.kind === "ice", marks });
    const things = kind.things.map((name, n) => ({ name: Array.isArray(name) ? name[Math.floor(dice() * name.length)] : name, much: (n ? 0.45 : 1) * span(dice, [0.55, 1.15]), big: span(dice, [0.8, 1.35]) })); if (dice() < 0.35) things.reverse();
    its = Object.freeze({ key: place, marks, layers: layersOf(type.paint, dice), ...land, ice: one.kind === "ice" ? type.paint.map(light) : null, embers: land.forms?.flows || (land.forms?.cones && one.kind !== "ice") ? type.paint.map(light) : null, salt: land.forms?.pan ? type.paint.map(light) : null, stony: one.kind === "ice" ? { bog: { ice: true } } : one.kind === "green" ? null : { rock: toneOf(type.paint) }, things, strews: ({ lng, lat }) => 1 + (seedOf(`${place}/${lng.toFixed(2)}/${lat.toFixed(2)}`) & 0xffff) });
  }
  if (kept.size > 400) kept.clear(); kept.set(place, its); return its;
};
/** What a world looks like (world/worldLook.js), with the land of an ordinary one put in, for the ground he flies over and walks on: `own` says that it goes on wherever he comes down, `marks` where that is: no cliff lies right there. */
export const withLand = (look, place) => { const its = ordinaryOf(place); return its ? { ...look, tables: its.tables || null, canyons: its.canyons || null, dunes: its.dunes || null, forms: its.forms || null, marks: its.marks, own: true } : look; };
