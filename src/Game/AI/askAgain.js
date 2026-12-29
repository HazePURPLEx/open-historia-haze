/*! Open Historia — asking once more for an answer that couldn't be used © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// What the AI is told when its answer could not be used and it is asked again (gameplay.js runJsonTask). It stands here by itself so that all of it is on
// the Rules & AI page (scripts/rules/table.mjs). i18n-ignore: the model's instructions, never shown in the game.
import { asHeSays, inPieces } from "../../runtime/rules/builtIn.js";

// Its first answer, where it is not sent back as it was: it stands in the conversation as the AI's own turn.
export const unusableAnswer = ({ loop = false, cutShort = false, rawText = "", reasoningOnly = false, sent = null }) => (loop
  ? asHeSays("(The answer fell into repeating the same few characters over and over, and was stopped there.)")
  : cutShort ? asHeSays("(The answer reached the model's output limit and was cut off before it was finished.)")
  : rawText || (reasoningOnly ? asHeSays("(No answer was written.)") : JSON.stringify(sent)));

// `why`: what was wrong with it, one of the messages of the checks; `toolName`: set where it answered with a tool call; `repair`: "syntax" or "frozen",
// for a history before the game (pregameHistory) of which only a part has to be put right; `skip`: a time skip. One part of the conversation.
export const askAgain = ({ why, keptBeforeLoop = false, loop = false, cutShort = false, toolName = "", repair = "", skip = false }) => {
  // A model that answered with a tool call is told to call it again; one
  // that answered in prose (local models without tool support) is told to
  // answer in raw JSON — telling it to call a tool it cannot see wastes
  // the one retry this task gets. A Gemini skip asked for as JSON text
  // (main.jsx callGemini) was shown no tool either.
  const how = toolName
    ? `Call ${toolName} again with corrected input.`
    : "Respond again with ONLY the corrected JSON object - no prose, no explanations, no markdown fences, just the JSON.";
  if (loop) return inPieces([
    "Your previous answer fell into a loop, repeating the same few characters, and was stopped before it was finished.",
    ...(keptBeforeLoop ? [" What came before the loop could not be used either: ", why] : []),
    " Write the whole answer again from the beginning, as you normally would, and never repeat a piece of it. ", how,
  ]);
  if (cutShort) return inPieces([
    "Your previous answer was too long: it reached the output limit and was cut off before it was finished, so it could not be used (", why,
    "). Write the whole answer again from the beginning, about two thirds as long, so that it ends well within the limit: ",
    ...(skip ? ["fewer events, each description shorter, and only the impacts each event really needs, "] : []),
    "every required field still given",
    ...(skip ? [", and every record line (characterUpdates, scienceUpdates, lawUpdates) the period needs"] : []),
    ", and the answer finished. ", how,
  ]);
  return inPieces(["Your previous structured answer failed validation: ", why, " ", how,
    ...(repair === "syntax" ? [" This is a transport-syntax correction only: preserve every previous field and historical/canonical fact exactly except the JSON-text field(s) named in the error; repair their JSON syntax without dropping, merging, rewriting, or replacing array items."]
      : repair === "frozen" ? [" The engine has frozen the validated historical events from your previous answer. Correct only the invalid Round-Zero section; do not reinterpret or replace those historical events."] : []),
  ]);
};
