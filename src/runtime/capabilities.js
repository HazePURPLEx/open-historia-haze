/*! Open Historia — what the player's own abilities and his AIs let delegated work do © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// "Read capabilities from game state instead of granting every scenario the Roboticist protagonist's abilities" (the
// Roboticist gameplay sprint). Everything here is read from the save: his powers' own `effects` ("learning ×2",
// "foresight": runtime/powerEffects.js), the AIs he has built (runtime/ais.js) and how the circle describes his Advisor.
// A scenario without them gets the usual pace and nothing more; one with them gets all of it, with no drawback added.
//
//   advisorTier   how able the Advisor is: the best AI of his at work, at least a capable person ("medium"); one the
//                 circle calls an intelligence at least "advanced".
//   foresight     he knows how a technology turns out (a power's "foresight" or "future knowledge", or a Core AI on
//                 research): research skips what is already understood (FORESIGHT_SKIP) and goes faster.
//   learning      his powers' learning factor, which speeds the AI he develops himself as it does his studies.
//   reach         his public profile (0 to 100), what an event in his name draws.
// Pure, and runs in bare node.
import { mostOf } from "./rules/numbers.js";
import { withAi, withNewAi, AI_TIERS, FORESIGHT_SKIP, RESEARCH_AI_PACE, aisAtWork, aisOf, researchBoostOf, withAiMemory } from "./ais.js";
import { powerEffectsOf } from "./powerEffects.js";
import { statsAtWork } from "./yourStats.js";
import { normalizeScience, paceOf, techStatus, withKnownTechs } from "./science.js";
import { personStatValue } from "./person.js";
import { addGameDays } from "./gameDates.js";
import { futureKnowledgeOf } from "./foresight.js";

const list = (value) => (Array.isArray(value) ? value : []);
const fold = (value) => String(value ?? "").toLowerCase().replace(/[^\p{L}\p{N}]+/gu, " ").trim();
const same = (a, b) => Boolean(fold(a)) && fold(a) === fold(b);
const rank = (tier) => AI_TIERS.findIndex(([key]) => key === tier);
// How many times the usual pace delegated work goes at, by who does it.
export const TIER_PACE = Object.freeze({ minor: 1, medium: 1, advanced: 2, core: 4 });
// Days to bring an AI up to each tier, at the usual pace (an AI he builds from nothing starts as Advanced).
export const AI_BUILD_DAYS = Object.freeze({ advanced: 90, core: 240 });

export const capabilitiesOf = (world, { advisor = "JAX" } = {}) => {
  const character = world?.character || {};
  const ais = aisOf(character);
  const working = aisAtWork(character);
  const atWork = ais.filter((ai) => (working[ai.id] || 0) > 0);
  const best = (pick) => atWork.filter(pick).reduce((top, ai) => (rank(ai.tier) > rank(top) ? ai.tier : top), "");
  const named = atWork.find((ai) => same(ai.name, advisor));
  const described = [...list(world?.circle?.people), ...list(world?.household?.contacts)].find((person) => same(person?.name, advisor));
  const intelligence = /\b(intelligence|\bai\b|artificial)\b/i.test(`${described?.title || ""} ${described?.role || ""}`);
  let advisorTier = named?.tier || best((ai) => ["everything", ""].includes(ai.job.kind)) || "medium";
  if (intelligence && rank(advisorTier) < rank("advanced")) advisorTier = "advanced";
  // An Advisor the scenario says is an intelligence from his future works as a Core one (foresight.js).
  const future = futureKnowledgeOf(world, { advisor });
  if (future.advisorYear) advisorTier = "core";
  const boost = researchBoostOf(character, world);
  const researchTier = boost.tier;
  const effects = powerEffectsOf(character, { stronger: statsAtWork(world).powers });
  const foresight = boost.foresight;
  const reach = Math.max(0, Math.min(100, Number(personStatValue(world, "publicProfile")) || 0));
  const caps = {
    advisorTier, researchTier, foresight, learning: effects.learning, reach, future,
    paceFor: (assignee) => {
      if (!assignee || assignee.kind === "advisor") return TIER_PACE[advisorTier] || 1;
      if (assignee.kind === "ai") return TIER_PACE[ais.find((ai) => ai.id === assignee.id)?.tier] || 1;
      if (assignee.kind === "team") return RESEARCH_AI_PACE[researchTier] || 1;
      return 1;
    },
    // The pace research gets from his AIs and his foresight: { factor, foresight }.
    research: () => ({ factor: boost.factor, foresight }),
    // An idle science set to work on the next thing it can research: the focus first (a field or a technology by
    // name), else the lowest tier. { world, started, lab }.
    startResearch: (current, focus, date) => {
      const science = normalizeScience(current?.science);
      if (science.research.some((project) => project.funding !== "paused" && !project.stalled)) return { world: current, started: "" };
      const view = withKnownTechs(science, { world: current, player: "" });
      const open = view.tree.filter((tech) => techStatus(view, tech) === "available" && tech.tier < view.settings.grantedFrom);
      const wanted = fold(focus);
      const pick = (wanted && (open.find((tech) => same(tech.name, focus)) || open.filter((tech) => same(tech.field, focus) || fold(tech.name).includes(wanted)).sort((a, b) => a.tier - b.tier)[0]))
        || open.sort((a, b) => a.tier - b.tier)[0];
      if (!pick) return { world: current, started: "" };
      const lab = view.labs.find((row) => !row.field || same(row.field, pick.field))?.name || "";
      const next = normalizeScience({ ...science, research: [...science.research, { id: `delegated-${fold(pick.name).replace(/ /g, "-")}`, tech: pick.name, lab, funding: "standard", started: date }] });
      return { world: { ...current, science: next }, started: pick.name, lab };
    },
    // Developing his AI: the AI the order names, else his best below Core, brought up a tier; with none, a new
    // Advanced one built. Its days shrink by the Advisor's pace and his own learning. Granted once, on the day done.
    developAi: (current, item, days, pace, from = item.created) => {
      const all = aisOf(current?.character);
      const target = item.researchBuild ? null : all.find((ai) => ai.id === item.target) || all.filter((ai) => rank(ai.tier) < rank("core")).sort((a, b) => rank(b.tier) - rank(a.tier))[0] || null;
      const goal = !target ? "advanced" : rank(target.tier) < rank("advanced") ? "advanced" : "core";
      if (target && target.tier === "core") return { world: current, progress: 100, finished: false };
      // He built such minds before, in the future he remembers: what he knows halves the work.
      const need = AI_BUILD_DAYS[goal] / Math.max(1, pace * effects.learning * (foresight ? 2 : 1));
      const before = Number(item.progress) || 0;
      const progress = Math.min(100, before + (100 * days) / need);
      const eta = progress < 100 ? addGameDays(item.created, Math.ceil(need)) : "";
      if (progress < 100) return { world: current, progress, target: target?.id || "", eta };
      const date = addGameDays(item.created, Math.max(1, Math.ceil(need)));
      const character = current.character || {};
      if (target) {
        const upgraded = all.map((ai) => (ai.id === target.id ? { ...ai, tier: goal } : ai));
        const remembered = withAiMemory({ ...character, ais: upgraded }, target.id, { date, text: `Developed to ${goal}` });
        return { world: { ...current, character: remembered }, progress: 100, finished: true, date, text: `${target.name} is now ${goal === "core" ? "a Core intelligence" : "an Advanced intelligence"}: ${goal === "core" ? "it runs Advanced AIs beneath it and works at four times the usual pace" : "twice the usual pace on anything it runs"}.` };
      }
      if (item.researchBuild) {
        if (all.length >= mostOf("m-ais")) return { world:current, progress:100, blocked:"Research AI ready. Waiting for space in the Workshop." };
        const ready = addGameDays(from, Math.max(1, Math.ceil((100 - before) * need / 100 - 1e-9)));
        let n = 1;
        while (all.some(ai => same(ai.name, "Researcher" + n))) n++;
        const name = "Researcher" + n;
        const added = withNewAi(character, { name, good:"Research" });
        const id = added.ais.at(-1).id;
        const assigned = withAi(added, id, { job:{ kind:"research" }, specialty:"research",
          permissions:{ research:true, trade:false, spend:false, manage:false, hire:false } });
        const text = name + " is ready and working on research.";
        const remembered = withAiMemory(assigned, id, { date:ready, text });
        return { world:{ ...current, character:remembered }, progress:100, finished:true, date:ready, researchAiId:id, text };
      }
      const id = `ai-dev-${fold(item.id).replace(/ /g, "-").slice(0, 30)}`;
      const built = [...all, { id, name: item.what && !/\b(my|your)\b/i.test(item.what) ? item.what : "Advanced AI", good: "Built on your order", on: "", tier: "advanced", count: 1, job: { kind: "", what: "" } }];
      return { world: { ...current, character: { ...character, ais: built } }, progress: 100, finished: true, date, text: "Your Advanced AI is built and ready for a job: give it one in Science, under Your AIs." };
    },
  };
  return caps;
};

// How long a project would take without and with what he brings: { ordinary, boosted, skip } in days, for the panel.
export { FORESIGHT_SKIP };
export const researchComparison = (perDay, progress, { factor = 1, foresight = false } = {}) => {
  const ordinary = perDay > 0 ? Math.ceil((100 - progress) / perDay) : null;
  const start = foresight ? Math.max(progress, FORESIGHT_SKIP) : progress;
  const boosted = perDay > 0 ? Math.ceil((100 - start) / (perDay * factor)) : null;
  return { ordinary, boosted, skip: start - progress };
};

// Each project under way, how long it takes as an ordinary lab would do it and how long with what he brings (his AIs on
// research and his foresight), from `today`: [{ tech, progress, ordinary: { days, date }, boosted: { days, date }, skip }].
// "Compare ordinary research with future knowledge plus an advanced AI ... Show the earlier completion date" (the
// Roboticist sprint, 7).
export const researchForecast = (world, player, today) => {
  const science = normalizeScience(world?.science);
  const plain = { ...world, chatRules: "", simulationRules: "", startingTimelineText: "", character: { ...(world?.character || {}), ais: [], powers: list(world?.character?.powers).map((power) => ({ ...power, effects: String(power?.effects ?? "").replace(/\b(foresight|future knowledge)\b/gi, "") })) } };
  const boost = researchBoostOf(world?.character, world);
  return science.research.filter((project) => project.funding !== "paused").map((project) => {
    const ordinaryPace = paceOf(science, project, { world: plain, player }).perDay;
    const boostedPace = paceOf(science, project, { world, player }).perDay;
    const start = boost.foresight && !project.foresight ? Math.max(project.progress, FORESIGHT_SKIP) : project.progress;
    const ordinaryDays = ordinaryPace > 0 ? Math.ceil((100 - project.progress) / ordinaryPace) : null;
    const boostedDays = boostedPace > 0 ? Math.ceil((100 - start) / boostedPace) : null;
    return {
      tech: project.tech, progress: project.progress, skip: start - project.progress,
      ordinary: { days: ordinaryDays, date: ordinaryDays === null ? "" : addGameDays(today, ordinaryDays) },
      boosted: { days: boostedDays, date: boostedDays === null ? "" : addGameDays(today, boostedDays) },
    };
  });
};
