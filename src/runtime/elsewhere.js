/*! Open Historia — what one part of his game does for the others © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// The owner's pick, 28 Dec 2026: each page says what it does elsewhere, with the figures as they are today and a way there. Nothing is worked out here:
// every figure is asked of the sum it is in (grip.js, takeover.js, countrySums.js, votes.js, movements.js, growing.js). Pure; nothing of it is told to the AI.
import { sumsOf } from "./countrySums.js";
import { PART_NAMES } from "./countryTold.js";
import { knownNext } from "./growing.js";
import { customersOf, followersOfHis } from "./growingLife.js";
import { gripOf } from "./grip.js";
import { movementsOf, paceOf } from "./movements.js";
import { religionsOf } from "./religions/kept.js";
import { hisCountries } from "./religions/religions.js";
import { provincesOf } from "./regions/provinces.js";
import { behindHim } from "./takeover.js";
import { CITIES } from "./turf/areas.js";
import { channelsFor } from "./links/channels.js";
import { buildersDo, buildersOf } from "./links/firmsBuild.js";
import { housedWorth } from "./links/land.js";
import { leaving } from "./links/leaving.js";
import { cityGround } from "./turf/ground.js";
import { supplyBy } from "./firmKnown.js";
import { landOf } from "./ventureAbroad.js";
import { EARNING_STAGES, VENTURE_KINDS, venturesOwners } from "./ventures.js";
import { withThe } from "./hisOffice.js";
import { ownFunds } from "./character.js";
import { castOf } from "./inPower/index.js";
import { ruleNumber } from "./rules/numbers.js";
import { countriesFromSpace, fleetsOf, fromSpaceSaid } from "./space/age/aloft.js";
import { openVotes, reachOf, streetsBehind } from "./votes.js";
import { hasYourStats } from "./yourStats.js";

const list = (value) => (Array.isArray(value) ? value : []);
const COUNTRIES = 3; // his biggest there are shown; the rest stand on Power
const on = (country, tab = "standing") => ({ screen: "power", place: country, tab });
const you = { screen: "you", tab: "overview" };
const gripIn = (world, country, about, key) => gripOf(world, country, about).rows.find((row) => row.key === key);
const behindIn = (world, country, about, key) => behindHim(world, country, about).rows.find((row) => row.key === key);
const shortly = (value) => Number(value.toFixed(1));
const points = (value) => `${value} ${value === 1 ? "point" : "points"}`;
const known = (world, now, key, rule, who) => { const { got, next, by } = knownNext(world, now, key, rule); return hasYourStats(world) && now > 0 ? [{ name: "Your Fame", does: [got ? `+${got} so far` : "", next ? `+${by} at ${next} ${who}` : ""].filter(Boolean).join(", "), to: you }] : []; };

// What his offices in a country save his firms there: { staff, saved: pounds a month }.
const desksSaved = (world, country, player = "") => {
  const owners = venturesOwners(world, world?.person?.name || player), rows = list(world?.ventures?.ventures).filter((one) => owners.desks?.[one.id] && landOf(one, world?.person?.home) === country);
  return { staff: Math.round(rows.reduce((sum, one) => sum + one.staff * owners.desks[one.id], 0)), saved: Math.round(rows.reduce((sum, one) => sum + one.staff * owners.desks[one.id] * VENTURE_KINDS[one.kind].desk * supplyBy(one), 0)) };
};

const PARTS = {
  companies: (world, about) => {
    const home = world?.person?.home, firms = list(world?.ventures?.ventures), staff = new Map();
    for (const one of firms) if (EARNING_STAGES.includes(one?.stage)) { const at = landOf(one, home); if (at) staff.set(at, (staff.get(at) || 0) + (Number(one.staff) || 0)); }
    return [...[...staff].sort((a, b) => b[1] - a[1]).slice(0, COUNTRIES).flatMap(([country]) => {
      const sums = sumsOf(world, country), parts = { ...(sums?.firms || {}), jobs: sums?.work ?? sums?.yours?.jobs ?? 0 }, said = Object.entries(parts).filter(([, by]) => by >= 0.5).map(([part, by]) => `${PART_NAMES[part]} +${Math.round(by)}`), grip = gripIn(world, country, about, "business"), need = behindIn(world, country, about, "need");
      return [
        ...(said.length ? [{ name: country, does: said.join(", "), to: on(country, "country") }] : []),
        ...(grip?.got ? [{ name: `Your grip on ${withThe(country)}`, does: points(grip.got), to: on(country) }] : []),
        ...(need?.got ? [{ name: `If you demand ${withThe(country)}`, does: `${points(need.got)} behind you`, to: on(country) }] : []),
      ];
    }), ...firms.flatMap((one) => { const at = landOf(one, home), causes = [...movementsOf(world).map((each) => ({ movement: each.name })), ...religionsOf(world).founded.map((each) => ({ religion: each.id }))], brings = Math.max(0, ...causes.flatMap((cause) => channelsFor(world, cause, at, about.date)).filter((each) => each.id === one.id).map((each) => each.brings)); return brings ? [{ name: one.name, does: `${brings.toLocaleString("en-GB")} more people each month it speaks for a movement or religion of yours`, to: on(at, "country") }] : []; }),
    ...(buildersDo(world).off ? [{ name: "What you build in space", does: `${shortly(buildersDo(world).off)}% off`, to: { screen: "space", place: "orbit" } }] : []),
    ...known(world, customersOf(world), "known:customers", "l-customers", "customers")];
  },
  streets: (world, about) => [...new Set(CITIES.map((city) => city.country))].flatMap((country) => {
    const mine = CITIES.filter((city) => city.country === country).flatMap((city) => cityGround(world, city)).filter((one) => one.his); if (!mine.length) return [];
    const without = { ...world, character: { ...world.character, turf: [] } }, grip = gripOf(world, country, about).value - gripOf(without, country, about).value, behind = behindHim(world, country, about).sum - behindHim(without, country, about).sum, votes = Math.round((streetsBehind(world, { country }) - 1) * 100);
    return [...(grip > 0 ? [{ name: `Your grip on ${withThe(country)}`, does: points(grip), to: on(country) }] : []), ...(behind > 0 ? [{ name: `If you demand ${withThe(country)}`, does: `${points(behind)} behind you`, to: on(country) }] : []), ...(votes > 0 ? [{ name: `Votes in ${withThe(country)}`, does: `What you do counts ${votes}% more`, to: on(country, "votes") }] : [])];
  }),
  religions: (world, about) => {
    if (!religionsOf(world).founded.length) return [];
    const without = { ...world, religions: undefined };
    const there = (about.country ? [about.country] : hisCountries(world).slice(0, COUNTRIES)).flatMap((country) => {
      const grip = gripIn(world, country, about, "religion"), behind = behindHim(world, country, about).sum - behindHim(without, country, about).sum;
      return [...(grip?.got ? [{ name: `Your grip on ${withThe(country)}`, does: points(grip.got), to: on(country) }] : []), ...(behind > 0 ? [{ name: `If you demand ${withThe(country)}`, does: `${points(behind)} behind you`, to: on(country) }] : [])];
    });
    return about.country && !there.length ? [] : [...there, ...known(world, followersOfHis(world), "known:followers", "l-followers", "followers")];
  },
  // What is his up there, for the Earth: what he brings down lifts a country, and what it needs of him and his fleets over it stand behind a demand.
  space: (world, about) => {
    const without = { ...world, hisSpace: undefined }, over = fleetsOf(world).map((one) => one.order?.to).filter((name) => name && provincesOf(world).some((one) => one.country === name));
    const { country: bad, more, fare } = world?.hisSpace?.age ? leaving(world) : {}, comes = bad ? [{ name: `People who leave ${withThe(bad)}`, does: `${Math.round((more - 1) * 100)}% more, for ${Math.round((1 - fare) * 100)}% less`, to: on(bad, "country") }] : [];
    return [...new Set([...countriesFromSpace(world, about.date), ...over])].slice(0, COUNTRIES).flatMap((country) => {
      const said = fromSpaceSaid(world, country, about.date), behind = behindHim(world, country, about).sum - behindHim(without, country, about).sum;
      return [...(said ? [{ name: country, does: said.all.map(({ name, say }) => `${name}: ${say}`).join("; "), to: on(country, "country") }] : []), ...(behind > 0 ? [{ name: `If you demand ${withThe(country)}`, does: `${points(behind)} behind you`, to: on(country) }] : [])];
    }).concat(comes, buildersOf(world).length && buildersDo(world).paid ? [{ name: "Your companies that build it", does: `${buildersOf(world).map(({ name }) => name).join(", ")}: ${shortly(buildersDo(world).paid)}% of what you pay${buildersOf(world).length > 1 ? " each" : ""}`, to: { screen: "business", tab: "companies" } }] : []);
  },
  // His finished plots on the Atlas in one country, all of a kind together: whom his offices hold, and what those who live in his homes do for it.
  offices: (world, about) => { const { staff, saved } = desksSaved(world, about.country, about.player); return staff ? [{ name: "Your companies", does: `${staff.toLocaleString("en-GB")} staff in your offices, £${saved.toLocaleString("en-GB")} a month less rent`, to: { screen: "business", tab: "companies" } }] : []; },
  homes: (world, about) => {
    const { country } = about, by = housedWorth(world, country), grip = by ? gripOf(world, country, about).value - gripOf({ ...world, plots: [] }, country, about).value : 0;
    return [...(by ? [{ name: country, does: `${PART_NAMES.pay} +${by}`, to: on(country, "country") }] : []), ...(grip > 0 ? [{ name: `Your grip on ${withThe(country)}`, does: points(grip), to: on(country) }] : [])];
  },
  // Those of his who sit in power: his grip on their country, and what they are worth if he demands it.
  people: (world, about) => {
    const home = world?.person?.home, all = [...new Set([home, ...provincesOf(world).map((one) => one.country)])].filter((country) => country && castOf(country, about.date).length);
    return all.flatMap((country) => {
      const grip = gripIn(world, country, about, "people"), inside = behindIn(world, country, about, "inside");
      return [...(grip?.got ? [{ name: `Your grip on ${withThe(country)}`, does: points(grip.got), to: on(country) }] : []), ...(inside?.got ? [{ name: `If you demand ${withThe(country)}`, does: `${points(inside.got)} behind you`, to: on(country) }] : [])];
    }).slice(0, 2 * COUNTRIES);
  },
  // His own money, in the next vote he can step in to (stepIn.js).
  money: (world, about) => {
    const funds = ownFunds(world, about.player), each = ruleNumber(world, "v-point"), vote = openVotes(world, { date: about.date, beats: about.beats }).find((one) => (one.written || one.stepIn) && !one.of);
    return vote && funds > 0 && each > 0 && Number.isFinite(each) ? [{ name: vote.name, does: `£${each} million moves it 1 point`, to: on(vote.country, "votes") }] : [];
  },
  fame: (world, about) => {
    const home = world?.person?.home, pace = paceOf(world, about.date), grip = home && gripIn(world, home, about, "known");
    return [{ name: "Votes", does: `What you do counts ×${reachOf(world).toFixed(2)}`, to: on(home, "votes") }, { name: "Your movements", does: `They grow ×${pace.toFixed(2)}`, to: on(home) }, ...(grip?.got ? [{ name: `Your grip on ${withThe(home)}`, does: points(grip.got), to: on(home) }] : [])];
  },
};
// [{ name, does, to }] for one of PARTS, `to` a spot (window/trail.js goTo). `country`: his religions in that one alone, as its card on the map has them.
export const elsewhereOf = (world, part, { date = "", player = "", country = "", beats = [] } = {}) => PARTS[part](world, { date, player, ...(part === "money" ? { beats } : {}), ...(country ? { country } : {}) });
