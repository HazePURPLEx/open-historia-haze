/*! Open Historia — going somewhere from a name, and back © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// "Everything leads somewhere. Back takes you where you were" (docs/integration/one-look/plan.md). A press on a name (Link.jsx) goes to a spot,
// { screen, … }: a screen, and where in it. The window he was in has said where he was, so Back opens that again and says so ("‹ Tom Ashby"). Whatever he opens or shuts
// himself, from the bottom bar or with ✕, begins afresh. Nothing of it is kept or sent. (No React in the rules: they are tried on their own.)
import { useEffect, useSyncExternalStore } from "react";

const MOST = 20;
const MAP = Object.freeze({ screen: "map", said: "The map" });
// A spot is { screen, …, said }: `said` is what it is called on a Back that leads to it.
// `now`: where he is, null while nothing has said; `behind`: where he was, the last at the end.
let state = Object.freeze({ now: null, behind: Object.freeze([]) }), arriving = false;
const listeners = new Set();
const listen = (listener) => { listeners.add(listener); return () => listeners.delete(listener); };
const read = () => state;
const same = (a, b) => JSON.stringify(a) === JSON.stringify(b);
const set = (now, behind) => { if (same(state, { now, behind })) return; state = Object.freeze({ now, behind: Object.freeze(behind) }); for (const listener of [...listeners]) listener(); };

// How each screen is opened at a spot of its own: { "<screen>": (spot) => void }, given once by openSpot.js.
let doors = {};
export const setDoors = (given) => { doors = given; };
// (The map has no window to say that he is there.)
const open = (spot, behind) => {
  arriving = spot.screen !== MAP.screen;
  set(arriving ? state.now : spot, behind);
  doors[spot.screen](spot);
};

// Where he goes by a name, with where he was behind him. False where there is no such screen.
export const goTo = (spot) => {
  if (!spot || !Object.hasOwn(doors, spot.screen)) return false;
  const from = state.now || MAP;
  if (!same(from, spot)) open(spot, [...state.behind, from].slice(-MOST));
  return true;
};
export const goBack = () => {
  const last = state.behind.at(-1);
  if (!last) return false;
  open(last, state.behind.slice(0, -1));
  return true;
};
// A window is open at `spot`, or he has moved about in it. One he opened himself begins afresh.
export const standAt = (spot) => {
  const behind = arriving || state.now?.screen === spot.screen ? state.behind : [];
  arriving = false;
  set(spot, behind);
};
// Another page of the same window, chosen from its menu: what he came through inside it is behind him no more.
export const afresh = (screen) => { let behind = state.behind; while (behind.length && behind.at(-1).screen === screen) behind = behind.slice(0, -1); set(state.now, behind); };
// The window of a screen is shut: by him, or as a name in it opened another.
export const leave = (screen) => { if (state.now?.screen === screen) set(null, arriving ? state.behind : []); };
export const whereHeIs = read;

const backOf = (behind) => (behind.length ? { go: goBack, said: behind.at(-1).said || "" } : null);
// For a window: says where he is in it, and gives its Back, { go, said }, or null.
export const useWayBack = (spot) => {
  const { behind } = useSyncExternalStore(listen, read, read), key = spot ? JSON.stringify(spot) : "", screen = spot?.screen || "";
  useEffect(() => { if (key) standAt(JSON.parse(key)); }, [key]);
  useEffect(() => (screen ? () => leave(screen) : undefined), [screen]);
  return screen ? backOf(behind) : null;
};
// The same for the map, while no window is over it.
export const useMapBack = () => { const { now, behind } = useSyncExternalStore(listen, read, read); return now?.screen === MAP.screen ? backOf(behind) : null; };
