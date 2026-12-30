/*! Open Historia — made worlds in the game: which worlds of the game are drawn this way © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// Only in a game that is built with VITE_MADE_WORLDS=1. Without it nothing here is asked for, and every world is as it was: so both ways can be built from the same code and held side by side.
// What a description says of the sky, of a sea, of towns, `finds` and `trails` counts for nothing here: the game has its own sky, light, colonies and ships. Pure.
import greymoon from "../worlds/greymoon.js";

const ON = import.meta.env?.VITE_MADE_WORLDS === "1";
const GREY = [
  { colours: ["#74726f", "#94928d"], wide: 90 },
  { colours: ["#5d5c5b", "#72706e"], patch: [420, 0.48, 0.62], much: 0.7 },
  { skin: "gravel", colours: ["#7d7a76", "#a5a29c"], patch: [46, 0.50, 0.64], much: 0.7 },
  { skin: "gravel", colours: ["#b3b0aa", "#d2cfc8"], rays: [3, 4, 0.22], much: 0.7 },
  { skin: "rock", colours: ["#615e5a", "#8d8a85"], steep: [0.17, 0.32], wide: 30 },
];
/** By the game's own name of a place. (The Earth's Moon is grey all over, and so are its stones: its maria and highlands come from its own map.) */
export const JOINED = Object.freeze({
  moon: { ...greymoon, name: "The Moon", finds: [], trails: [], ground: GREY, grows: greymoon.grows.map((one) => ({ ...one, tints: ["#8b8985", "#6c6a67", "#9f9d98"] })) },
});
/** The description a world of the game is drawn from, or null where it is as it always was. (These have no air. One that has been given air is another world, and has none yet.) */
export const madeOn = (place, bars, on = ON) => (on && JOINED[place] && bars.air < 0.05 && bars.life < 0.05 ? JOINED[place] : null);
