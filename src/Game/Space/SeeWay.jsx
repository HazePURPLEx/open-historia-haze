/*! Open Historia — a look at the road something would take, and back © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// Beside a world its road is out of sight. A press goes as far off as shows all of it, with the card still open (SpaceMap.jsx, map.see), and another comes back.
import React, { useEffect } from "react";
import { roadFrom, useRoad } from "./theirWay.js";

export function SeeWay({ map, plan }) {
  const to = plan ? roadFrom(plan.from, plan.to) : null, as = to ? `${to.level}:${to.star}` : "", seeing = map?.seeing || "";
  useRoad(map, plan);
  // (Another way to go may need another look; and with no way left there is nothing to look at.)
  useEffect(() => { if (map?.seeing && map.seeing !== as) map.see(to); }, [map, as]); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => () => map?.see?.(null), [map]);
  return to && map?.see ? <button type="button" className="oh-win-quiet" aria-pressed={Boolean(seeing)} onClick={() => map.see(seeing ? null : to)}>{seeing ? "Back to it" : "See the way there"}</button> : null;
}
