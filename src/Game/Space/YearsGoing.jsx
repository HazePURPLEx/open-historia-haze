/*! Open Historia — the years going by, while a skip of space is worked out © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// The month it has come to, how far that is, and the last thing that happened (yearsGoing.js). Over the map of space, or on the Timeline where he pressed it there.
import React, { useSyncExternalStore } from "react";
import { reduceMotionEnabled } from "../../runtime/mapSettings.js";
import { onYears, yearsNow } from "./yearsGoing.js";
import { daySaid } from "./spaceView.js";
import "./yearsGoing.css";

const MONTH = new Intl.DateTimeFormat("en-GB", { month: "long", timeZone: "UTC" });
const dayOf = (date) => Date.parse(`${date}T00:00:00Z`);
export function YearsGoing({ small = false }) {
  const now = useSyncExternalStore(onYears, yearsNow, yearsNow);
  if (!now) return null;
  const { from, to, day, says } = now, part = Math.min(1, (dayOf(day) - dayOf(from)) / Math.max(1, dayOf(to) - dayOf(from)));
  return <div className="oh-years-going" data-small={small ? "" : undefined} data-still={reduceMotionEnabled() ? "" : undefined}>
    <p className="oh-years-said" role="status">Space moves on to {daySaid(to)}.</p>
    <b aria-hidden="true" data-no-translate=""><span>{MONTH.format(dayOf(day))}</span> {Number(day.slice(0, -6))}</b>
    <i aria-hidden="true"><em style={{ transform: `scaleX(${part})` }} /></i>
    <p aria-hidden="true" data-no-translate="" key={says}>{says ? `${says}.` : "\u00a0"}</p>
  </div>;
}
