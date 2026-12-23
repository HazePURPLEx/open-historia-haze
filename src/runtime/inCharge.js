/*! Open Historia — what he can do for one place of a country he leads © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// "Being in charge: what a Prime Minister can do from the map: laws, money for a region, orders to an army" (docs/integration/the-map/
// README.md, step 7). Laws are the law book's (hisOffice.js), orders to an army are hisPart.js's, an early election is races.js's. This is
// the money: one place gets better at something for good, his country feels it by how many live there, and the public money it cost is
// gone from the country's own. It is written by the same line his Advisor would write for him, so there is one sum for both. Pure.
import { statPushOf, withStatPushes } from "./countrySums.js";
import { countriesHeLeads } from "./leadersChanged.js";
import { shareOf, withRegionPushes } from "./regions/days.js";
import { keptOf } from "./regions/kept.js";
import { fileRegionReply } from "./regions/lines.js";
import { provincesOf } from "./regions/provinces.js";

export const SPENDS = Object.freeze({
  jobs: { name: "Jobs", part: "jobs", way: "up", why: "New jobs, paid for by the government" },
  hospitals: { name: "Hospitals", part: "services", way: "up", why: "More for its hospitals" },
  homes: { name: "Homes", part: "pay", way: "up", why: "New homes built" },
  police: { name: "Police", part: "safety", way: "up", why: "More police" },
  rebuild: { name: "Rebuild it", part: "damage", way: "down", why: "Rebuilding, paid for by the government" },
});
export const AMOUNTS = Object.freeze({ small: "A little", medium: "A fair bit", large: "A lot", huge: "Everything it takes" });
const HURT = 1;

// What money could do in a province of a country he leads: [{ key, name }]; [] where it isn't his to spend.
export const spendsIn = (world, id, player) => {
  const at = provincesOf(world).find((one) => one.id === id);
  return at && countriesHeLeads(world, player).includes(at.country) ? Object.entries(SPENDS).filter(([key]) => key !== "rebuild" || keptOf(world, id).damage >= HURT).map(([key, { name }]) => ({ key, name })) : [];
};
// { world, note } or { world, problem }.
export const withSpending = (world, { id = "", on = "", size = "" } = {}, { date = "", player = "" } = {}) => {
  const at = provincesOf(world).find((one) => one.id === id), spend = SPENDS[on];
  if (!at || !spend || !AMOUNTS[size] || !spendsIn(world, id, player).some((one) => one.key === on)) return { world, problem: "That isn't yours to spend on here." };
  const { regions, stats, reply } = fileRegionReply(world, `[COUNTRY] in: ${at.name} | part: ${spend.part} | way: ${spend.way} | size: ${size} | lasts: lasts | why: ${spend.why}`, { country: at.country, date });
  if (!regions.length) return { world, problem: reply };
  const cost = statPushOf({ part: "money", way: "down", size, lasts: "lasts", why: `Spent in ${at.name}` }, { places: [at.country], home: at.country, date, his: true, chat: true }).push;
  const pushes = [...stats, ...(cost ? [{ ...cost, share: Math.round(shareOf(world, id, date) * 1000) / 1000 }] : [])];
  return { world: withRegionPushes(withStatPushes(world, pushes, date), regions, date), note: `${at.name}: ${spend.why.toLowerCase()}` };
};
