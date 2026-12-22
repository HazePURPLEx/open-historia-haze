/*! Open Historia — what the game settles in a time skip, told to its story before it is written © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// The event-intelligence rework (rework-event-intelligence): the skip's land war and its Projects were already run
// before their story was asked for; his firms are now too (enterprise.js firmsForecastText). His research is the
// other thing the game settles by itself that a story kept guessing at: told the last period's breakthroughs, never
// this one's, it wrote research that the game then contradicted with breakthroughs of its own a few lines further down
// the timeline. Here the period's research is run first on a copy (nothing is kept) and told, dated, with who drives
// it, so the story and the game's own breakthrough events say the same.
//
// Pure, and runs in bare node. The text is the game's instructions to the model. i18n-ignore: model instructions.
import { normalizeScience, settleResearch } from "./science.js";
import { capabilitiesOf } from "./capabilities.js";
import { researchBoostOf } from "./ais.js";
import { diffGameDays, isGameDate } from "./gameDates.js";

export const FORECAST_LISTED_MOST = 12;
const inWindow = (date, from, to) => isGameDate(date) && diffGameDays(from, date) >= 0 && diffGameDays(date, to) >= 0;

// `origin`: the skip's first day; `from`..`to`: the days this request writes. "" where nothing is researched.
export const researchForecastText = (world, player, { origin = "", from = origin, to = "", round = 0 } = {}) => {
  if (!isGameDate(origin) || !isGameDate(to) || diffGameDays(origin, to) <= 0) return "";
  const science = normalizeScience(world?.science);
  if (!science.research.length && !science.settings.auto && !science.settings.carryOn) return "";
  let settled;
  try {
    let copy = structuredClone(world);
    const build = copy.advisorOrders?.commitments?.find(row => row?.player === player && row.researchBuild && row.status === "active");
    if (build) {
      const caps = capabilitiesOf(copy, { advisor:build.assignee.name });
      const preview = caps.developAi(copy, build, diffGameDays(origin,to), caps.paceFor(build.assignee), origin);
      if (preview.finished) {
        copy = preview.world;
        Object.assign(build, { status:"done", ended:preview.date, researchAiId:preview.researchAiId });
      }
    }
    settled = settleResearch(copy, player, origin, to, { round });
  } catch { return ""; }
  const found = settled.discovered.filter((entry) => inWindow(entry.date, from, to));
  const stalled = (settled.stalled || []).map((entry) => entry?.tech || entry?.name || entry).filter((name) => typeof name === "string");
  if (!found.length && !stalled.length) return "";
  const boost = researchBoostOf(world?.character, world);
  const drivers = (world?.character?.ais || []).filter((ai) => ["research", "everything"].includes(ai?.job?.kind) && ai?.tier === boost.tier).map((ai) => ai.name);
  // The highest tiers first, then in date order; the rest counted.
  const listed = [...found].sort((a, b) => (b.tier || 0) - (a.tier || 0) || String(a.date).localeCompare(String(b.date))).slice(0, FORECAST_LISTED_MOST)
    .sort((a, b) => String(a.date).localeCompare(String(b.date)));
  const pace = [
    boost.factor > 1 ? `his research runs ${boost.factor} times as fast as a lab's` : "",
    drivers.length ? `${drivers.join(", ")} (${boost.tier} AI) works on it` : "",
    boost.foresight ? "he already knows where each line leads" : "",
  ].filter(Boolean).join("; ");
  return [
    "[His Research This Period — decided by the game]",
    `What his research reaches over these days, by the game's own reckoning, already decided${pace ? ` (${pace})` : ""}. The game adds each breakthrough to the timeline itself: let the period's events show the work and what it lets him do, on these dates (where the period stops earlier, only what is dated up to then), and never invent other breakthroughs or move these. Those marked [secret] are known to him alone.`,
    ...listed.map((entry) => `- ${entry.date}: ${entry.name}${entry.field ? ` (${entry.field}${entry.tier ? `, tier ${entry.tier}` : ""})` : ""}${entry.secret ? " [secret]" : ""}`),
    found.length > listed.length ? `- and ${found.length - listed.length} more, lesser ones` : "",
    stalled.length ? `Stalled for want of money or a lab: ${stalled.slice(0, 6).join(", ")}.` : "",
  ].filter(Boolean).join("\n");
};
