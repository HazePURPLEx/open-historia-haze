/*! Open Historia — who people on Rostra are now: his office, and those who have lost theirs © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// Rostra was made before a country's record said who leads it (leadersChanged.js), before he could be elected (races.js), and before votes
// could go another way than they did. So a Prime Minister of his own country was "one private person" with 480 followers there whom
// strangers had never heard of, and a man who had lost his election went on posting as President (docs/integration/rostra-again/README.md).
//
//   publicOffice(world, player, name)   what he holds under that name, for all to see: { role, fame, leads } or null
//   leadersSaid(world, name)            who leads now where that has changed in this game, but for him, in a line; "" where nothing has
//   roleNow(world, person)              somebody who posts, { author, role, country, reach }, as they stand now
//   withRolesNow(world, posts)          a period's posts, each with what its author is
//
// By the country's record and by names alone (samePerson), never by what a post says. Pure.
import { hisOffices, leaderOf, samePerson } from "./leadersChanged.js";
import { officeText, withThe } from "./hisOffice.js";
import { hisSeats } from "./races.js";

const list = (value) => (Array.isArray(value) ? value : []);
const clean = (value) => String(value ?? "").replace(/\s+/g, " ").trim();
const fold = (value) => clean(value).toLowerCase();

// How well known holding one makes a man, of 100, beside whatever fame he has of his own: everybody knows who leads the country.
const KNOWN = Object.freeze({ leads: 82, office: 75, party: 58, parliament: 40, council: 25 });
// Known by this many, a stranger has heard of him.
export const HOUSEHOLD_NAME = 50;
export const publicOffice = (world, player, name = player) => {
  const held = hisOffices(world, player).filter((one) => fold(one.as) === fold(name)).sort((a, b) => Number(b.leads) - Number(a.leads));
  if (held.length) return { role: held.map(officeText).join(", "), fame: held[0].leads ? KNOWN.leads : KNOWN.office, leads: held[0].leads };
  const seat = hisSeats(world).filter((one) => fold(one.who) === fold(name)).sort((a, b) => (KNOWN[b.kind] || 0) - (KNOWN[a.kind] || 0))[0];
  return seat ? { role: clean(seat.title).replace(/^\p{Ll}/u, (first) => first.toUpperCase()), fame: KNOWN[seat.kind] || 0, leads: false } : null;
};

const TOLD = 4;
// i18n-ignore: told to the AI.
export const leadersSaid = (world, name = "") => {
  const rows = new Map();
  for (const one of list(world?.rostra?.left)) { const now = leaderOf(world, one.country); rows.delete(one.country); if (now.name && !samePerson(now.name, one.name) && fold(now.name) !== fold(name)) rows.set(one.country, `${officeText({ title: now.title, country: one.country })}: ${now.name}, not ${one.name}`); }
  return rows.size ? `Who leads now: ${[...rows.values()].slice(-TOLD).join("; ")}.` : "";
};

// One who posts, by the country's record: whoever leads it now has its office; whoever led it in this game and doesn't is a former one.
// Anybody else is as they were written.
export const roleNow = (world, person) => {
  const name = clean(person?.author), country = clean(person?.country);
  if (!name) return person;
  const now = country ? leaderOf(world, country) : null;
  if (now?.name && samePerson(now.name, name)) return person.reach === "leader" && person.role ? person : { ...person, role: officeText({ title: now.title, country }), reach: "leader" };
  const left = list(world?.rostra?.left).findLast((one) => samePerson(one.name, name) && (!country || one.country === country));
  if (!left || samePerson(leaderOf(world, left.country).name, name)) return person;
  // (Out of it, and written as in it: by its reach, or by the very title.)
  const inIt = person.reach === "leader" || (left.title && [left.title, officeText(left)].some((title) => fold(title) === fold(person.role)));
  return inIt ? { ...person, role: `Former ${left.title || "leader"}${/ of /.test(left.title) ? "" : ` of ${withThe(left.country)}`}`, reach: "famous" } : person;
};
export const withRolesNow = (world, posts) => (world?.politicalActors ? list(posts).map((post) => (post?.kind === "player" ? post : roleNow(world, post))) : list(posts));
