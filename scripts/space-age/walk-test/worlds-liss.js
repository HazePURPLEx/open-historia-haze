/*! Open Historia — a tide city of the Liss, for the test page for walking © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// What walk.js asks of a world is said in worlds-mars.js. All three places are in one city: `same` says so, and he is only set down somewhere else.
import { DECKS } from "../../../src/Game/Space/walk/isles/plan.js";
import { createIsles } from "../../../src/Game/Space/walk/isles/scene.js";
import { makeLiss } from "./liss.js";

const port = DECKS.find((one) => one.what === "port"), market = DECKS.find((one) => one.what === "market"), homes = DECKS.find((one) => one.what === "homes"), two = (him, her, at, turn) => ({ him: { liss: him }, her: { liss: her }, at, turn }), one = (who, liss, at, turn) => ({ [who]: { liss }, at, turn });
const people = [one("her", "speaker", [port.x - 13, port.z + 9], 105), two("red", "green", [2, 19], -25), one("her", "weaver", [-6, 17], 160), two("keeper", "captain", [market.x - 3, market.z - 9], 60), one("him", "singer", [market.x + 8, market.z + 4], 20), two("singer", "weaver", [homes.x - 4, homes.z + 6], 10), two("red", "speaker", [9, -9], 30), one("her", "green", [-19, 5], 60)];
const all = { same: "city", people, ship: { at: [port.x + 3, 2.6, port.z - 1], turn: 60 } };
export const STARTS = { port: { ...all, name: "Port", said: "Beside your ship", at: [port.x + 9, port.z + 13], turn: -62 }, square: { ...all, name: "Square", said: "The council's shell", at: [9, 30], turn: -14 }, homes: { ...all, name: "Homes", said: "Among the houses", at: [homes.x - 14, homes.z + 13], turn: 45 } };
export const FIRST = "port", ASKED = "Where you start", FOLK = { make: makeLiss, layer: 1 }, of = (key) => `from the ${key}`;
export const build = ({ canvas }) => ({ walk: createIsles({ canvas }), air: null });
