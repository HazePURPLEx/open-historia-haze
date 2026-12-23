// A delayed automatic record check is a proposal for the campaign state it
// read, not an instruction to replay an old story into a later turn.
import { actorStamp, assertActorIdentity, assertActorStamp } from "../../../server/runtimeActorTransition.js";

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

// Whether all that has happened since is that time went on: the turn he asked in is still there, behind the ones after it, the same
// man is playing, and nothing has been undone. What he told his Advisor while a skip ran was refused with a real undo, so his push
// for a vote counted for nothing (BUGS.md B-51, his own game, 2026-12-23). A turn taken back takes its place in the history with
// it, and a reply asked in it goes nowhere.
export const timeOnlyWentOn = (scope, game, world) => {
  try {
    assertActorIdentity(scope.actor, game);
  } catch {
    return false;
  }
  const turns = Array.isArray(world?.simulationHistory) ? world.simulationHistory : [], round = Number(game?.round);
  if (!turns.length || scope.undo !== undoKey(world) || !(round > scope.actor.round)) return false;
  const behind = scope.turn === "null" ? turns.length : turns.findIndex((_, at) => at > 0 && turnKey({ simulationHistory: turns.slice(at) }) === scope.turn);
  return behind > 0 && turns.slice(0, behind).every((turn) => Number(turn?.round) > scope.actor.round || String(turn?.fromDate || "") >= String(scope.actor.gameDate || ""));
};
