/*! Open Historia — made worlds in the game: which worlds of the game are drawn this way © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// Only in a game that is built with VITE_MADE_WORLDS=1 (runtime/space/madeSwitch.js). Without it nothing here is asked for, and every world is as it was: so both ways can be built from the same code and held side by side.
// What a description says of the sky, of a sea, of towns, `finds` and `trails` counts for nothing here: the game has its own sky, light, colonies and ships. Pure.
import { madeOpen } from "../../../../runtime/space/madeSwitch.js";
import { placeAt } from "../../../../runtime/space/places.js";
import { madeOf } from "../ofPlace.js";
import greymoon from "../worlds/greymoon.js";

const ON = madeOpen();
/** Whether this game is built with them, and with what belongs to them: the rover (land/rover.js). */
export const madeWorlds = () => ON;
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
// Planets of other stars, each described by its kind (made/ofPlace.js). A first few, to try it on.
const TRIED = new Set(["p:trappist-1:1", "p:trappist-1:3", "p:groombridge-34:2"]), known = new Map(), NAMES = ["air", "warmth", "water", "life"], near = (bars, own) => NAMES.every((name, n) => Math.abs((bars[name] ?? 0) - (own?.[n] ?? 0) / 100) < 0.05);
// (A description with a sea shows one shore of it, the one he is set down at. A whole world of low land has wide bays as well, so that the sea is never far.)
const BAYS = { shape: "rolling", high: 34, wide: 3400, turns: 2 };
const planet = (place) => { if (!known.has(place)) { const say = madeOf(place); known.set(place, { ...say, whole: true, finds: [], trails: [], ...(say.sea ? { land: [...say.land, BAYS] } : {}) }); } return known.get(place); };
/** The description a world of the game is drawn from, or null where it is as it always was. (Each describes a world as it is when nobody has changed it. One that he has given air, or made green, is another world, and has none yet.) */
export const madeOn = (place, bars, on = ON) => (!on ? null : JOINED[place] ? (bars.air < 0.05 && bars.life < 0.05 ? JOINED[place] : null) : TRIED.has(place) && near(bars, placeAt(place)?.bars) ? planet(place) : null);
