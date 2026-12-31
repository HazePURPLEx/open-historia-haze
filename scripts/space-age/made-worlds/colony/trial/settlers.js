/*! Open Historia — the trial of a colony one walks in: who lives there © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// Not part of the game. Ordinary people out of the game's own Editor, as they are in every town, and two in suits for outside. bakePeople.mjs beside this makes their light doubles; `nth` says who.
import liss from "../../../../../src/Game/Space/made/crowd/peoples/liss.js";

const HIM = ["Idris Okafor", "Marek Lind", "Kenji Mori", "Samir Aziz", "Leon Brandt", "Pavel Novak"], HER = ["Rosa Lind", "Zola Dube", "Ines Costa", "Leila Haddad", "Ruth Weiss", "Nadia Petrova"];
/** Their names by `nth`: even numbers are women, as the tools want it. 12 and 13 wear suits. */
export const WHO = Array.from({ length: 12 }, (_, n) => ({ nth: n, drawn: n % 2 ? "him" : "her", name: (n % 2 ? HIM : HER)[n >> 1], age: 26 + ((n * 7) % 31) })), SUITED = [12, 13];

export default {
  ...liss, name: "settlers", pack: "people.bin", who: ({ nth }) => (nth < 12 ? 1 : 0), once: {}, pairs: 0.4, body: () => null, dressed: null, guard: "", needs: { seat: "sits", cafe: "sits" }, only: {},
  day: [{ till: 24, does: { door: 4, counter: 6, talk: 5, cafe: 6, stall: 3, tend: 3, stroll: 5 } }],
  walks: { easy: 3.5, brisk: 2, amble: 2, loose: 1.6, light: 1.6, clasped: 1.2, stroll: 1.4, heavy: 1 }, upright: [],
  says: { greet: ["Good day.", "You are back!", "Morning, founder."], stare: ["Mind the wet floor."], aside: ["After you.", "Excuse me."], sell: ["Tomatoes, picked today!", "Fresh bread in ten minutes!"] },
};
