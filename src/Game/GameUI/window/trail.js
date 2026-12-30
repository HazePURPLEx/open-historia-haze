/*! Open Historia — going somewhere from a name, and back © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// "Everything leads somewhere. Back takes you where you were" (docs/integration/one-look/plan.md). A press on a name (Link.jsx) goes to a spot,
// { screen, … }: a screen, and where in it. The window he was in has said where he was, so Back opens that again and says so ("‹ Tom Ashby"). Whatever he opens or shuts
// himself, from the bottom bar or with ✕, begins afresh, and so does another game. Nothing of it is kept or sent. (No React in the rules: they are tried on their own.)
import { useEffect, useSyncExternalStore } from "react";

const MOST = 20;
const MAP = Object.freeze({ screen: "map", said: "The map" });
// What a Back to a screen says where its spot has no name: it doesn't stand on the window yet, or he had left it before it could say.
const NAMES = Object.freeze({ power: "Power", you: "You", business: "Business", people: "People", plan: "Actions", science: "Science", events: "Events", phone: "Your phone", map: MAP.said });
// A spot is { screen, …, said }: `said` is what it is called on a Back that leads to it.
// `now`: where he is, or is on his way to, null while nothing has said; `behind`: where he was, the last at the end.
let state = Object.freeze({ now: null, behind: Object.freeze([]) });
const listeners = new Set();
const listen = (listener) => { listeners.add(listener); return () => listeners.delete(listener); };
const read = () => state;
const same = (a, b) => JSON.stringify(a) === JSON.stringify(b);
const set = (now, behind) => { if (same(state, { now, behind })) return; state = Object.freeze({ now, behind: Object.freeze(behind) }); for (const listener of [...listeners]) listener(); };

// How each screen is opened at a spot of its own: { "<screen>": (spot) => void }, and what the map has open just now, which has no window to say
// it. Given once by openSpot.js.
let doors = {}, onMap = () => ({});
export const setDoors = (given, map = () => ({})) => { doors = given; onMap = map; };
const open = (spot, behind) => { set(spot, behind); doors[spot.screen](spot); };
// Two spots are one place whatever each is called, and whichever has a part of it empty.
const bare = (spot) => JSON.stringify(Object.entries(spot).filter(([key, value]) => key !== "said" && value !== "" && value !== null && value !== undefined).sort(([a], [b]) => (a < b ? -1 : 1)));

// Where he goes by a name, with where he was behind him. False where there is no such screen. (Where he is already it is opened, and is no step.)
export const goTo = (spot) => {
  if (!spot || !Object.hasOwn(doors, spot.screen)) return false;
  const from = !state.now || state.now.screen === MAP.screen ? { ...MAP, ...onMap() } : state.now;
  open(spot, bare(from) === bare(spot) ? state.behind : [...state.behind, from].slice(-MOST));
  return true;
};
export const goBack = () => {
  const last = state.behind.at(-1);
  if (!last) return false;
  open(last, state.behind.slice(0, -1));
  return true;
};
// A window is open at `spot`, or he has moved about in it. One he opened himself begins afresh.
export const standAt = (spot) => set(spot, state.now?.screen === spot.screen ? state.behind : []);
// Another page of the same window, chosen from its menu: what he came through inside it is behind him no more.
export const afresh = (screen) => { let behind = state.behind; while (behind.length && behind.at(-1).screen === screen) behind = behind.slice(0, -1); set(state.now, behind); };
// An app of his phone he opened himself: he has gone somewhere else, and there is nothing to go back to. ("‹ Harriet Penrose" stood over every
// app after hers: BUGS.md B-555.)
export const onHisOwn = () => set(state.now, []);
// The panel that is open now (main.jsx), none for the map: another than where he is was opened by him, and none, shut by him. (It is told for them
// all, those that don't stand on the window too, and a window that makes way for a page of its own, the unit designer, isn't left.)
const PANELS = Object.freeze({ history: "events", social: "phone" });
export const panelIs = (panel) => { if (state.now && state.now.screen !== (panel ? PANELS[panel] || panel : MAP.screen)) set(null, []); };
export const whereHeIs = read;
try { globalThis.window?.addEventListener?.("oh:active-game-changed", () => set(null, [])); } catch { /* no window: tests */ }

const backOf = (behind) => { const last = behind.at(-1); return last ? { go: goBack, said: last.said || last.name || NAMES[last.screen] || "" } : null; };
// For a window: says where he is in it, and gives its Back, { go, said }, or null.
export const useWayBack = (spot) => {
  const { behind } = useSyncExternalStore(listen, read, read), key = spot ? JSON.stringify(spot) : "", screen = spot?.screen || "";
  useEffect(() => { if (key) standAt(JSON.parse(key)); }, [key]);
  return screen ? backOf(behind) : null;
};
// For the buttons along the bottom: where he is now, as the open window has said it.
export const useWhereHeIs = () => useSyncExternalStore(listen, read, read).now;
// The same for the map, while no window is over it.
export const useMapBack = () => { const { now, behind } = useSyncExternalStore(listen, read, read); return now?.screen === MAP.screen ? backOf(behind) : null; };
