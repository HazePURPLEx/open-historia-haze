/*! Open Historia — the ships of a battle, by kind: how large, how quick, how strong © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// Numbers only. Game/Space/fly/battle/battle.js fights with them, models.js there draws them (it puts a turret wherever a gun is written here), and a battle nobody flies is worked out by their `worth` (age/battles.js). A kind belongs to nobody: any side can have any of them.
//   half      half its width, height and length: what a shot meets         speed, turn   lengths a second, radians a second
//   hull      what it holds, and `shield` over that                        big           moves as a ship of the line, not as a fighter
//   worth     how strong it is beside a raider, as whole battles worked out shot by shot come out (about: it is what a battle that isn't flown goes by)
//   mix       which weapons stand on its `slug` mounts, in turn (weapons.js), where not the usual ones
//   post      it stands at a place and doesn't come to a battle or leave it: a turret (`still`), which turns and shoots, and a guard drone, which keeps near. Whoever has ships is beaten once those are gone, whatever still stands
//   guns      [{ kind, at: [[x, y, z, which way it faces: 1 up, -1 down, 0 ahead]], every, harm, quick, reach, wild (how far it may miss, radians), small (it shoots at fighters) }]
// Every ship is as long as shipSizes.js has it, here and in every other view. `metres`: how long, nose to tail; `drawn`: how long models.js makes it, in lengths. What is written below is in the
// lengths of that drawing, and KINDS has all of it brought to its real size. `turrets`: how much larger its guns are drawn than they are made.
// (The large ones are longer in a battle than in shipSizes.js for now: a trial. If they stay so, that list and all that is built by it must follow.)
import { METRES } from "./shipSizes.js";

const both = (x, y, zs, face = 1) => zs.flatMap((z) => [[x, y, z, face], [-x, y, z, face]]);

const DRAWN = {
  fighter: { name: "Fighter", many: "fighters", look: "kestrel", half: [1.25, 0.45, 1.4], speed: 92, turn: 1.55, hull: 34, shield: 26, worth: 1, guns: [{ kind: "bolt", at: [[1.2, -0.09, -1.1, 0], [-1.2, -0.09, -1.1, 0]], every: 0.17, harm: 0.9, quick: 560, reach: 230, wild: 0.012 }] },
  cruiser: {
    name: "Cruiser", many: "Cruisers", look: "cruiser", metres: 480, drawn: 33.43, half: [4.3, 3.2, 17], speed: 36, turn: 0.2, hull: 3000, shield: 1600, big: true, worth: 24,
    guns: [
      { kind: "slug", at: [[0, 1.62, -9.4, 1], [0, 1.86, -6.2, 1], [0, 2.1, -2.9, 1], [0, -2.05, -4.6, -1], [0, -2.2, 1.6, -1]], every: 2.1, harm: 34, quick: 420, reach: 620, wild: 0.012 },
      { kind: "flak", at: [...both(2.35, 0.95, [-4.2, 1.6, 6.4]), ...both(2.5, -0.95, [-1.4, 5], -1)], every: 0.24, harm: 1.1, quick: 520, reach: 190, wild: 0.05, small: true },
      { kind: "missile", at: both(1.3, 2.2, [2.6, 3.6]), every: 8, harm: 26, quick: 170, reach: 700, wild: 0.1 },
    ],
  },
  raider: { name: "Raider", many: "raiders", look: "raider", half: [1.35, 0.6, 1.6], speed: 88, turn: 1.4, hull: 30, shield: 0, worth: 1, guns: [{ kind: "bolt", at: [[0.62, -0.16, -1.5, 0], [-0.5, -0.2, -1.35, 0]], every: 0.2, harm: 0.95, quick: 520, reach: 220, wild: 0.016 }] },
  // One good pilot in a ship of their own (battle/aces.js): a match for him alone, where a raider is only one of many. Each habit has its own gun.
  ace: { name: "Ace", many: "aces", look: "raider", half: [1.35, 0.6, 1.6], speed: 94, turn: 2.1, hull: 95, shield: 95, worth: 6, ace: true, guns: [{ kind: "bolt", at: [[0.62, -0.16, -1.5, 0], [-0.5, -0.2, -1.35, 0]], every: 0.2, harm: 4.6, quick: 560, reach: 250, wild: 0.01 }] },
  gunboat: {
    name: "Gunboat", many: "gunboats", look: "gunboat", metres: 130, drawn: 10.92, half: [2.2, 1.7, 5.6], speed: 52, turn: 0.55, hull: 620, shield: 160, big: true, worth: 5,
    guns: [
      { kind: "slug", at: [[0, 1.2, -2.6, 1], [0, -1.05, -1.4, -1]], every: 2.4, harm: 22, quick: 400, reach: 480, wild: 0.016 },
      { kind: "flak", at: both(1.5, 0.6, [0.4]), every: 0.26, harm: 1, quick: 500, reach: 180, wild: 0.055, small: true },
    ],
  },
  warship: {
    name: "Warship", many: "warships", look: "warship", metres: 430, drawn: 27, half: [4.4, 3.4, 14], speed: 34, turn: 0.19, hull: 2200, shield: 900, big: true, worth: 11,
    guns: [
      { kind: "slug", at: [[0.4, 2.35, -7.6, 1], [-0.5, 2.6, -3.2, 1], [0, -2.5, -5.4, -1], [0.3, -2.7, 1.2, -1]], every: 2.3, harm: 32, quick: 400, reach: 580, wild: 0.015 },
      { kind: "flak", at: [...both(3.3, 0.7, [-3.4, 3.4]), [3.2, -1, 0.6, -1], [-3.4, -0.9, 1.4, -1]], every: 0.25, harm: 1.1, quick: 500, reach: 185, wild: 0.055, small: true },
      { kind: "missile", at: [[2.4, 1.9, 2.2, 1], [2.4, 1.9, 3.1, 1]], every: 9, harm: 24, quick: 165, reach: 650, wild: 0.12 },
    ],
  },
  // Between a warship and a flagship: the heaviest guns of the line, and nothing that launches.
  battleship: {
    name: "Battleship", many: "battleships", look: "battleship", metres: 820, drawn: 41.1, half: [6.2, 4.6, 20], speed: 31, turn: 0.14, hull: 4600, shield: 2000, big: true, worth: 28, mix: ["pulse", "rail", "pulse", "rail", "ion"],
    guns: [
      { kind: "slug", at: [[0, 2.2, -11, 1], [0, 2.75, -7, 1], [3.3, 2.2, -1, 1], [-3.3, 2.2, -1, 1], [0, 2.9, 13, 1], [0, -2.6, -6, -1], [0, -2.9, 2, -1], [0, -2.9, 10, -1]], every: 2.4, harm: 36, quick: 410, reach: 620, wild: 0.014 },
      { kind: "flak", at: [...both(5.2, 0.9, [-4, 2, 8, 14]), ...both(4.6, -1.2, [-1, 7], -1)], every: 0.25, harm: 1.1, quick: 500, reach: 195, wild: 0.055, small: true },
      { kind: "missile", at: both(2.6, 2.6, [6, 7.4]), every: 8.5, harm: 25, quick: 165, reach: 680, wild: 0.12 },
    ],
  },
  // It brings the small ships and keeps behind the line. They start out of the mouths of its two bays (`bays`: how far to its side those are, as a share of its half width). battle/will.js
  carrier: {
    name: "Fleet carrier", many: "fleet carriers", look: "carrier", metres: 1050, drawn: 43.44, half: [9.4, 4, 22], speed: 30, turn: 0.13, hull: 4200, shield: 2400, big: true, worth: 22, bays: 0.74,
    guns: [
      { kind: "slug", at: [[0, 2.4, -12, 1], [0, -2.3, -8, -1]], every: 2.6, harm: 26, quick: 400, reach: 560, wild: 0.016 },
      { kind: "flak", at: [...both(1.9, 2, [-8, 0, 15]), ...both(6.9, 1.35, [-10, -3, 4, 11]), ...both(6.9, -1.35, [-6, 6], -1)], every: 0.24, harm: 1.1, quick: 500, reach: 205, wild: 0.05, small: true },
    ],
  },
  flagship: {
    name: "Flagship", many: "flagships", look: "flagship", metres: 1400, drawn: 54.38, half: [8.2, 7, 29], speed: 30, turn: 0.13, hull: 6400, shield: 2600, big: true, worth: 40, mix: ["pulse", "rail", "ion"],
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
// What guards a place: guns/looks.js has how it looks. Its harm, reach and hull are only what is usual: every battle has them from the Rules & AI page.
const POSTS = {
  turret: { name: "Turret", many: "turrets", post: true, still: true, half: [1.7, 2.9, 2.6], speed: 0, turn: 2.4, hull: 300, shield: 0, worth: 1, guns: [{ kind: "bolt", at: [[0, 0.9, -4.4, 1]], every: 0.4, harm: 6, quick: 620, reach: 4000 / METRES, wild: 0.013 }] },
  drone: { name: "Guard drone", many: "guard drones", post: true, half: [1, 0.9, 0.9], speed: 84, turn: 1.7, hull: 26, shield: 0, worth: 0.5, keeps: 2500 / METRES, guns: [{ kind: "bolt", at: [[0, 0, -1, 0]], every: 0.24, harm: 0.95, quick: 520, reach: 220, wild: 0.016 }] },
};
const sized = ({ metres, drawn, ...k }) => { const size = metres ? metres / METRES / drawn : 1; return Object.freeze({ ...k, size, ...(metres ? { long: metres / METRES, turrets: (metres / METRES / drawn) ** 0.55 } : { turrets: 1 }), half: k.half.map((v) => v * size), guns: k.guns.map((g) => ({ ...g, at: g.at.map(([x, y, z, face]) => [x * size, y * size, z * size, face]) })) }); };
export const KINDS = Object.freeze(Object.fromEntries(Object.entries({ ...DRAWN, ...POSTS }).map(([kind, one]) => [kind, sized(one)])));

// A kind as somebody's own ships of it look (`look`: a key of FORMS, one already made (Game/Space/fly/battle/designed.js), or nothing: as it is drawn otherwise).
const kept = new Map();
/** Whether it is written here where the guns of this kind stand on that ship. (If not, they are found on the ship itself: battle/designed.js.) */
export const formed = (kind, look) => FORMS[look]?.of === kind;
export const kindOf = (kind, look = "") => {
  if (look?.guns) return look; const form = FORMS[look], k = KINDS[kind]; if (form?.of !== kind) return k;
  if (!kept.has(look)) { const size = k.long ? k.long / (form.half[2] * 2) : 1, sized_ = ([x, y, z, face]) => [x * size, y * size, z * size, face]; kept.set(look, Object.freeze({ ...k, look, size, turrets: size ** 0.55, half: form.half.map((v) => v * size), guns: k.guns.map((g, n) => ({ ...g, at: form.at[n].map(sized_) })) })); }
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
// harm reaches him; `line`: how much of a large ship's harm gets through the plates of another large one; `aim`: how far beside a small ship he may aim, as a share of how far off it is.) Those a player would want to change are on the Rules & AI page: age/battles.js battleRules has them from there.
export const FIGHT = Object.freeze({ apart: 900, apartLarge: 1250, behind: 74, waits: 3, mendsAfter: 4, mends: 0.035, power: 1.5, less: 0.85, near: 260, faster: 1.35, dies: 3.2, drops: 3, flees: 6.5, his: 2.2, lance: 0.25, aim: 0.015, line: 0.22 });
// (`apartLarge`: how far apart they begin where there are large ships.)
// Beside another people's fleet he begins further back, with their ships to his left and right, and the other side nearer, so that he sees both from the first moment.
export const BESIDE = Object.freeze({ apart: 340, behind: 170 });
// How the small ships fight, and how he slips away from them (Game/Space/fly/battle/wits.js), in seconds and lengths. `atOnce`: so many small ships at most go for him at the same time, and one more comes for his back every `coversEvery`
// while he shoots at another; the rest wait `waits` off. One he has had in his sights for `sees`, shooting, swerves for `jink`, and not again for about `jinksEvery`. With `breaks` of its hull left it goes back to its own for `away`, once.
// `late`: how far behind the truth they see him turn. `helps`: how much sooner his own fighters go for whoever is after him.
// `onLead`: how near the one he has chosen, or the mark he must aim at, counts as on it, in radians. `still`: whoever stands still for so long has all of them at him. `hurries`: further off him than this they go faster, or he could fly straight on for ever and nobody would reach him.
// `dodge`: how quickly a dodge throws him aside, `dodgeEvery`: how soon he can again, `rolls`: how long his ship rolls.
export const WITS = Object.freeze({ atOnce: 4, coversEvery: 7, waits: 200, sees: 0.3, jink: 0.8, jinksEvery: 5, breaks: 0.4, away: 5, late: 0.5, helps: 3, onLead: 0.03, hurries: 170, still: 4, dodge: 125, dodgeEvery: 2.5, rolls: 0.6 });

// --- Parts that can be shot out, when a side gives up, who of the small ships does what, and the pilots who are a match for him: battle/parts.js, will.js and aces.js. Shares and seconds.
// Of a part: how much harm it holds, as a share of its ship's whole hull, and only once the shield there is down. `engines`: with those gone a ship goes and turns so much slower; `mends`: on his own
// ship his crew has a part working again after so long.
export const PARTS = Object.freeze({ engines: 0.16, shield: 0.14, bays: 0.14, slug: 0.05, missile: 0.05, lance: 0.12, his: 0.3, slows: 0.3, turns: 0.5, hisSlows: 0.55, hisGuns: 0.5, mends: 15 });
// Whoever sees after `sees` seconds that the others are `hopeless` times as strong runs at once. A side gives up once it has lost `gives` of its strength (the `worth` of its ships); the large ship that leads it counts `leads` more than its own worth, and without it the others' guns do `weaker` of
// their harm. `atOnce`: so many small ships of a side fly at the same time, and `carried` more for each fleet carrier whose bays still work; the rest wait aboard for room. Where a side has carriers only they launch,
// and whoever still waits aboard one is lost with it. `rules`: once so many times as many of a side's small ships fly as of the others', all of them carry torpedoes and go for the large ones.
export const WILL = Object.freeze({ gives: 0.6, hopeless: 5, sees: 9, leads: 0.2, weaker: 0.8, rules: 2, atOnce: 24, carried: 12, launches: 1.2 });
// What the small ships of a fleet are for, in turn, where there are large ships to fight or to guard. Who strikes carries a torpedo for the large ones: so much harm, one each so many seconds.
export const ROLES = Object.freeze({ order: ["hunt", "strike", "hunt", "guard", "strike"], torpedo: { harm: 110, quick: 130, every: 14, from: 330, lives: 7 } });
export const ACES = Object.freeze({
  // (`holds`: how much of an ace's usual hull and shield it has.) Each: how soon it can throw itself aside again, how quickly, and how long he must have it in his sights first.
  dodgeEvery: 4, dodge: 95, sees: 0.35,
  // The one that hunts: stays so far behind him, and comes up at most so fast. After `stays` seconds on his tail it shoots past, and is before his guns for `past`.
  hunter: { name: "Hunter", back: 75, most: 210, stays: 4.5, past: 4 },
  // The one that keeps its distance: one heavy shell from far off, for which it must hold still.
  marksman: { name: "Marksman", holds: 1.15, near: 230, far: 430, aims: 1.7, moves: 2, gun: { kind: "slug", at: [[0, -0.1, -1.6, 0]], every: 0.6, harm: 42, quick: 820, reach: 560, wild: 0.004 } },
  // The one that comes out of nowhere: one pass, very fast, then away out of sight, and round him before it comes again.
  ambusher: { name: "Ambusher", holds: 0.38, most: 205, away: 3.5, off: 480, round: 3, gun: { kind: "bolt", at: [[0.62, -0.16, -1.5, 0], [-0.5, -0.2, -1.35, 0]], every: 0.14, harm: 15, quick: 700, reach: 280, wild: 0.012 } },
});
// How large fleets stand and fight (Game/Space/fly/battle/line.js), in lengths and seconds. `apart`: how far the middles of two lines lie from each other; `wide`, `high`: from one ship of the line to the next beside it and above it; `behind`: how far
// behind its line a fleet carrier keeps; `starts`: how far behind it he begins; `squad`: so many small ships keep together and go for one squadron of the others; `flak`: whoever is so near a large ship of theirs is left alone by those who hunt small ones.
// Each large ship sails an oval round its place: `straight` along, `round` the ends, `goes` so fast, `turns` at least so quickly, and `looks` so far ahead; `room`: what it keeps free between its own skin and another's. `slides`: how quickly a place in the line moves.
// Large ships shoot at each other from afar: their guns `reach` so many times as far as at anything small, `quick` and `wild` and `harm` likewise. They keep at `near` of that reach.
const reachOf = (k) => Math.max(0, ...k.guns.filter((g) => g.kind === "slug").map((g) => g.reach)) * 3;
export const LINE = Object.freeze({ apart: 1500, wide: 620, high: 480, behind: 1300, starts: 420, squad: 6, flak: 260, straight: 500, round: 270, goes: 30, turns: 0.13, looks: 140, room: 160, slides: 34, reach: 3, quick: 2.6, wild: 0.5, harm: 1, near: 0.86, reachOf, ahead: (k) => Math.max(0, (620 * 3 - reachOf(k)) * 0.8) });
// What a fleet with a line of four ships or more sets out to do, by chance: "hold" its line; "flank": a third of it goes round the others' side; "focus": all of it shoots at one ship after another; "screen" (only with a fleet carrier): every second squadron guards that.
export const PLANS = Object.freeze({ least: 4, flank: 0.34, begins: 12, round: 800 });

// --- Weapons, shields and what comes after them (battle/shields.js)
// The weapons themselves are in weapons.js, one row each. `MIX`: what stands on the large guns of a large ship against another large one, in turn (a ship's own `mix` comes first).
export const MIX = Object.freeze(["pulse", "rail"]);
// A large ship's four sides together hold `whole` times what its kind says; a side grows by `mends` of itself a second, and a broken one begins again only `back` seconds after it was last hit. Once a side is broken its ship falls `falls` back behind its line to mend it, once,
// for at most `rests` seconds, unless less than `stays` of its hull is left. `draws`: how much rather large ships go for one whose shield is down towards them. `line`: what of a large ship's fire gets through to another's bare hull (FIGHT.line: to its shield).
export const SHIELD = Object.freeze({ whole: 2, mends: 0.01, back: 16, falls: 600, rests: 40, stays: 0.3, draws: 2.2, line: 0.3 });
// Small guns shoot at missiles that come near before anything else, and each such shot brings one down so often. His own always get through.
export const POINT = Object.freeze({ downs: 0.03 });
// (What a player can change of all this, by the names battle.js `rules` and age/battles.js battleRules have for it: LAW, at the end.)
// What becomes of a large ship: below `burns` of its hull it burns and pieces come off; below `cripples` it goes and shoots so much slower (`slow`), and then it breaks up.
export const STAGES = Object.freeze({ burns: 0.55, cripples: 0.25, slow: 0.5 });
// What of PARTS, WILL, PLANS, SHIELD and STAGES stands on the Rules & AI page, as it is where nobody has changed it. Every ship of a battle has what holds in it as its `law`.
export const LAW = Object.freeze({ gives: WILL.gives, leads: WILL.leads, weaker: WILL.weaker, hopeless: WILL.hopeless, outnumbers: WILL.rules, atOnce: WILL.atOnce, back: SHIELD.back, grows: SHIELD.mends, bare: SHIELD.line, cripples: STAGES.cripples, slows: PARTS.slows, hisPart: PARTS.his, crewMends: PARTS.mends, plans: PLANS.least });
