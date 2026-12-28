/*! Open Historia — the weapons among his things © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// A weapon is a thing of his like any other (character.js possessions, belongings.js): bought, given, sold, carried or left at home. Which kind it is is said on
// it and never read from its name: item { …, arm: one of ARMS }. Whatever is with him, worn, in a hand, a holster, a pocket or a bag, can be used where he walks; what
// is at home can't. They never run out of rounds (the owner, 28 Dec 2026: no limits). Pure.
const arm = (id, name, says, holds, more) => Object.freeze({ id, name, says, holds, ...more });
// `harm`: each hit, of the 100 a hunter of the hive has. `every`: seconds from one shot to the next. `wide`: how far off a shot may go from the hip and aimed, in degrees.
// `kick`: how far it throws his aim up. `holds` and `reload`: how many go in and the seconds that takes (one shell at a time with `each`), for whoever presses R; it is never needed. `zoom`: how many times nearer when he aims.
export const ARMS = Object.freeze({
  pistol: arm("pistol", "Pistol", "Small, quick, in a holster.", 17, { harm: 34, many: 1, every: 0.14, wide: [1.5, 0.12], kick: 1.5, reload: 1.6, zoom: 1.25, reach: 200, puts: "holster" }),
  shotgun: arm("shotgun", "Shotgun", "Nine balls a shot. Best up close.", 7, { harm: 15, many: 9, every: 0.85, wide: [2.6, 1.9], kick: 4.2, reload: 0.55, each: true, zoom: 1.2, reach: 70 }),
  rifle: arm("rifle", "Rifle", "Keeps firing while you hold the button.", 30, { harm: 32, many: 1, every: 0.08, auto: true, wide: [1.9, 0.14], kick: 0.62, reload: 2.1, zoom: 1.45, reach: 500 }),
  long: arm("long", "Long rifle", "One shot, very far, through a scope.", 5, { harm: 260, many: 1, every: 1.45, wide: [4.5, 0], kick: 3.4, reload: 2.7, zoom: 7, reach: 1500, scope: true }),
  coil: arm("coil", "Coil rifle", "Magnets throw a steel dart through everything in its way.", 12, { harm: 170, many: 1, every: 0.85, wide: [1.4, 0], kick: 1.7, reload: 2.2, zoom: 2, reach: 1500, charge: 0.28, through: true }),
  beam: arm("beam", "Beam rifle", "Burns whatever you hold it on.", 100, { harm: 240, many: 1, every: 0, wide: [0, 0], kick: 0, zoom: 1.6, reach: 800, burns: true }),
});
// How a weapon looks in the hand, where there is more than one way: looks only, every number stays that of its kind. The first is what one without a word on it has. The models: Game/Space/arms/made.js;
// "plain" is our own make (arms/models.js). `open`: whether he can choose it for any weapon of its kind. The others are finished, but whose they are isn't settled: until then nobody has one.
const look = (id, name, open = false) => Object.freeze({ id, name, open }), PLAIN = look("plain", "Plain", true);
export const ARM_LOOKS = Object.freeze({
  pistol: Object.freeze([look("calibrator", "White and blue, with a screen", true), look("hazard", "Black and yellow", true), PLAIN]),
  shotgun: Object.freeze([PLAIN, look("compact", "Olive green"), look("forge", "Black iron and fire")]),
  rifle: Object.freeze([PLAIN, look("patrol", "Dark grey"), look("warden", "Light grey"), look("reef", "Pearl"), look("bellows", "Black iron and fire"), look("lintel", "Bare metal"), look("broker", "Brass and blue enamel"), look("salvage", "Rust, yellow paint and three barrels")]),
  long: Object.freeze([PLAIN, look("longreach", "Sand and steel"), look("willow", "Wood and leaves")]),
  coil: Object.freeze([PLAIN, look("railgun", "Steel plates and blue light"), look("quantum", "Dark steel and green tanks"), look("undertow", "Dark glass and violet light"), look("current", "Pearl"), look("slab", "Bare metal"), look("wheel", "Brass and blue enamel"), look("ash", "Black and red lacquer")]),
  beam: Object.freeze([PLAIN, look("pulse", "Black, with an open tube of light"), look("storm", "Blue crystal and gold edges"), look("crucible", "Black iron and molten glass"), look("tempest", "Lightning in glass"), look("tide", "Pearl"), look("furnace", "Black iron and fire"), look("lantern", "Dark glass"), look("wing", "White and gold")]),
});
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
