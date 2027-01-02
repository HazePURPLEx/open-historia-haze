/*! Open Historia — the creatures kept for the first trial, and what is to be said of each © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// `many`: how many of them go together on the page. `says`: what was seen when each was looked at; `best`: among the best.
const row = (world, plan, seed, many, says = "", best = false) => ({ world, plan, seed, many, says, best });
export const WORDS = { wader: "tall wader", giant: "heavy grazer", lurker: "low hunter", squat: "wide-mouthed squatter", slender: "slender prowler", strider: "two-legged hunter", crawler: "eight-legged climber", runner: "hoofed runner", tank: "armoured grazer", jelly: "hopping jelly" };
export const KEPT = {
  swamp: { place: "p:delta-pavonis:3", line: "Wet skin, thin webs, rows of lights, and drops of light that hang like those under the mushrooms.", kinds: [
    ["jelly", 1, 6, "New: squashes, hops and wobbles, in every size", true],
    ["wader", 9, 3, "Best of the swamp: stripes, violet cheeks", true],
    ["wader", 13, 3, "Good: three eyes a side, a sail on its back", true],
    ["wader", 19, 2, "Good: paler than the rest, a trunk under its jaw", false],
    ["giant", 11, 3, "Best: the biggest here, wet hide, drops of light", true],
    ["giant", 18, 3, "Good by night, rather dark by day", false],
    ["giant", 10, 2, "Good: wide bands, violet cheeks", true],
    ["lurker", 12, 1, "Good: long jaws, violet frill", true],
    ["lurker", 9, 1, "Good: much like the other long jaw, in blue", false],
    ["squat", 10, 2, "Fair: simple body, plain legs", false],
    ["slender", 20, 3, "Good: its frill opens like a fan", false],
    ["slender", 11, 3, "Good: fins behind its cheeks, lights on feelers", false],
    ["strider", 12, 2, "Best: strong head and a good walk", true],
    ["strider", 16, 2, "Good: a crest at the back of its head", false],
  ].map((one) => row("swamp", ...one)) },
  red: { place: "p:alpha-centauri:4", line: "Dry scales, horn and plates, bands like those in the table mountains, and somewhere on most of them the blue of the sea.", kinds: [
    ["jelly", 1, 6, "New: one sees the grit it has swallowed", true],
    ["runner", 13, 4, "Best: long horns, blue mane, goes in herds", true],
    ["runner", 10, 4, "Best: dappled like the rocks", true],
    ["runner", 20, 3, "Good: short horns, heavier neck", false],
    ["tank", 9, 2, "Best: cracked hide, plates like stones", true],
    ["tank", 19, 3, "Good: a club at the end of its tail", true],
    ["strider", 12, 2, "Best: opens a blue fan", true],
    ["strider", 14, 2, "Good: long neck, closest to animals from Earth's past", false],
    ["wader", 11, 3, "Good: curled horns, tall", false],
    ["wader", 13, 2, "Good: horn on the nose, trunk from the chin", false],
    ["lurker", 12, 1, "Good: plated, very flat", false],
    ["lurker", 19, 1, "Best: blue jaws and a nose horn", true],
    ["slender", 20, 3, "Good: small, with a fan on its neck", false],
    ["slender", 14, 2, "Fair: its thorns stand in bunches", false],
  ].map((one) => row("red", ...one)) },
};
