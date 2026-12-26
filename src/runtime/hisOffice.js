/*! Open Historia — what an office of his lets him do © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// "An Action that makes him Prime Minister changes the country's record, but he has no powers, no office is shown, and he cannot
// resign" (BUGS.md B-47; HazePURPLEx, 2026-12-22: yes to docs/integration/THE-PLAN.md, "a Prime Minister with the powers of
// one"). His offices are what the country's record says (leadersChanged.js hisOffices). Leading a country, he orders its
// government: its laws are made as he says, on the Laws screen, in the chat ("[LAW] op: pass | title: … | text: …") and by his
// Actions, and the AI is told whose decisions they are. Pure.
import { LAW_AREAS, lawsOf, ofOldLaw, withAmendedLaw, withProclaimedLaw, withRepealedLaw } from "./laws.js";
import { countriesHeLeads, frontedFor, hisOffices, takenByArmy, leaderOf, withOfficeGivenUp } from "./leadersChanged.js";
import { isPowerLine, readPowerLine } from "./powerLines.js";

const clean = (value) => String(value ?? "").replace(/\s+/g, " ").trim();
const fold = (value) => clean(value).toLowerCase();
// "Chancellor of the Federal Republic of Germany" says whose already.
export const officeText = (one) => (/ of /.test(one.title) ? one.title : `${one.title} of ${withThe(one.country)}`);
// i18n-ignore: a country's name in an English sentence ("of the United Kingdom", "of France").
export const withThe = (country) => (/^United |\b(?:Republic|Kingdom|Emirates|Islands|Union|States|Federation)$|^(?:Netherlands|Philippines|Bahamas|Gambia|Maldives|Comoros|Seychelles)$/.test(country) ? `the ${country}` : country);

// One law of his by a line: { laws, note } or { problem }. `countries`: those he leads, his home first.
const lawBy = (laws, row, { countries, date, round, now }) => {
  const country = row.place ? countries.find((one) => fold(one) === fold(row.place)) : countries[0];
  if (!country) return { problem: `No law was recorded: you don't lead ${clean(row.place) || "a country"}.` };
  const title = clean(row.title), op = fold(row.op);
  if (!title || !["pass", "amend", "repeal"].includes(op)) return { problem: "A law couldn't be read, so none was recorded." };
  const same = lawsOf(laws, country).find((law) => law.status === "in force" && fold(law.title) === fold(title));
  const old = op !== "pass" && !same ? ofOldLaw(op, title, row) : null;
  const done = old ? withProclaimedLaw(laws, { ...old, country, area: row.area, summary: row.summary, enacted: date, enactedRound: round, now })
    : op === "repeal" ? withRepealedLaw(laws, same.id, { repealed: date, repealedRound: round })
    : same ? withAmendedLaw(laws, same.id, { title: same.title, text: row.text || same.text, summary: row.summary || same.summary, area: row.area || same.area, amended: date, amendedRound: round })
      : withProclaimedLaw(laws, { country, title, text: row.text || row.summary || title, area: row.area, summary: row.summary, enacted: date, enactedRound: round, now });
  if (!done.laws) return { problem: done.error || "The law couldn't be recorded." };
  return { laws: done.laws, note: `${op === "repeal" ? "Law repealed" : op === "amend" || same ? "Law amended" : "Law passed"}: ${title} (${country})` };
};
// The chief Advisor's reply: its [LAW] lines made law and taken out. One that counts for nothing says so in the reply.
export const fileLawReply = (world, reply, { player = "", date = "", round = 0, now = Date.now() } = {}) => {
  const text = String(reply ?? ""), lines = text.split("\n");
  const isLaw = (line) => isPowerLine(line) && readPowerLine(line)?.kind === "law";
  if (!lines.some(isLaw)) return { world, changed: false, notes: [], reply: text };
  const home = world?.person?.home;
  const countries = countriesHeLeads(world, player).sort((a, b) => (fold(b) === fold(home)) - (fold(a) === fold(home)));
  const kept = [], notes = [], missed = [];
  let laws = world.laws;
  for (const [at, line] of lines.entries()) {
    if (!isLaw(line)) { kept.push(line); continue; }
    const done = lawBy(laws, readPowerLine(line), { countries, date, round, now: `${now}-${at}` });
    if (done.laws) laws = done.laws;
    if (done.note) notes.push(done.note);
    if (done.problem) missed.push(done.problem);
  }
  const left = kept.join("\n").trimEnd();
  return { world: laws === world.laws ? world : { ...world, laws }, changed: laws !== world.laws, notes, reply: [left, [...new Set(missed)].join(" ")].filter(Boolean).join("\n\n") };
};

// Giving up an office his country's record gives him (domesticPoliticsChat.js "resign", on his yes): { office } or { problem }.
// Null where he holds none.
export const officeToResign = (world, player, country = "") => {
  const offices = hisOffices(world, player);
  if (!offices.length) return null;
  const named = clean(country) ? offices.filter((one) => fold(one.country) === fold(country)) : offices.length > 1 ? [] : offices;
  return named.length === 1 ? { office: named[0], text: officeText(named[0]) } : { problem: `Which office: ${offices.map(officeText).join(", or ")}?` };
};
export const withResigned = (world, player, country) => withOfficeGivenUp(world, player, country);

// --- What the AI is told -----------------------------------------------------------------------------------------------------
// (The countries that are his with no office of his own there: took, with somebody else in front (takeover.js), or held by his army.)
// The offices he holds by name; one a name of his holds, that nobody knows is him, is told as that man's (hisWithoutOffice).
export const openOffices = (world, player) => { const hidden = frontedFor(world).filter((one) => one.himself); return hisOffices(world, player).filter((office) => !hidden.some((one) => fold(one.country) === fold(office.country))); };
const hisWithoutOffice = (world, leads) => {
  const fronts = frontedFor(world), is = (one, country) => fold(one.country) === fold(country);
  return [...fronts, ...takenByArmy(world).filter((country) => ![...leads, ...fronts].some((one) => is(one, country))).map((country) => ({ country, front: "" }))];
};
const behind = (rows) => rows.map(({ country, front, himself, behind: secret }) => (himself ? `He leads ${withThe(country)} as ${front}, and nobody there knows who that is.` : front ? `He runs ${withThe(country)} from behind ${front}, who leads it in name${secret ? ", and nobody knows" : ""}.` : `His own army holds ${withThe(country)}, and he rules it.`)).join(" ");
const said = (offices) => offices.map(officeText).join(" and ");
// i18n-ignore: model instructions, for the chief Advisor. "" where he holds no office.
export const advisorOfficeText = (world, player) => {
  const offices = openOffices(world, player), leads = offices.filter((one) => one.leads), fronts = hisWithoutOffice(world, leads);
  if (!offices.length && !fronts.length) return "";
  if (!leads.length && !fronts.length) return `He is ${said(offices)}, which does not lead its government: its laws and ministers are not his to order.`;
  return `${[leads.length ? `He is ${said(offices)} and leads its government, as its own record says.` : offices.length ? `He is ${said(offices)}.` : "", behind(fronts)].filter(Boolean).join(" ")} Its laws, ministers and orders are his: what he decides is done, and how people take it is the story's. A law he makes, changes or ends: [LAW] op: pass, amend or repeal | ${leads.length + fronts.length > 1 ? "place: <country> | " : ""}title: … | area: ${LAW_AREAS.join(", ")} | text: <what it says>. Never one he did not decide.`;
};
// i18n-ignore: model instructions, for a skip. "" where he holds no office and his country has its leader. (How a law of an
// Action of his is recorded, it is told already: hisActionLines.js.)
export const skipOfficeBlock = (world, player) => {
  const offices = openOffices(world, player), leads = offices.filter((one) => one.leads);
  const home = clean(world?.person?.home), fronts = hisWithoutOffice(world, leads);
  const lines = [];
  if (offices.length) lines.push(`[His Office] He is ${said(offices)}${leads.length ? " and leads its government. Its decisions are his: tell of none he did not order. Ministers, officials and other governments bring him what needs him" : ", which does not lead its government"}.`);
  if (fronts.length) lines.push(`${offices.length ? "" : "[His Office] "}${behind(fronts)} Its decisions are his: it does what he orders and nothing he did not.`);
  if (home && !leaderOf(world, home).name) lines.push(`No one leads ${withThe(home)} now: it chooses somebody in this period, as it does such things, told in an event with officeChanges.`);
  return lines.join("\n");
};
