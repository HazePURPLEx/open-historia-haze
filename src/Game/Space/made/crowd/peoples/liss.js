/*! Open Historia — made worlds, crowds: the Liss of the sea © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// One people as a crowd: who is seen, what they do at which hour, how they walk and stand, and the few things they call out. No rules and no code; another people is another file like this one.
/** From this number on they wear the flowing clothes of the shopping street (scripts/space-age/made-worlds/street/joinPeople.mjs put them into the same file). */
const ROBES = 100;

export default {
  name: "liss", pack: "crowd-liss.bin",
  /** How often somebody who looks like that is seen, against each of the others. (0: never.) */
  who: ({ name, kind, nth }) => ({ "sea-liss-scholar": 1.3, "sea-liss-cup-bearer": 1.0, "sea-liss-city-guard": 0.7, "sea-liss-commander": 0.5, "green-liss-scout": 0.25 })[name] ?? (kind !== "liss" ? 0 : nth >= ROBES ? 1.5 : 0.7),
  /** Who somebody of that look is as one of the game's whole models (near.js), and what they wear; null: there is only the light double. */
  body: ({ kind, nth, drawn }) => (kind === "liss" ? { kind, nth: nth % ROBES, robes: nth >= ROBES, drawn, name: `Home ${nth % ROBES}`, age: 32, lit: 1 } : null),
  dressed: async (row) => (row.kind === "found" ? null : row.robes ? (await import("../../street/clothes.js")).robed(row) : (await import("./lissClothes.js")).dressed(row)),
  /** Those in long skirts (made/street/clothes.js): how they walk, and what they never do: long strides. They don't crouch either. */
  robes: { who: ({ kind, nth }) => kind === "liss" && nth >= ROBES, walks: { easy: 3.5, amble: 3, light: 2, stroll: 2, clasped: 1 }, never: ["proud", "brisk", "loose", "heavy"], /* (Bent far over, the cloth would tear at the hip.) */ instead: { sitsOver: "sits" } },
  /** Who is there only once, however many there are. */
  once: { "sea-liss-commander": 1, "green-liss-scout": 2 },
  /** What their guards carry once they are called: one of the game's own rifles (arms/models.js). */
  arm: { kind: "rifle", look: "reef" }, guard: "sea-liss-city-guard",
  /** How many of a hundred go about with somebody. */
  pairs: 0.36,
  /** What they do until an hour of the day (24 of them), and how often against the rest. */
  day: [
    { till: 5, does: { door: 5, view: 3, stroll: 3, seat: 1, tend: 1, dance: 8, bar: 4, cafe: 1, tram: 1, guard: 5 } },
    { till: 9, does: { view: 6, tram: 4, door: 4, stroll: 2, stall: 1, talk: 2, tend: 2, cafe: 3, queue: 1, guard: 5 } },     // (They sing the sun up; then to work.)
    { till: 12, does: { door: 5, tram: 2, stall: 3, counter: 3, tend: 3, talk: 3, screen: 2, stroll: 3, seat: 1, view: 1, cafe: 2, queue: 2, guard: 5 } },
    { till: 14, does: { seat: 7, view: 5, talk: 4, counter: 2, stall: 1, stroll: 2, door: 1, cafe: 6, queue: 2, guard: 5 } },  // (At noon they rest.)
    { till: 18, does: { door: 4, tram: 3, stall: 3, counter: 3, tend: 3, talk: 3, screen: 2, stroll: 3, seat: 2, view: 2, cafe: 3, queue: 2, guard: 5 } },
    { till: 24, does: { counter: 4, stall: 2, talk: 9, seat: 4, stroll: 7, view: 4, tram: 3, door: 1, cafe: 8, bar: 5, dance: 7, queue: 2, guard: 5 } }, // (In the evening they trade, eat, dance and tell each other things.)
  ],
  /** What only those can do who know a movement, and what is only for some. */
  needs: { seat: "sits", cafe: "sits", dance: "danceA", bar: "drinks" }, only: { guard: ["sea-liss-city-guard"] },
  walks: { easy: 3.5, proud: 2, brisk: 2, amble: 2, loose: 1.6, light: 1.6, clasped: 1.2, stroll: 1.1, heavy: 1, reads: 0.8 },
  /** How often somebody on the way to such a place carries something. */
  carries: { stall: 0.5, door: 0.22, tend: 0.3 },
  /** How long somebody stays indoors, in seconds. */
  inside: [15, 80],
  /** What they do where, and for how long. */
  doing: {
    seat: { clips: ["sits", "eases", "sitsOver", "sitsPane", "sitsTalk"], long: [50, 170] }, view: { clips: ["leans", "leans", "behind"], long: [30, 110] }, counter: { clips: ["points", "holds", "stand", "folds"], long: [20, 60] }, stall: { clips: ["works", "tends"], long: [90, 240] },
    tend: { clips: ["tends", "works"], long: [25, 80] }, screen: { clips: ["pane", "stand", "folds"], long: [15, 45] }, tram: { clips: ["waits", "pane", "folds", "behind", "stand"], long: [60, 90] }, cafe: { clips: ["sitsDrinks", "sitsTalk", "sitsDrinks", "sits", "eases"], long: [70, 220] }, bar: { clips: ["bars", "drinks", "bars"], long: [50, 160] }, dance: { clips: ["danceA", "danceB", "danceC"], long: [60, 200] }, queue: { clips: ["waits", "folds", "pane", "stand"], long: [20, 60] }, guard: { clips: ["behind", "stand"], long: [120, 400] },
    ride: { clips: ["sits", "sitsPane", "sits", "sitsOver"], long: [30, 90] }, // (In a train; elbow to elbow, so nobody spreads out.)
    talk: { clips: ["listens"], long: [45, 150], alone: "waits" },
  },
  /** Robes to the floor: these don't crouch, the hem would go through the ground. */
  upright: ["sea-liss-scholar", "sea-liss-cup-bearer"],
  /** Bodies that don't know a movement do this one instead. */
  instead: { handsUp: "wary", stroll: "walk", talkA: "talk", talkB: "talk", laughs: "talk", listens: "stand" },
  says: {
    greet: ["Calm water to you.", "Good tide, stranger.", "First time under two suns?", "You came down with the light, didn't you?"],
    stare: ["Look. An Earth walker.", "It really has no lines on its skin.", "So small, the ears.", "They say they come from one sun only."],
    aside: ["Mind your step.", "After you.", "Careful, I am carrying glass.", "Go on, go on."],
    sell: ["Sweet reef fruit, picked this morning!", "Lamps that burn under water!", "Fresh from the second tide!", "Try one, it costs nothing to try."],
  },
};
