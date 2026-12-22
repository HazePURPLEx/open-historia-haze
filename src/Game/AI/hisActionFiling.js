/*! Open Historia — filing what his own Actions change © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// The lines of a time skip that name one of his queued Actions (runtime/hisActionLines.js), filed as his Advisor's are
// (householdFiling.js), each on the day its event gives. { world, notes }
import { fortuneOf } from "../../runtime/character.js";
import { readLawUpdates } from "../../runtime/laws.js";
import { domesticHome } from "../../runtime/domesticPoliticsContext.js";
import { sumIn } from "../../runtime/hisActionLines.js";
import { prepareHouseholdFiling } from "./householdFiling.js";

export const fileHisActionLines = async (world, his, game = {}, { lawRound = 0 } = {}) => {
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
    // A law his Action passes is a law (B-17: "an Action that passes a law really makes the law, in a one-person game
    // too", HazePURPLEx, 2026-12-21): of the country it names, or of the one he lives in.
    for (const { law } of entries.filter((entry) => entry.law)) {
      const country = law.country || domesticHome(next, player);
      const passed = country ? readLawUpdates([{ ...law, country }], { laws: next.laws, countries: [country], date, round: lawRound, his: true }) : { changed: 0 };
      if (passed.changed) next = { ...next, laws: passed.laws };
      notes.push(passed.changed ? `law: ${law.title} (${country})` : `law not changed: ${law.title || "no title"}`);
    }
  }
  return { world: next, notes };
};
