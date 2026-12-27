/*! Open Historia — the Space screen's place in the game, and the word after a launch © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// The screen is fetched the first time it is opened. Once a rocket is up (Map/strikeScene.js LAUNCH_REACHED_ORBIT_EVENT), a line says what it carried
// and where that is now, and shows him.
import React, { lazy, Suspense, useCallback, useEffect, useState } from "react";
import { useLibraryState } from "../../runtime/library.js";
import { getRuntimeValue } from "../../runtime/runtimeStore.js";
import { LAUNCH_REACHED_ORBIT_EVENT } from "../Map/strikeScene.js";
import { launchSaid } from "./launchSaid.js";
import { onSpaceShut, onWantedSpace, openSpace, setSpaceShown } from "./openSpace.js";
import "../../assets/fonts/figtree.css";
import "./space.css";

const SpaceScreen = lazy(() => import("./SpaceScreen.jsx"));
const SAID_MS = 14000;

export function SpaceHost() {
  const { activeGame } = useLibraryState(), game = String(activeGame?.id || ""), [open, setOpen] = useState(""), [said, setSaid] = useState(null);
  useEffect(() => onWantedSpace(() => { setSaid(null); setOpen(game); }), [game]);
  useEffect(() => {
    let timer = 0;
    const up = (event) => { const next = launchSaid(getRuntimeValue("world"), String(getRuntimeValue("game")?.country ?? ""), event?.detail?.id, String(getRuntimeValue("game")?.gameDate ?? "")); if (!next) return; setSaid(next); window.clearTimeout(timer); timer = window.setTimeout(() => setSaid(null), SAID_MS); };
    window.addEventListener(LAUNCH_REACHED_ORBIT_EVENT, up);
    return () => { window.removeEventListener(LAUNCH_REACHED_ORBIT_EVENT, up); window.clearTimeout(timer); };
  }, []);
  const close = useCallback(() => setOpen(""), []), shown = Boolean(open) && open === game;
  useEffect(() => onSpaceShut(close), [close]);
  useEffect(() => { setSpaceShown(shown); return () => setSpaceShown(false); }, [shown]);
  return <>
    {shown && <Suspense fallback={null}><SpaceScreen game={game} onClose={close} /></Suspense>}
    {said && !open && <div className="oh-launch-said" role="status"><span data-no-translate="">{said.text}</span><button type="button" onClick={() => openSpace({ place: said.place, craft: said.craft })}>See it</button><button type="button" aria-label="Close" onClick={() => setSaid(null)}>✕</button></div>}
  </>;
}
