/*! Open Historia — a talk in a city of his, in the game he is playing © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// The two things TalkPanel.jsx can do, for one of everybodyNow's (runtime/talk/about.js). What is said goes to the AI as a text on his phone does; what he
// buys is the shop's own sum. Both stand in the history of changes, with their Undo.
import { inSharedGame } from "../../../multiplayer/client/sharedGameBridge.js";
import { mutateWorldState, readGameData } from "../../../runtime/gameState.js";
import { withRecordChange } from "../../../runtime/recordChanges.js";
import { spotSaid } from "../../../runtime/space/age/him.js";
import { colonyBy } from "../../../runtime/space/age/standing.js";
import { spokenTo } from "../../../runtime/talk/about.js";
import { buyHere } from "../../../runtime/talk/dealer.js";
import { speakFaceToFace } from "../../AI/gameplayLazy.js";
import { assertNoTurnRunning } from "../../AI/simulationStatus.js";
import { whileAnswering } from "../../GameUI/phoneAnswering.js";

/** `one`: whom he talks to; `colony`: its id; `hour`: what hour it is there. For one meeting: { speak(text), buy(id) }. */
export const talkInGame = ({ one, colony, hour }) => {
  const talk = `talk-${globalThis.crypto?.randomUUID?.() || Date.now().toString(36)}`; let place = "", unanswered = "", spoken = false;
  const at = async () => { const game = await readGameData({ force: true }); return { player: String(game?.country ?? ""), date: String(game?.gameDate ?? ""), round: Number(game?.round) || 0 }; };
  const change = async (work) => {
    if (inSharedGame()) throw new Error("The host keeps this in a shared game."); assertNoTurnRunning({ kind: "space" }); const when = await at(); let problem = "";
    await mutateWorldState((world) => { const here = colonyBy(world, colony), next = here ? work(world, here, when) : { problem: "The colony isn't there any more." }; if (next.problem) { problem = next.problem; return null; } return next === world ? null : withRecordChange(world, next, { source: `Talk with ${one.name}`, ...when }); }); return problem;
  };
  return {
    async speak(text) {
      // (Only once he says something: whoever he walked up to and left again gets no card.)
      const problem = await change((world, here, { date }) => { place = spotSaid(world, colony, date); return spokenTo(world, here, one, date); }); if (problem) throw new Error(problem);
      const again = unanswered === text; unanswered = text; const back = await whileAnswering(one.name, () => speakFaceToFace({ person: { author: one.name, role: one.who }, text, talk, again, here: { colony, place, spot: one.spot, hour, lives: one.lives, stranger: one.kind === "stranger" && !spoken, dealer: one.kind === "dealer", opened: one.says } }));
      if (!back?.replied) throw new Error("They didn't answer. Say it again."); unanswered = ""; spoken = true; return back;
    },
    async buy(id) { try { const problem = await change((world, here, { player, date }) => { const done = buyHere(world, player, { colony: here, id, date }); return done.problem ? done : done.world; }); return problem ? { problem } : {}; } catch (error) { return { problem: String(error?.message || error) }; } },
  };
};
