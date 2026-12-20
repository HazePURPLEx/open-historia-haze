/*! Open Historia — public domestic records for a one-person life, AGPL-3.0-or-later (see LICENSE). */
import { buildPublicPoliticalView } from "./politicalKnowledge.js";
import { lawsOf } from "./laws.js";
import { playerIsPerson } from "./groups.js";

// The existing direct proclamation path belongs to national play. Future office actions
// must settle through the office/legislature rules, never by granting the player a country.
export function directLawCountries(world, players, shared = false) {
  return shared ? players : players.filter(player => !playerIsPerson(world, player));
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
  const role = "A person's home gives no power to enact laws or appoint officials. Questions and drafts change nothing. Require a recorded mandate and the relevant approvals. Never claim a nomination, election or law succeeded without a saved outcome.";
  if (!data) return role + " Home country unknown. Ask only if needed for a political decision.";
  const { government = {}, parties = [] } = data.profile || {};
  const countries = world.domesticPolitics?.countries;
  const record = Array.isArray(countries) ? countries.find(row => row?.polity === data.home) : null;
  const updates = Array.isArray(record?.news) ? record.news.slice(0, 4).map(entry => label(entry?.text)) : [];
  const publicFacts = {
    recentCareerUpdates: updates.filter(Boolean),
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
