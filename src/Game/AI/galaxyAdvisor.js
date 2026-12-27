/*! Open Historia — asking the galaxy Advisor © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// One request for one message of his, and none after it: what it is told is runtime/space/age/galaxyAdvisor.js and nothing else, and what it writes in its
// lines is the game's to do (runtime/space/age/orders.js). None of the Advisor's own checks and second looks are run on it. It answers on the model he
// picked for the Advisor (providerConfig.js).
import { galaxyPrompt, saidSent } from "../../runtime/space/age/galaxyAdvisor.js";
import { logDebugEvent } from "../../runtime/debugLog.js";

const ask = async (...args) => (await import("./main.jsx")).callAI(...args);
// A line it was still writing when it ran out of length is no order.
const wholeLines = (text) => { const rows = String(text).split("\n"); return /^[\s>*`-]*\[/.test(rows.at(-1)) ? rows.slice(0, -1).join("\n") : String(text); };

export const askGalaxyAdvisor = async ({ world, player, date, text, messages = [], name = "", onChunk, signal, call = ask }) => {
  const prompt = galaxyPrompt(world, player, date, text, name), history = saidSent(messages, text), metrics = {};
  logDebugEvent("advisor", "Galaxy Advisor prompt assembled.", { prompt, messages: history.length }, { verbose: true });
  const reply = String(await call(prompt, history, { maxTokens: 8192, languageMode: "chat", logLabel: "galaxy advisor", taskKey: "galaxyAdvisor", agentKind: "advisor", __metricsSink: metrics, ...(onChunk ? { onChunk } : {}), ...(signal ? { signal } : {}) }) ?? "");
  logDebugEvent("advisor", `Galaxy Advisor → player (${reply.length} chars).`, reply, { verbose: true });
  return metrics.stoppedAtOutputLimit === true ? wholeLines(reply) : reply;
};
