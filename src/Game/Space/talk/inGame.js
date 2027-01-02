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

const at = async () => { const game = await readGameData({ force: true }); return { player: String(game?.country ?? ""), date: String(game?.gameDate ?? ""), round: Number(game?.round) || 0 }; };
/** One meeting with somebody, wherever it is. `person`: { author, role }; `meets(world, when)`: the world once he has spoken to them, or { problem }; `here(spoken)`: where they stand, as runtime/talk/told.js has it (`spoken`: they have answered him already). Gives { speak(text, { done }), change(work) }; `done`: he does it and doesn't say it. */
export const meeting = ({ person, meets, here }) => {
  const talk = `talk-${globalThis.crypto?.randomUUID?.() || Date.now().toString(36)}`; let unanswered = "", spoken = false;
  const change = async (work) => {
    if (inSharedGame()) throw new Error("The host keeps this in a shared game."); assertNoTurnRunning({ kind: "space" }); const when = await at(); let problem = "";
    await mutateWorldState((world) => { const next = work(world, when); if (next.problem) { problem = next.problem; return null; } return next === world ? null : withRecordChange(world, next, { source: `Talk with ${person.author}`, ...when }); }); return problem;
  };
  return {
    change,
    async speak(text, { done = false } = {}) {
      // (Only once he says something: whoever he walked up to and left again gets no card.)
      const problem = await change(meets); if (problem) throw new Error(problem);
      const key = `${done}:${text}`, again = unanswered === key; unanswered = key; const back = await whileAnswering(person.author, () => speakFaceToFace({ person, text, talk, done, again, here: here(spoken) }));
      if (!back?.replied) throw new Error("They didn't answer. Say it again."); unanswered = ""; spoken = true; return back;
    },
  };
};

/** `one`: whom he talks to; `colony`: its id; `hour`: what hour it is there. For one meeting: { speak(text), buy(id) }. */
export const talkInGame = ({ one, colony, hour }) => {
  let place = ""; const there = (work) => (world, when) => { const here = colonyBy(world, colony); return here ? work(world, here, when) : { problem: "The colony isn't there any more." }; };
  const { speak, change } = meeting({
    person: { author: one.name, role: one.who }, meets: there((world, here, { date }) => { place = spotSaid(world, colony, date); return spokenTo(world, here, one, date); }),
    here: (spoken) => ({ colony, place, spot: one.spot, hour, lives: one.lives, stranger: one.kind === "stranger" && !spoken, dealer: one.kind === "dealer", opened: one.says }),
  });
  return { speak, async buy(id) { try { const problem = await change(there((world, here, { player, date }) => { const done = buyHere(world, player, { colony: here, id, date }); return done.problem ? done : done.world; })); return problem ? { problem } : {}; } catch (error) { return { problem: String(error?.message || error) }; } } };
};
