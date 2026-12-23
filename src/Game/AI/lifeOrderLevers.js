/*! Open Historia — what one person's orders may do to the world in a life-sim skip © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// A life-sim skip (lifeEvents.js) keeps the country game out: no structures, strikes, units, ground, wars, laws,
// agreements, politics or institutions, in its answer, its rules or its levers. Sound for the world, wrong for him: a
// player in Fate: London, Roboticist 6.0 ordered "create a rocket, and launch a satellite into space 'Ion Beam cannon'"
// (HazePURPLEx, 2026-12-19), and the skip told the launch as a story while recording nothing: no satellite in orbit,
// no launch on the globe, and nothing for the Ion Beam ever to fire from.
//
// Here: an event that gives one of HIS orders its outcome (its id in impacts.actionIds) may carry what that order
// really does, through the levers a full skip has; every other event of a life sim carries none of them, as before.
// The rule is told to the skip (LIFE_ORDER_RULE), its answer keeps those fields only while he has orders this round
// (gameplaySchemas.js withoutCountryGame `orders`), and the answer is held to it when applied (withLifeOrderLevers),
// so a life sim still never grows a war, a base or a law of the world's own invention.
//
// Kept out still: country statistics, political pressure, spying on him as a state, his own unordered ideas and his
// private life in the news. Pure.

const list = (value) => (Array.isArray(value) ? value : []);
const clean = (value) => String(value ?? "").trim();

// On an event: what his order builds, launches or fires, raises or moves, takes, and (where he has the power for it)
// does to a state's politics and institutions.
export const ORDER_IMPACTS = Object.freeze([
  "markerOps", "strikes", "unitOps", "regionControlOps", "regionTransfers", "regionClaims", "politicalActorOps", "institutionLifecycleOps",
]);
// On the answer: the wars, peace, laws, relations and agreements an order of his starts, ends or makes.
export const ORDER_FIELDS = Object.freeze(["warUpdates", "peaceTreaties", "lawUpdates", "relationUpdates", "agreementUpdates"]);

// The skip's rule, among its levers (gameplay.js jumpLevers). i18n-ignore: model instructions.
export const LIFE_ORDER_RULE = [
  "[What His Orders Do to the World]",
  "An event that gives one of his orders its outcome (its id in impacts.actionIds) carries what that order really does, through the same levers any event has: what it builds goes in markerOps (a lab, a factory, a launch site; a satellite or station he puts up is kind satellite or space station, `at` the site it went up from), what it launches or fires in strikes (a rocket going up to orbit is a rocket launch; a beam from orbit an orbital beam), the forces it raises or moves in unitOps, the ground it takes in regionControlOps, and where he holds the office or power for it, the laws, agreements, wars and political changes it makes. Exactly what the order did, at its real scale: never more, never less.",
  "Every other event of his life carries none of these: the world's own news is told, never run, and no event of the world builds, strikes, moves a force, takes ground, starts a war (but by a line of its own, where [Wars] gives one) or passes a law.",
].join("\n");

// The one change to a state's politics a life records without an order of his: a national election that falls due in
// the skip, held there ("Elections can appear in the news without updating the government's saved political records",
// Astra 1's review of Roboticist 6.3, 2026-12-20). Only that country's political record, through its own operations.
// i18n-ignore: model instructions.
export const LIFE_ELECTION_RULE = [
  "[Elections in His Life]",
  "An election listed under [Election obligations] that this answer holds is the one exception to that: the event that holds it carries politicalActorOps for that country alone: its result (who now holds office, each party's seats and support), and its next election in set-government (electionResolution and patch.nextElection). Nothing else of the country game, and no other country's politics.",
].join("\n");

// Who holds office, whatever causes it: a head of state or of government, or a party's leader, replaced in the story
// (a death, a resignation, a succession) is recorded in a life too. Only those operations, by their own kind: nothing
// else of a state's politics ("Prime Minister David Cameron Killed by Lightning in Whitehall" and May's ministry sworn
// in, both told and neither recorded: the Politics tab kept Cameron; the owner's 6.5 game, 2026-12-20).
export const LIFE_OFFICE_OPS = Object.freeze(["replace-leader", "set-party-leader"]);
// i18n-ignore: model instructions.
export const LIFE_OFFICE_RULE = [
  "[Who Holds Office]",
  "When an event of this answer changes who holds an office (a head of state or of government dies, resigns, is removed or is succeeded; a party chooses a new leader), it writes officeChanges, one line an office: country~headOfState, headOfGovernment or partyLeader~who now holds it~party (partyLeader only)~died (if whoever held it before has died). Any event may. No other political change comes with it unless his orders or an election due in this answer bring it.",
].join("\n");

const hasAny = (object, keys) => keys.some((key) => {
  const value = object?.[key];
  return Array.isArray(value) ? value.length > 0 : value !== undefined && value !== null && value !== "";
});
const resolvesOrder = (event, orderIds) => list(event?.impacts?.actionIds).some((id) => orderIds.has(clean(id)));
const fold = (value) => clean(value).toLowerCase();
const opPolity = (op) => fold(op?.polityKey ?? op?.polity ?? op?.country);
// An event's own political record operations that stand in a life without an order of his: those for a country whose
// election falls due, and any that only change who holds an office (LIFE_OFFICE_OPS). { kept, rest }.
const standing = (op, due) => due.has(opPolity(op)) || LIFE_OFFICE_OPS.includes(clean(op?.op).toLowerCase());
const electionOps = (impacts, due) => {
  const ops = list(impacts?.politicalActorOps);
  return { kept: ops.filter((op) => standing(op, due)), rest: ops.filter((op) => !standing(op, due)) };
};

// Hold a life-sim skip's answer to the rule: { result, stripped: [{ title, keys }], dropped: [field] }. `orderIds`: his
// orders resolved this round. An event without one of them loses its order levers; the answer's wars, peace, laws,
// relations and agreements stand only when some event of it resolves one of his orders. The answer given is untouched.
// `elections`: the countries whose election this skip was handed (electionObligations.js): an event's politicalActorOps
// for one of them stand (LIFE_ELECTION_RULE); for any other country they go, as before.
export const withLifeOrderLevers = (result, orderIds, { elections = [] } = {}) => {
  const ids = new Set(list(orderIds).map(clean).filter(Boolean));
  const due = new Set(list(elections).map(fold).filter(Boolean));
  const stripped = [];
  const events = list(result?.events).map((event) => {
    if (!event?.impacts || resolvesOrder(event, ids) || !hasAny(event.impacts, ORDER_IMPACTS)) return event;
    const { kept, rest } = electionOps(event.impacts, due);
    const keys = ORDER_IMPACTS.filter((key) => (key === "politicalActorOps" ? rest.length > 0 : hasAny(event.impacts, [key])));
    if (keys.length) stripped.push({ title: clean(event.title), keys });
    const impacts = Object.fromEntries(Object.entries(event.impacts).filter(([key]) => !ORDER_IMPACTS.includes(key)));
    return { ...event, impacts: kept.length ? { ...impacts, politicalActorOps: kept } : impacts };
  });
  const ordered = list(result?.events).some((event) => resolvesOrder(event, ids));
  const dropped = ordered ? [] : ORDER_FIELDS.filter((key) => hasAny(result, [key]));
  if (!stripped.length && !dropped.length) return { result, stripped, dropped };
  return { result: { ...result, events, ...Object.fromEntries(dropped.map((key) => [key, []])) }, stripped, dropped };
};
