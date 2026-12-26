/*! Open Historia — what each woman of the web did for him this month © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// "This month: Lamplight France sold 30% more" (docs/integration/the-architect/played.md, point 2; his yes of 26 December 2026). An open door
// moved numbers and said nothing of it, so neither the shop's page nor hers told him that she was why. A line or two on her page, WORKED OUT BY THE
// GAME from his own records and the same sums the doors use, kept nowhere, and told to nobody: his AI hears none of it. Pure.
//
// What stands for as long as her door is open (a shop, a dealer, a lab) is as it is today; what happens on a day (a paper, a push, a judge) counts
// for 30 days. Two at one door did it together, and each page says so in the same figure.
import { normalizeCharacter } from "./character.js";
import { diffGameDays, isGameDate } from "./gameDates.js";
import { withThe } from "./hisOffice.js";
import { armyCheaper, knownFaster, labOfHers, partyDraws, researchFaster } from "./fourDoors.js";
import { blackMarketBy, dealersBy, firmSpot, interestBy, investorsBy, sellsMore } from "./moneyDoors.js";
import { pushedBy } from "./politicsDoor.js";
import { normalizePress } from "./press.js";
import { normalizeScience } from "./science.js";
import { countryNow, homeNow } from "./countryNow.js";
import { LOCAL, NATIONAL, REGIONAL, WORLD, openDoors, womanOf, worksIn } from "./theWeb.js";
import { areaById } from "./turf/areas.js";
import { tradeOf } from "./turf/trade.js";
import { keepAYear } from "./units.js";
import { EARNING_STAGES, normalizeVentures, ownerOf, venturesOwners } from "./ventures.js";
import { normalizeVotes } from "./votes.js";
import { homeSpot, placeSaid, spotOf } from "./webPlaces.js";

const MONTH = 30, MOST = 3;
const list = (value) => (Array.isArray(value) ? value : []);
const fold = (value) => String(value ?? "").trim().toLowerCase();
const more = (times) => Math.round((times - 1) * 100);
const pounds = (value) => `£${Math.round(value).toLocaleString("en-GB")}`;
const lately = (day, date) => isGameDate(day) && isGameDate(date) && (diffGameDays(day, date) ?? -1) >= 0 && diffGameDays(day, date) < MONTH;
const inHers = (her, country) => her.level >= WORLD || fold(her.place.country) === fold(country);
const demands = (world, her) => list(world?.votes).filter((one) => one?.race?.kind === "rule" && inHers(her, one.race.country)).map((one) => one.race);
const hits = (world, her, date) => demands(world, her).flatMap((race) => list(race.hits).map((hit) => ({ ...hit, country: race.country }))).filter((hit) => lately(hit.date, date) || lately(hit.lost, date) || list(hit.took).some((one) => lately(one.back, date)));
const firms = (world, her, player) => { const owners = venturesOwners(world, player); return normalizeVentures(world?.ventures).ventures.filter((one) => EARNING_STAGES.includes(one.stage) && ownerOf(one, owners) !== "other" && worksIn(her, firmSpot(world, one))); };
const pieces = (world, date) => normalizePress(world?.deals?.press).filter((one) => one.status === "out" && !one.told && lately(one.date, date));

// Each a row: { name, says }, `name` whatever of his it is about, or "".
const DID = {
  police: (world, her, { date }) => {
    const lost = hits(world, her, date).filter((hit) => lately(hit.lost, date)).map((hit) => ({ name: hit.country, says: "has no warrant for you any more" }));
    return [...lost, ...hits(world, her, date).filter((hit) => /found nobody$/.test(hit.what || "") && lately(hit.date, date)).map((hit) => ({ name: hit.country, says: "sent its police to your marches, and they found nobody" }))];
  },
  fame: (world, her, { date }) => {
    if (!worksIn(her, homeSpot(world))) return [];
    const parties = pieces(world, date).filter((one) => one.kind === "party"), known = pieces(world, date).filter((one) => one.fame > 0), faster = more(knownFaster(world)), draws = more(partyDraws(world));
    return [...(faster ? known.map((one) => ({ name: one.outlet, says: `made you known ${faster}% faster` })) : []), ...(draws ? parties.map((one) => ({ name: one.outlet, says: `had ${draws}% more guests` })) : [])];
  },
  law: (world, her, { date }) => hits(world, her, date).flatMap((hit) => [...list(hit.took).filter((one) => one.name && lately(one.back, date)).map((one) => ({ name: one.name, says: "came back to you" })), ...(lately(hit.lost, date) && her.level >= WORLD ? [{ name: hit.country, says: "dropped its case against you" }] : [])]),
  army: (world, _her, { date }) => { const saved = (keepAYear(world?.hisUnits, date) * armyCheaper(world)) / 12; return saved >= 1 ? [{ name: "", says: `Your army cost you ${pounds(saved)} less to keep` }] : []; },
  science: (world, her) => {
    const s = normalizeScience(world?.science), on = s.research.filter((one) => one.funding !== "paused");
    return on.flatMap((project) => {
      const lab = s.labs.find((one) => fold(one.name) === fold(project.lab)), hers = lab ? null : labOfHers(world, s.research, project), spot = hers?.spot || spotOf(world, lab?.location || ""), faster = more(researchFaster(world, { location: lab?.location || "", spot: hers?.spot || null }));
      return worksIn(her, spot) && (hers || faster) ? [{ name: project.tech, says: [hers ? "had her lab at work on it" : "", faster ? `went ${faster}% faster` : ""].filter(Boolean).join(", and ") }] : [];
    });
  },
  politics: (world, her, { date }) => normalizeVotes(world?.votes).flatMap((vote) => {
    const done = vote.pushes.filter((one) => !one.net && lately(one.date, date) && one.points > 0);
    if (!done.length || !(her.level >= WORLD || fold(her.place.country) === fold(vote.country))) return [];
    const by = done.reduce((sum, one) => { const times = pushedBy(world, vote, one.in || ""); return sum + one.points * (1 - 1 / times); }, 0), points = Math.round(by * 10) / 10;
    return points >= 0.1 ? [{ name: vote.name || vote.race?.title || "", says: `moved ${points} points further your way` }] : [];
  }),
  // (What he asked her for himself is said once, below.)
  media: (world, her, { date }) => pieces(world, date).filter((one) => one.kind === "interview" && !one.id.startsWith(`press-${her.id}-`) && (her.level >= WORLD || one.size !== "global")).filter((one) => her.level > LOCAL || one.size === "local").map((one) => ({ name: one.outlet, says: "said yes to a piece about you" })),
  money: (world, her, { player }) => {
    const owed = normalizeCharacter(world?.character).possessions.filter((one) => one.owed && one.rate && worksIn(her, (!one.home && (placeSaid(world, one.location) || placeSaid(world, one.near))) || homeSpot(world))).map((one) => ({ name: one.name, less: (one.owed * one.rate * (1 - interestBy(world, one))) / 1200 })).filter((one) => one.less >= 1).map((one) => ({ name: one.name, says: `cost you ${pounds(one.less)} less in interest` }));
    return [...owed, ...(her.level >= REGIONAL ? firms(world, her, player).map((one) => ({ name: one.name, by: more(investorsBy(world, one)) })).filter((one) => one.by).map((one) => ({ name: one.name, says: `was worth ${one.by}% more to investors` })) : [])];
  },
  business: (world, her, { player }) => { const all = firms(world, her, player), sold = sellsMore(world, all); return all.filter((one) => sold[one.id]).map((one) => ({ name: one.name, says: `sold ${more(sold[one.id])}% more` })); },
  crime: (world, her) => {
    const dealers = tradeOf(world).dealers.filter((one) => { const { city } = areaById(one.area); return worksIn(her, { country: city.country, province: city.province, area: one.area }) && dealersBy(world, one.area) > 1; }), here = countryNow(world, world?.person?.at) || homeNow(world), less = Math.round((1 - blackMarketBy(world)) * 100);
    return [...dealers.map((one) => ({ name: one.name, says: `sold ${more(dealersBy(world, one.area))}% more in ${areaById(one.area).name}` })), ...(less && her.level >= NATIONAL && inHers(her, here) ? [{ name: "", says: `The black market was ${less}% cheaper` }] : [])];
  },
};
// What it says where nothing of his was there for her to help: so that an idle door is seen for what it is.
const IDLE = {
  police: "Nobody came for you there", fame: "Nothing was said about you", law: "Nobody took you to court there", army: "You have no army of your own to keep", science: "You had nothing in research there", politics: "You backed nobody in a vote there",
  media: "You asked no paper there for a piece", money: "You had no mortgage or business there", business: "You had no business open there", crime: "You had nobody selling there",
};
// { rows: [{ name, says }], more, idle, favour }: what she did for him in the last 30 days, or null where her door isn't open. `more`: how many beyond
// the first three; `favour`: what he asked of her himself in that time (onceAMonth.js).
export const thisMonth = (world, who, { date = "", player = "" } = {}) => {
  const woman = womanOf(world, who), her = woman && openDoors(world).find((one) => one.id === woman.id);
  if (!her || !DID[her.door]) return null;
  const rows = DID[her.door](world, her, { date, player });
  return { rows: rows.slice(0, MOST), more: Math.max(0, rows.length - MOST), idle: rows.length ? "" : IDLE[her.door], favour: lately(woman.favour?.date, date) ? woman.favour.what : "" };
};
