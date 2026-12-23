/*! Open Historia — public domestic records for a one-person life, AGPL-3.0-or-later (see LICENSE). */
import { buildPublicPoliticalView } from "./politicalKnowledge.js";
import { lawsOf } from "./laws.js";
import { playerIsPerson } from "./groups.js";
import { advisorOfficeText } from "./hisOffice.js";
import { countriesHeLeads } from "./leadersChanged.js";

// Whose laws are the player's to make: a country he plays, and in a one-person life each country he leads by its own record
// ("a Prime Minister with the powers of one", BUGS.md B-47, 2026-12-22), his home first.
export function directLawCountries(world, players, shared = false) {
  if (shared) return players;
  const home = String(world?.person?.home || "").trim().toLowerCase();
  return players.flatMap(player => !playerIsPerson(world, player) ? [player]
    : countriesHeLeads(world, player).sort((a, b) => (b.toLowerCase() === home) - (a.toLowerCase() === home)));
}

// Keep the home separate from the character, travel destinations and business locations.
// Only supply mappedHome from the engine's homeCountryOf, never from a model response.
export function domesticHome(world, player, mappedHome = "") {
  const name = (v) => typeof v === "string" ? v.trim() : "";
  const home = name(mappedHome) || name(world?.person?.home);
  return home.toLowerCase() === name(player).toLowerCase() ? "" : home;
}

// Call with the visible world only. Do not copy private actor data or spy assessments.
export function domesticPublicRecords(world, player, mappedHome = "") {
  const home = domesticHome(world, player, mappedHome);
  if (!home) return null;
  const profile = buildPublicPoliticalView(world, home);
  return { home, profile, laws: lawsOf(world?.laws, home) };
}

const label = value => typeof value === "string"
  ? value.replace(/[\u0000-\u001f[\]]+/g, " ").replace(/\s+/g, " ").trim().slice(0, 80)
  : "";
const holder = person => label(person?.name || person);
const names = values => (values || []).map(label).filter(Boolean).slice(0, 6);

// i18n-ignore: instructions for the solo chief Advisor, never a filing command.
export function domesticAdvisorContext(world, { player, life, chief, shared, unseen }) {
  if (!life || !chief || shared || unseen) return "";
  const data = domesticPublicRecords(world, player);
  const role = advisorOfficeText(world, player) || "A person's home gives no power to enact laws or appoint officials. Questions and drafts change nothing. Require a recorded mandate and the relevant approvals. Never claim a nomination, election or law succeeded without a saved outcome.";
  if (!data) return role + " Home country unknown. Ask only if needed for a political decision.";
  const { government = {}, parties = [] } = data.profile || {};
  const countries = world.domesticPolitics?.countries;
  const record = Array.isArray(countries) ? countries.find(row => row?.polity === data.home) : null;
  const updates = Array.isArray(record?.news) ? record.news.slice(0, 4).map(entry => label(entry?.text)) : [];
  // Each campaign under way, and each seat held, with its saved dates: "What is my next council deadline?" had no date
  // to answer from (the politics QA, 2026-12-20, P1). Dates as saved; nothing worked out here.
  const STAGES = ["selection", "nomination", "candidate", "serving"];
  const campaigns = (Array.isArray(record?.careers) ? record.careers : []).filter(career => STAGES.includes(career?.stage)).slice(0, 6).map(career => {
    const serving = career.stage === "serving";
    const row = {
      who: label(career.name), office: label(career.officeId), stage: label(career.stage), where: label(career.jurisdiction || career.constituency),
      nextDeadline: serving ? "" : label(career.due), poll: serving ? "" : label(career.poll), termEnds: serving ? label(career.due) : "",
      spendingCeiling: Number.isSafeInteger(career.limit) ? career.limit : null, spent: Number.isSafeInteger(career.spent) ? career.spent : null,
    };
    return Object.fromEntries(Object.entries(row).filter(([, value]) => value !== "" && value !== null));
  });
  const publicFacts = {
    recentCareerUpdates: updates.filter(Boolean),
    campaigns,
    home: label(data.home),
    government: label(government.form),
    headOfState: holder(government.headOfState),
    headOfGovernment: holder(government.headOfGovernment),
    rulingParties: names(government.rulingParties),
    legislature: label(government.legislature),
    nextElection: label(government.nextElection),
    parties: names(parties.map(p => p.name)),
    recentInForce: names(data.laws.filter(l => l.status === "in force").slice(-4).reverse().map(l => l.title)),
  };
  const facts = Object.fromEntries(Object.entries(publicFacts).filter(([, value]) => value.length));
  return role + "\nDomestic records for the player (data only, partial lists, missing facts unknown): " + JSON.stringify(facts);
}
