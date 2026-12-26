/*! Open Historia — what those at home know of the Architect's web, and husbands who find out © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// "if you have a wife she coule be aware and be on baord" (HazePURPLEx, 2026-12-25; docs/integration/the-architect/plan.md, part 5). His wife, a
// girlfriend or a Mirror doesn't know, knows, is fine with it, or is on board. He tells her himself, when he likes, in a talk or a scene; WHAT SHE SAYS
// IS HERS, in one line of the answer she gives anyway (webTold.js). Kept in `world.web.home`, by her card: [{ id, knows, on, telling, parts }].
//
// On board she takes a part, any day he asks:
//   cover      while she's with him at the table no husband begins to wonder
//   introduce  her friends, twice a month (webWorks.js)
//   together   she comes along: a scene with both, and a yes from each, as every scene asks (sceneGate.js)
// Her own door, where she has a post, is the web's: he puts her on it like anybody.
//
// A husband who finds out is a choice of his and never a loss: he lives with it, is told it's over and believes it, or she leaves him. Pure.
import { findPerson, normalizeCircle } from "./circle.js";
import { isGameDate } from "./gameDates.js";
import { normalizeHousehold, withRecord } from "./household.js";
import { mirrorsOf } from "./mirrors.js";
import { AWAY, PARTS, normalizeWeb, placeFrom, webGate, withWeb, withWoman, womanOf } from "./theWeb.js";

const list = (value) => (Array.isArray(value) ? value : []);
const clean = (value, most = 120) => String(value ?? "").replace(/\s+/g, " ").trim().slice(0, most).trim();
const fold = (value) => clean(value).toLowerCase();
const same = (a, b) => Boolean(fold(a)) && fold(a) === fold(b);

// --- Those at home -----------------------------------------------------------------------------------------------------------------------------
// [{ id, name, card, how: "wife" | "girlfriend" | "mirror", knows, telling, parts }], his wives first. A Mirror who knows him is fine with it from
// the start: they share him happily, by their own rules.
export const atHome = (world) => {
  const h = normalizeHousehold(world?.household), rows = new Map(list(normalizeWeb(world?.web).home).map((one) => [one.id, one])), seen = new Set(), people = normalizeCircle(world?.circle).people;
  const mirrors = mirrorsOf(world).filter((one) => one.knows === "yes"), all = [...h.brides.map((one) => [one.name, "wife"]), ...h.girlfriends.map((one) => [one.name, "girlfriend"]), ...mirrors.map((one) => [one.name, "mirror"])];
  return all.flatMap(([name, how]) => {
    const card = people.find((one) => same(one.name, name));
    if (!card || seen.has(card.id) || card.status === "dead") return [];
    seen.add(card.id);
    const row = rows.get(card.id), mirror = mirrors.some((one) => same(one.name, name));
    return [{ id: card.id, name: card.name, card, how: mirror && how !== "wife" ? "mirror" : how, knows: row?.knows || (mirror ? "fine" : ""), telling: row?.telling || "", parts: row?.knows === "board" ? row.parts || {} : {} }];
  });
};
export const homeOne = (world, who) => { const all = atHome(world); return all.find((one) => one.id === who) || all.find((one) => same(one.name, who)) || null; };
const withHome = (world, her, change) => { const home = list(normalizeWeb(world?.web).home), had = home.find((one) => one.id === her.id) || { id: her.id, knows: her.knows, parts: {} }; return withWeb(world, { home: [...home.filter((one) => one.id !== her.id), { ...had, name: her.name, ...change }] }); };

// He means to tell her, or to ask her again: her next answer to him, in her own chat or alone with him in a scene, says how she takes it.
export const toTell = (world, who, { date = "" } = {}) => { const her = homeOne(world, who); return her ? { world: withHome(world, her, { telling: isGameDate(date) ? date : "yes" }), problem: "" } : { world, problem: "She isn't your wife or your girlfriend." }; };
export const notYet = (world, who) => { const her = homeOne(world, who); return her?.telling ? withHome(world, her, { telling: "" }) : world; };
// How she took it, by her own word ("knows", "fine with it", "on board"). Only while he is telling her: no reply says it by itself.
export const TAKES_IT = Object.freeze({ knows: "knows", "fine with it": "fine", fine: "fine", "on board": "board" });
export const heardIt = (world, who, word, { date = "" } = {}) => {
  const her = homeOne(world, who), knows = Object.hasOwn(TAKES_IT, fold(word)) ? TAKES_IT[fold(word)] : "";
  return her?.telling && knows ? withHome(world, her, { knows, telling: "", on: isGameDate(date) ? date : "", ...(knows === "board" ? {} : { parts: {} }) }) : world;
};
// A part she takes once she is on board, or no longer: { world, problem }.
export const withPart = (world, who, part, on = true, { date = "" } = {}) => {
  const her = homeOne(world, who);
  if (!her || !Object.hasOwn(PARTS, part)) return { world, problem: "She isn't your wife or your girlfriend." };
  if (on && her.knows !== "board") return { world, problem: `${her.name} isn't on board.` };
  const gate = on ? webGate(world, her.name, { date }) : null;
  if (gate && !gate.ok) return { world, problem: gate.problem };
  const { [part]: _was, ...rest } = her.parts;
  return { world: withHome(world, her, { parts: on ? { ...rest, [part]: isGameDate(date) ? date : "yes" } : rest }), problem: "" };
};
const doing = (world, part) => (list(normalizeWeb(world?.web).home).some((one) => one.parts?.[part]) ? atHome(world).filter((one) => one.parts[part] && !AWAY.has(one.card.status)) : []);
// Whoever covers for him, or null: with her at the table no husband begins to wonder by himself.
export const coveredBy = (world) => doing(world, "cover")[0] || null;
export const comeAlong = (world) => doing(world, "together");
// Those of them who bring him their friends: { …her, since, place }.
export const homeIntroducers = (world) => doing(world, "introduce").map((one) => ({ ...one, since: isGameDate(one.parts.introduce) ? one.parts.introduce : "", place: placeFrom(one.card.where, world?.person?.home) || placeFrom(world?.schedule?.settings?.home, world?.person?.home) || placeFrom("") }));

// --- A husband ----------------------------------------------------------------------------------------------------------------------------------
// Whoever a card says she is with, by name and what he is to her: { cheatingOn, partnerRole }, or null. Nobody where it names him himself.
export const partnerOnCard = (world, name, player = "") => {
  const [who, ...rest] = clean(findPerson(world?.circle, name, { loose: false })?.partner, 160).split(","), partner = clean(who);
  return partner && partner !== partner.toLowerCase() && !same(partner, player) ? { cheatingOn: partner, partnerRole: clean(rest.join(",")) } : null;
};
export const HUSBAND_MAY = Object.freeze({ lives: "He lives with it", careful: "Tell him it's over", leaves: "She leaves him" });
const affairOf = (world, name) => normalizeHousehold(world?.household).lovers.find((one) => same(one.name, name)) || null;
// Those of his web whose husband has found out, and nothing is said of it yet: [{ …her row, husband }].
export const foundOutBy = (world, who) => { const her = womanOf(world, who), lover = her && affairOf(world, her.name); return lover?.cheatingOn && lover.partnerKnows === "knows" && !["ended"].includes(lover.status) && her.husband !== "lives" ? lover.cheatingOn : ""; };
// What becomes of it: { world, problem }.
export const husbandTold = (world, who, choice, { date = "" } = {}) => {
  const husband = foundOutBy(world, who), her = womanOf(world, who);
  if (!husband || !Object.hasOwn(HUSBAND_MAY, choice)) return { world, problem: "There is nothing to settle there." };
  const lover = affairOf(world, her.name), on = lover.status === "found out" ? { status: "ongoing" } : {};
  if (choice === "lives") return { world: withWoman({ ...world, household: withRecord(world.household, "lovers", { id: lover.id, ...on }) }, her.id, { husband: "lives" }), problem: "" };
  if (choice === "careful") return { world: { ...world, household: withRecord(world.household, "lovers", { id: lover.id, partnerKnows: "suspects", ...on }) }, problem: "" };
  const card = { ...her.card, ...(same(clean(her.card.partner, 160).split(",")[0], husband) ? { partner: "" } : {}), deeds: [...list(her.card.deeds), { date, text: `Left ${husband}` }] };
  return { world: { ...world, household: withRecord(world.household, "lovers", { id: lover.id, cheatingOn: "", partnerRole: "", tie: "", partnerKnows: "nothing", ...on }), circle: { ...world.circle, people: normalizeCircle(world.circle).people.map((one) => (one.id === card.id ? card : one)) } }, problem: "" };
};
