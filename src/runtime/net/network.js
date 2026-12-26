/*! Open Historia — his servers and his AI network: what the card shows, building a data centre, and who is on the Net © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// The first card on the Net (Game/Net/YourNetwork.jsx) shows networkOf and nothing it worked out itself, so what it says is what a press then does.
// Only data centres built here run the Net's servers (docs/integration/the-net/record-and-sums.md, 10). Nothing of it is told to the AI. Pure.
import { aisAtWork, aisOf, powerAtWork } from "../ais.js";
import { normalizeCharacter, purseOf, withMoneyOut } from "../character.js";
import { countryNow } from "../countryNow.js";
import { diffGameDays } from "../gameDates.js";
import { personStatRow } from "../person.js";
import { clean, normalizeNet } from "./kept.js";
import { DATA_CENTRE } from "./numbers.js";
import { allHis, netOn, ordinaryDays, serversOf, strengthOf, withAisOnNet, withSite } from "./program.js";

const cut = (value) => (value >= 100 ? Math.floor(value) : Math.floor(value * 10 + 1e-6) / 10).toLocaleString("en-GB");
// Money in few letters and in his own currency: "£20m". Never more than it is: £19,990,000 is £19.9m, or he would be told he has enough.
export const priceSaid = (world, value) => {
  const row = personStatRow(world?.person, normalizeCharacter(world?.character).settings.fortuneStat), n = Math.max(0, Number(value) || 0);
  return `${row?.prefix || (row?.suffix ? "" : "£")}${n >= 1e9 ? `${cut(n / 1e9)}bn` : n >= 1e6 ? `${cut(n / 1e6)}m` : Math.floor(n).toLocaleString("en-GB")}${row?.suffix || ""}`;
};

// { in, allHis, centres: [{ id, town, country }], servers: { has, busy, free }, price, runs, strength, days, ais, coming }
//   in       the countries where a system is his        days   to break into an ordinary country, null with no strength
//   ais      every AI he has: [{ id, name, tier, count, idle, paused, on, power }], `power` what it adds, or would add, to the network
//   coming   the break-ins on their way, the soonest first, those of one press together: [{ country, systems, from, done, share }]
export const networkOf = (world, date) => {
  const { net } = netOn(world, date), now = { ...world, net }, there = net.countries.filter((one) => countryNow(world, one.name)), working = aisAtWork(world?.character);
  const coming = [];
  for (const one of there) for (const { system, from, done } of one.coming) {
    const country = countryNow(world, one.name), same = coming.find((row) => row.country === country && row.from === from && row.done === done);
    if (same) same.systems.push(system);
    else coming.push({ country, systems: [system], from, done, share: Math.max(0, Math.min(1, diffGameDays(from, date) / Math.max(1, diffGameDays(from, done)))) });
  }
  return {
    in: there.filter((one) => Object.keys(one.held).length).length, allHis: there.filter(allHis).length,
    centres: net.sites.map(({ id, town, country }) => ({ id, town, country: countryNow(world, country) || country })), servers: serversOf(now), price: DATA_CENTRE.price, runs: DATA_CENTRE.runs,
    strength: strengthOf(now), days: ordinaryDays(now),
    ais: aisOf(world?.character).map((ai) => ({ id: ai.id, name: ai.name, tier: ai.tier, count: ai.count, paused: Boolean(ai.paused), idle: ai.count - (working[ai.id] || 0), on: net.ais.includes(ai.id), power: powerAtWork(world.character, ai) })),
    coming: coming.sort((a, b) => diffGameDays(b.done, a.done) || a.country.localeCompare(b.country)),
  };
};

// A data centre paid for and standing, in one step: { world, cost } or { world, problem }, and with a problem nothing is paid and nothing stands.
// Whoever he is out as pays (character.js purseOf), as in a shop. A game that keeps no money of his takes none.
export const withDataCentre = (world, player, { town = "", country = "", lng = null, lat = null } = {}, { date }) => {
  const cost = DATA_CENTRE.price, purse = purseOf(world, player), known = Number.isFinite(purse.bank), built = withSite(world, { town, country, lng, lat }, { date });
  if (built.problem) return { world, problem: built.problem };
  if (known && purse.bank < cost) return { world, problem: `That costs ${priceSaid(world, cost)}, and you have ${priceSaid(world, purse.bank)}.` };
  const place = clean(town) || clean(country), paid = withMoneyOut(built.world, player, { amount: cost, text: place ? `A data centre in ${place}` : "A data centre", date, from: purse.name });
  return known && paid.paid !== cost ? { world, problem: "The money didn't go through, so nothing was built." } : { world: paid.world, cost: paid.paid };
};
// One of his AIs put on the Net, or taken off it. The others are as they are.
export const withAiOnNet = (world, id, on, when) => { const { ais } = normalizeNet(world?.net); return ais.includes(id) === Boolean(on) ? { world } : withAisOnNet(world, on ? [...ais, id] : ais.filter((one) => one !== id), when); };
