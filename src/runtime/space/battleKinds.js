/*! Open Historia — the ships of a battle, by kind: how large, how quick, how strong © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// Numbers only. Game/Space/fly/battle/battle.js fights with them, models.js there draws them (it puts a turret wherever a gun is written here), and a battle nobody flies is worked out by their `worth` (age/battles.js). A kind belongs to nobody: any side can have any of them.
//   half      half its width, height and length: what a shot meets         speed, turn   lengths a second, radians a second
//   hull      what it holds, and `shield` over that                        big           moves as a ship of the line, not as a fighter
//   worth     how strong it is beside a raider, as whole battles worked out shot by shot come out (about: it is what a battle that isn't flown goes by)
//   post      it stands at a place and doesn't come to a battle or leave it: a turret (`still`), which turns and shoots, and a guard drone, which keeps near. Whoever has ships is beaten once those are gone, whatever still stands
//   guns      [{ kind, at: [[x, y, z, which way it faces: 1 up, -1 down, 0 ahead]], every, harm, quick, reach, wild (how far it may miss, radians), small (it shoots at fighters) }]
// Every ship is as long as shipSizes.js has it, here and in every other view. `metres`: how long, nose to tail; `drawn`: how long models.js makes it, in lengths. What is written below is in the
// lengths of that drawing, and KINDS has all of it brought to its real size.
import { METRES, SHIP_METRES } from "./shipSizes.js";

const both = (x, y, zs, face = 1) => zs.flatMap((z) => [[x, y, z, face], [-x, y, z, face]]);

const DRAWN = {
  fighter: { name: "Fighter", many: "fighters", look: "kestrel", half: [1.25, 0.45, 1.4], speed: 92, turn: 1.55, hull: 34, shield: 26, worth: 1, guns: [{ kind: "bolt", at: [[1.2, -0.09, -1.1, 0], [-1.2, -0.09, -1.1, 0]], every: 0.17, harm: 0.9, quick: 560, reach: 230, wild: 0.012 }] },
  cruiser: {
    name: "Cruiser", many: "Cruisers", look: "cruiser", metres: SHIP_METRES.cruiser, drawn: 33.43, half: [4.3, 3.2, 17], speed: 17, turn: 0.13, hull: 3000, shield: 1600, big: true, worth: 24,
    guns: [
      { kind: "slug", at: [[0, 1.62, -9.4, 1], [0, 1.86, -6.2, 1], [0, 2.1, -2.9, 1], [0, -2.05, -4.6, -1], [0, -2.2, 1.6, -1]], every: 2.1, harm: 34, quick: 420, reach: 620, wild: 0.012 },
      { kind: "flak", at: [...both(2.35, 0.95, [-4.2, 1.6, 6.4]), ...both(2.5, -0.95, [-1.4, 5], -1)], every: 0.24, harm: 1.1, quick: 520, reach: 190, wild: 0.05, small: true },
      { kind: "missile", at: both(1.3, 2.2, [2.6, 3.6]), every: 8, harm: 26, quick: 170, reach: 700, wild: 0.1 },
    ],
  },
  raider: { name: "Raider", many: "raiders", look: "raider", half: [1.35, 0.6, 1.6], speed: 88, turn: 1.4, hull: 30, shield: 0, worth: 1, guns: [{ kind: "bolt", at: [[0.62, -0.16, -1.5, 0], [-0.5, -0.2, -1.35, 0]], every: 0.2, harm: 0.95, quick: 520, reach: 220, wild: 0.016 }] },
  gunboat: {
    name: "Gunboat", many: "gunboats", look: "gunboat", metres: 70, drawn: 10.92, half: [2.2, 1.7, 5.6], speed: 34, turn: 0.42, hull: 620, shield: 160, big: true, worth: 5,
    guns: [
      { kind: "slug", at: [[0, 1.2, -2.6, 1], [0, -1.05, -1.4, -1]], every: 2.4, harm: 22, quick: 400, reach: 480, wild: 0.016 },
      { kind: "flak", at: both(1.5, 0.6, [0.4]), every: 0.26, harm: 1, quick: 500, reach: 180, wild: 0.055, small: true },
    ],
  },
  warship: {
    name: "Warship", many: "warships", look: "warship", metres: 170, drawn: 27, half: [4.4, 3.4, 14], speed: 15, turn: 0.12, hull: 2200, shield: 900, big: true, worth: 11,
    guns: [
      { kind: "slug", at: [[0.4, 2.35, -7.6, 1], [-0.5, 2.6, -3.2, 1], [0, -2.5, -5.4, -1], [0.3, -2.7, 1.2, -1]], every: 2.3, harm: 32, quick: 400, reach: 580, wild: 0.015 },
      { kind: "flak", at: [...both(3.3, 0.7, [-3.4, 3.4]), [3.2, -1, 0.6, -1], [-3.4, -0.9, 1.4, -1]], every: 0.25, harm: 1.1, quick: 500, reach: 185, wild: 0.055, small: true },
      { kind: "missile", at: [[2.4, 1.9, 2.2, 1], [2.4, 1.9, 3.1, 1]], every: 9, harm: 24, quick: 165, reach: 650, wild: 0.12 },
    ],
  },
  flagship: {
    name: "Flagship", many: "flagships", look: "flagship", metres: SHIP_METRES.flagship, drawn: 54.38, half: [8.2, 7, 29], speed: 11, turn: 0.075, hull: 6400, shield: 2600, big: true, worth: 40,
    guns: [
      { kind: "lance", at: [[0, -2.6, -29.5, 0]], every: 15, warms: 2.6, lasts: 1.9, harm: 330, reach: 760 },
      { kind: "slug", at: [[1.6, 4.2, -15, 1], [-1.8, 4.35, -9.5, 1], [1.4, 4.55, -4, 1], [0, -5.4, -8, -1], [1, -5.7, 1.5, -1], [-1.2, -5.5, 10, -1]], every: 2.4, harm: 36, quick: 410, reach: 640, wild: 0.014 },
      { kind: "flak", at: [...both(6.2, 1.5, [-12, -4, 5, 13]), ...both(5.6, -2.2, [-7, 2, 10], -1)], every: 0.25, harm: 1.1, quick: 500, reach: 200, wild: 0.055, small: true },
      { kind: "missile", at: both(4, 3.6, [4.4, 5.6, 6.8]), every: 8, harm: 24, quick: 165, reach: 720, wild: 0.12 },
    ],
  },
};
// The same kinds as somebody's own ships look (Game/Space/ships/fleetShips.js), in lengths as they are: half their size, and where each of their guns stands, in the order of the guns above. Nothing else about them is different.
const FORMS = {
  "navy-cruiser": { of: "cruiser", half: [4.9, 4.1, 14.1], at: [
    [[0, -1.24, -9.47, 1], [0, -0.88, -4.5, 1], [0, 0.2, 10.5, 1], [0, -3.38, -9, -1], [0, -4.8, 3.2, -1]],
    [...both(1.7, -0.66, [-3.6]), ...both(3.2, -0.18, [3.2]), ...both(3.1, -0.72, [7.8]), ...both(2, -3.5, [-2], -1), ...both(2, -3.75, [6.5], -1)],
    [...both(1.6, 0.36, [4, 6])],
  ] },
  "navy-fighter": { of: "fighter", half: [1.2, 0.45, 1.1], at: [both(0.72, -0.1, [-0.75], 0)] },
  "navy-flagship": { of: "flagship", half: [8, 6.6, 24.6], at: [
    [[0, -2.2, -24.7, 0]],
    [[0, -0.58, -17.1, 1], [0, -0.22, -13.4, 1], [0, 0.2, -6.1, 1], [0, -4.92, -14, -1], [0, -5.64, -5, -1], [0, -7.42, 7, -1]],
    [...both(4.8, -1.52, [-4]), ...both(7.1, -0.78, [2, 9, 15]), ...both(2.6, -5.05, [-9], -1), ...both(3, -5.42, [0], -1), ...both(7, -4.84, [8], -1)],
    [...both(2.4, 0.95, [3.5, 5.5, 7.5])],
  ] },
};
// What guards a people's whole world: a cannon of light in the ring round it, and one in its sea. Both are fixed: each stands at its own place, opens, shows with a thin line where it will hit, and fires along that (battle/defended.js). Usual numbers only: the Rules & AI page has them.
const DEFENCES = {
  cannon: { name: "Cannon", many: "cannons", post: true, still: true, fixed: true, half: [15, 15, 15], speed: 0, turn: 0.7, hull: 900, shield: 0, worth: 4, guns: [{ kind: "ray", at: [[0, 0, 0, 1]], every: 6, harm: 90, opens: 3, aims: 1.5, reach: 6000 / METRES }] },
  sea: { name: "Sea cannon", many: "sea cannons", post: true, still: true, fixed: true, half: [6, 6, 6], speed: 0, turn: 0.7, hull: 600, shield: 0, worth: 3, guns: [{ kind: "ray", at: [[0, 0, 0, 1]], every: 5, harm: 60, opens: 3, aims: 1.5, reach: 3000 / METRES }] },
};
// What guards a place: guns/looks.js has how it looks. Its harm, reach and hull are only what is usual: every battle has them from the Rules & AI page.
const POSTS = {
  turret: { name: "Turret", many: "turrets", post: true, still: true, half: [1.7, 2.9, 2.6], speed: 0, turn: 2.4, hull: 300, shield: 0, worth: 1, guns: [{ kind: "bolt", at: [[0, 0.9, -4.4, 1]], every: 0.4, harm: 6, quick: 620, reach: 4000 / METRES, wild: 0.013 }] },
  drone: { name: "Guard drone", many: "guard drones", post: true, half: [1, 0.9, 0.9], speed: 84, turn: 1.7, hull: 26, shield: 0, worth: 0.5, keeps: 2500 / METRES, guns: [{ kind: "bolt", at: [[0, 0, -1, 0]], every: 0.24, harm: 0.95, quick: 520, reach: 220, wild: 0.016 }] },
};
const sized = ({ metres, drawn, ...k }) => { const size = metres ? metres / METRES / drawn : 1; return Object.freeze({ ...k, size, half: k.half.map((v) => v * size), guns: k.guns.map((g) => ({ ...g, at: g.at.map(([x, y, z, face]) => [x * size, y * size, z * size, face]) })) }); };
export const KINDS = Object.freeze(Object.fromEntries(Object.entries({ ...DRAWN, ...POSTS, ...DEFENCES }).map(([kind, one]) => [kind, sized(one)])));

// A kind as somebody's own ships of it look (`look`: a key of FORMS, one already made (Game/Space/fly/battle/designed.js), or nothing: as it is drawn otherwise).
const kept = new Map();
/** Whether it is written here where the guns of this kind stand on that ship. (If not, they are found on the ship itself: battle/designed.js.) */
export const formed = (kind, look) => FORMS[look]?.of === kind;
export const kindOf = (kind, look = "") => {
  if (look?.guns) return look; const form = FORMS[look], k = KINDS[kind]; if (form?.of !== kind) return k;
  if (!kept.has(look)) kept.set(look, Object.freeze({ ...k, look, size: 1, half: form.half, guns: k.guns.map((g, n) => ({ ...g, at: form.at[n] })) }));
  return kept.get(look);
};

// What the ship he flies himself holds, by its hull (flight.js SHIPS has how it moves and shoots). `mends`: how much of its shield comes back in a second.
export const YOURS = Object.freeze({
  kestrel: { hull: 110, shield: 110, mends: 17, half: [1.3, 0.5, 1.4] },
  anvil: { hull: 210, shield: 120, mends: 14, half: [1, 0.6, 1.9] },
  splinter: { hull: 130, shield: 140, mends: 17, half: [0.9, 0.9, 2] },
  bastion: { hull: 190, shield: 180, mends: 16, half: [0.8, 0.8, 2.6] },
});
// Every other number of the fight. (Of `power`: what he pushes it to does so much more, and the other two so much less. `his`: his own shots do so much more than anybody's; `lance`: what of a great beam's
// harm reaches him; `aim`: how far beside a small ship he may aim, as a share of how far off it is.) Those a player would want to change are on the Rules & AI page: age/battles.js battleRules has them from there.
export const FIGHT = Object.freeze({ apart: 900, behind: 74, waits: 3, mendsAfter: 4, mends: 0.035, power: 1.5, less: 0.85, near: 260, faster: 1.35, dies: 3.2, drops: 3, flees: 6.5, his: 2.2, lance: 0.25, aim: 0.015 });
// Beside another people's fleet he begins further back, with their ships to his left and right, and the other side nearer, so that he sees both from the first moment.
export const BESIDE = Object.freeze({ apart: 340, behind: 170 });
// How the small ships fight, and how he slips away from them (Game/Space/fly/battle/wits.js), in seconds and lengths. `atOnce`: so many small ships at most go for him at the same time, and one more comes for his back every `coversEvery`
// while he shoots at another; the rest wait `waits` off. One he has had in his sights for `sees`, shooting, swerves for `jink`, and not again for about `jinksEvery`. With `breaks` of its hull left it goes back to its own for `away`, once.
// `routs`: where only small ships came, the rest run once this share of them is down. `late`: how far behind the truth they see him turn. `helps`: how much sooner his own fighters go for whoever is after him.
// `onLead`: how near the one he has chosen, or the mark he must aim at, counts as on it, in radians. `still`: whoever stands still for so long has all of them at him. `hurries`: further off him than this they go faster, or he could fly straight on for ever and nobody would reach him.
// `dodge`: how quickly a dodge throws him aside, `dodgeEvery`: how soon he can again, `rolls`: how long his ship rolls.
export const WITS = Object.freeze({ atOnce: 4, coversEvery: 7, waits: 200, sees: 0.3, jink: 0.8, jinksEvery: 5, breaks: 0.4, away: 5, routs: 0.6, late: 0.5, helps: 3, onLead: 0.03, hurries: 170, still: 4, dodge: 125, dodgeEvery: 2.5, rolls: 0.6 });
