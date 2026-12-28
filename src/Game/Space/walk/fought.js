/*! Open Historia — what he did on foot in a city of his, written into the game he is playing © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// All of it in one go (arms/tally.js gathers it), so that it is one change with one Undo in the history. Nothing here makes a request.
import { inSharedGame } from "../../../multiplayer/client/sharedGameBridge.js";
import { mutateWorldState, readGameData } from "../../../runtime/gameState.js";
import { withRecordChange } from "../../../runtime/recordChanges.js";
import { withFoughtOn } from "../../../runtime/space/age/onFoot.js";
import { colonyBy } from "../../../runtime/space/age/standing.js";
import { spokenTo } from "../../../runtime/talk/about.js";
import { assertNoTurnRunning } from "../../AI/simulationStatus.js";

/** The world after it. `folk`: talk/town.js's, those who were about. Whoever had no card gets one first, so that they are not met again tomorrow. Pure. */
export const withFought = (world, id, { killed, lost }, folk, date) => {
  const names = new Set([...killed.map((one) => one.name), ...lost.flatMap((one) => one.names)]), known = folk.filter((one) => names.has(one.name)).reduce((next, one) => spokenTo(next, colonyBy(next, id), one, date), world);
  return withFoughtOn(known, { colony: id, killed, lost }, { date }).world;
};
export const writeFought = async (id, what, folk) => {
  if (!what.killed.length && !what.lost.length) return; if (inSharedGame()) return; assertNoTurnRunning({ kind: "space" }); const game = await readGameData({ force: true }), date = String(game?.gameDate ?? "");
  await mutateWorldState((world) => { const colony = colonyBy(world, id); if (!colony) return null; const next = withFought(world, id, what, folk, date); return next === world ? null : withRecordChange(world, next, { source: `On foot in ${colony.name}`, date, round: Number(game?.round) || 0, player: String(game?.country ?? "") }); });
};
