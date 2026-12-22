/*! Open Historia — a time skip does nothing for him © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// "Events still create stuff for player: I skipped a month and it said I met those girls on random events and bought a
// workshop, is that intended?" (HazePURPLEx, 2026-12-17). It was not. The skip was told never to act for him, and then,
// last of all, to write about six events of his own life, whatever he had planned; so it made some up, and the game
// filed what they bought and whom they met. Now, in one person's life sim:
//
//   hisDeeds          what he set going for the period: his orders, the plans on his schedule, his routines
//   lifeMostFor       how many events of his life the period has matter for
//   hisDoingBlock     told last: those deeds are all he did; the people around him live their own lives in full, and
//                     what of theirs reaches him waits at his door for his answer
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
// The matter a period has: what he set going, and the people and things of his that move on their own. Three to start
// with, whatever else there is: his home and city, his name and what he has made, and those who already know him, who
// live their own lives (the scenario's people "pursue ambitions whether he is there or away"). It once started at one,
// and a week of a new game asked for two events of his life at most, all of them his order and its echo ("why are
// events so basic", HazePURPLEx, 2026-12-20). His household's people count as his circle's do, each name once.
const nameKey = (value) => clean(value, 120).toLowerCase();
// (`threads`: the open storylines of his life, lifeThreads.js, which are matter too.)
export const lifeMostFor = (world, deeds, { threads = 0 } = {}) => {
  const names = new Set(list(world?.circle?.people).filter((person) => person?.status !== "dead" && KNOWN.has(person?.stage)).map((person) => nameKey(person?.name)));
  for (const kind of ["brides", "girlfriends", "lovers", "contacts"]) {
    for (const person of list(world?.household?.[kind])) if (person?.status !== "dead") names.add(nameKey(person?.name));
  }
  names.delete("");
  const ventures = list(world?.ventures?.ventures).filter((venture) => !["closed", "idea"].includes(venture?.stage)).length;
  return 3 + deeds.orders + deeds.plans.length + Math.min(2, deeds.routines.length) + Math.min(3, ventures) + Math.min(4, names.size) + Math.min(2, threads);
};
// i18n-ignore: the model's instructions, never shown.
export const hisDoingBlock = (deeds, { player = "he" } = {}) => [
  `[What ${player} Did This Period: This and Nothing Else]`,
  deeds.orders ? "- His orders under [This Round], each as he wrote it." : "",
  ...deeds.plans.slice(0, 12).map((plan) => `- Planned: ${plan}.`),
  deeds.routines.length ? `- Routines: ${deeds.routines.slice(0, 8).join("; ")}.` : "",
  deeds.orders || deeds.plans.length || deeds.routines.length ? "" : "- Nothing: he ordered and planned nothing, so his days went by as usual.",
  `The person playing him decides the rest. So, beyond that list, ${player} did not buy, sell, rent, start, join, sign up for, agree to, visit or take up anything, did not go out, and met, chatted up, dated or slept with nobody new.`,
  // Everyone else lives on, in full ("why are events so basic", HazePURPLEx, 2026-12-20): only he is held to his list.
  `Everyone else lives their own life, whether he is there or not. The people he knows, his staff and directors, the women in his life, his rivals, the press, the firms and the authorities pursue their own ambitions and fears, each from a motive already there to a concrete step, and their steps happen in full: a friend finishes a course, a director pushes an expansion on, a rival opens a shop, a journalist publishes, an old friend turns up in town. What he has made and what is his move on too: a product sells or is copied, a venture's numbers turn, his name is talked about. Only what reaches him stops at his door, waiting for his answer: a message or an offer, an invitation, news, something of his that breaks, earns or is written about, somebody asking for him. Good: "A landlord emails: a workshop in Bow is free at £900 a month. He wants an answer by Friday." Bad: "He takes a workshop in Bow."`,
  "Fill his life's share of the events with that: what he set going and what came of it, and what the people and things of his life did on their own. Never fill it with something he did that is not on the list. Mark each with because: his order (and whatever came of it, whom he met on it included), his plan (or routine, the same way), others (somebody else did it), chance (it happened to him), or his own idea (he decided it himself with no order for it); one that is his own idea is thrown away, so write another instead.",
].filter(Boolean).join("\n");

export const answersOrder = (event) => list(event?.impacts?.actionIds).length > 0 || list(event?.actionIds).length > 0;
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
