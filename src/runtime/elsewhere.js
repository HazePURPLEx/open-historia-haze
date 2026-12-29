/*! Open Historia — what one part of his game does for the others © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// The owner's pick, 28 Dec 2026: each page says what it does elsewhere, with the figures as they are today and a way there. Nothing is worked out here:
// every figure is asked of the sum it is in (grip.js, takeover.js, countrySums.js, votes.js, movements.js, growing.js). Pure; nothing of it is told to the AI.
import { sumsOf } from "./countrySums.js";
import { PART_NAMES } from "./countryTold.js";
import { knownNext } from "./growing.js";
import { customersOf, followersOfHis } from "./growingLife.js";
import { gripOf } from "./grip.js";
import { paceOf } from "./movements.js";
import { religionsOf } from "./religions/kept.js";
import { hisCountries } from "./religions/religions.js";
import { behindHim } from "./takeover.js";
import { CITIES } from "./turf/areas.js";
import { cityGround } from "./turf/ground.js";
import { landOf } from "./ventureAbroad.js";
import { EARNING_STAGES } from "./ventures.js";
import { withThe } from "./hisOffice.js";
import { reachOf, streetsBehind } from "./votes.js";
import { hasYourStats } from "./yourStats.js";

const list = (value) => (Array.isArray(value) ? value : []);
const COUNTRIES = 3; // his biggest there are shown; the rest stand on Power
const on = (country, tab = "standing") => ({ screen: "power", place: country, tab });
const you = { screen: "you", tab: "overview" };
const gripIn = (world, country, about, key) => gripOf(world, country, about).rows.find((row) => row.key === key);
const behindIn = (world, country, about, key) => behindHim(world, country, about).rows.find((row) => row.key === key);
const points = (value) => `${value} ${value === 1 ? "point" : "points"}`;
const known = (world, now, key, rule, who) => { const { got, next, by } = knownNext(world, now, key, rule); return hasYourStats(world) && now > 0 ? [{ name: "Your Fame", does: [got ? `+${got} so far` : "", next ? `+${by} at ${next} ${who}` : ""].filter(Boolean).join(", "), to: you }] : []; };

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
    }), ...known(world, customersOf(world), "known:customers", "l-customers", "customers")];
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
  fame: (world, about) => {
    const home = world?.person?.home, pace = paceOf(world, about.date), grip = home && gripIn(world, home, about, "known");
    return [{ name: "Votes", does: `What you do counts ×${reachOf(world).toFixed(2)}`, to: on(home, "votes") }, { name: "Your movements", does: `They grow ×${pace.toFixed(2)}`, to: on(home) }, ...(grip?.got ? [{ name: `Your grip on ${withThe(home)}`, does: points(grip.got), to: on(home) }] : [])];
  },
};
// [{ name, does, to }] for one of PARTS, `to` a spot (window/trail.js goTo). `country`: his religions in that one alone, as its card on the map has them.
export const elsewhereOf = (world, part, { date = "", player = "", country = "" } = {}) => PARTS[part](world, { date, player, ...(country ? { country } : {}) });
