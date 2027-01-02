/*! Open Historia — the cards of what people are up to, and what each choice does © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// By the keys of texts.js. An option: [key, { does, costs, needs, odds, lost }].
//   costs   which sum of the card's facts it takes: "sum" or "half"       needs  "helper" (a friend who would do it), "hold" (something known of them), "ship"
//   odds    (world, about) => how likely it is to work, in 100; where it doesn't, `lost` happens instead, and the card says so
// An effect is (world, about) => world, `about` being { date, player, facts, why }, as with the small cards of daily life (lifeCards/effects.js).
import { normalizeCircle, withPerson } from "../circle.js";
import { all, comesLater, gain, life, pay, up } from "../lifeCards/effects.js";
import { ruleNumber } from "../rules/numbers.js";
import { afterCrew, letGo, withFriendAboard } from "./aboard.js";
import { feelOf, isSo, memberOf, mindOf, schemesOf, whoIs, familyOf } from "./minds.js";

const capped = (value, low = 5, high = 95) => Math.max(low, Math.min(high, Math.round(value)));
export const withSchemes = (world, change) => { const kept = schemesOf(world); return { ...world, schemes: { ...kept, ...change(kept) } }; };
/** A row with an id of its own on one of the lists. */
export const withRow = (world, list, row, prefix = list) => withSchemes(world, (kept) => ({ ids: kept.ids + 1, [list]: [...kept[list], { id: `${prefix}-${kept.ids + 1}`, ...row }] }));
const changed = (world, list, id, to) => withSchemes(world, (kept) => ({ [list]: kept[list].map((one) => (one.id === id ? { ...one, ...(typeof to === "function" ? to(one) : to) } : one)) }));
const without = (world, list, id) => withSchemes(world, (kept) => ({ [list]: kept[list].filter((one) => one.id !== id) }));

// --- What somebody thinks --------------------------------------------------------------------------------------------------------------------------------
const STANDS = ["hostile", "cold", "neutral", "warm", "close"];
const standingFor = (feel) => (feel < -45 ? "hostile" : feel < -15 ? "cold" : feel < 20 ? "neutral" : feel < 60 ? "warm" : "close");
/** The cards of a family's own say how the family gets on with the player. */
export const withFamiliesInLine = (world, date) => schemesOf(world).families.reduce((now, family) => family.members.filter((one) => one.card).reduce((next, one) => {
  const card = normalizeCircle(next.circle).people.find((each) => each.id === one.card), standing = one.yours ? "close" : standingFor(feelOf(next, family.id, date));
  return card && card.standing !== standing ? { ...next, circle: withPerson(next.circle, { ...card, standing }) } : next;
}, now), world);
/** Somebody remembers something: `who` is which of the card's people ("who", "other", "helper" …). */
export const remembers = (who, what, by) => (world, { date, facts }) => { const id = facts[`${who}Id`]; if (!whoIs(world, id)) return world; return withRow(world, "memory", { who: familyOf(world, id)?.id || id, what, by, on: date }); };
// How they get on, a step up or down on their card. (A family's goes by what the family thinks.)
const steps = (who, by) => (world, { date, facts }) => {
  const one = whoIs(world, facts[`${who}Id`]); if (!one?.card || one.family) return one?.family ? remembers(who, by > 0 ? "kind" : "hurt", by * 20)(world, { date, facts }) : world;
  const at = STANDS.indexOf(one.card.standing || standingFor(feelOf(world, one.id, date))), standing = STANDS[Math.max(0, Math.min(STANDS.length - 1, at + by))];
  return { ...world, circle: withPerson(world.circle, { ...one.card, standing, lastSeen: date }) };
};
const warmer = (who) => steps(who, 1), colder = (who) => steps(who, -1);
const owes = (who, what) => (world, { facts, date }) => { const one = whoIs(world, facts[`${who}Id`]); return one?.card ? { ...world, circle: withPerson(world.circle, { ...one.card, owes: one.card.owes || what, lastSeen: date }) } : world; };
/** What they have done stands on their card, with its day. */
const did = (who, said) => (world, { facts, date }) => { const one = whoIs(world, facts[`${who}Id`]); return one?.card ? { ...world, circle: withPerson(world.circle, { ...one.card, deeds: [...one.card.deeds, { date, text: said(facts) }] }) } : world; };
const force = (who, by) => (world, { facts }) => { const family = familyOf(world, facts[`${who}Id`]); return family ? changed(world, "families", family.id, (one) => ({ force: Math.max(0, Math.min(100, one.force + by)) })) : world; };
const member = (to) => (world, { facts }) => { const family = familyOf(world, facts.whoId), one = memberOf(world, facts.whoId); return family ? changed(world, "families", family.id, { members: family.members.map((each) => (each.id === one.id ? { ...each, ...to } : each)) }) : world; };

// --- What becomes of a plan --------------------------------------------------------------------------------------------------------------------------------
const stopped = (world, { facts }) => without(world, "running", facts.scheme);
const helps = (by) => (world, { facts }) => changed(world, "running", facts.scheme, { help: by });
const usesHold = (world, { facts }) => { const family = familyOf(world, facts.whoId); return withSchemes(world, (kept) => ({ memory: kept.memory.filter((one) => one.what !== "hold" || (one.who !== facts.whoId && one.who !== family?.id)) })); };
const holds = (world, { facts, date }) => withRow(usesHold(world, { facts }), "memory", { who: familyOf(world, facts.whoId)?.id || facts.whoId, what: "hold", by: 0, on: date });
const digs = (who, kind) => (world, { facts, date, begin }) => begin(world, { who: facts[`${who}Id`], kind, date });
const both = (change) => (world, told) => change("other")(change("who")(world, told), told);

// --- How likely --------------------------------------------------------------------------------------------------------------------------------------------
const nameOf = (world, id) => whoIs(world, id)?.name || "";
const face = (world, { facts }) => { const name = nameOf(world, facts.whoId); return capped(60 - (isSo(world, name, "brave") ? 20 : 0) - (isSo(world, name, "hotheaded") ? 10 : 0) + (isSo(world, name, "kind") ? 20 : 0)); };
const trap = (world, { facts }) => { const helper = nameOf(world, facts.helperId), name = nameOf(world, facts.whoId); return capped(50 + mindOf(world, helper) * 10 + (isSo(world, helper, "loyal") ? 15 : 0) + (isSo(world, helper, "suspicious") ? 15 : 0) - (isSo(world, name, "suspicious") ? 15 : 0)); };
const makesPeace = (world, { facts }) => capped(60 + ["whoId", "otherId"].reduce((sum, key) => sum + (isSo(world, nameOf(world, facts[key]), "kind") ? 15 : 0) - (isSo(world, nameOf(world, facts[key]), "hotheaded") ? 15 : 0), 0));
const crewTalk = (world, { facts }) => capped(70 - (isSo(world, facts.other, "greedy") ? 25 : 0) + (isSo(world, facts.other, "loyal") ? 20 : 0));

const so = (...what) => ({ does: all(...what) }), nothing = { does: (world) => world };
const byCrew = (who, part, key) => (world, { facts, date }) => afterCrew(world, facts[`${who}Id`], Math.round(ruleNumber(world, "sc-crew") * part), key, date);
// The ways to answer a plan against the player. `won`, what comes of it besides its end.
const answers = (won = nothing.does, payFor = "sum", faceOdds = face) => [
  ["face", { odds: faceOdds, ...so(stopped, won, remembers("who", "faced", -5)), lost: remembers("who", "faced", -10) }],
  ["pay", { costs: payFor, ...so(stopped, won) }],
  ["trap", { needs: "helper", odds: trap, ...so(stopped, won, holds, remembers("who", "caught", -20), remembers("helper", "asked", 5), up("reputation")), lost: remembers("helper", "asked", 2) }],
  ["hold", { needs: "hold", ...so(stopped, won, usesHold, remembers("who", "pressed", -15)) }],
  ["leave", nothing]];

export const SCHEME_CARDS = Object.freeze({
  arrives: [["warm", so(remembers("who", "welcomed", 25))], ["ask", so(remembers("who", "asked", 5), (world, { facts }) => changed(world, "families", facts.whoId, { told: true }))], ["cold", so(remembers("who", "warned", -35), up("reputation"))]],
  arrivesToo: [["warm", so(remembers("who", "welcomed", 25))], ["ask", so(remembers("who", "asked", 5), (world, { facts }) => changed(world, "families", facts.whoId, { told: true }))], ["cold", so(remembers("who", "warned", -35), up("reputation"))]],
  offer: [["in", { costs: "sum", ...so(remembers("who", "deal", 15), force("who", 5), (world, told) => comesLater(Math.round(told.facts.sum * 1.3), 60)(world, told)) }], ["half", so(remembers("who", "word", 10), force("who", 5))], ["no", so(remembers("who", "refused", -10))]],
  between: [["first", so(remembers("who", "stood", 30), force("who", 15), remembers("other", "against", -35), force("other", -10))], ["second", so(remembers("other", "stood", 30), force("other", 15), remembers("who", "against", -35), force("who", -10))], ["both", so(both((who) => remembers(who, "table", 12)), up("leadership"))], ["out", nothing]],
  gone: [["hand", so(life("paragon"))], ["buy", { costs: "sum", ...so((world, told) => gain(told.facts.sum * 2)(world, told), up("business")) }], ["watch", nothing]],
  heardName: answers(), heardMoney: answers(nothing.does, "half"), heardFriend: answers(warmer("other")), heardCrew: answers(byCrew("other", 0.5, "talked"), "sum", crewTalk),
  endName: [["back", so(digs("who", "dig"))], ["laugh", so(up("charm"), warmer("other"))], ["let", so(life("paragon"))]],
  endMoney: [["back", so(digs("who", "dig"))], ["visit", so(up("charm"), remembers("who", "visited", 10))], ["let", so(life("paragon"))]],
  endFriend: [["back", so(digs("other", "win"))], ["ask", so(remembers("other", "asked", 20))], ["let", nothing]],
  endCrew: [["stay", so(byCrew("other", 0.5, "talked"))], ["match", { costs: "sum", ...so(byCrew("other", 1, "bonus")) }], ["go", so((world, { facts, date }) => letGo(world, facts.otherId, date))]],
  askShop: [["lend", { costs: "sum", ...so(helps(25), remembers("who", "lent", 20), (world, { facts }) => changed(world, "running", facts.scheme, { sum: facts.sum })) }], ["word", so(helps(15), remembers("who", "word", 10))], ["truth", so(helps(0), remembers("who", "doubted", -10))]],
  askJob: [["word", so(helps(25), remembers("who", "word", 12))], ["learn", so(helps(20), remembers("who", "taught", 10), up("leadership", 1))], ["no", so(helps(0), remembers("who", "refused", -8))]],
  askShip: [["yes", { needs: "ship", ...so(stopped, remembers("who", "aboard", 20), (world, { facts, date }) => withFriendAboard(world, facts.whoId, { date }).world) }], ["later", so(stopped, remembers("who", "promised", 5))], ["no", so(stopped, remembers("who", "refused", -15))]],
  quarrel: [["first", so(remembers("who", "stood", 15), remembers("other", "against", -20))], ["second", so(remembers("other", "stood", 15), remembers("who", "against", -20))],
    ["peace", { odds: makesPeace, ...so(both((who) => remembers(who, "peace", 12)), up("leadership")), lost: both((who) => remembers(who, "plate", -6)) }], ["out", nothing]],
  wonShop: [["money", so((world, told) => gain(told.facts.share)(world, told), did("who", ({ shop }) => `Opened ${shop}, and it did well.`))], ["keep", so(owes("who", "you let them keep what their place made"), remembers("who", "kept", 15), did("who", ({ shop }) => `Opened ${shop}, and it did well.`))], ["sit", so(remembers("who", "sat", 8), did("who", ({ shop }) => `Opened ${shop}, and it did well.`))]],
  lostShop: [["sit", so(warmer("who"), did("who", ({ shop }) => `Opened ${shop}, and had to close it.`))], ["again", so(up("business"), remembers("who", "learnt", 8), did("who", ({ shop }) => `Opened ${shop}, and had to close it.`))], ["told", so(colder("who"), did("who", ({ shop }) => `Opened ${shop}, and had to close it.`))]],
  gotJob: [["favour", so(owes("who", "you helped them to a better job"), did("who", () => "Got the better job they wanted."))], ["glad", so(warmer("who"), did("who", () => "Got the better job they wanted."))]],
  missedJob: [["drink", so(warmer("who"))], ["next", so(remembers("who", "next", 8))]],
  forYou: [["thank", so(warmer("who"))], ["same", so(remembers("who", "same", 12), life("paragon"))], ["nothing", nothing]],
  winDone: [["friend", so(warmer("who"), remembers("who", "friends", 20))], ["favour", so(warmer("who"), owes("who", "a favour, for how you got on"))]],
  winLost: [["truth", so(remembers("who", "truth", 5))], ["nothing", so(remembers("who", "caught", -10))]],
  digDone: [["keep", so(holds)], ["tell", so(remembers("who", "told", -40), force("who", -20), up("reputation"))], ["back", so(warmer("who"), remembers("who", "unread", 30), life("paragon"))]],
  digLost: [["ask", so(remembers("who", "asked", -5))], ["burn", so(remembers("who", "pried", -20))]],
  turnDone: [["ear", so(member({ yours: "ear" }))], ["open", so(member({ yours: "left" }), force("who", -25), remembers("who", "took", -25))]],
  turnLost: [["shrug", so(remembers("who", "pried", -20))], ["sorry", so(remembers("who", "flowers", -8))]],
  breakDone: [["take", so((world, told) => gain(told.facts.sum)(world, told), force("who", -35), remembers("who", "broke", -45), up("business"))], ["offer", so(force("who", -25), remembers("who", "way out", -5), up("leadership"))]],
  breakLost: [["laugh", so(remembers("who", "tried", -15))], ["bill", so(remembers("who", "bill", -10), life("warlord"))]],
  aboardQuarrel: [["first", so(byCrew("who", 0.5, "side"), byCrew("other", -0.5, "against"))], ["second", so(byCrew("other", 0.5, "side"), byCrew("who", -0.5, "against"))], ["both", so(byCrew("who", 0.25, "talked"), byCrew("other", 0.25, "talked"), up("leadership", 1))], ["out", so(byCrew("who", -0.15, "quiet"), byCrew("other", -0.15, "quiet"))]],
  aboardWarn: [["talk", so(byCrew("other", 0.75, "talked"), remembers("who", "heard", 8))], ["bonus", { costs: "sum", ...so(byCrew("other", 1, "bonus")) }], ["ashore", so((world, { facts, date }) => letGo(world, facts.otherId, date))], ["leave", nothing]],
});
/** What comes with a card by itself, whatever is chosen. */
export const COMES = Object.freeze({
  endName: colder("other"), endMoney: (world, told) => pay(told.facts.sum)(world, told), endFriend: colder("other"), forYou: up("reputation"),
});
