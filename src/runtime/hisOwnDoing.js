/*! Open Historia — a time skip does nothing for him © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// "Events still create stuff for player: I skipped a month and it said I met those girls on random events and bought a
// workshop, is that intended?" (HazePURPLEx, 2026-12-17). It was not. The skip was told never to act for him, and then,
// last of all, to write about six events of his own life, whatever he had planned; so it made some up, and the game
// filed what they bought and whom they met. Now, in one person's life sim:
//
//   hisDeeds          what he set going for the period: his orders, the plans on his schedule, his routines
//   lifeMostFor       how many events of his life the period has matter for
//   hisDoingBlock     told last: those deeds are all he did; everything else in his life comes to him and waits
//   notHisChoice      an event the skip itself marks as his own idea, ordered by nobody: taken out
//   hadHisSay         whether he ordered or planned anything in the period
//   withoutHisChoices record lines that are his to decide (a purchase, a business, a job, a woman met), where he ordered
//                     and planned nothing: taken out, and someone new stays someone he has not met
//
// By the records' own fields, never by an event's words. Pure.
import { BECAUSE } from "./lifeBecause.js";
import { plansOfPeriod, routinesOf } from "./ventures.js";

const list = (value) => (Array.isArray(value) ? value : []);
const clean = (value, most = 160) => String(value ?? "").replace(/\s+/g, " ").trim().slice(0, most).trim();

export const hisDeeds = (world, { from = "", to = "", orders = 0 } = {}) => ({
  orders: Math.max(0, Number(orders) || 0),
  plans: plansOfPeriod(world, from, to).filter((plan) => (plan?.status || "planned") === "planned").map((plan) => `${clean(plan.what)}${plan.date ? ` on ${plan.date}` : ""}${plan.where ? `, ${clean(plan.where, 80)}` : ""}${plan.with ? `, with ${clean(plan.with, 80)}` : ""}`),
  routines: routinesOf(world).map((routine) => clean(routine.what)),
});
const KNOWN = new Set(["talking", "dating", "girlfriend", "wife", "ex", "friend", "family"]);
export const lifeMostFor = (world, deeds) => {
  const people = list(world?.circle?.people).filter((person) => person?.status !== "dead" && KNOWN.has(person?.stage)).length;
  const ventures = list(world?.ventures?.ventures).filter((venture) => !["closed", "idea"].includes(venture?.stage)).length;
  return 1 + deeds.orders + deeds.plans.length + Math.min(2, deeds.routines.length) + Math.min(3, ventures) + Math.min(3, people);
};
// i18n-ignore: the model's instructions, never shown.
export const hisDoingBlock = (deeds, { player = "he" } = {}) => [
  `[What ${player} Did This Period: This and Nothing Else]`,
  deeds.orders ? "- His orders under [This Round], each with its outcome." : "",
  ...deeds.plans.slice(0, 12).map((plan) => `- Planned: ${plan}.`),
  deeds.routines.length ? `- Routines: ${deeds.routines.slice(0, 8).join("; ")}.` : "",
  deeds.orders || deeds.plans.length || deeds.routines.length ? "" : "- Nothing: he ordered and planned nothing, so his days went by as usual.",
  `The person playing him decides the rest. So, beyond that list, ${player} did not buy, sell, rent, start, join, sign up for, agree to, visit or take up anything, did not go out, and met, chatted up, dated or slept with nobody new. Every other event of his life is something that comes to him and stops there, waiting for his answer: a message or an offer, an invitation, news from someone he already knows, something of his that breaks, earns or is written about, somebody asking for him. Good: "A landlord emails: a workshop in Bow is free at £900 a month. He wants an answer by Friday." Bad: "He takes a workshop in Bow."`,
  "If that leaves few events of his life, write few. Mark each with because: his order (and whatever came of it, whom he met on it included), his plan (or routine, the same way), others (somebody else did it), chance (it happened to him), or his own idea (he decided it himself with no order for it); one that is his own idea is thrown away, so write another instead.",
].filter(Boolean).join("\n");

const answersOrder = (event) => list(event?.impacts?.actionIds).length > 0 || list(event?.actionIds).length > 0;
export const notHisChoice = (event) => String(event?.because ?? "").trim().toLowerCase() === "his own idea" && !answersOrder(event);
// Whether he set anything going in the period at all: an order (asked, or cited by an event) or a plan that fell in it.
// Where he did, only the lines told of by an event that was not his doing are his to refuse (below).
export const hadHisSay = (world, { from = "", to = "", orders = 0, events = [] } = {}) => Number(orders) > 0
  || list(events).some(answersOrder)
  || plansOfPeriod(world, from, to).some((plan) => !["cancelled", "missed"].includes(plan?.status));

// --- His record lines --------------------------------------------------------------------------------
const OWN = new Set(["business", "venture", "study", "job", "identity", "home", "girlfriend", "bride", "lover", "affair", "cult", "member", "turf", "movement", "gift", "arrangement", "contact", "away", "outfit"]);
const STARTS = new Set(["add", "new", "start", "buy", "purchase", "open", "found", "join", "become", "set"]);
const TRADES = new Set(["buy", "purchase", "sell", "give"]);
const headOf = (line) => {
  const [head = "", ...fields] = String(line ?? "").replace(/^[\s>*_`•\d.)-]*/, "").split("|");
  const tag = head.match(/^\[([A-Z ]+)\]/i)?.[1].toLowerCase() || "";
  const words = head.replace(/^\[[^\]]*\]/, "").toLowerCase().replace(/[*_`:]/g, " ").split(/\s+/).filter(Boolean);
  return { tag, words, fields };
};
const keyOf = (field) => field.split(":")[0].trim().toLowerCase();
// Where he ordered something, a line stands unless the events say otherwise: what it names is named by one that came to
// him (others, chance) or was struck out (his own idea), and by none that was his order or his plan.
const NOT_HIS = new Set(BECAUSE.slice(2));
const nameIn = (fields) => clean(fields.find((field) => keyOf(field) === "name")?.split(":").slice(1).join(":"), 200).toLowerCase();
const tells = (event, name) => `${event?.title ?? ""} ${event?.description ?? ""}`.toLowerCase().includes(name);
const cameToHim = (name, events) => {
  const telling = name ? list(events).filter((event) => tells(event, name)) : [];
  return telling.length > 0 && telling.every((event) => !answersOrder(event) && NOT_HIS.has(event?.because));
};
export const withoutHisChoices = (lines, { ordered = false, events = [] } = {}) => {
  const all = list(lines).map(String);
  const dropped = [];
  const kept = all.flatMap((line) => {
    const { tag, words, fields } = headOf(line);
    if (ordered && !cameToHim(nameIn(fields), events)) return [line];
    const [first = "", second = ""] = words;
    // (A tag can stand for the kind: "[CIRCLE] add", "[VENTURE] add".)
    const byTag = { circle: "circle", venture: "venture", ventures: "venture" }[tag];
    const kind = byTag || (STARTS.has(first) || TRADES.has(first) ? second : first);
    const op = byTag ? (first === byTag ? second : first) : kind === first ? second : first;
    const paid = fields.some((field) => keyOf(field) === "price" && /[1-9]/.test(field));
    const his = (kind === "home" || (OWN.has(kind) && STARTS.has(op)) || kind === "away" || (kind === "item" && (TRADES.has(op) || (["add", "new", "remove"].includes(op) && paid))) || (["business", "venture"].includes(kind) && op === "sell"));
    if (his) { dropped.push(line); return []; }
    if (kind !== "circle") return [line];
    const rest = fields.filter((field) => !["met", "stage", "met on", "where they met"].includes(keyOf(field)));
    return rest.length === fields.length ? [line] : [[line.split("|")[0].trimEnd(), ...rest.map((field) => field.trim())].join(" | ")];
  });
  return { lines: kept, dropped };
};
