/*! Open Historia — the votes on his calendar © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// What is voted on that is his to follow (runtime/votes.js voteDays), for the phone's Calendar and the Week Planner, which knew of no
// election however near (BUGS.md B-69). Kept as text, so that it is read again only when it changes.
import { useMemo } from "react";
import { getActiveWorldDirection } from "../../runtime/gameFeatures.js";
import { voteDays } from "../../runtime/votes.js";
import { useRuntimeState } from "../../runtime/useRuntimeState.js";

export const VOTE_TONE = "#f5b942";
export const useVoteDays = (today) => {
  const kept = useRuntimeState("world", (world) => JSON.stringify(world?.person && today ? voteDays(world, { date: today, beats: getActiveWorldDirection()?.scriptedEvents }) : []), today);
  return useMemo(() => JSON.parse(kept || "[]"), [kept]);
};
