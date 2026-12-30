/*! Open Historia — a failed AI task, as the player is told it © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// A task that failed carries what happened beside the words the log keeps (gameplay.js runJsonTask): `aiTask` its key, `unusable` that the AI
// answered and the answer couldn't be used, `reason` why. The player reads plain words, or the provider's own where it is the provider that said
// no ("Your key was refused"), never the task's name or what a check of the answer called wrong. (`AI task "datingProfiles" failed: profiles must
// hold at least one person.`, BUGS.md B-551.) By what the error carries, never by the words of its message. Pure.

const UNUSABLE = "The AI's answer couldn't be used, so nothing was changed. Try again.";
const UNUSABLE_CLAUSE = "the AI's answer couldn't be used";

const clean = (value) => String(value ?? "").replace(/\s+/g, " ").trim();

// The whole of it, for a notice of its own.
export const failureSaid = (error) => (!error?.aiTask ? clean(error?.message || error) : error.unusable ? UNUSABLE : clean(error.reason) || UNUSABLE);

// Inside a sentence that goes on: no full stop of its own.
// (A turn held because the answer didn't fit the turn, or the Political World, says what a check of it called wrong in its message: the same.)
export const failureClause = (error) => (error?.canonicalIntegrity === "political-world" ? "the AI told a political change and didn't bring the Political World along with it"
  : error?.canonicalIntegrity || (error?.aiTask && error.unusable) ? UNUSABLE_CLAUSE : failureSaid(error).replace(/\.$/, "") || "the AI returned no usable answer");

// The scene screen says an answer that couldn't be used in words of its own, and keeps these behind a press (GameUI/scene.jsx).
// Where no answer came at all (no key, no credit, a server that can't be reached), what to do about it is said there as anywhere.
const SAID_THERE = new Set(["sceneBeat", "sceneEnd"]);
// An error on its way to a screen: its message as the player is told it, and the log's words kept as `technical`.
export const forTheScreen = (error) => {
  if (!error?.aiTask || error.technical || (error.unusable && SAID_THERE.has(error.aiTask))) return error;
  error.technical = error.message;
  error.message = failureSaid(error);
  return error;
};
