/*! Open Historia — who leads a country, and what follows when that changes © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// The country's own record says who holds its offices (politicalActors.js), and every way there is of changing them writes it: a
// skip's officeChanges, an operation of an answer, a scenario's event, an election, a vote, a button. So nothing hangs on the
// ways in: whatever writes the world compares who led before and after, and what follows a new leader follows from that
// (docs/integration/THE-PLAN.md, "Shared pieces"; HazePURPLEx said yes to it, 2026-12-22).
//
//   leadersChanged(before, after)            [{ country, from, to }]: each country someone new now leads
//   withNewLeaders(before, after, { date })  the world after, with what follows
//   hisOffices(world, player)                the offices HE holds, by the same record: [{ country, office, title, as, leads }]
//
// A new leader starts afresh with his country (countrySums.js). A war of its own is decided on again (wars.js). An office of his needs no part and no record of its own: it is his because the country's record says so ("an
// Action makes him Prime Minister and he has no powers", BUGS.md B-47; the owner: Actions happen as written).
//
// One man under two spellings is one ("Putin", "Vladimir Putin"): by isNamed (circle.js), as everyone he knows is told apart.
// Pure.
import { heldBehind } from "./fromBehind.js";
import { isNamed } from "./circle.js";
import { sumsOnNewLeader, withSumsOnRecord } from "./countrySums.js";
import { compareGameDates } from "./gameDates.js";
import { officeChangeOps } from "./officeChanges.js";
import { applyPoliticalActorOperation } from "./politicalActorOps.js";
import { getPoliticalProfile, getPoliticalProfileKey, isParliamentarySystem } from "./politicalActors.js";
import { leadsOf, takenByHim, warsOnNewLeader } from "./wars.js";
import { lookedUp } from "./worldLookups.js";

const list = (value) => (Array.isArray(value) ? value : []);
const clean = (value) => String(value ?? "").replace(/\s{2,}|[^\S ]/g, " ").trim();
const fold = (value) => clean(value).toLowerCase();
const nameOf = (holder) => clean(typeof holder === "string" ? holder : holder?.name);
// (The same two names are asked about on every day of a skip, and everybody he knows against everybody in office for the Power page, some twenty
// thousand pairs in a long game: each pair is looked at once.)
let pairs = new Map(), kept = 0;
const PAIRS_MOST = 40000;
const alike = (a, b) => Boolean(fold(a) && fold(b)) && (fold(a) === fold(b) || isNamed(clean(a), clean(b)));
export const samePerson = (a, b) => {
  if (!a || !b) return false;
  let others = pairs.get(a);
  const had = others?.get(b);
  if (had !== undefined) return had;
  const said = alike(a, b);
  if (kept >= PAIRS_MOST) { pairs = new Map(); kept = 0; others = undefined; }
  if (!others) pairs.set(a, others = new Map());
  others.set(b, said);
  kept += 1;
  return said;
};

// Who leads a country, of its record: where the government answers to a parliament, whoever heads it, so nobody while that is
// empty; else the leader the record names, or its head of state. { name, office, title }, all "" for nobody.
const leaderIn = (actor, country = "") => {
  const government = actor?.government || {};
  const state = nameOf(government.headOfState), head = nameOf(government.headOfGovernment), named = nameOf(actor?.leader);
  const parliament = isParliamentarySystem(actor?.politicalSystem);
  const name = parliament ? head : named || state || head;
  if (!name) return { name: "", office: "", title: "" };
  const office = parliament || (!samePerson(name, state) && samePerson(name, head)) ? "headOfGovernment" : "headOfState";
  return { name, office, title: titleIn(actor, name, office, country) };
};
// i18n-ignore: an office's plain name, where the record has none.
export const PLAIN = { headOfGovernment: "Head of government", headOfState: "Head of state" };
// i18n-ignore: the same for whoever heads a government that answers to a parliament, where that is no Prime Minister. Titles, kept with the save.
export const HEADS = Object.freeze({ Germany: "Chancellor", Austria: "Chancellor" });
// i18n-ignore: and in a republic with a president who governs, or shares it with a Prime Minister, by the kind of its system.
const REPUBLIC = Object.freeze({ presidential_republic: { headOfState: "President" }, semi_presidential_republic: { headOfState: "President", headOfGovernment: "Prime Minister" } });
const titleIn = (actor, name, office, country) => clean(government(actor, office)?.title) || (samePerson(nameOf(actor?.leader), name) ? clean(actor.leader?.title) : "")
  || (office === "headOfGovernment" && isParliamentarySystem(actor?.politicalSystem) ? HEADS[country] || "Prime Minister" : REPUBLIC[actor?.politicalSystem?.type]?.[office] || PLAIN[office]);
const government = (actor, office) => (actor?.government?.[office] && typeof actor.government[office] === "object" ? actor.government[office] : null);
export const leaderOf = (world, country) => leaderIn(getPoliticalProfile(world, country), country);

// The same, told by a skip's events in their order: [{ country, from, to, date }], each on its event's day. What an event writes
// is what the record is written from (officeChanges.js, politicalActorOps.js), tried here on a copy.
export const leadersInEvents = (world, events) => {
  let at = world?.politicalActors ? { ...world, politicalActors: { ...world.politicalActors, byPolity: { ...world.politicalActors.byPolity } } } : world;
  const found = [];
  for (const event of [...list(events)].sort((a, b) => compareGameDates(a?.date, b?.date) || 0)) {
    const impacts = event?.impacts || {};
    const packed = [...officeChangeOps(at, impacts.officeChanges).ops, ...list(impacts.politicalActorOps)].filter((op) => ["replace-leader", "set-government"].includes(clean(op?.op)));
    if (!packed.length) continue;
    const next = { ...at, politicalActors: { ...at.politicalActors, byPolity: { ...at.politicalActors?.byPolity } } };
    for (const op of packed) {
      let args = {};
      try { args = typeof op.argsJson === "string" ? JSON.parse(op.argsJson) : {}; } catch { continue; }
      applyPoliticalActorOperation(next, { ...op, ...args });
    }
    found.push(...leadersChanged(at, next).map((change) => ({ ...change, date: clean(event.date) })));
    at = next;
  }
  return found;
};
// The countries somebody new leads. One left with nobody has no new leader yet: whoever comes next is.
export const leadersChanged = (before, after) => {
  const was = before?.politicalActors?.byPolity || {}, now = after?.politicalActors?.byPolity || {};
  if (was === now) return [];
  return Object.keys(now).flatMap((country) => {
    // (A country under a new name is no new leader: polityChanged.js.)
    if (now[country] === was[country] || !was[country]) return [];
    const from = leaderIn(was[country]).name, to = leaderIn(now[country]).name;
    return to && !samePerson(from, to) ? [{ country, from, to }] : [];
  });
};
// Who has led a country in this game and doesn't now, for the network they post on (rostraNow.js): with the title they had, by the record as
// it was. Whoever leads it again is taken off it.
const leftOnNewLeader = (world, { country, from, to, before }) => {
  const left = list(world?.rostra?.left).filter((one) => !(one.country === country && samePerson(one.name, to))), title = leaderOf(before || world, country).title;
  const next = from && !left.some((one) => one.country === country && samePerson(one.name, from)) ? [...left, { name: from, title, country }] : left;
  return next.length || world?.rostra?.left ? { ...world, rostra: { ...world.rostra, left: next } } : world;
};
// (Asked for as it is used: what he has on the Net goes by who leads a country, and a country's numbers go by what he has on the Net, so these files need each other.)
const PARTS = () => [sumsOnNewLeader, warsOnNewLeader, leftOnNewLeader];
// What follows somebody new leading `country` on `date`.
export const withNewLeader = (world, change) => PARTS().reduce((next, part) => part(next, change), world);
export const withNewLeaders = (before, after, { date = "" } = {}) => leadersChanged(before, after).reduce((next, change) => withNewLeader(next, { ...change, date, before }), after);

// --- His own ---------------------------------------------------------------------------------------------------------------
// The names he goes by: his own, and each of his identities'.
const hisNames = (world, player) => [...new Set([player, world?.person?.name, ...list(world?.character?.identities).map((identity) => identity?.name)].map(clean).filter(Boolean))];
// Whether a holder is him: a name of his exactly, or his whole name with a title before it or letters after. Never by a surname
// or a first name alone: another man may share one.
const isHim = (names, holder) => { const said = fold(holder); return Boolean(said) && names.find((name) => { const his = fold(name); return his === said || (his.includes(" ") && ` ${said} `.includes(` ${his} `) && samePerson(holder, name)); }); };
export const hisOffices = (world, player) => lookedUp(world, "hisOffices", () => officesOf(world, player), player);
const officesOf = (world, player) => {
  const names = hisNames(world, player);
  if (!names.length) return [];
  return Object.entries(world?.politicalActors?.byPolity || {}).flatMap(([country, actor]) => {
    const leads = leaderIn(actor);
    const held = ["headOfGovernment", "headOfState"].map((office) => ({ office, name: nameOf(actor?.government?.[office]) }));
    // (A leader with an office of his own, a party's general secretary, holds neither.)
    const mine = [...held, { office: leads.office, name: leads.name }].filter((one, at, all) => isHim(names, one.name) && all.findIndex((other) => other.office === one.office && isHim(names, other.name)) === at);
    const first = mine.find((one) => one.office === leads.office) || mine[0];
    return first ? [{ country, office: first.office, title: titleIn(actor, first.name, first.office, country), as: isHim(names, first.name), leads: Boolean(isHim(names, leads.name)) }] : [];
  });
};
// An office of his given up: nobody holds it, until his country chooses somebody (hisOffice.js skipOfficeBlock).
export const withOfficeGivenUp = (world, player, country) => {
  const actor = getPoliticalProfile(world, country), names = hisNames(world, player);
  const patch = Object.fromEntries(["headOfGovernment", "headOfState"].filter((office) => isHim(names, nameOf(actor?.government?.[office]))).map((office) => [office, null]));
  const next = { ...world, politicalActors: { ...world.politicalActors, byPolity: { ...world.politicalActors?.byPolity } } };
  const done = applyPoliticalActorOperation(next, { op: "set-government", polityKey: country, patch }).applied;
  const left = getPoliticalProfile(next, country);
  // (Its named leader goes too, where that is still him.)
  if (done && isHim(names, nameOf(left?.leader))) next.politicalActors.byPolity[getPoliticalProfileKey(next, country)] = { ...left, leader: null };
  return done ? withSumsOnRecord(next, getPoliticalProfileKey(next, country)) : world;
};

// --- As the histories keep them (recordChanges.js, rewind.js) ----------------------------------------------------------------
// Who holds a country's offices is a small part of a large record: kept, and put back, by itself. `of`: which countries.
export const officesKept = (world, of = null) => Object.fromEntries((of || Object.keys(world?.politicalActors?.byPolity || {})).flatMap((country) => {
  const actor = world?.politicalActors?.byPolity?.[country];
  return actor ? [[country, { leader: actor.leader ?? null, headOfState: actor.government?.headOfState ?? null, headOfGovernment: actor.government?.headOfGovernment ?? null }]] : [];
}));
export const withOfficesKept = (world, kept) => {
  const byPolity = { ...world?.politicalActors?.byPolity };
  for (const [country, was] of Object.entries(kept || {})) if (byPolity[country] && was) {
    byPolity[country] = { ...byPolity[country], leader: was.leader, government: { ...byPolity[country].government, headOfState: was.headOfState, headOfGovernment: was.headOfGovernment } };
  }
  return world?.politicalActors ? { ...world, politicalActors: { ...world.politicalActors, byPolity } } : world;
};
// Those whose offices are not as they were: { country: as it was }. {} for most changes, which touch none.
export const officesMoved = (before, after) => {
  const was = before?.politicalActors?.byPolity, now = after?.politicalActors?.byPolity;
  if (!was || !now || was === now) return {};
  const of = Object.keys(now).filter((country) => was[country] && was[country] !== now[country]);
  const held = officesKept(after, of);
  return Object.fromEntries(Object.entries(officesKept(before, of)).filter(([country, one]) => JSON.stringify(one) !== JSON.stringify(held[country])));
};
// The countries an army of his own has taken (wars.js takenByHim).
export const takenByArmy = (world) => [...new Set(list(world?.wars).filter((war) => war?.own === true).map((war) => leadsOf(war)[1]))].filter((country) => country && takenByHim(world, country));
// The army that has it, by name, or "". (Not where he has put somebody in front of it: there it is theirs to be seen running.)
export const armyIn = (world, country) => (takenByArmy(world).includes(country) && !frontedFor(world).some((one) => one.country === country) ? leadsOf(list(world.wars).findLast((war) => war?.own === true && leadsOf(war)[1] === country))[0] : "");
// The countries he leads, whose laws and government are his to order.
export const countriesHeLeads = (world, player) => [...new Set([...hisOffices(world, player).filter((one) => one.leads).map((one) => one.country), ...frontedFor(world).map((one) => one.country), ...takenByArmy(world)])];
// The countries he took and has somebody else in front of (races.js, kind "rule"), for as long as they are there: [{ country, front,
// himself, behind }], `himself` where it is a name of his own that nobody knows is him, `behind` where nobody knows it is his (fromBehind.js).
export const frontedFor = (world) => { const fronts = frontsTaken(world); return world?.web?.behind ? [...fronts, ...heldBehind(world, (country) => leaderOf(world, country).name, samePerson).filter((one) => !fronts.some((each) => each.country === one.country))] : fronts; };
const frontsTaken = (world) => list(world?.votes).flatMap(({ race, result } = {}) => {
  // (A name of his is a front only while nobody knows it is him.)
  const front = race?.front || (list(world?.character?.identities).find((one) => fold(one?.name) === fold(race?.as))?.status !== "burned" && race?.as) || "";
  return race?.kind === "rule" && race.him === true && front && !race.left && result?.side === race.who && samePerson(leaderOf(world, race.country).name, front) ? [{ country: race.country, front, ...(race.front ? {} : { himself: true }) }] : [];
});
