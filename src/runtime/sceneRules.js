/*! Open Historia — the rules for intimacy scenes, all of them in one place © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// "create me a new prompt system that we can add into the rules that can be visually been see … DO NOT ADD any SECRET LINKS" (HazePURPLEx,
// 2026-12-25). His own rules for them are a text of the scenario (its Rules & AI page) and of a game made from it, `world.intimacyRules`: sent word for
// word to the Advisor, with every beat of a scene and with its end, and nothing in the code looks for any of it. With none, nothing is sent.
// Whatever holds without being his to change is written out in bedroom.js ADULTS_ONLY, which that page shows word for word. Add nothing to a check
// without writing it there, and nothing at all without his word. Pure.
import { generationText } from "./generationLimits.js";

export const SCENE_RULES_HEADING = "[RULES FOR INTIMACY SCENES — written by the player]";
// (The Advisor too: "those are read by the advisor directly", HazePURPLEx, 2026-12-25 23:49.)
export const SCENE_TASKS = Object.freeze(["sceneBeat", "sceneEnd", "advisor"]);
// The words are bedroom.js ADULTS_ONLY, and the page shows them just as they are sent. Two of them the game looks at itself as well, before a scene:
export const CHECKED_TOO = "The game also looks at ages and family itself before a scene starts, going by your records. The rest is up to the AI.";
// And one of the scene maker's, by the names on the game's own list and nothing else (inPower/index.js realPolitician; SceneMaker/js/page/portrait.js).
export const REAL_ONES = "The 67 real politicians listed in Power have a portrait or a photo in the scene maker: their face, hair, skin and everyday clothes. They can't be put in a scene there or saved as one of your people. The game goes by that list of names and nothing else.";

export const sceneRulesBlock = (world) => { const rules = generationText(world?.intimacyRules); return rules ? `${SCENE_RULES_HEADING}\n${rules}` : ""; };
// In front of the prompt, as what can't be generated is (generationLimits.js), so that the part a provider keeps between calls still leads it.
export const withSceneRules = ({ systemPrompt = "", taskKey = "", world = null, staticPrefixEnd = null } = {}) => {
  const text = String(systemPrompt ?? ""), block = SCENE_TASKS.includes(String(taskKey ?? "").trim()) && !text.includes(SCENE_RULES_HEADING) ? sceneRulesBlock(world) : "";
  if (!block) return { systemPrompt: text, staticPrefixEnd };
  const lead = `${block}\n\n`, end = Number(staticPrefixEnd);
  return { systemPrompt: lead + text, staticPrefixEnd: staticPrefixEnd != null && Number.isFinite(end) ? end + lead.length : staticPrefixEnd };
};
