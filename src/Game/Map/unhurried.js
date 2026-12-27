/*! Open Historia — what is under the flat map is brought up to date without hurry © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// The season and the weather are drawn on the ground of the Atlas, which lies unseen under Political and the Net. There, what is new of them (a
// day gone by, the weather a turn wrote) waits until the page has nothing to do, so that a skip and the opening of a game don't: working them out
// takes a third of a second. While space lies over the maps of the Earth it is not done at all. He finds them as they are today when he goes to the Atlas: what still waits by then is taken at once.
import { useEffect, useState, useSyncExternalStore } from "react";
import { MAP_SETTING_KEYS, useMapSettingValue } from "../../runtime/mapSettings.js";
import { isSimulationBusy } from "../AI/simulationStatus.js";
import { isSpaceOver, onSpaceOver } from "../Space/openSpace.js";

const SOON_MS = 1500;

const whenIdle = (work) => {
  let idle = 0, timer = 0;
  // (And never in the middle of a skip, however long it takes.)
  const wait = () => { timer = setTimeout(() => { idle = 0; if (isSimulationBusy()) wait(); else if (typeof requestIdleCallback === "function") idle = requestIdleCallback(() => (isSimulationBusy() ? wait() : work()), { timeout: 8000 }); else work(); }, SOON_MS); };
  wait();
  return () => { clearTimeout(timer); if (idle) cancelIdleCallback(idle); };
};

// `value` as it is now, or as it was a moment ago where nobody sees it (`afar`: under the flat map); null before there was any.
export const useUnhurried = (value, afar) => {
  const seen = useMapSettingValue(MAP_SETTING_KEYS.mapMode, "political") === "world" || !afar, under = useSyncExternalStore(onSpaceOver, isSpaceOver, isSpaceOver), now = seen && !under;
  const [held, hold] = useState(now ? value : null);
  if (now && held !== value) hold(value);
  useEffect(() => (now || under || held === value ? undefined : whenIdle(() => hold(value))), [now, under, held, value]);
  return now ? value : held;
};

// What the page of a map that space lies over goes by: as it was when space came over it, and as it is from the moment space goes. A skip of space would
// otherwise have a map that nobody sees drawn anew with everything else.
export const useAsLastSeen = (value) => {
  const under = useSyncExternalStore(onSpaceOver, isSpaceOver, isSpaceOver), [seen, hold] = useState(value);
  if (!under && seen !== value) hold(value);
  return under ? seen : value;
};
