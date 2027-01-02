/*! Open Historia — who of his people is where, for their faces on the map © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// Nobody is guessed onto the map: a face stands where a card or a home of his says they are (runtime/lifeOnMap.js), and whoever has no place is in `lost`, "Not on the map". Pure.
import { STAGES, isFamily, neverMet, normalizeCircle, worksForHim } from "../../../runtime/circle.js";
import { groupOf } from "./kinds.js";

// Their colours, by what they are to him.
export const FACE_COLOURS = Object.freeze({ you: "#ffc04a", close: "#6fd0a8", friend: "#7cb8f0", work: "#d9d3c4", known: "#9fb0bb", enemy: "#ff6b57" });
// A rival of his is against him till he has broken them, they have bowed, or it has ended (runtime/warlordsLedgerRecords.js).
const AGAINST = new Set(["crossed", "warned", "at war"]), CLOSE = new Set(["talking", "dating", "girlfriend", "wife", "family"]), GONE = new Set(["dead", "retired"]);
const fold = (name) => String(name ?? "").normalize("NFKC").replace(/\s+/g, " ").trim().toLowerCase();
const kindOf = (card, foes) => {
  if (foes.has(fold(card.name))) return "enemy";
  if (CLOSE.has(card.stage) || isFamily(card)) return "close";
  if (card.group === "friend" || card.stage === "friend") return "friend";
  return worksForHim(card) ? "work" : "known";
};
export const isFace = (one) => groupOf(one.kind) === "people" && one.look !== "supplier";
// `life`: everything of his on the map (lifeMarks.js lifeOn); `him`: where he is, { x, y }, or null. Gives { faces: [{ id, name, kind, tie, where, x, y, region }], lost: [{ id, name, kind, tie }] }.
export const whoIsWhere = (world, life, him, player = "") => {
  const { people } = normalizeCircle(world?.circle), rivals = (world?.character?.rivals || []).filter((one) => one?.name && AGAINST.has(one.status || "crossed")), foes = new Map(rivals.map((one) => [fold(one.name), one])), cards = new Map(people.map((card) => [card.id, card])), stands = new Set();
  const tieOf = (card, kind) => card.title || card.role || (kind === "enemy" ? foes.get(fold(card.name))?.who : "") || (STAGES.includes(card.stage) ? "" : card.relationship) || "";
  const faces = life.filter(isFace).map((one) => {
    const card = cards.get(one.id) || { name: one.name }, kind = card.id ? kindOf(card, foes) : "known";
    if (card.id) stands.add(card.id);
    return { id: card.id || fold(one.name), name: one.name, kind, tie: tieOf(card, kind) || one.detail || "", where: one.where || "", x: one.x, y: one.y, region: one.region || null };
  });
  if (him) faces.unshift({ id: "you", name: player, kind: "you", tie: "", where: "", x: him.x, y: him.y, region: him.region || null });
  const known = new Set(people.map((card) => fold(card.name)));
  const lost = [
    ...people.filter((card) => !stands.has(card.id) && !GONE.has(card.status) && (foes.has(fold(card.name)) || !neverMet(card))).map((card) => { const kind = kindOf(card, foes); return { id: card.id, name: card.name, kind, tie: tieOf(card, kind) }; }),
    ...rivals.filter((one) => !known.has(fold(one.name))).map((one) => ({ id: "", name: one.name, kind: "enemy", tie: one.who || "" })),
  ];
  return { faces, lost };
};
