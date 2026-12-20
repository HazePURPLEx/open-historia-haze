/*! Open Historia — solo domestic decisions and the turn boundary, AGPL-3.0-or-later (see LICENSE). */
import { playerIsPerson } from "./groups.js";
import { applyDomesticAction, advanceDomesticPolitics } from "./domesticPolitics.js";
import { confirmLondonEligibility } from "./domesticFacts.js";
import { domesticHome } from "./domesticPoliticsContext.js";
import { withRecordChange, recordChangeFor } from "./recordChanges.js";
import { isCanonicalGameDate } from "./gameDates.js";

// Eligibility is trusted scenario data. A model's proposal cannot supply it.
export function domesticContext(world, game, {campaignId, shared, mappedHome = ""}) {
  const player = game?.country;
  if (shared || !campaignId || !player || !isCanonicalGameDate(game.gameDate) ||
      !playerIsPerson(world, player)) return null;
  const polity = domesticHome(world, player, mappedHome);
  const saved = world.domesticPolitics;
  if (!polity || (saved && (saved.campaignId !== campaignId || !Array.isArray(saved.countries)))) return null;
  const facts = Array.isArray(world.domesticEligibility) ? world.domesticEligibility : [];
  const circle = Array.isArray(world.circle?.people) ? world.circle.people : [];
  const people = [{id: player, name: player}, ...circle].filter(p => p?.id && p.name).map(({id,name}) => {
    const matches = facts.filter(row => row?.personId === id && row.polity === polity);
    const row = matches.length === 1 ? matches[0] : {};
    return {id, name, polity: id === player ? polity : row.polity, district: row.district,
      eligible: row.eligible, consent: row.consent, ambition: row.ambition, politicalInterest: row.politicalInterest,
      membershipAllowed: row.membershipAllowed, selected: row.selected, nominated: row.nominated, removed: row.removed,
      support: row.support, reputation: row.reputation};
  });
  return { campaignId, player, playerId: player, polity, date: game.gameDate, round: game.round, people };
}

// The caller owns the confirmed snapshot. Recheck it against the live save inside the write.
export function commitDomesticDecision(world, game, session, approval) {
  const c = domesticContext(world, game, session);
  const id = approval?.id;
  const refuse = reason => ({world, outcome: "blocked", reason});
  if (!c || !id || typeof id !== "string" || id.length > 120 || id.trim() !== id ||
      c.campaignId !== session.activeId || approval.campaignId !== c.campaignId ||
      approval.player !== c.player || approval.polity !== c.polity || approval.date !== c.date ||
      approval.round !== game.round || session.busy || session.unseen || approval.confirmed !== true)
    return refuse("The decision needs fresh confirmation.");
  const prior = recordChangeFor(world, {id});
  if (prior) return {world, outcome: "replay", reason: prior.undone ? "Already undone." : "Already recorded."};
  const action = approval.action;
  if (!action?.personId || !c.people.some(p => p.id === action.personId && p.name === approval.name))
    return refuse("Confirm the person again.");
  const result = approval.eligibility
    ? confirmLondonEligibility(world, c, {...approval.eligibility, confirmed:true})
    : applyDomesticAction(world, c, {...action, id});
  if (result.outcome !== "saved") return {...result, world};
  return {...result, reason: approval.eligibility ? "Council eligibility recorded." : result.reason,
    world: withRecordChange(world, result.world, {
    id, player: c.player, date: c.date, round: game.round, source: "Advisor",
  })};
}

export function advanceDomesticTurn(world, game, session) {
  if ((!world?.domesticPolitics && !world?.domesticEligibility?.length) || !session.campaignId || session.campaignId !== session.activeId) return world;
  const context = domesticContext(world, game, session);
  return context ? advanceDomesticPolitics(world, context) : world;
}
