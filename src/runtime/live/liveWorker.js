/*! Open Historia — time that runs by itself, worked out beside the page © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// A week of a long game takes a quarter of a second and a month over half: the page would stand still for each. See liveChain.js.
import { setActiveFeatures } from "../gameFeatures.js";
import { takeGlobalRules } from "../rules/locks.js";
import { makeChain } from "./liveChain.js";

const chain = makeChain();
self.onmessage = async ({ data: { id, what, message } }) => {
  try {
    if (message?.features) setActiveFeatures(null, message.features);
    if (message?.rules) takeGlobalRules(message.rules);
    self.postMessage({ id, answer: await chain(what, message) });
  } catch (error) {
    self.postMessage({ id, error: String(error?.message || error) });
  }
};
