/*! Open Historia — the rules for intimacy scenes, all of them in one place © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// "create me a new prompt system that we can add into the rules that can be visually been see … DO NOT ADD any SECRET LINKS" (HazePURPLEx,
// 2026-12-25). His own rules for them are a text of the scenario (its Rules & AI page) and of a game made from it, `world.intimacyRules`: sent word for
// word to the Advisor, with every beat of a scene and with its end, and nothing in the code looks for any of it. With none, nothing is sent.
// Whatever holds without being his to change is in ALWAYS_IN_SCENES, which that page shows. Add nothing to a check without adding it there,
// and nothing at all without his word. Pure.
import { generationText } from "./generationLimits.js";

export const SCENE_RULES_HEADING = "[RULES FOR INTIMACY SCENES — written by the player]";
// (The Advisor too: "those are read by the advisor directly", HazePURPLEx, 2026-12-25 23:49.)
export const SCENE_TASKS = Object.freeze(["sceneBeat", "sceneEnd", "advisor"]);
// (Each where it is held: the first two by the check before a scene, sceneGate.js; the others by the words the AI is given, bedroom.js.)
export const ALWAYS_IN_SCENES = Object.freeze([
  "Everybody is 18 or over, and the game knows their age. A robot has none, so it can't be in one.",
  "Nobody of his own family, going by his records.",
  "Can not use real people. The AI is told this in words; the game doesn't check names.",
  "She is free to say no, and it is kept to. The AI is told this in words.",
]);

export const sceneRulesBlock = (world) => { const rules = generationText(world?.intimacyRules); return rules ? `${SCENE_RULES_HEADING}\n${rules}` : ""; };
// In front of the prompt, as what can't be generated is (generationLimits.js), so that the part a provider keeps between calls still leads it.
export const withSceneRules = ({ systemPrompt = "", taskKey = "", world = null, staticPrefixEnd = null } = {}) => {
  const text = String(systemPrompt ?? ""), block = SCENE_TASKS.includes(String(taskKey ?? "").trim()) && !text.includes(SCENE_RULES_HEADING) ? sceneRulesBlock(world) : "";
  if (!block) return { systemPrompt: text, staticPrefixEnd };
  const lead = `${block}\n\n`, end = Number(staticPrefixEnd);
  return { systemPrompt: lead + text, staticPrefixEnd: staticPrefixEnd != null && Number.isFinite(end) ? end + lead.length : staticPrefixEnd };
};
