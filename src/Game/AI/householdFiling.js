/*! Open Historia — filing the household's changes from the replies that make them © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// A keeper's reply (the scenario's Velvet or Scarlet, in their diplomacy channels) and the Advisor's carry the
// household's changes as [HOUSEHOLD] lines, and the Advisor its night and household reports (runtime/household.js).
// Here they are filed into the world as the reply arrives, the player's Brides and Children stats follow the records,
// and the reply is handed back without the lines. A reply from anyone else is left as it is.

import { mutateWorldState, readGameData } from "../../runtime/gameState.js";
import { fileReply, keeperRole, normalizeHousehold, withHouseholdStats } from "../../runtime/household.js";
import { logDebugEvent } from "../../runtime/debugLog.js";

const HAS_SOMETHING = /\[HOUSEHOLD\]|\[(FOR SCARLET|NIGHT REPORT|FOR VELVET)\]/i;

// `speaker`: who wrote the reply; `advisor`: the Advisor wrote it, and its reports are filed too.
export const fileHouseholdReply = async (reply, { speaker = "", advisor = false } = {}) => {
  const text = String(reply ?? "");
  if (!HAS_SOMETHING.test(text)) return text;
  let shown = text;
  try {
    const game = await readGameData({ force: true });
    const date = String(game?.gameDate || "");
    const player = String(game?.country || "");
    let notes = [];
    await mutateWorldState((world) => {
      // Only the keepers the records name, and the Advisor, write to them.
      if (!advisor && !keeperRole(speaker, world?.household)) return null;
      const filed = fileReply(normalizeHousehold(world?.household), text, { date, reports: advisor });
      shown = filed.reply;
      notes = filed.notes;
      if (!filed.changed) return null;
      return withHouseholdStats({ ...world, household: filed.household }, player);
    });
    if (notes.length) logDebugEvent("household", `Household records: ${notes.join("; ")}.`, undefined, { verbose: true });
  } catch (error) {
    // A reply is never lost to its records: it is shown as written, lines and all.
    logDebugEvent("household", "The household's changes in a reply could not be filed.", error);
    return text;
  }
  return shown;
};
