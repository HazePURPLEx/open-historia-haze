/*! Open Historia — a world's four numbers for drawing it, as they are seen to change © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
import { useMemo } from "react";
import { asFound, greenOn } from "../../runtime/space/age/green.js";
import { usePlayed } from "./usePlayed.js";
import { barsNow } from "./world/worldLook.js";

// Its bars for drawing: today's, and about what they were a year ago.
export const useWorldBars = (world, place, date, key, ready) => {
  const { now, bars, before } = useMemo(() => { const it = greenOn(world, place, date), found = asFound(place); return { now: it, bars: barsNow(it.bars), before: barsNow(it.bars.slice(0, 4).map((one, n) => Math.max(Math.min(one, found[n]), one - it.pace[n]))) }; }, [world, place, date]);
  const played = usePlayed(key, bars, before, ready); return { ...played, now, again: () => played.again(barsNow(asFound(place))) };
};
