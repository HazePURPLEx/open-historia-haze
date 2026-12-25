/*! Open Historia — the women from his past lives: the records © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// "The 3 mirrors to be doing stuff in the background" and "something to reach: SOVEREIGN, all forms combined"
// (HazePURPLEx, 2026-12-17). household.mirrors, given by the scenario: one for each of his three forms.
//
//   { name, form, job, key, doings: [what she gets on with], knows: "no" | "suspects" | "yes", back, since,
//     husband?: { name, about, left }, hidden, monthly, fed, picks: [{ name, date, status, said }], offers, recognise }
//
// `offers`: what she puts at his disposal once she is his (Seraphina's men, Valeria's intelligence), told to the AI.
// `recognise`: the line only she would know him by, said or texted (runtime/mirrors.js herMirrorText).
// `picker`: she picks out women for the two of them (Sophie). A record from before the field: the Paragon's Mirror who
// craves, as Sophie alone did.
//
// `knows`: whether she knows he is the man she lost. `back`: whether she is his again (what wins her, `key`, is given).
// The last four are one woman's only: her husband, the money she is putting away from him, when he last gave her what she
// cannot do without, and the women she has picked out. Import-free but for dates.
import { isGameDate, normalizeGameDate } from "./gameDates.js";

export const MIRROR_FORMS = Object.freeze(["warlord", "architect", "paragon"]);
export const KNOWS = Object.freeze(["no", "suspects", "yes"]);
export const PICK_STATUSES = Object.freeze(["picked", "asked", "agreed", "refused", "done"]);
const list = (value) => (Array.isArray(value) ? value : []);
const oneLine = (value, most) => String(value ?? "").replace(/\s{2,}|[^\S ]/g, " ").trim().slice(0, most).trim();
const yes = (value) => value === true || /^(y|yes|true|1|on)$/i.test(oneLine(value, 10));
const dateOf = (value) => { const said = oneLine(value, 20); return isGameDate(said) ? normalizeGameDate(said) : ""; };
const money = (value) => Math.round(Math.max(0, Number(value) || 0));
export const knowsOf = (value) => { const said = oneLine(value, 30).toLowerCase(); return KNOWS.includes(said) ? said : /^(does not|doesn'?t|no|not)/.test(said) ? "no" : /suspect/.test(said) ? "suspects" : /^(y|true|convinced|know)/.test(said) ? "yes" : ""; };
const normalizePick = (raw) => {
  const name = oneLine(raw?.name, 80);
  return name ? { name, about: oneLine(raw.about, 240), date: dateOf(raw.date), status: PICK_STATUSES.find((status) => status === oneLine(raw.status, 12).toLowerCase()) || "picked", said: oneLine(raw.said, 200) } : null;
};
const pickerOf = (raw) => raw?.picker === true || list(raw?.picks).length > 0
  || (raw?.picker === undefined && Boolean(raw?.craves) && oneLine(raw?.form, 12).toLowerCase() === "paragon");
const normalizeMirror = (raw) => {
  const name = oneLine(raw?.name, 80);
  const form = MIRROR_FORMS.find((entry) => entry === oneLine(raw?.form, 12).toLowerCase());
  if (!name || !form) return null;
  const husband = oneLine(raw.husband?.name, 80);
  return {
    name, form, job: oneLine(raw.job, 200), key: oneLine(raw.key, 240),
    ...(oneLine(raw.offers, 300) ? { offers: oneLine(raw.offers, 300) } : {}),
    ...(oneLine(raw.recognise, 200) ? { recognise: oneLine(raw.recognise, 200) } : {}),
    doings: list(raw.doings).map((line) => oneLine(line, 200)).filter(Boolean).slice(0, 30),
    // What she gets on with only while she is still married (her husband's in it): told only until she leaves him.
    ...(list(raw.whileMarried).length ? { whileMarried: list(raw.whileMarried).map((line) => oneLine(line, 200)).filter(Boolean).slice(0, 30) } : {}),
    ...(dateOf(raw.nextActivity) ? { nextActivity:dateOf(raw.nextActivity) } : {}),
    ...(dateOf(raw.settledThrough) ? { settledThrough: dateOf(raw.settledThrough) } : {}),
    ...(dateOf(raw.knownSince) ? { knownSince: dateOf(raw.knownSince) } : {}),
    ...(Number.isInteger(raw.savingCarry) && Math.abs(raw.savingCarry) <= 15 && raw.savingCarry ? { savingCarry: raw.savingCarry } : {}),
    ...(Array.isArray(raw.briefed) ? { briefed: raw.briefed.map(key => oneLine(key, 140)).filter(Boolean).slice(-32) } : {}),
    // What of hers he has used, so that it builds her life (growing.js).
    ...(list(raw.helped).length ? { helped: list(raw.helped).map((one) => ({ what: oneLine(one?.what, 120), date: dateOf(one?.date) })).filter((one) => one.what && one.date).slice(-40) } : {}),
    knows: knowsOf(raw.knows) || "no", back: yes(raw.back), since: dateOf(raw.since),
    ...(husband ? { husband: { name: husband, about: oneLine(raw.husband.about, 240), left: yes(raw.husband.left), ...(dateOf(raw.husband.since) ? { since: dateOf(raw.husband.since) } : {}) } } : {}),
    ...(raw.monthly !== undefined || raw.hidden !== undefined ? { hidden: money(raw.hidden), monthly: money(raw.monthly) } : {}),
    // `feeds`: the practice on the Bedroom that gives it to her; `secret`: what only the two of them know; `code`: what they
    // say in front of people, and what it means; `asks`: what she texts him when it has been too long.
    ...(raw.craves ? { craves: oneLine(raw.craves, 120), fed: dateOf(raw.fed), feeds: oneLine(raw.feeds, 60), secret: oneLine(raw.secret, 900),
      code: list(raw.code).map((line) => ({ says: oneLine(line?.says, 160), means: oneLine(line?.means, 160) })).filter((line) => line.says && line.means).slice(0, 20),
      asks: list(raw.asks).map((line) => oneLine(line, 200)).filter(Boolean).slice(0, 30),
      // What she texts that mentions her husband: only while she is married to him.
      ...(list(raw.marriedAsks).length ? { marriedAsks: list(raw.marriedAsks).map((line) => oneLine(line, 200)).filter(Boolean).slice(0, 30) } : {}) } : {}),
    ...(pickerOf(raw) ? { picks: [...new Map(list(raw.picks).map(normalizePick).filter(Boolean).map((pick) => [pick.name.toLowerCase(), pick])).values()].slice(-40) } : {}),
  };
};
export const normalizeMirrors = (raw) => [...new Map(list(raw).map(normalizeMirror).filter(Boolean).map((mirror) => [mirror.form, mirror])).values()].sort((a, b) => MIRROR_FORMS.indexOf(a.form) - MIRROR_FORMS.indexOf(b.form));
// All three of them his again.
export const isSovereign = (mirrors) => { const all = normalizeMirrors(mirrors); return all.length === 3 && all.every((mirror) => mirror.back); };
