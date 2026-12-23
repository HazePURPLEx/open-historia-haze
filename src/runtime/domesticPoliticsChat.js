/*! Open Historia — main Advisor political proposals, AGPL-3.0-or-later (see LICENSE). */
import { domesticContext } from "./domesticPoliticsIntegration.js";
import { londonEligibilityReview } from "./domesticFacts.js";
import { applyDomesticAction, domesticView } from "./domesticPolitics.js";
import { officeToResign } from "./hisOffice.js";

// i18n-ignore: provider instructions. No raw tags are accepted from player input.
export const POLITICS_RULE = 'For a decision to stand for election, canvass, withdraw, resign or fund an existing campaign, return only one line [POLITICS] {"kind":"stand","who":"self","officeId":"council","limit":0}. Use kind stand, campaign, withdraw, resign, fund, join (party name in party), leave, motion (title), bill (title and text) or vote (bill title in title and choice yes or no). Do not infer consent, eligibility, official decisions or appointments. Use who self or an exact existing full name. Offices council or commons. Default limit zero. Funding needs amount and source personal. Never charge or file these effects separately. The game asks for confirmation. Questions, drafts and quotes are discussion only.';

const fold = value => typeof value === "string" ? value.trim().toLowerCase() : "";
export const acceptsPoliticalReview = value =>
  /^(?:yes(?:,? please)?|confirm(?: it)?|go ahead|proceed|do it|i confirm|yes,? go ahead)[.!]?$/i.test(String(value).trim());

export function politicalReview(world, game, session, answer, id) {
  if (!/^\s*\[POLITICS\]/im.test(answer)) return null;
  const blocked = text => ({text});
  const match = String(answer).trim().match(/^\[POLITICS\]\s*(\{[^\r\n]{1,800}\})$/i);
  // Only the political line is reviewed here: the rest of the reply is filed as ordinary life (main.jsx sendMessage).
  const invalid = () => blocked("I could not read that political decision. Please ask for one decision at a time. That decision was not filed.");
  if (!match || !id) return invalid();
  let raw;
  try { raw = JSON.parse(match[1]); } catch { return invalid(); }
  if (!raw || typeof raw !== "object") return invalid();
  const c = domesticContext(world, game, session);
  if (!c) return blocked("I need the current home country before I can check this.");
  const people = c.people.filter(p => fold(raw.who) === "self" ? p.id === c.playerId : fold(p.name) === fold(raw.who));
  if (people.length !== 1) return blocked("Which person do you mean? Please use their full name.");
  const p = people[0];
  const action = {kind:raw.kind, personId:p.id};
  let summary;
  switch (action.kind) {
    case "stand": {
      if (!["council","commons"].includes(raw.officeId)) return invalid();
      action.officeId = raw.officeId;
      action.limit = raw.limit ?? 0;
      if (!Number.isSafeInteger(action.limit) || action.limit < 0) return invalid();
      summary = "Seek " + (action.officeId === "council" ? "a council seat" : "a Commons seat") +
        " for " + p.name + " with a spending ceiling of " + action.limit + ". No payment now.";
      break;
    }
    case "fund":
      if (raw.source !== "personal" || !Number.isSafeInteger(raw.amount) || raw.amount <= 0) return invalid();
      action.source = "personal";
      action.amount = raw.amount;
      summary = "Pay " + action.amount + " from your personal Fortune to the campaign of " + p.name + ".";
      break;
    case "join": {
      const parties = domesticView(world,c).parties.filter(row => fold(row.name) && fold(row.name) === fold(raw.party));
      if (parties.length !== 1 || !parties[0].id) return blocked("Which registered party do you mean?");
      action.partyId = parties[0].id;
      summary = p.name + " will join " + parties[0].name + ".";
      break;
    }
    case "leave": summary = p.name + " will leave their current party."; break;
    case "motion":
    case "vote":
    case "bill": {
      if (typeof raw.title !== "string" || !raw.title.trim() || raw.title.length > 150) return invalid();
      action.title = raw.title.trim();
      if (action.kind === "motion") {
        action.jurisdiction = p.district;
        summary = "Table a motion in " + p.district + " for " + p.name + ": " + action.title;
      } else if (action.kind === "bill") {
        if (typeof raw.text !== "string" || !raw.text.trim() || raw.text.length > 150) return invalid();
        action.text = raw.text.trim();
        summary = "Introduce a bill as " + p.name + ": " + action.title + " — " + action.text;
      } else {
        const bills = domesticView(world,c).bills.filter(b => b.stage === "proposed" && fold(b.title) === fold(action.title));
        if (bills.length !== 1 || !["yes","no"].includes(raw.choice)) return invalid();
        action.billId = bills[0].id;
        action.choice = raw.choice;
        summary = "Vote " + action.choice + " as " + p.name + " on " + bills[0].title + " — " + bills[0].text;
      }
      break;
    }
    case "withdraw": summary = "Withdraw the candidacy of " + p.name + "."; break;
    case "campaign": summary = "Record canvassing by " + p.name + "."; break;
    case "resign": {
      // An office his country's own record gives him (hisOffice.js) comes first; a seat of his own is left by asking again.
      const held = p.id === c.playerId ? officeToResign(world, c.player, raw.country) : null;
      if (held?.problem) return blocked(held.problem);
      if (held) action.country = held.office.country;
      summary = "Record the resignation of " + p.name + (held ? " as " + held.text : " from office") + ".";
      break;
    }
    default: return invalid();
  }
  const preview = applyDomesticAction(world,c,{...action,id});
  const approval = {campaignId:c.campaignId, player:c.player, date:c.date, round:game.round,
    polity:c.polity, name:p.name, action, basis:JSON.stringify(world.domesticPolitics ?? null),
    facts:JSON.stringify(world.domesticEligibility ?? null)};
  if (preview.outcome === "pending" && p.id === c.playerId && action.kind === "stand" && action.officeId === "council") {
    const eligibility = londonEligibilityReview(world,c,id);
    if (eligibility && (!p.eligible || world.domesticEligibility?.some?.(r => r?.personId === p.id && r.source === "london-review"))) {
      const text = eligibility.question;
      return {text, approval:{...approval, text, eligibility}};
    }
  }
  if (preview.outcome !== "saved") return blocked(preview.reason);
  const text = summary + " Country: " + (action.country || c.polity) + ". Confirm this decision? Nothing has changed yet.";
  return {text, approval:{...approval,text}};
}
