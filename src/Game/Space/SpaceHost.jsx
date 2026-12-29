/*! Open Historia — the Space screen's place in the game, and the word after a launch © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// The map (SpaceMap.jsx) lies where the Earth's own do, behind the date and the rest, and is fetched the first time it is opened. SpaceSaid is the line once a
// rocket is up (Map/strikeScene.js LAUNCH_REACHED_ORBIT_EVENT): what it carried and where that is now, with a way to it.
import React, { lazy, Suspense, useCallback, useEffect, useMemo, useRef, useState, useSyncExternalStore } from "react";
import { useLibraryState } from "../../runtime/library.js";
import { reduceMotionEnabled } from "../../runtime/mapSettings.js";
import { getRuntimeValue } from "../../runtime/runtimeStore.js";
import { readIn } from "../../runtime/space/readIn.js";
import { useRuntimeState } from "../../runtime/useRuntimeState.js";
import { LAUNCH_REACHED_ORBIT_EVENT } from "../Map/strikeScene.js";
import { landOnFlat } from "../PoliticalMap/store.js";
import { launchSaid } from "./launchSaid.js";
import { isSpaceShown, onSpaceShown, onSpaceShut, isSpaceOver, onSpaceOver, onWantedSpace, openSpace, setSpaceOver, setSpaceShown } from "./openSpace.js";
import "../../assets/fonts/figtree.css";
import "./space.css";

const fetched = () => import("./SpaceMap.jsx"), SpaceMap = lazy(fetched);
// Fetched before he asks for it, as he comes near the button or to the edge of the map.
export const warmSpace = () => { void fetched().then((all) => all.warm()).catch(() => {}); };
const SAID_MS = 14000, FADE_MS = 520;
export const useSpaceShown = () => useSyncExternalStore(onSpaceShown, isSpaceShown, isSpaceShown);
export const useSpaceOver = () => useSyncExternalStore(onSpaceOver, isSpaceOver, isSpaceOver);

// `drawer`: how wide the one open on the right is; `events`: whether the events are open on the left.
export function SpaceHost({ drawer = 0, events = false, page = null, onPage }) {
  const { activeGame } = useLibraryState(), game = String(activeGame?.id || ""), [open, setOpen] = useState(""), [going, setGoing] = useState(false), [ready, setReady] = useState(false), timer = useRef(0);
  useEffect(() => onWantedSpace(() => { window.clearTimeout(timer.current); setGoing(false); setOpen(game); if (!open) setReady(false); }), [game, open]);
  // (Come down on the Earth, `over` is what of it was under him: the map there is brought to the same spot, and this goes out over it.)
  const close = useCallback((over) => { if (over?.radius) landOnFlat(over); setGoing(true); window.clearTimeout(timer.current); timer.current = window.setTimeout(() => { setOpen(""); setGoing(false); setReady(false); }, reduceMotionEnabled() ? 0 : FADE_MS); }, []);
  useEffect(() => () => window.clearTimeout(timer.current), []);
  const world = useRuntimeState("world", (value) => value), player = useRuntimeState("game", (value) => value?.country) || "", coin = useRuntimeState("game", (value) => value?.economicDisplayCurrency) || "";
  // (Everything in space says its prices in this: another money draws the page anew.)
  const money = useMemo(() => readIn(world, { country: player, economicDisplayCurrency: coin }), [world, player, coin]);
  const here = Boolean(open) && open === game, shown = here && !going;
  useEffect(() => onSpaceShut(() => close()), [close]);
  useEffect(() => { setSpaceShown(shown); return () => setSpaceShown(false); }, [shown]);
  useEffect(() => { if (!shown || !ready) { setSpaceOver(false); return undefined; } const wait = window.setTimeout(() => setSpaceOver(true), reduceMotionEnabled() ? 0 : FADE_MS); return () => window.clearTimeout(wait); }, [shown, ready]);
  useEffect(() => () => setSpaceOver(false), []);
  const onReady = useCallback(() => setReady(true), []);
  return here ? <Suspense fallback={null}><SpaceMap key={`${game}:${money}`} {...{ game, drawer, events, going, ready, page, onPage }} onClose={close} onReady={onReady} /></Suspense> : null;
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
