/*! Open Historia — what a rocket would save from the spot he is about to buy © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// While something of his waits for its place on the map (Map/placingProperty.js), the spot under the pointer says what it is worth to a rocket
// (runtime/space/launchSite.js): land of his is a launch site too. On a phone, with no pointer, it is the middle of the map. Nothing under it is covered.
import React, { useEffect, useRef, useState, useSyncExternalStore } from "react";
import { launchSaves } from "../../runtime/space/launchSite.js";
import { getInteractionMode, subscribeUnits } from "../Map/unitsController.js";
import { latOf } from "./geometry.js";
import { spotOn } from "./onBall.js";

const waits = () => ["property-buy", "property-place"].includes(getInteractionMode().kind);
export function LaunchHere({ view }) {
  const on = useSyncExternalStore(subscribeUnits, waits, waits), at = useRef(null), [saves, setSaves] = useState(null);
  useEffect(() => {
    if (!on) return undefined;
    const map = at.current?.closest(".oh-flat")?.querySelector("canvas[tabindex]"), read = (x, y) => { const now = view(); if (now) setSaves(Math.round(launchSaves({ lat: latOf(spotOn(now, x, y)[1]) }) * 100)); };
    const move = (event) => { const box = map.getBoundingClientRect(); read(event.clientX - box.left, event.clientY - box.top); }, middle = () => { const now = view(); if (now) read(now.width / 2, now.height / 2); };
    middle(); map?.addEventListener("pointermove", move);
    return () => map?.removeEventListener("pointermove", move);
  }, [on, view]);
  if (!on) return null;
  return <p className="oh-flat-said" ref={at} role="status" hidden={!saves}>{`A rocket costs ${saves}% less to launch from here`}</p>;
}
