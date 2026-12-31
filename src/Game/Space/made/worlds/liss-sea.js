/*! Open Historia — made worlds: the open sea of the Liss' home, where nobody lives, for a boat that crosses it © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// Not a place to walk in: space/boat/crossing.js rushes through it on the way from one island to another. Tall rocks with round heads stand in warm water on both sides, and a way of deep water is kept open between them (ROAD). Metres, x east, z south, the sea at 0.
import { hoursOf } from "../lissHours.js";
import home from "./liss.js";

export const ROAD = Object.freeze({ half: 26, edge: 30, deep: -14, bend: 90, long: 560 });
export default {
  ...home, name: "The open sea", seed: 947, base: -9, kit: "ruins", towns: null, finds: [], grows: [],
  ...hoursOf({ way: 318, moon: [30, 22] }),
  sea: { at: 0, colour: "#1c8f9a", drink: [0.17, 0.034, 0.024], foam: "#ffffff", ledge: 1 },
  land: [
    { shape: "rolling", high: 3.6, wide: 170 },
    { shape: "islands", every: 900, wide: [90, 300], high: [20, 120], chance: 0.5 },
    { shape: "stacks", every: 118, wide: [12, 40], high: [30, 130], chance: 0.8 },
    { shape: "stacks", every: 96, wide: [8, 26], high: [16, 90], chance: 0.8 },
    { shape: "seaway", ...ROAD },
  ],
};
