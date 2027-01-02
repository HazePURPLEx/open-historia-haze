/*! Open Historia — whether the worlds of the Liss, and the worlds made from a description, are open in this game © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// One word, given when the game is built: VITE_MADE_WORLDS. Without it players have neither, and everything is as it was before them; "liss": the worlds, city and portals of the Liss; "1": those, and the planets made from a description as well.
// Everything that shows of either asks here, and nowhere else. Who asks: docs/integration/worlds/liss-switch.md. Pure.
const WORD = import.meta.env?.VITE_MADE_WORLDS || "";
/** Whether the Liss can be visited. */
export const lissOpen = () => WORD === "1" || WORD === "liss";
/** Whether worlds are drawn from a description (Game/Space/made/join/which.js), with the rover that belongs to them. */
export const madeOpen = () => WORD === "1";
