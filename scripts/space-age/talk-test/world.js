/*! Open Historia — a made-up game for the test page for talking in a city © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// Mars Base in 2066 with somebody he is with and a friend, 900 in his pocket. Who is where, what strangers say, the dealer and the prices come from the game's own files; ANSWERS are examples written by hand, as this page has no AI.
import { withHisDays } from "../../../src/runtime/space/age/him.js";
import { AGES } from "../walk-test/cast.js";

export const DATE = "2066-04-02", plots = AGES[2066].plots, bars = AGES[2066].bars;
const begun = { circle: { people: [
  { id: "mia", name: "Mia Reed", group: "people", stage: "girlfriend", standing: "close", status: "active", born: "2032-04-05", where: "", role: "your girlfriend, a geologist" },
  { id: "tom", name: "Tom Hale", group: "friend", stage: "friend", standing: "warm", status: "active", born: "2029-06-01", where: "", role: "an old friend, a pilot" }] },
  character: { cash: 900 }, person: { name: "Rowan Marsh" }, gangs: {},
  hisSpace: { on: DATE, age: { on: DATE, tree: { found: [] }, fleets: [], colonies: [{ id: "col-1", name: "Mars Base", place: "mars", spot: 0, since: "2022-06-01", people: 60000, plots: plots.map((one) => ({ ...one, on: one.at === 31 ? "2066-02-01" : "2030-01-01" })) }], worlds: { mars: { bars: [100, 100, 100, 100] } }, him: { at: "col-1", with: ["mia", "tom"], since: "2066-03-01", left: "2066-03-01", due: "2066-03-05", there: true } } } };
export const world = withHisDays(begun, "2066-03-05");
export const ANSWERS = {
  "Mia Reed": ["You came down. I thought you'd be stuck up on that ship all week.", "I ate at the site. Dust and noodles. Come in, there's some left. The noodles, I mean.", "I found something today, by the way. A layer that shouldn't be there. I'll show you in the morning."],
  "Tom Hale": ["You're buying? Then I'm having the good one.", "They want me to fly the ore run again. Eleven days, one window, and a co-pilot who hums."],
  dealer: ["Every week, is it? Fine. For you. But don't go telling people I'm soft.", "Pleasure. Mind the puddle on your way out."],
  other: ["Me? You're talking to me?", "Honestly? The gravity's kind to my knees and the coffee's terrible. I'd not go back."],
};
export const OPENS = { dealer: [{ from: "them", text: "You're out late. Looking for something?" }] };
