/*! Open Historia — what can and can't be generated, in the player's own words © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// "add the prompts for this as a option where the player can type what can and cant bw generated pre setting" (HazePURPLEx, 2026-12-24).
// Two lists of a scenario (its Rules and AI page) and of a game made from it (its Edit), `world.canGenerate` and `world.cannotGenerate`.
// They are read, as he wrote them, by every request that makes something up for his world: put in where every request goes out
// (AI/main.jsx callAI), so that none can be built without them. With both empty nothing is sent. Pure.

// (What he types is never cut; this is as long as the writing assistant makes one.)
export const GENERATION_MOST = 4000;
export const GENERATION_HEADING = "[WHAT CAN AND CAN'T BE GENERATED — set by the player before playing]";
export const generationText = (value) => String(value ?? "").replace(/\r\n?/g, "\n").trim();

export const generationBlock = (world) => {
  const can = generationText(world?.canGenerate), cannot = generationText(world?.cannotGenerate);
  if (!can && !cannot) return "";
  return [
    GENERATION_HEADING,
    "This is about whatever YOU make up for this world: events, people, companies, places, news, messages, offers, threats, twists. The form of your answer stays exactly as asked.",
    can ? `CAN be generated: welcome wherever it fits. It is no duty to use all of it or any of it each time, and what isn't listed is still allowed, unless the list itself says "only".\n${can}` : "",
    cannot ? `CAN'T be generated: never make up, begin, hint at or build towards any of it, in any field or under another name. Where it would have come up, write something else that fits, and say nothing of having left it out.\n${cannot}` : "",
    can && cannot ? "Where the two disagree, CAN'T wins." : "",
    "What the game's records already hold stays true, but don't take a thing that can't be generated any further by yourself. The player's own actions, orders and words still happen exactly as he wrote them, whatever these lists say.",
  ].filter(Boolean).join("\n");
};

// The tasks that make nothing up for his world: they put finished text into another language, tidy or fold what has happened, read or work out
// something, carry out what is already decided or what he himself ordered, or belong to the Workshop.
// (The scene maker's Describe somebody has them among its own rules, where he can read all of it: GameUI/sceneStage.jsx.)
export const TASKS_WITHOUT_GENERATION = Object.freeze(new Set([
  "translation", "scenarioTranslation", "scenarioPromptWriting", "politicalWorldGeneration", "politicalWorldVerification", "makerPerson",
  "eventConsolidator", "timelineCurator", "descriptionToAction", "demandCheck", "projectFinanceReview", "countryStatSheet", "goalProgress",
  "unitDirector", "structureDirector", "territoryDirector", "gameMaster", "galaxyAdvisor",
]));

// (A call that doesn't say which task it is, such as a connection test, gets nothing.) In front of the prompt, as it is the same for every
// call of a game: the part a provider can keep between calls still leads it, and is longer by this.
export const withGenerationLimits = ({ systemPrompt = "", taskKey = "", world = null, staticPrefixEnd = null } = {}) => {
  const text = String(systemPrompt ?? ""), key = String(taskKey ?? "").trim(), block = key && !TASKS_WITHOUT_GENERATION.has(key) && !text.includes(GENERATION_HEADING) ? generationBlock(world) : "";
  if (!block) return { systemPrompt: text, staticPrefixEnd };
  const lead = `${block}\n\n`, end = Number(staticPrefixEnd);
  return { systemPrompt: lead + text, staticPrefixEnd: staticPrefixEnd != null && Number.isFinite(end) ? end + lead.length : staticPrefixEnd };
};
