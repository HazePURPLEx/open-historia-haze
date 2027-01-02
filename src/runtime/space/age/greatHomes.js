/*! Open Historia — where the great peoples live © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// Apart from homes.js, which gives it on: the lanes between the stars ask for it, and with them every way in space, so it may ask for nothing itself. Nothing is told to the AI. Pure.
const home = (people, look, says) => Object.freeze({ people, look, says });
// By the world's key. All round the galaxy, and none in its middle (galaxyShape.js MIDDLE). The Hurn have the Liss and the Kessari within reach, and the machines have the Thrum. (The Hurn are five houses, `hurn-1` to `hurn-5`: whichever he has met.)
export const GREAT_HOMES = Object.freeze({
  "p:r165-3:3": home("liss", "liss", "Warm seas no deeper than a tree is high, towns like flowers on them, and a thin ring of docks."),
  "p:r212-3:3": home("hurn", "hurn", "Rust red and windy, with fortresses cut into its canyons."),
  "p:r258-3:3": home("kessari", "kessari", "One long summer of sand, and a round city in it where everything has a price."),
  "p:r300-5:4": home("green", "green", "One wood from sea to sea, older than any of the towns in its branches."),
  "p:r356-9:4": home("velune", "velune", "It is always dusk there, and its people sleep by day in dark lofts and fly to the lamps at night."),
  "p:r373-6:3": home("naiun", "naiun", "One sea, with a few islands in it. Its towns are at the bottom, and on dark nights one sees them shine from above."),
  "p:r185-2:3": home("thrum", "thrum", "Eaten hollow, and glowing from inside."),
  "p:r416-7:3": home("ouranth", "ouranth", "A dim star, half wrapped in a shell that nobody finished."),
  "p:r235-8:3": home("ordin", "kept", "One city from pole to pole, with its lights in perfect lines."),
  "p:r280-6:1": home("ordin", "forge", "Black drums that turn, with fire between them."),
  "p:r224-4:4": home("ordin", "mind", "A whole planet turned into one mind."),
});
/** The world one of them lives on, "" for anybody else. */
export const greatHomeOf = (id) => Object.keys(GREAT_HOMES).find((place) => GREAT_HOMES[place].people === id) || "";
