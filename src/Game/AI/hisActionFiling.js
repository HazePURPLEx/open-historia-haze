/*! Open Historia — filing what his own Actions change © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// The lines of a time skip that name one of his queued Actions (runtime/hisActionLines.js), filed as his Advisor's are
// (householdFiling.js), each on the day its event gives. { world, notes }
import { fortuneOf } from "../../runtime/character.js";
import { sumIn } from "../../runtime/hisActionLines.js";
import { prepareHouseholdFiling } from "./householdFiling.js";

export const fileHisActionLines = async (world, his, game = {}) => {
  const player = String(game?.country || "");
  const byDate = new Map();
  for (const entry of his) byDate.set(entry.date, [...(byDate.get(entry.date) || []), entry]);
  let next = world;
  const notes = [];
  for (const [date, entries] of [...byDate].sort(([a], [b]) => (String(a) < String(b) ? -1 : 1))) {
    const lines = entries.filter((entry) => entry.line).map((entry) => entry.line);
    // His Fortune told as a stat: by so much (+5000000), or to a new total.
    let held = Number(fortuneOf(next, player)) || 0;
    for (const { fortune, why } of entries.filter((entry) => entry.fortune !== undefined)) {
      const said = sumIn(fortune);
      const change = /^[+-]/.test(String(fortune).trim()) ? said : said - held;
      held += change;
      if (change) lines.push(`[CHARACTER] ${change > 0 ? "earn" : "spend"} | amount: ${Math.abs(change)} | ${change > 0 ? "from" : "on"}: ${why || "his Action"}`);
    }
    const file = await prepareHouseholdFiling(lines.join("\n"), { advisor: true }, { ...game, gameDate: date });
    const done = file(next);
    next = done.world;
    notes.push(...done.notes);
  }
  return { world: next, notes };
};
