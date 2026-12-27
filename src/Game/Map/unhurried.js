/*! Open Historia — what is under the flat map is brought up to date without hurry © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// The season and the weather are drawn on the ground of the Atlas, which lies unseen under Political and the Net. There, what is new of them (a
// day gone by, the weather a turn wrote) waits until the page has nothing to do, so that a skip and the opening of a game don't: working them out
// takes a third of a second. He finds them as they are today when he goes to the Atlas: what still waits by then is taken at once.
import { useEffect, useState } from "react";
import { MAP_SETTING_KEYS, useMapSettingValue } from "../../runtime/mapSettings.js";

const SOON_MS = 1500;

const whenIdle = (work) => {
  let idle = 0;
  const timer = setTimeout(() => { if (typeof requestIdleCallback === "function") idle = requestIdleCallback(work, { timeout: 8000 }); else work(); }, SOON_MS);
  return () => { clearTimeout(timer); if (idle) cancelIdleCallback(idle); };
};

// `value` as it is now, or as it was a moment ago where nobody sees it (`afar`: under the flat map); null before there was any.
export const useUnhurried = (value, afar) => {
  const seen = useMapSettingValue(MAP_SETTING_KEYS.mapMode, "political") === "world" || !afar;
  const [held, hold] = useState(seen ? value : null);
  if (seen && held !== value) hold(value);
  useEffect(() => (seen || held === value ? undefined : whenIdle(() => hold(value))), [seen, held, value]);
  return seen ? value : held;
};
