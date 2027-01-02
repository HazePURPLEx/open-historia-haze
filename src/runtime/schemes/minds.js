/*! Open Historia — who has plans, what they are like and what they think of the player © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// Everybody here is a card in the player's circle, a member of one of the families, or both. Traits are the one trait system's (nature/), the same as anybody's. Pure.
import { kinOf, neverMet, normalizeCircle } from "../circle.js";
import { diffGameDays } from "../gameDates.js";
import { realPolitician } from "../inPower/index.js";
import { geneStep, hasNatures, natureOf } from "../nature/index.js";
import { LIFE_LABEL, rolledLife } from "../nature/life.js";
import { ruleNumber } from "../rules/numbers.js";
import { ageSaid } from "../sceneGate.js";
import { schemesRead } from "./kept.js";

export const YOU = "you";
const read = new WeakMap();
/** What is kept, read once for each record. */
export const schemesOf = (world) => { const raw = world?.schemes; if (!raw || typeof raw !== "object") return schemesRead(null); if (!read.has(raw)) read.set(raw, schemesRead(raw)); return read.get(raw); };
export const first = (name) => String(name || "").split(" ")[0];
const held = (value) => Math.max(-100, Math.min(100, value)), cardsOf = (world) => normalizeCircle(world?.circle).people;
const BASE = Object.freeze({ hostile: -60, cold: -30, neutral: 0, warm: 30, close: 60 });

/** The family somebody is of: by its own id, a member's, or the id of a member's card. */
export const familyOf = (world, id) => schemesOf(world).families.find((one) => one.id === id || one.members.some((each) => each.id === id || (each.card && each.card === id))) || null;
export const memberOf = (world, id) => { const family = familyOf(world, id); return family ? family.members.find((one) => one.id === id || (one.card && one.card === id)) || family.members[0] : null; };
/** Somebody by any of those ids: { id, name, family, drawn } or null. A family's id is its head. */
export const whoIs = (world, id) => {
  const family = familyOf(world, id), member = family && memberOf(world, id), card = cardsOf(world).find((one) => one.id === (member?.card || id)) || null;
  return member || card ? { id, name: card?.name || member.name, family, member, card } : null;
};
/** Somebody in the circle who can have a plan of their own: grown up, alive and about, met, human, and no politician of the real world. */
export const hasPlans = (world, one, date) => one.status === "active" && one.human !== false && !neverMet(one) && !realPolitician(one.name) && ageSaid(world, one.name, { date }) === "adult";
/** Those in the circle who have, the families' own left out. */
export const peopleWithPlans = (world, date) => { const theirs = new Set(schemesOf(world).families.flatMap((one) => one.members.map((each) => each.card)).filter(Boolean)); return cardsOf(world).filter((one) => !theirs.has(one.id) && hasPlans(world, one, date)); };
export const friendsOf = (world, date) => peopleWithPlans(world, date).filter((one) => feelOf(world, one.id, date) >= 25);

/** What life made of them, the same words everywhere. (A game without traits gives each the one their name draws.) */
export const lifeOf = (world, name) => (hasNatures(world) ? natureOf(world, { name })?.life || [] : rolledLife(`${schemesOf(world).seed}|${name}`));
export const isSo = (world, name, trait) => lifeOf(world, name).includes(trait);
export const traitsSaid = (world, name) => lifeOf(world, name).map((key) => LIFE_LABEL[key]);
export const mindOf = (world, name) => geneStep(world, { name }, "mind");

/** What somebody remembers, each row with what is left of it: it fades evenly, over `sc-memory` years. */
export const rememberedBy = (world, id, date) => {
  const family = familyOf(world, id), ids = new Set([id, family?.id].filter(Boolean)), days = Math.max(1, ruleNumber(world, "sc-memory") * 365);
  return schemesOf(world).memory.filter((one) => ids.has(one.who) && one.by).map((one) => ({ ...one, now: Math.round(one.by * Math.max(0, 1 - Math.max(0, diffGameDays(one.on, date)) / days)) })).filter((one) => one.now);
};
/** What somebody thinks of the player, -100 to 100: how they get on, or what the family thinks, and what is remembered. */
export const feelOf = (world, id, date) => {
  const who = whoIs(world, id); if (!who) return 0;
  const base = who.family ? who.family.feel : (BASE[who.card.standing] ?? (["friend", "family", "girlfriend", "wife", "dating"].includes(who.card.stage) ? 30 : kinOf(who.card) ? 30 : 0));
  return held(base + rememberedBy(world, id, date).reduce((sum, one) => sum + one.now, 0));
};
/** Whether the player has something on them. */
export const holdOn = (world, id) => { const family = familyOf(world, id); return schemesOf(world).memory.find((one) => one.what === "hold" && (one.who === id || (family && one.who === family.id))) || null; };
/** Somebody in a family who tells the player all of it. */
export const earIn = (family) => family?.members.find((one) => one.yours === "ear") || null;
