/*! Open Historia — what the map he looks at does for space © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// One line over each of the Earth's maps, from the first day of a new game (runtime/space/age/forEarth.js): the next thing to do on it for space, or what
// he has of it. A press takes him there. Not while he is putting something on the map: what to press is said in its place (GameUI/forces.jsx).
import React, { useMemo, useSyncExternalStore } from "react";
import { backersAmong } from "../../runtime/space/age/backers.js";
import { FOR_EARTH } from "../../runtime/space/age/forEarth.js";
import { isCountrys } from "../../runtime/space/purse.js";
import { getInteractionMode, subscribeUnits } from "../Map/unitsController.js";
import { goOnEarth } from "../Space/earthMaps.js";

const placing = () => getInteractionMode().kind !== "idle";
export function ForSpace({ world, map, player, date }) {
  const row = useMemo(() => FOR_EARTH[map]({ world, player, date, home: String(world?.person?.home || ""), near: () => backersAmong(world, { date, player }) }), [world, map, player, date]), busy = useSyncExternalStore(subscribeUnits, placing);
  // (Who backs one, and stolen designs, are for one person who plays: a country has the line on the Atlas alone, its port.)
  if (busy || (map !== "atlas" && isCountrys(world, player))) return null;
  return <button type="button" className="oh-flat-watch oh-flat-space" onClick={() => goOnEarth(row.go)}><span className="oh-space-words"><span>For space</span>: <span>{row.words}</span></span></button>;
}
