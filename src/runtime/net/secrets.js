/*! Open Historia — what he learns from a country's cameras and phones © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// (docs/integration/the-net/plan.md, "What he can do": "secrets about people", "secrets to use or sell".) Each of the two brings him secrets of a country by
// the day while he siphons it (program.js netOn), and they are kept as a count. One is used on somebody in power there whom he picks, who owes him from
// then on, as anybody does whose card says so (wants.js `owes`), or it is sold. He has no card of somebody he hasn't met till he uses one on them. Pure.
import { withMoneyIn } from "../character.js";
import { withPerson } from "../circle.js";
import { countryNow } from "../countryNow.js";
import { addGameDays } from "../gameDates.js";
import { castOf } from "../inPower/index.js";
import { peopleInPower } from "../inPower/known.js";
import { samePerson } from "../leadersChanged.js";
import { fold, normalizeNet, secretsIn } from "./kept.js";
import { MONTH, SECRETS } from "./numbers.js";
import { netOn } from "./program.js";

const OWED = "A favour, to keep a secret of theirs";
const rowIn = (world, net, country) => net.countries.find((one) => fold(countryNow(world, one.name)) === fold(country)) || null;
const listens = (row) => SECRETS.from.filter((system) => row?.held[system] === "siphon").length;
// What he has of a country: { count, next: the day of the next one or "", over: [{ name, secret }] }, `over` those he has used one on, and what it is
// where the game has it written.
export const secretsHere = (world, country, date) => {
  const row = rowIn(world, netOn(world, date).net, country), each = listens(row), days = row?.secrets?.days || 0, had = Math.floor((days * SECRETS.aMonth) / MONTH);
  const cast = castOf(country);
  const left = Math.ceil(((had + 1) * MONTH) / SECRETS.aMonth) - days;
  return { count: secretsIn(row), next: each ? addGameDays(date, Math.ceil(left / each)) : "", over: (row?.secrets?.over || []).map((name) => ({ name, secret: cast.find((one) => samePerson(one.name, name))?.secret || "" })) };
};
// Whom one can be used on: whoever is in power there, but for himself and those who are his or owe him already.
export const canOwe = (world, country, { date, beats = [], player = "" }) => peopleInPower(world, country, { date, beats }).filter((one) => !one.his && !one.owes && !samePerson(one.name, player));

const spent = (world, country, date, more = {}) => {
  const net = netOn(world, date).net, row = rowIn(world, net, country);
  if (!row || secretsIn(row) < 1) return null;
  const next = { ...row, secrets: { ...row.secrets, used: (row.secrets.used || 0) + 1, over: [...(row.secrets.over || []), ...(more.over ? [more.over] : [])] } };
  return { ...world, net: normalizeNet({ ...net, countries: net.countries.map((one) => (one === row ? next : one)) }) };
};
export const withSecretUsed = (world, { country = "", person = "" } = {}, { date, player = "", beats = [] }) => {
  const them = canOwe(world, country, { date, beats, player }).find((one) => one.id === person), next = them && spent(world, country, date, { over: them.name });
  if (!them) return { world, problem: "Choose who it is about." };
  if (!next) return { world, problem: "You have no secret from there yet." };
  const card = them.card && world.circle.people.find((one) => one.id === them.card);
  return { world: { ...next, circle: withPerson(world.circle, card ? { ...card, owes: OWED } : { name: them.name, group: "people", role: them.role, owes: OWED }) } };
};
export const withSecretSold = (world, { country = "", names = (name) => name } = {}, { date, player = "" }) => {
  const next = spent(world, country, date);
  return next ? { world: withMoneyIn(next, player, { amount: SECRETS.price, text: `Sold a secret from ${names(country)}`, date }).world } : { world, problem: "You have no secret from there yet." };
};
