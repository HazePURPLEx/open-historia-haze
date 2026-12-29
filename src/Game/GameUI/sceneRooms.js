/*! Open Historia — tells the scene maker which rooms are home where he is © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// Asked before a picture of a scene is opened, so that one on Mars isn't in a city flat: the rooms of up there, and what is outside
// their windows, are Space/roomView.js's. Where that can't be known, a scene is on the Earth, as it always was.
import { readWorldState } from "../../runtime/gameState.js";
import { getRuntimeValue } from "../../runtime/runtimeStore.js";

export const roomsReady = async (world = null, how = undefined) => {
  try { const [now, { roomsFor }] = await Promise.all([world || readWorldState(), import("../Space/roomView.js")]); roomsFor(now, String(getRuntimeValue("game")?.gameDate ?? ""), how); } catch (error) { console.warn("Where he is isn't known to the scene maker, so a scene is on the Earth.", error); }
};
