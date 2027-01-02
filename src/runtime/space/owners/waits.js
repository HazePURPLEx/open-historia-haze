/*! Open Historia — what somebody else in space waits for him to answer © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// Beside what is asked of him up there (age/waits.js): who wants something of his (quarrels.js), and Ruzhan on his way for what he owes (loans.js), and what the Liss ask of him (wants.js). Once he has said that he will fight there is nothing more to
// answer, though he can still change his mind (Game/Space/rivals/RivalCard.jsx). Nothing is told to the AI. Pure.
import { ageOf } from "../age/record.js";
import { dayIn, loansOf, quarrelOpen, quarrelSaid, quarrelsOf } from "./quarrels.js";
import { loanOpen } from "./loans.js";
import { wantsOf } from "./seat.js";
import { askSaid, wishOpen } from "./wants.js";

/** [{ id, kind: "rival" | "debt" | "liss", about, says, stops }] */
export const rivalsWaiting = (world) => {
  if (!world?.spaceShared?.rivals) return []; const one = quarrelOpen(world), owed = loanOpen(world), wish = wishOpen(world);
  return [...(one && one.answer !== "fight" ? [{ id: one.id, kind: "rival", about: one.place, says: quarrelSaid(one), stops: one.how !== "asks" }] : []), ...(owed?.comes && owed.answer !== "fight" ? [{ id: owed.id, kind: "debt", about: owed.place, says: `Ruzhan comes for what you owe the Kessari on ${dayIn(owed.comes)}`, stops: true }] : []), ...(wish ? [{ id: wish.id, kind: "liss", about: "", says: askSaid(world, wish, world.hisSpace.on), stops: false }] : [])];
};
/** What came of it, on the day it ended: one line, or "". */
export const rivalEnded = (world, date) => {
  if (!world?.spaceShared?.rivals) return ""; const over = new Set([...quarrelsOf(world), ...loansOf(world)].filter((one) => one.over === date).map(({ id }) => id)), last = (is) => (ageOf(world)?.told || []).findLast((row) => row.what === "owner" && row.on === date && is(row.id))?.says || "";
  return [over.size ? last((id) => over.has(id)) : "", wantsOf(world).last === date ? last((id) => id.startsWith("wish-")) : ""].filter(Boolean).join(". ");
};
