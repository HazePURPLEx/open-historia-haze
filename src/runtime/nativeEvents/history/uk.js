// Private memory checks for the 2016 pack. Read only accepted facts as of each
// checkpoint. This module never emits a political operation or a public event.
import { getPoliticalProfile, normalizeOfficeholder } from "../../politicalActors.js";
import { gameDateDayNumber } from "../../gameDates.js";
import { windowDays } from "../scheduler.js";
import { validId } from "../registry.js";

const referendum = "2016-06-24";
const succession = "2016-07-13";
const compare = (actual, expected) => !actual ? "unresolved" : actual === expected ? "matched" : "diverged";

function officeStatus(record, mayId) {
  if (!record?.world || record.ambiguous === true) return "unresolved";
  const uk = getPoliticalProfile(record.world, "United Kingdom");
  const raw = uk?.government?.headOfGovernment;
  const holder = normalizeOfficeholder(raw);
  if (!holder || raw?.ambiguous === true) return "unresolved";
  if (validId(mayId) && holder.id) return compare(holder.id, mayId);
  // normalizeOfficeholder can use an ID as the name. An unmapped ID is not evidence.
  if (typeof holder !== "string" && (!raw.name || holder.name === holder.id)) return "unresolved";
  const name = typeof holder === "string" ? holder : holder.name;
  return compare(name.toLowerCase(), "theresa may");
}

// records contains at most one settled snapshot per checkpoint. A later world
// cannot fill a gap. Pass the campaign's trusted May ID if the scenario has one.
export function ukCheckpoints({ from, to, records = [], mayId }) {
  const { start, end } = windowDays(from, to);
  const checks = [];
  for (const date of [referendum, succession]) {
    const day = gameDateDayNumber(date);
    if (day <= start || day > end) continue;
    const sameDay = records.filter(r => r?.date === date && r.settled !== false);
    const record = sameDay.length === 1 ? sameDay[0] : null;
    const vote = record?.referendumResult;
    const status = date === referendum
      ? compare(["leave", "remain"].includes(vote) ? vote : null, "leave")
      : officeStatus(record, mayId);
    checks.push({
      date, checkpointId: date === referendum ? "uk.referendum" : "uk.succession",
      audience: "private", status,
    });
  }
  return checks;
}
