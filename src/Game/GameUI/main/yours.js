/*! Open Historia — the list of what is his on the one main screen © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// What stands at the left of the map, on the Earth and among the stars alike (Yours.jsx): a few of each kind, and the page that has them all behind its heading. Every row is read from the list that
// page shows; a kind he has none of has no heading. Pure.
import { jobBegun, livingHomeOf } from "../../../runtime/character.js";
import { formatGameDateReadable, gameDateYear } from "../../../runtime/gameDates.js";
import { countriesHeLeads } from "../../../runtime/leadersChanged.js";
import { jobsGoing } from "../../../runtime/workAndStudy.js";
import { himOn } from "../../../runtime/space/age/him.js";
import { coloniesOf } from "../../../runtime/space/age/standing.js";
import { placeName } from "../../../runtime/space/places.js";
import { shipsHad } from "../../Space/send/whereTo.js";
import { holdingsOf, stillTrades } from "../business/model.js";
import { everybody } from "../people/model.js";

const list = (value) => (Array.isArray(value) ? value : []);
export const MOST = 3;
/** The day a job of his starts, as both lists write it: "1 July", with the year only when it is another one. */
export const startDay = (starts, date) => formatGameDateReadable(starts, gameDateYear(starts) === gameDateYear(date) ? "D MMMM" : "D MMMM YYYY");
// { key, title, many, rows: [{ key, name, note, sum, icon, face, go }] }: `sum` is money a month, `go` where a press leads (Yours.jsx), `all` where the heading does.
const part = (key, title, icon, all, had, row, most) => (had.length ? [{ key, title, icon, all, many: had.length, rows: (most ? had : had.slice(0, MOST)).map((one) => ({ icon, ...row(one) })) }] : []);
const at = (place) => placeName(place) || "The Earth";
const byMonth = (one) => Math.round(Number(one.month ?? (one.year || 0) / 12) || 0);

/** His home and his work, for somebody who begins: two lines, and no more once he has companies or a country to run. Away in space himself he is offered no job on the Earth. A job not begun yet says the day it starts (`starts`) in place of its pay. */
export const homeAndWork = (world, date) => {
  const sheet = world?.character, home = sheet ? livingHomeOf(sheet) : null, jobs = list(sheet?.jobs).filter((one) => one?.status === "working"), rows = [];
  if (home) rows.push({ key: "home", icon: "home", name: home.name, cost: Math.round((Number(home.upkeep) || 0) / 12), go: { tab: "properties" } });
  for (const one of jobs.slice(0, 2)) rows.push({ key: `job:${one.id || one.name}`, icon: "business", name: one.role || one.name, ...(jobBegun(one, date) ? { sum: Math.round((Number(one.pay) || 0) / 12) } : { starts: one.started }), go: { tab: "work" } });
  if (sheet && !jobs.length && !list(sheet.studies).some((one) => one?.status === "attending") && !stillTrades(world) && !countriesHeLeads(world, "").length && !coloniesOf(world, date).length && !(date && himOn(world, date))) {
    const going = jobsGoing(world, date).filter((one) => one.fits).length;
    if (going) rows.push({ key: "nowork", icon: "business", name: "No work", jobs: going, go: { tab: "work" } });
  }
  return rows;
};

// `whole`: every one of the worlds, which have no page of their own to lead to.
export const yoursOf = (world, { player = "", date = "", whole = false } = {}) => {
  if (!world) return [];
  const people = world.circle || world.household ? everybody(world, date).filter((one) => one.place === "circle" && !one.gone && one.stage !== "ex") : [];
  const companies = world.character || world.ventures ? holdingsOf(world, player).filter((one) => !one.gone && !one.under).sort((a, b) => byMonth(b) - byMonth(a)) : [];
  const lands = countriesHeLeads(world, player), worlds = world.hisSpace?.age ? coloniesOf(world, date).slice().sort((a, b) => b.people - a.people) : [], ships = world.hisSpace?.age ? shipsHad(world, date) : [];
  const first = homeAndWork(world, date);
  return [
    ...(first.length ? [{ key: "life", title: "", many: first.length, rows: first }] : []),
    ...part("people", "People", "you", { page: "people" }, people, (one) => ({ key: one.name, name: one.name, face: one.name, note: one.wants ? "Wants something" : one.tie || one.job, calls: Boolean(one.wants), go: { person: one.name } })),
    ...part("companies", "Companies", "business", { page: "business" }, companies, (one) => ({ key: one.key, name: one.name, sum: byMonth(one), calls: one.needs?.length > 0, go: { company: one.name } })),
    ...part("countries", "Countries", "flag", { page: "power" }, lands, (one) => ({ key: one, name: one, note: "You lead it", go: { country: one } })),
    ...part("worlds", "Worlds", "dome", null, worlds, (one) => ({ key: one.id, name: one.name, people: one.people, go: { world: one.id } }), whole),
    ...part("ships", "Ships", "ship", { page: "ships" }, ships, (one) => ({ key: one.key, name: one.name, note: one.to && !one.at ? `To ${at(one.to)}` : at(one.at), due: one.at ? "" : one.due, go: { ship: one } })),
  ];
};
