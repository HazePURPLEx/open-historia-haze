// A delayed automatic record check is a proposal for the campaign state it
// read, not an instruction to replay an old story into a later turn.
import { actorStamp, assertActorStamp } from "../../../server/runtimeActorTransition.js";

const turnKey = world => {
  const turn = world?.simulationHistory?.[0];
  return JSON.stringify(turn ? [turn.round, turn.fromDate, turn.toDate || turn.date, turn.mode, turn.eventIds || []] : null);
};

// A player can undo a company action without advancing the date or round.
// Ignore unrelated edits, but never reapply a reply across that rollback.
const undoKey = world => JSON.stringify((world?.recordChanges || [])
  .filter(row => row?.undone).map(row => [row.id, row.undoneAt]));
export const recordCheckScope = (game, world) => ({ actor: actorStamp(game), turn: turnKey(world), undo: undoKey(world) });

export const recordCheckMatches = (scope, game, world) => {
  try {
    assertActorStamp(scope.actor, game);
    return scope.turn === turnKey(world) && scope.undo === undoKey(world);
  } catch {
    return false;
  }
};
