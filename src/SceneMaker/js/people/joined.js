// Whose face may come from which heads, by when they came into the game. Somebody nobody has chosen a look for gets a head by their name, out of the list (newcomer.js): with every head added to it some of them
// would get another face in a game that is running. So a game keeps how many heads there were when it began (`faces` in its game record), and the card of somebody who joins later how many there were by then
// (`faces` on the card, runtime/circle.js). The list is only ever added to at its end, so a number says it all. A game that says nothing is from before this was kept. Pure, but for the one game that is open.
import { WHOLE_HEADS } from "./heads-list.js";

/** How many there were in every game made before this was kept (version 0.0.43). */
export const BEFORE = 68;
/** How many there are now: for a new game, and for whoever joins one. */
export const NOW = WHOLE_HEADS.length;
/** A number of heads as it is kept, or 0 where it is none. */
export const soundFaces = (value) => { const n = Number(value); return Number.isInteger(n) && n > 0 ? n : 0; };

const fold = (name) => String(name ?? "").replace(/\s+/g, " ").trim().toLowerCase();
let began = Infinity, people = null, by = new Map(), seen = new Set();
/** The game that is open: its record, and its world. Null for either where none is, and then every head is anybody's. */
export const openGame = (game) => { began = game ? soundFaces(game.faces) || BEFORE : Infinity; if (!game) seen = new Set(); };
export const openWorld = (world) => { const now = Array.isArray(world?.circle?.people) ? world.circle.people : null; if (now === people) return; people = now; by = new Map((now || []).filter((one) => soundFaces(one?.faces)).map((one) => [fold(one.name), soundFaces(one.faces)])); };
/** How many heads, from the first, somebody of this name may have one of. */
export const facesFor = (name) => { if (began === Infinity) return Infinity; const whose = fold(name); seen.add(whose); return by.get(whose) ?? began; };
/** What the card of somebody new keeps: all there are now, or those of the game's beginning for one whose face was shown before they had a card (a captain seen in a station, then written down). */
export const facesOnJoining = (name) => (began !== Infinity && seen.has(fold(name)) ? began : NOW);
