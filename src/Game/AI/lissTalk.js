/*! Open Historia — asking for an answer of the Liss © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// One request for one message of his, and none after it. What it is told is runtime/space/age/lissTold.js and nothing else, and its answer changes nothing in the game. It
// answers on the model he picked for the Advisor, as the galaxy's chat does (galaxyAdvisor.js). Switched off with TOLD.liss (dials.js): then there is nothing to ask, and nothing is sent.
import { lissPrompt, lissSaid } from "../../runtime/space/age/lissTold.js";

const ask = async (...args) => (await import("./main.jsx")).callAI(...args);
export const askLiss = async ({ world, player, date, text, messages = [], signal, call = ask, on }) => {
  const prompt = lissPrompt(world, player, date, on === undefined ? {} : { on }); if (!prompt) throw new Error("There is nobody to talk to.");
  return String(await call(prompt, lissSaid(messages, text), { maxTokens: 2048, languageMode: "chat", logLabel: "the Liss", taskKey: "galaxyAdvisor", agentKind: "advisor", ...(signal ? { signal } : {}) }) ?? "").trim();
};
