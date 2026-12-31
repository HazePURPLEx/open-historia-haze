/*! Open Historia — the cards that come to him, as a save has them © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// world.lifeCards, whose parts deal.js says. By itself, with nothing of what a card is or does, so that the record of changes can read it. Pure.
import { isGameDate } from "../gameDates.js";
import { LIFE_CARD_TEXTS } from "./texts.js";

export const DONE_MOST = 12;
const list = (value) => (Array.isArray(value) ? value : []);
const isRecord = (value) => Boolean(value) && typeof value === "object" && !Array.isArray(value);
const rows = (value) => list(value).filter((one) => Object.hasOwn(LIFE_CARD_TEXTS, String(one?.card)) && isGameDate(one.on)).map((one) => ({ ...one, facts: isRecord(one.facts) ? one.facts : {} }));
export const cardsRead = (raw) => {
  const kept = isRecord(raw) ? raw : {};
  return { seed: String(kept.seed || ""), last: isGameDate(kept.last) ? kept.last : "", given: rows(kept.given).map(({ card, on }) => ({ card, on })), open: rows(kept.open).filter((one) => one.id), done: rows(kept.done).filter((one) => one.id && one.option && isGameDate(one.at)).slice(-DONE_MOST), later: rows(kept.later),
    pays: list(kept.pays).filter((one) => isGameDate(one?.on) && one.amount > 0), since: isRecord(kept.since) ? kept.since : {}, ...(kept.double?.from >= 0 && isGameDate(kept.double.on) ? { double: kept.double } : {}) };
};
/** An answer undone: its card waits again, and what was to follow from it doesn't come. Whatever else has come since stays. */
export const cardsBack = (now, was) => {
  const kept = cardsRead(now), before = cardsRead(was), had = new Set(before.done.map((one) => one.id)), undone = new Set(kept.done.filter((one) => !had.has(one.id)).map((one) => one.id)), open = new Set(kept.open.map((one) => one.id));
  const stays = (one) => !undone.has(one.facts?.by ?? one.by), { double, ...rest } = kept;
  return { ...rest, open: [...before.open.filter((one) => undone.has(one.id) && !open.has(one.id)), ...kept.open.filter(stays)], done: kept.done.filter((one) => !undone.has(one.id)), later: kept.later.filter(stays), pays: kept.pays.filter(stays), ...(double && stays(double) ? { double } : {}) };
};
export const cardsMoved = (before, after) => { const had = new Set(cardsRead(before).done.map((one) => one.id)); return cardsRead(after).done.filter((one) => !had.has(one.id)).map((one) => `Card: ${LIFE_CARD_TEXTS[one.card].title}`); };
