/*! Open Historia — the cards a job brings: the first day, a choice in the second week, and what it leads to © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// Which cards (cards.js) come of a job taken from the page Work and study, and when. They are put with what is still to come (deal.js `later`), so that the
// limit of one a week holds for them as for all others; the first day is there at once, unless another card has come within the week. None a second time within a year: a second job where rockets are made begins at its bench. By itself, without the
// cards, so that workAndStudy.js can ask it. Pure.
import { addGameDays, addGameMonths, diffGameDays } from "../gameDates.js";
import { cardsRead } from "./kept.js";

export const APART = 7, SECOND = 10, AGAIN = 365;
const of = (...keys) => new Set(keys);
const FIRST = [["firstFloor", of("warehouse", "courier")], ["firstCounter", of("barista", "bar", "shop")], ["firstDesk", of("office", "sales", "reporter", "research", "software", "adviser")], ["firstBench", of("lab", "robots")], ["firstSpace", of("parts", "clean", "stand", "satellites", "flight", "launch")]];
const THEN = { firstFloor: "double", firstCounter: "till", firstDesk: "nought", firstSpace: "crate" };
const lot = (words) => { let h = 2166136261; for (const letter of words) h = Math.imul(h ^ letter.codePointAt(0), 16777619); return (h ^ (h >>> 15)) >>> 0; };

/** `one`: the job (workAndStudy.js JOBS, with its `employer`), `id` its record's; `seed`: the game's own, for the names of whoever he meets; `by`: the card the job was taken from, whose answer undone takes these back. */
export const withFirstDay = (world, one, id, date, { seed = "", by = "" } = {}) => {
  const kept = cardsRead(world.lifeCards), had = (card) => kept.given.some((each) => each.card === card && diffGameDays(each.on, date) < AGAIN), usual = FIRST.find(([, keys]) => keys.has(one.key))?.[0], first = had(usual) ? (usual === "firstSpace" && !had("firstBench") ? "firstBench" : "") : usual, second = THEN[usual], facts = { job: id, firm: one.employer, seed: String(lot(`${kept.seed || seed}|${id}|${one.employer}`)), ...(by ? { by } : {}) }, working = new Set((world.character?.jobs || []).filter((each) => each?.status === "working").map((each) => each.id)), free = !kept.last || diffGameDays(kept.last, date) >= APART;
  const later = [...kept.later.filter((each) => !each.facts.job || each.facts.order || working.has(each.facts.job)), ...(first && !free ? [{ card: first, on: addGameDays(date, 1), facts }] : []), ...(second && !had(second) ? [{ card: second, on: addGameDays(date, SECOND), facts }] : []), ...(one.leads.length ? [{ card: "opening", on: addGameMonths(date, one.after), facts }] : [])];
  const now = first && free ? { last: date, given: [...kept.given, { card: first, on: date }], open: [...kept.open, { id: `${first}-${date}`, card: first, on: date, seen: date, facts }] } : {};
  return { ...world, lifeCards: { ...kept, later, ...now } };
};
