/*! Open Historia — what a time skip changed in politics, in words © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// Politics' part of the "what changed" page (whatChanged.js): an office of his won or lost, a vote settled, somebody new who leads
// the country he lives in, and a law made there or where he leads. By the records before and after. Pure.
import { officeText, withThe } from "./hisOffice.js";
import { hisOffices, leadersChanged } from "./leadersChanged.js";
import { normalizeLaws } from "./laws.js";
import { homeNow, votesTold, VOTES } from "./votes.js";

export const politicsChanged = (before, after, { player = "" } = {}) => {
  const lines = [], home = homeNow(after);
  const had = hisOffices(before, player), has = hisOffices(after, player);
  for (const one of has) if (!had.some((old) => old.country === one.country && old.office === one.office)) lines.push(`You are ${officeText(one)}.`);
  for (const old of had) if (!has.some((one) => one.country === old.country)) lines.push(`You are no longer ${officeText(old)}.`);
  for (const { id, side, shares } of votesTold(after, before)) {
    const vote = VOTES.find((one) => one.id === id);
    if (vote) lines.push(`${vote.name}: ${side} won, ${Object.entries(shares).sort(([a], [b]) => (b === side) - (a === side)).map(([, share]) => share.toFixed(1)).join(" to ")}.`);
  }
  for (const { country, to } of leadersChanged(before, after)) if (country === home && !has.some((one) => one.country === country && one.leads)) lines.push(`${to} now leads ${withThe(country)}.`);
  const places = new Set([home, ...has.filter((one) => one.leads).map((one) => one.country)]);
  const old = new Map(normalizeLaws(before?.laws).map((law) => [law.id, law]));
  for (const law of normalizeLaws(after?.laws)) {
    if (!places.has(law.country)) continue;
    const was = old.get(law.id);
    if (!was) lines.push(`New law: ${law.title}.`);
    else if (was.status !== law.status && law.status === "repealed") lines.push(`Repealed: ${law.title}.`);
    else if (was.text !== law.text) lines.push(`Changed: ${law.title}.`);
  }
  return lines;
};
