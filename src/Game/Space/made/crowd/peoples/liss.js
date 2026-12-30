/*! Open Historia — made worlds, crowds: the Liss of the sea © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// One people as a crowd: who is seen, what they do at which hour, how they walk and stand, and the few things they call out. No rules and no code; another people is another file like this one.
export default {
  name: "liss", pack: "crowd-liss.bin",
  /** How often somebody who looks like that is seen, against each of the others. (0: never.) */
  who: ({ name, kind }) => ({ "sea-liss-scholar": 1.3, "sea-liss-cup-bearer": 1.0, "sea-liss-city-guard": 0.7, "sea-liss-commander": 0.5, "green-liss-scout": 0.25 })[name] ?? (kind === "liss" ? 1 : 0),
  /** Who is there only once, however many there are. */
  once: { "sea-liss-commander": 1, "green-liss-scout": 2 },
  /** How many of a hundred go about with somebody. */
  pairs: 0.36,
  /** What they do until an hour of the day (24 of them), and how often against the rest. */
  day: [
    { till: 5, does: { door: 5, view: 3, stroll: 3, seat: 1, tend: 1 } },
    { till: 9, does: { view: 6, tram: 3, door: 4, stroll: 2, stall: 1, talk: 2, tend: 2 } },     // (They sing the sun up; then to work.)
    { till: 12, does: { door: 5, tram: 2, stall: 3, counter: 3, tend: 3, talk: 3, screen: 2, stroll: 3, seat: 1, view: 1 } },
    { till: 14, does: { seat: 7, view: 5, talk: 4, counter: 2, stall: 1, stroll: 2, door: 1 } },  // (At noon they rest.)
    { till: 18, does: { door: 4, tram: 2, stall: 3, counter: 3, tend: 3, talk: 3, screen: 2, stroll: 3, seat: 2, view: 2 } },
    { till: 23, does: { counter: 5, stall: 3, talk: 6, seat: 4, stroll: 4, view: 3, tram: 2, door: 2 } }, // (In the evening they trade, and tell each other things.)
    { till: 24, does: { door: 5, view: 3, stroll: 3, talk: 2 } },
  ],
  walks: { easy: 4, proud: 3, brisk: 2.5, loose: 1.5, stroll: 1.2, reads: 0.8 },
  /** How often somebody on the way to such a place carries something. */
  carries: { stall: 0.5, door: 0.22, tend: 0.3 },
  /** How long somebody stays indoors, in seconds. */
  inside: [15, 80],
  /** What they do where, and for how long. */
  doing: {
    seat: { clips: ["sits", "eases", "sitsOver", "sitsPane", "sitsTalk"], long: [50, 170] }, view: { clips: ["leans", "leans", "behind"], long: [30, 110] }, counter: { clips: ["points", "holds", "stand", "folds"], long: [20, 60] }, stall: { clips: ["works", "tends"], long: [90, 240] },
    tend: { clips: ["tends", "works"], long: [25, 80] }, screen: { clips: ["pane", "stand", "folds"], long: [15, 45] }, tram: { clips: ["waits", "pane", "folds", "behind", "stand"], long: [60, 90] }, talk: { clips: ["listens"], long: [45, 150], alone: "waits" },
  },
  /** Bodies that don't know a movement do this one instead. */
  instead: { stroll: "walk", talkA: "talk", talkB: "talk", laughs: "talk", listens: "stand" },
  says: {
    greet: ["Calm water to you.", "Good tide, stranger.", "First time under two suns?", "You came down with the light, didn't you?"],
    stare: ["Look. An Earth walker.", "It really has no lines on its skin.", "So small, the ears.", "They say they come from one sun only."],
    aside: ["Mind your step.", "After you.", "Careful, I am carrying glass.", "Go on, go on."],
    sell: ["Sweet reef fruit, picked this morning!", "Lamps that burn under water!", "Fresh from the second tide!", "Try one, it costs nothing to try."],
  },
};
