/*! Open Historia — moving his home to another country by hand © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// For when the story moved him and nothing recorded it. Entered in the history of changes as his own, with its Undo
// (runtime/recordChanges.js). It is refused while a turn is being worked out.
import { mutateWorldState, readGameData } from "../../runtime/gameState.js";
import { withHome } from "../../runtime/person.js";
import { withRecordChange } from "../../runtime/recordChanges.js";
import { assertNoTurnRunning } from "../AI/simulationStatus.js";

export const moveHome = async (country, name) => {
  assertNoTurnRunning();
  const game = await readGameData({ force: true });
  await mutateWorldState((current) => {
    const done = withHome(current, country, { date: game?.gameDate || "", note: "set by you", player: name });
    return done.moved ? withRecordChange(current, done.world, { source: "You (Home country)", date: game?.gameDate || "", round: Number(game?.round) || 0, player: game?.country || "" }) : null;
  });
};
