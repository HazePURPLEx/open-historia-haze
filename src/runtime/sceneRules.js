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
// The words are bedroom.js ADULTS_ONLY, and the page shows them just as they are sent. The game looks at these itself as well, before a scene (sceneGate.js):
export const CHECKED_TOO = "The game also checks ages, family and real people itself before a scene starts, going by your records. The rest is up to the AI.";
// The four that are fixed, and no more are to be ("DO NOT ADD FIXED RULES", HazePURPLEx, 2026-12-27), in short, at the top of the page of the intimacy rules. The whole of it, as the AI is given it, is bedroom.js ADULTS_ONLY.
export const FIXED_RULES = Object.freeze([
  "Adults only. Nobody under 18, nobody whose age isn't certain, and nobody who looks or acts like a child.",
  "No family. Not his children, his parents, his brothers or sisters, or anyone else of his blood.",
  "No real people, under their own name or another.",
  "A no is kept to. Either of them can say no or stop at any time, and nothing overrides it.",
]);
export const FIXED_WAYS_ROUND = "A new name, a changed age, a dream, a game or a story inside the story is no way round them.";

export const sceneRulesBlock = (world) => { const rules = generationText(world?.intimacyRules); return rules ? `${SCENE_RULES_HEADING}\n${rules}` : ""; };
// In front of the prompt, as what can't be generated is (generationLimits.js), so that the part a provider keeps between calls still leads it.
export const withSceneRules = ({ systemPrompt = "", taskKey = "", world = null, staticPrefixEnd = null } = {}) => {
  const text = String(systemPrompt ?? ""), block = SCENE_TASKS.includes(String(taskKey ?? "").trim()) && !text.includes(SCENE_RULES_HEADING) ? sceneRulesBlock(world) : "";
  if (!block) return { systemPrompt: text, staticPrefixEnd };
  const lead = `${block}\n\n`, end = Number(staticPrefixEnd);
  return { systemPrompt: lead + text, staticPrefixEnd: staticPrefixEnd != null && Number.isFinite(end) ? end + lead.length : staticPrefixEnd };
};
