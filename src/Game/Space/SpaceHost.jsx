/*! Open Historia — the Space screen's place in the game, and the word after a launch © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// The map (SpaceMap.jsx) lies where the Earth's own do, behind the date and the rest, and is fetched the first time it is opened. SpaceSaid is the line once a
// rocket is up (Map/strikeScene.js LAUNCH_REACHED_ORBIT_EVENT): what it carried and where that is now, with a way to it.
import React, { lazy, Suspense, useCallback, useEffect, useRef, useState, useSyncExternalStore } from "react";
import { useLibraryState } from "../../runtime/library.js";
import { reduceMotionEnabled } from "../../runtime/mapSettings.js";
import { getRuntimeValue } from "../../runtime/runtimeStore.js";
import { LAUNCH_REACHED_ORBIT_EVENT } from "../Map/strikeScene.js";
import { landOnFlat } from "../PoliticalMap/store.js";
import { launchSaid } from "./launchSaid.js";
import { isSpaceShown, onSpaceShown, onSpaceShut, onWantedSpace, openSpace, setSpaceShown } from "./openSpace.js";
import "../../assets/fonts/figtree.css";
import "./space.css";

const SpaceMap = lazy(() => import("./SpaceMap.jsx"));
const SAID_MS = 14000, FADE_MS = 520;
export const useSpaceShown = () => useSyncExternalStore(onSpaceShown, isSpaceShown, isSpaceShown);

// `drawer`: how wide the one open on the right is; `events`: whether the events are open on the left.
export function SpaceHost({ drawer = 0, events = false }) {
  const { activeGame } = useLibraryState(), game = String(activeGame?.id || ""), [open, setOpen] = useState(""), [going, setGoing] = useState(false), timer = useRef(0);
  useEffect(() => onWantedSpace(() => { window.clearTimeout(timer.current); setGoing(false); setOpen(game); }), [game]);
  // (Come down on the Earth, `over` is what of it was under him: the map there is brought to the same spot, and this goes out over it.)
  const close = useCallback((over) => { if (over?.radius) landOnFlat(over); setGoing(true); window.clearTimeout(timer.current); timer.current = window.setTimeout(() => { setOpen(""); setGoing(false); }, reduceMotionEnabled() ? 0 : FADE_MS); }, []);
  useEffect(() => () => window.clearTimeout(timer.current), []);
  const here = Boolean(open) && open === game, shown = here && !going;
  useEffect(() => onSpaceShut(() => close()), [close]);
  useEffect(() => { setSpaceShown(shown); return () => setSpaceShown(false); }, [shown]);
  return here ? <Suspense fallback={null}><SpaceMap key={game} {...{ game, drawer, events, going }} onClose={close} /></Suspense> : null;
}

export function SpaceSaid() {
  const [said, setSaid] = useState(null), shown = useSpaceShown();
  useEffect(() => onWantedSpace(() => setSaid(null)), []);
  useEffect(() => {
    let timer = 0;
    const up = (event) => { const next = launchSaid(getRuntimeValue("world"), String(getRuntimeValue("game")?.country ?? ""), event?.detail?.id, String(getRuntimeValue("game")?.gameDate ?? "")); if (!next) return; setSaid(next); window.clearTimeout(timer); timer = window.setTimeout(() => setSaid(null), SAID_MS); };
    window.addEventListener(LAUNCH_REACHED_ORBIT_EVENT, up);
    return () => { window.removeEventListener(LAUNCH_REACHED_ORBIT_EVENT, up); window.clearTimeout(timer); };
  }, []);
  return said && !shown ? <div className="oh-launch-said" role="status"><span data-no-translate="">{said.text}</span><button type="button" onClick={() => openSpace({ place: said.place, craft: said.craft })}>See it</button><button type="button" aria-label="Close" onClick={() => setSaid(null)}>✕</button></div> : null;
}
