/*! Open Historia — "The Earth is stopped, so this waits": the one line where he would do something there © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
import React from "react";
import { useRuntimeState } from "../../runtime/useRuntimeState.js";
import { EARTH_WAITS, hearsHim, isEarthStopped } from "../../runtime/space/age/earthWaits.js";

// The line for one kind of thing (earthWaits.js EARTH_WAITS), or "". `names`, `date`: whoever it is with, for whom nothing waits while they are up there with him.
export const useEarthWaits = (kind, { names = null, date = "" } = {}) => useRuntimeState("world", (world) => (isEarthStopped(world) && !(names?.length && hearsHim(world, date, names)) ? EARTH_WAITS[kind] : ""), names?.join("|")) || "";
export const EarthWaits = ({ kind, names, date, ...look }) => { const line = useEarthWaits(kind, { names, date }); return line ? <p role="note" data-oh-earth-waits="" {...look}>{line}</p> : null; };
