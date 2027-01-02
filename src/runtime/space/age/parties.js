/*! Open Historia — whoever somebody is up there, in one short text © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// A battle has sides, a job has a giver, a station has an owner. Each of them is a party, and is kept as one text:
//
//   "you"               the player, whatever they are in this game
//   "other:<id>"        a row of age.others (others.js): a power, a young people, a band, a company. One with a book of its own is "other:<number>" (owners/books.js)
//   "faction:<id>"      a row of age.factions (theirs.js)
//   "country:<name>"    a country
//   "person:<id>"       one person, by the id they have in the game's own lists. Their name is given by whoever asks
//
// Nothing here says who is good or bad, and no party is anybody's enemy for good. What they think of the player is read off the mood each of them has
// already: there is no second one. Nothing is told to the AI. Pure.
import { relationBetween } from "../../groupParties.js";
import { withThe } from "../../withThe.js";
import { baseOn, normalizeSpace } from "../atWork.js";
import { factionName } from "./factions.js";
import { moodOf, otherBy, POWERS } from "./others.js";
import { peopleNamed } from "./peoples.js";
import { ageOf } from "./record.js";
import { coloniesOf } from "./standing.js";
import { factionBy, leftWith } from "./theirs.js";
import { whereNow } from "./lands.js";
import { thinksOf as youngThink } from "./young.js";

export const YOU = "you";
/** Those who rob the long roads (pirates.js): they have no row of their own in age.others. */
export const ROAD_PIRATES = "other:pirates";
export const PARTY_KINDS = Object.freeze(["you", "other", "faction", "country", "person"]);
/** The text for one: partyRef("other", "liss") is "other:liss". */
export const partyRef = (kind, id = "") => (kind === YOU ? YOU : PARTY_KINDS.includes(kind) && id ? `${kind}:${id}` : "");
/** { kind, id } of a text, or null where it says nobody. (An id may have a colon of its own.) */
export const partyRead = (ref) => {
  if (ref === YOU) return { kind: YOU, id: "" };
  const text = typeof ref === "string" ? ref : "", at = text.indexOf(":"), kind = text.slice(0, at), id = text.slice(at + 1);
  return at > 0 && id && kind !== YOU && PARTY_KINDS.includes(kind) ? { kind, id } : null;
};
export const isYou = (ref) => ref === YOU;

/** Who it is, to read: { ref, kind, id, name, colour }, or null where there is nobody of that text (any more). `colour` is "" where they have none of their own. */
export const partyOf = (world, ref) => {
  const read = partyRead(ref); if (!read) return null;
  const { kind, id } = read, made = (name, colour = "") => ({ ref, kind, id, name, colour });
  if (kind === YOU) return made("You");
  const book = world?.spaceOwners?.[ref]; if (book && kind !== "country") return made(book.name, book.colour || "");
  if (kind === "country") return made(withThe(id), book?.colour || "");
  if (kind === "faction") { const one = factionBy(world, id); return one && made(factionName(world, one)); }
  if (kind === "person") return made(id);
  if (ref === ROAD_PIRATES && !otherBy(world, id)) return made("Pirates");
  const row = otherBy(world, id), power = POWERS[id], young = row?.kind === "young" ? peopleNamed(id) : null;
  return row || power ? made(row?.name || power?.name || young?.name || id, row?.colour || power?.colour || "") : null;
};

/**
 * What they think of the player on a day, from 0 (the worst) to 100: { mood, reasons: [{ says or kind, worth }] }, or null where they have no opinion yet.
 * `player`: the country the game knows them by, which a country's opinion goes by.
 */
export const partyThinks = (world, ref, date, player = "") => {
  const read = partyRead(ref); if (!read) return null;
  if (read.kind === "faction") { const one = factionBy(world, read.id); return one ? { mood: one.mood, reasons: [] } : null; }
  if (read.kind === "country") { const score = Number(relationBetween(world, player, read.id)?.score ?? NaN); return Number.isFinite(score) ? { mood: Math.round((Math.max(-100, Math.min(100, score)) + 100) / 2), reasons: [] } : null; }
  if (read.kind !== "other") return null;
  return otherBy(world, read.id)?.kind === "young" ? youngThink(world, read.id, date) : moodOf(world, read.id, date);
};

/**
 * Every place somebody lives or works at on a day, whoever owns it: [{ id, kind, name, owner, people, at }], the player's own first.
 * `kind`: "colony", "base" or "station". `at`: { world, lng, lat, level, id }, where one goes to be there (no lng and lat where its row doesn't say). `owner`: a party. What others hold stands in their own row of age.others (`holds`), and a colony that has left
 * the player belongs to those who live in it.
 */
export const placesOf = (world, date) => {
  const { others, stations } = ageOf(world), list = (value) => (Array.isArray(value) ? value : []), stands = (one) => Boolean(one?.id) && one.since <= date;
  const row = (kind, owner) => (one) => ({ id: one.id, kind, name: one.name || "", owner, people: Math.max(0, Math.floor(Number(one.people)) || 0), at: { world: one.place || "", ...(Number.isFinite(one.spot?.lng) && Number.isFinite(one.spot?.lat) ? (({ lng, lat }) => ({ lng, lat }))(whereNow(one.place, one.spot)) : {}), level: "city", id: one.id } });
  return [
    ...coloniesOf(world, date).map((one) => { const left = leftWith(world, one.id); return row("colony", left ? partyRef("faction", left.id) : YOU)(one); }),
    ...normalizeSpace(world?.hisSpace).bases.filter((one) => !one.colony && baseOn(one, date)).map((one) => row("base", YOU)({ ...one, people: baseOn(one, date).people })),
    ...stations.filter(stands).map((one) => row("station", partyRead(one.owner) ? one.owner : "")(one)),
    ...Object.entries(others).flatMap(([id, one]) => list(one?.holds).filter(stands).map(row("colony", partyRef("other", id)))),
  ];
};
