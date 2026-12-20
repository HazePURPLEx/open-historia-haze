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
  "Every other event of his life carries none of these: the world's own news is told, never run, and no event of the world builds, strikes, moves a force, takes ground, starts a war or passes a law.",
].join("\n");

const hasAny = (object, keys) => keys.some((key) => {
  const value = object?.[key];
  return Array.isArray(value) ? value.length > 0 : value !== undefined && value !== null && value !== "";
});
const resolvesOrder = (event, orderIds) => list(event?.impacts?.actionIds).some((id) => orderIds.has(clean(id)));

// Hold a life-sim skip's answer to the rule: { result, stripped: [{ title, keys }], dropped: [field] }. `orderIds`: his
// orders resolved this round. An event without one of them loses its order levers; the answer's wars, peace, laws,
// relations and agreements stand only when some event of it resolves one of his orders. The answer given is untouched.
export const withLifeOrderLevers = (result, orderIds) => {
  const ids = new Set(list(orderIds).map(clean).filter(Boolean));
  const stripped = [];
  const events = list(result?.events).map((event) => {
    if (!event?.impacts || resolvesOrder(event, ids) || !hasAny(event.impacts, ORDER_IMPACTS)) return event;
    const keys = ORDER_IMPACTS.filter((key) => hasAny(event.impacts, [key]));
    stripped.push({ title: clean(event.title), keys });
    return { ...event, impacts: Object.fromEntries(Object.entries(event.impacts).filter(([key]) => !ORDER_IMPACTS.includes(key))) };
  });
  const ordered = list(result?.events).some((event) => resolvesOrder(event, ids));
  const dropped = ordered ? [] : ORDER_FIELDS.filter((key) => hasAny(result, [key]));
  if (!stripped.length && !dropped.length) return { result, stripped, dropped };
  return { result: { ...result, events, ...Object.fromEntries(dropped.map((key) => [key, []])) }, stripped, dropped };
};
