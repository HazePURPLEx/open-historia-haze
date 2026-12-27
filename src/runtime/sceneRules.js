/*! Open Historia — the rules for intimacy scenes, all of them in one place © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// "create me a new prompt system that we can add into the rules that can be visually been see … DO NOT ADD any SECRET LINKS" (HazePURPLEx,
// 2026-12-25). His own rules for them are a text of the scenario (its Rules & AI page) and of a game made from it, `world.intimacyRules`: sent word for
// word to the Advisor, with every beat of a scene and with its end, and nothing in the code looks for any of it. With none, nothing is sent.
// Whatever holds without being his to change is written out in bedroom.js ADULTS_ONLY, which that page lists word for word. Add nothing to a check
// without writing it there, and nothing at all without his word. Pure.
import { generationText } from "./generationLimits.js";

export const SCENE_RULES_HEADING = "[RULES FOR INTIMACY SCENES — written by the player]";
// (The Advisor too: "those are read by the advisor directly", HazePURPLEx, 2026-12-25 23:49.)
export const SCENE_TASKS = Object.freeze(["sceneBeat", "sceneEnd", "advisor"]);
// Under the four on their page: what the game looks at itself. (The words sent, bedroom.js ADULTS_ONLY, stand in the list there, "Your body, voices and moves".)
export const CHECKED_TOO = "The game checks some of this itself. Ages and family: from your records, before a scene starts. Real people: from its own list of 67 politicians, in Lust, the web and the pictures of a scene. The rest is up to the AI. In the scene maker, those politicians, the real leaders of other countries and your family can be in any ordinary scene, dressed, on their feet or sitting.";
// The four that are always on, and no more are to be ("DO NOT ADD FIXED RULES", HazePURPLEx, 2026-12-27), at the top of the page of the intimacy rules.
// The words the AI is given are bedroom.js ADULTS_ONLY.
export const FIXED_RULES = Object.freeze(["Adults only", "No family", "No real people", "A no is kept to"]);

export const sceneRulesBlock = (world) => { const rules = generationText(world?.intimacyRules); return rules ? `${SCENE_RULES_HEADING}\n${rules}` : ""; };
// In front of the prompt, as what can't be generated is (generationLimits.js), so that the part a provider keeps between calls still leads it.
export const withSceneRules = ({ systemPrompt = "", taskKey = "", world = null, staticPrefixEnd = null } = {}) => {
  const text = String(systemPrompt ?? ""), block = SCENE_TASKS.includes(String(taskKey ?? "").trim()) && !text.includes(SCENE_RULES_HEADING) ? sceneRulesBlock(world) : "";
  if (!block) return { systemPrompt: text, staticPrefixEnd };
  const lead = `${block}\n\n`, end = Number(staticPrefixEnd);
  return { systemPrompt: lead + text, staticPrefixEnd: staticPrefixEnd != null && Number.isFinite(end) ? end + lead.length : staticPrefixEnd };
};
