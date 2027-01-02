/*! Open Historia — a new game's map opens on the country round his home © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// Once, in a game whose map he has never looked at on this device; from then on it opens where he left it (PoliticalMap/whereLeft.js).
import { useEffect, useState, useSyncExternalStore } from "react";
import { getLibraryState } from "../../../runtime/library.js";
import { getWhereHeIs, subscribeWhereHeIs } from "../../Map/whereHeIs.js";
import { flyFlat } from "../../PoliticalMap/store.js";
import { readLeft } from "../../PoliticalMap/whereLeft.js";
import { isSpaceShown } from "../../Space/openSpace.js";

export const HOME_ZOOM = 5;
const AGAIN_MS = 400, TIMES = 40, isNew = () => { try { return !readLeft(String(getLibraryState()?.activeGameId || "")).view; } catch { return false; } };
export const useHomeFirst = () => {
  const [first, setFirst] = useState(isNew), him = useSyncExternalStore(subscribeWhereHeIs, getWhereHeIs, getWhereHeIs);
  useEffect(() => {
    if (!first || !him) return undefined;
    let left = TIMES; const timer = setInterval(() => { if (isSpaceShown() || flyFlat({ lng: him.lng, lat: him.lat, zoom: HOME_ZOOM }) || --left <= 0) { clearInterval(timer); setFirst(false); } }, AGAIN_MS);
    return () => clearInterval(timer);
  }, [first, him]);
};
