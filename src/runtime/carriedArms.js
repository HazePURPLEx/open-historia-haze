/*! Open Historia — the weapons among his things © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// A weapon is a thing of his like any other (character.js possessions, belongings.js): bought, given, sold, carried or left at home. Which kind it is is said on
// it and never read from its name: item { …, arm: one of ARMS }. Whatever is with him, worn, in a hand, a holster, a pocket or a bag, can be used where he walks; what
// is at home can't. They never run out of rounds (the owner, 28 Dec 2026: no limits). Pure.
const arm = (id, name, says, holds, more) => Object.freeze({ id, name, says, holds, ...more });
// `harm`: each hit, of the 100 a hunter of the hive has. `every`: seconds from one shot to the next. `wide`: how far off a shot may go from the hip and aimed, in degrees.
// `kick`: how far it throws his aim up. `holds` and `reload`: how many go in and the seconds that takes (one shell at a time with `each`), for whoever presses R; it is never needed. `flies`: what it shoots takes its time, so many metres a second, and `bursts` where it lands: so many metres round it everybody is hit, less the further off. `zoom`: how many times nearer when he aims. `swings`: it is not fired but swung, and hits everybody within so many degrees before him, as far as `reach`.
export const ARMS = Object.freeze({
  pistol: arm("pistol", "Pistol", "Small, quick, in a holster.", 17, { harm: 34, many: 1, every: 0.14, wide: [1.5, 0.12], kick: 1.5, reload: 1.6, zoom: 1.25, reach: 200, puts: "holster" }),
  shotgun: arm("shotgun", "Shotgun", "Nine balls a shot. Best up close.", 7, { harm: 15, many: 9, every: 0.85, wide: [2.6, 1.9], kick: 4.2, reload: 0.55, each: true, zoom: 1.2, reach: 70 }),
  rifle: arm("rifle", "Rifle", "Keeps firing while you hold the button.", 30, { harm: 32, many: 1, every: 0.08, auto: true, wide: [1.9, 0.14], kick: 0.62, reload: 2.1, zoom: 1.45, reach: 500 }),
  long: arm("long", "Long rifle", "One shot, very far, through a scope.", 5, { harm: 260, many: 1, every: 1.45, wide: [4.5, 0], kick: 3.4, reload: 2.7, zoom: 7, reach: 1500, scope: true }),
  coil: arm("coil", "Coil rifle", "Magnets throw a steel dart through everything in its way.", 12, { harm: 170, many: 1, every: 0.85, wide: [1.4, 0], kick: 1.7, reload: 2.2, zoom: 2, reach: 1500, charge: 0.28, through: true }),
  beam: arm("beam", "Beam rifle", "Burns whatever you hold it on.", 100, { harm: 240, many: 1, every: 0, wide: [0, 0], kick: 0, zoom: 1.6, reach: 800, burns: true }),
  launcher: arm("launcher", "Rocket launcher", "One rocket at a time. It hits everyone near where it bursts.", 1, { harm: 300, many: 1, every: 2.4, wide: [0.8, 0], kick: 2.6, zoom: 1.6, reach: 1200, flies: 110, bursts: 6 }),
  nuke: arm("nuke", "Nuclear launcher", "A small nuclear warhead. Nobody within 20 metres of it lives, unless a wall stands between.", 1, { harm: 2200, many: 1, every: 3.6, wide: [0.8, 0], kick: 2.8, zoom: 1.4, reach: 1200, flies: 62, bursts: 21 }),
  blade: arm("blade", "Sword", "One sweep hits everyone in front of you.", 1, { harm: 100, many: 1, every: 0.55, auto: true, wide: [0, 0], kick: 0, zoom: 1, reach: 2.5, swings: 110 }),
});
/** Weapons there is only one of. They are in no shop, no list one picks from and nobody's hands: how one comes by them is the owner's to say. `worlds`: it is made for what hangs in the sky (Game/Space/made/ends/); what it meets on the ground it hits like any other. */
export const UNIQUE = Object.freeze({
  breaker: arm("breaker", "World breaker", "Aim it at a moon. There is no moon afterwards.", 1, { harm: 2200, many: 1, every: 7, wide: [0.4, 0], kick: 7, zoom: 2.6, reach: 1500, charge: 4, worlds: true }),
});
// Which weapon of its kind it is: how it looks in the hand, and what it does (OWN below). The first is what one without a word on it has, and what the armoury sells. The models: Game/Space/arms/models.js and made.js;
// "plain" is our own make. `open`: whether he can choose it for any weapon of its kind: those that people make. The others belong to somebody else (CARRIED_BY), and he has one only if it came to him that way.
const look = (id, name, open = false) => Object.freeze({ id, name, open }), PLAIN = look("plain", "Plain", true);
export const ARM_LOOKS = Object.freeze({
  pistol: Object.freeze([look("calibrator", "White and orange, with a screen", true), look("hazard", "Rusty, patched with tape", true), PLAIN, look("abyss", "Black iron thorns and an eye of fire")]),
  shotgun: Object.freeze([look("compact", "White and grey", true), PLAIN, look("field", "Olive green"), look("forge", "Black iron and fire")]),
  rifle: Object.freeze([look("patrol", "Dark grey", true), look("warden", "Light grey", true), PLAIN, look("reef", "Pearl"), look("bellows", "Black iron and fire"), look("lintel", "Bare metal"), look("broker", "Brass and blue enamel"), look("salvage", "Rust, yellow paint and three barrels"), look("moon", "Black thorns and a violet moon")]),
  long: Object.freeze([look("longreach", "White and steel", true), PLAIN, look("willow", "Wood and leaves"), look("rose", "Silver vines and a violet rose")]),
  coil: Object.freeze([look("railgun", "Steel plates and blue light", true), PLAIN, look("quantum", "Dark steel and green tanks"), look("undertow", "Dark glass and violet light"), look("current", "Pearl"), look("slab", "Bare metal"), look("wheel", "Brass and blue enamel"), look("ash", "Black and red lacquer")]),
  beam: Object.freeze([look("pulse", "Black, with an open tube of light", true), PLAIN, look("storm", "Violet crystal and silver edges"), look("crucible", "Black iron and molten glass"), look("tempest", "Lightning in glass"), look("tide", "Pearl"), look("furnace", "Black iron and fire"), look("lantern", "Dark glass"), look("wing", "Cream and lavender")]),
  launcher: Object.freeze([PLAIN]),
  nuke: Object.freeze([PLAIN]),
  blade: Object.freeze([PLAIN, look("knife", "Short, broad and grey", true), look("laser", "Laser, an edge of light", true), look("rift", "Violet crystal"), look("rune", "Black steel with violet signs"), look("winged", "Pearl and golden wings"), look("jade", "Green stone and bronze"), look("wave", "Blue, curved like a wave"), look("thorned", "Bronze thorns and fire"), look("prism", "From dusk to pale light"), look("gilded", "Bronze with a white edge"), look("sabre", "Old steel and brass")]),
});
/** What each of them does in its own way (the owner, 1 January 2027: weapons of one kind differ in harm, speed and range), over what its kind does. "plain" is the kind itself. None does less in a second, or reaches less far, than its kind: a test says so. */
const OWN = Object.freeze({
  pistol: { calibrator: { harm: 36, every: 0.13, wide: [1.3, 0.08], reach: 260, zoom: 1.35, holds: 18 }, hazard: { harm: 52, every: 0.2, kick: 2, holds: 12 }, abyss: { harm: 100, every: 0.38, kick: 2.8, reach: 240, holds: 6 } },
  shotgun: { compact: { every: 0.62, holds: 8 }, field: { harm: 17, every: 0.8, wide: [2, 1.4], reach: 110 }, forge: { harm: 24, every: 1.05, kick: 5, holds: 6 } },
  rifle: {
    patrol: { every: 0.075, reach: 600 }, warden: { harm: 44, every: 0.1, wide: [1.8, 0.08], reach: 750, zoom: 1.7, holds: 25 }, reef: { harm: 25, every: 0.05, kick: 0.36, holds: 50 }, bellows: { harm: 68, every: 0.15, kick: 1.1, holds: 24 }, lintel: { harm: 52, every: 0.115, reach: 650 },
    broker: { harm: 36, every: 0.085, reach: 550, holds: 40 }, salvage: { harm: 30, every: 0.055, wide: [2.6, 0.4], holds: 90 }, moon: { harm: 38, reach: 900, wide: [1.7, 0.08] },
  },
  long: { longreach: { every: 1.3, reach: 2500, zoom: 9 }, willow: { harm: 200, every: 0.85, zoom: 6, holds: 7 }, rose: { harm: 340, every: 1.5, reach: 2000, zoom: 8 } },
  coil: {
    railgun: { harm: 200, reach: 2000, zoom: 2.4 }, quantum: { harm: 130, every: 0.5, charge: 0.15 }, undertow: { harm: 300, every: 1.2, charge: 0.36 }, current: { harm: 110, every: 0.4, charge: 0.12, kick: 1.1, holds: 20 },
    slab: { harm: 380, every: 1.5, charge: 0.45, kick: 2.6, holds: 6 }, wheel: { harm: 150, every: 0.6, charge: 0.2, holds: 24 }, ash: { harm: 220, every: 0.9, reach: 1800 },
  },
  beam: { pulse: { harm: 260, reach: 900 }, storm: { harm: 300 }, crucible: { harm: 360 }, tempest: { harm: 280, reach: 1000 }, tide: { harm: 250, reach: 1400, zoom: 2 }, furnace: { harm: 330 }, lantern: { harm: 250, reach: 1200 }, wing: { harm: 265, reach: 1100 } },
  blade: {
    knife: { every: 0.3, swings: 90 }, laser: { harm: 150, every: 0.5, reach: 2.8 }, rift: { harm: 120, every: 0.5, reach: 2.7 }, rune: { harm: 160, every: 0.7, reach: 3, swings: 130 }, winged: { every: 0.38, reach: 2.6 }, jade: { harm: 140, every: 0.6, reach: 2.6 },
    wave: { harm: 110, every: 0.45, reach: 2.9 }, thorned: { harm: 200, every: 0.8, reach: 2.9, swings: 120 }, prism: { every: 0.42, reach: 2.8 }, gilded: { harm: 130, reach: 2.6 }, sabre: { harm: 115, every: 0.48, reach: 2.7 },
  },
});
const own = (all, key) => (Object.hasOwn(all, key ?? "") ? all[key] : null), EACH = new Map();
/** What a weapon does: that kind, and that one of it. `look`: one of ARM_LOOKS, or none for the plain one. null where there is no such kind. */
export const armWith = (kind, look = "") => { const base = own(ARMS, kind) || own(UNIQUE, kind), more = own(own(OWN, kind) || {}, look); if (!base || !more) return base; const key = `${kind} ${look}`; if (!EACH.has(key)) EACH.set(key, Object.freeze({ ...base, ...more })); return EACH.get(key); };
/** That in words, for whoever looks at it: [[word, value]]. `blade`: how much a plain sword does, where he has set it otherwise (the Rules & AI page). */
export const factsOf = (kind, look = "", { blade = ARMS.blade.harm } = {}) => {
  const arm = armWith(kind, look); if (!arm) return []; const harm = arm.swings ? bladeHarm(arm, blade) : arm.harm;
  return [["Harm", arm.many > 1 ? `${arm.many} × ${harm}` : arm.burns ? `${harm} a second` : String(harm)], ["Reach", `${arm.reach} m`], ...(arm.every ? [[arm.swings ? "Blows" : "Shots", `${(1 / arm.every).toFixed(1).replace(".0", "")} a second`]] : [])];
};
/** What a sword does, when a plain one does `plain`. */
export const bladeHarm = (arm, plain = ARMS.blade.harm) => Math.round((plain * arm.harm) / ARMS.blade.harm);
/** Who carries which look (the owner, 28 Dec 2026: spread out between the peoples where they fit). Whoever is not here carries none. Nothing else says whose a weapon is. */
export const CARRIED_BY = Object.freeze({
  people: ["calibrator", "compact", "patrol", "warden", "longreach", "railgun", "pulse", "knife", "laser"], police: ["quantum"], pirates: ["hazard", "salvage", "sabre"], ash: ["ash"],
  liss: ["reef", "current", "tide", "winged"], greenLiss: ["willow", "jade"], violetLiss: ["storm", "undertow", "rift", "rune", "rose"], hurn: ["abyss", "bellows", "furnace", "forge", "crucible", "thorned"], ordin: ["slab", "lintel"],
  naiun: ["lantern", "tempest", "wave"], velune: ["wing", "prism"], unlit: ["moon"], kessari: ["broker", "wheel", "gilded"], orrukai: ["field"],
});
/** What somebody of theirs can hold: [{ kind, look }], for arms/models.js `createArm`. */
export const armsOfThe = (who) => (Object.hasOwn(CARRIED_BY, who ?? "") ? CARRIED_BY[who] : []).map((id) => ({ kind: Object.keys(ARM_LOOKS).find((kind) => ARM_LOOKS[kind].some((one) => one.id === id)), look: id }));
export const looksOf = (kind) => (Object.hasOwn(ARM_LOOKS, kind ?? "") ? ARM_LOOKS[kind] : []);
/** Which of them it has: its own, or the first of its kind. */
export const armLookOf = (item) => { const all = looksOf(item?.arm); return (all.find((one) => one.id === item.armLook) || all[0])?.id || ""; };
/** Which he can choose between for it: the open ones, and the one it has. */
export const looksFor = (item) => looksOf(item?.arm).filter((one) => one.open || one.id === item.armLook);
export const armOf = (item) => (Object.hasOwn(ARMS, item?.arm ?? "") ? ARMS[item.arm] : null);
/** An item's own fields here, read from a raw record: only what is set is kept. */
export const armFields = (raw) => { const kind = armOf(raw); return kind ? { arm: kind.id, ...(looksOf(kind.id).some((one) => one.id === raw.armLook) ? { armLook: raw.armLook } : {}) } : {}; };
const FIRST = ["right-hand", "left-hand", "holster", "waist", "back"];
/** The weapons he has with him: in his hands first, then his holster and his back, then the rest as he owns them. */
export const armsWithHim = (character) => { const all = character?.possessions || [], rank = (item) => { const bag = item.inside && all.find((one) => one.id === item.inside), n = FIRST.indexOf(item.place || bag?.place); return n < 0 ? FIRST.length : n; }; return all.filter((item) => armOf(item) && (item.wearing || item.carried)).map((item, n) => ({ item, n })).sort((a, b) => rank(a.item) - rank(b.item) || a.n - b.n).map(({ item }) => item); };
