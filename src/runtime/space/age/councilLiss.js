/*! Open Historia — the seven who decide for the Liss © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// The seven Tidemothers are the eldest women of the Liss, with a vote each. Ilvane, the First Light, speaks for them and votes last; one seat is the green Liss's. How each of
// them leans is what the Liss think of him (others.js), what he has done about the one thing she cares for, and a present to herself. The numbers: rules/numbers.js SPACE_OTHERS.
// Which way they vote is worked out by rule.js, and what is asked of them is liss.js's. Nothing is told to the AI. Pure.
import { ruleNumber } from "../../rules/numbers.js";
import { goneWorlds } from "./gone.js";
import { highNow } from "./highOnes.js";
import { barsOf, stageOfWorld } from "./green.js";
import { moodOf, othersOf } from "./others.js";
import { ageOf } from "./record.js";
import { leanOf, marksOf, votesOf } from "./rule.js";
import { coloniesOf } from "./standing.js";

const seat = (id, name, cares = "") => Object.freeze({ id, name, cares });
export const TIDEMOTHERS = Object.freeze([
  seat("ilvane", "Ilvane, the First Light"), seat("docks", "The Tidemother of the docks", "trade"), seat("voyages", "The Tidemother of the long voyages", "trade"),
  seat("shores", "The Tidemother of the far shores", "young"), seat("gardens", "The Tidemother of the gardens", "living"), seat("quiet", "The Tidemother of the quiet water", "peace"), seat("thaleira", "Thaleira of the green Liss", "living"),
]);
const n = (world, id) => ruleNumber(world, `o-liss-${id}`), LIVING = new Set(["green", "earth"]);
// What he has done about each thing: 1 for it, −1 against it, 0 neither.
const minds = (world, date) => {
  const { others } = ageOf(world), broken = goneWorlds(world).length > 0, { reasons = [] } = moodOf(world, "liss", date) || {}, had = (kind) => reasons.some((one) => one.kind === kind), young = othersOf(world).filter(({ kind, met }) => kind === "young" && met && met <= date);
  const green = () => coloniesOf(world, date).some(({ place }) => place && LIVING.has(stageOfWorld(barsOf(world, place, date)).key));
  return {
    trade: had("trade") || others.liss?.treaty ? 1 : 0,
    young: young.some(({ marks }) => marks.some(({ kind, on, till }) => kind === "war" && on <= date && (!till || till > date))) ? -1 : young.some(({ did }) => ["trade", "help"].includes(did?.deal)) ? 1 : 0,
    living: broken ? -1 : green() ? 1 : 0,
    peace: broken || had("guns") ? -1 : had("wait") ? 1 : 0,
  };
};
/** The council on a day, or null before they have met: rule.js votesOf, each voice with { id, name, cares, lean, reasons: [{ kind, worth, till }] }. */
export const councilOn = (world, date) => {
  const now = moodOf(world, "liss", date); if (!now) return null; const done = minds(world, date);
  return votesOf(TIDEMOTHERS.map((one) => ({ ...one, name: highNow(world, "liss", one.id, date)?.name || one.name, ...leanOf([{ kind: "all", worth: now.mood }, ...(done[one.cares] ? [{ kind: `${one.cares}${done[one.cares] < 0 ? "-no" : ""}`, worth: done[one.cares] * n(world, "care") }] : []), ...marksOf(world, "liss", one.id, date)]) })), { from: n(world, "treaty-from"), takes: Math.min(TIDEMOTHERS.length, n(world, "votes")) });
};
