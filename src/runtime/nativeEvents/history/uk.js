// Private memory checks for the 2016 pack. Read only accepted facts as of each
// checkpoint. This module never emits a political operation or a public event.
import { getPoliticalProfile, normalizeOfficeholder } from "../../politicalActors.js";
import { gameDateDayNumber } from "../../gameDates.js";
import { windowDays } from "../scheduler.js";
import { validId } from "../registry.js";

const referendum = "2016-06-24";
const succession = "2016-07-13";
const compare = (actual, expected) => !actual ? "unresolved" : actual === expected ? "matched" : "diverged";

function settled(records, date, campaignId) {
  const sameDay = records.filter(r => r?.date === date && r.settled !== false && r.rejected !== true &&
    r.accepted !== false && (campaignId === undefined || r.campaignId === undefined || r.campaignId === campaignId));
  return sameDay.length === 1 && !sameDay[0].ambiguous ? sameDay[0] : null;
}

function office(record, mayId) {
  const unknown = { status: "unresolved" };
  if (!record?.world) return unknown;
  const uk = getPoliticalProfile(record.world, "United Kingdom");
  const raw = uk?.government?.headOfGovernment;
  const holder = normalizeOfficeholder(raw);
  if (!holder || raw?.ambiguous === true) return unknown;
  const byId = validId(mayId) && holder.id;
  // normalizeOfficeholder may use an ID as the name. Never print a raw ID.
  if (typeof holder !== "string" && (!raw.name || holder.name === holder.id)) {
    return byId && holder.id === mayId ? { status: "matched", current: "Theresa May" } : unknown;
  }
  const name = typeof holder === "string" ? holder : holder.name;
  if (!validId(name) || name.length > 160) return unknown;
  return { status: byId ? compare(holder.id, mayId) : compare(name.toLowerCase(), "theresa may"), current: name };
}

// Private card projection only. The compact checkpoint log below never retains names.
export function julyOpportunity({ ukRecords = [], mayId, campaignId }, asOf) {
  if (gameDateDayNumber(asOf) < gameDateDayNumber(succession)) return null;
  const result = office(settled(ukRecords, succession, campaignId), mayId);
  return {
    trigger: "history.checkpointSettled", date: succession, checkpointId: "ukJuly2016", campaignId,
    facts: { checkpoint: "ukJuly2016", remembered: "Theresa May", ...result },
  };
}

// records contains at most one settled snapshot per checkpoint. A later world
// cannot fill a gap. Pass the campaign's trusted May ID if the scenario has one.
export function ukCheckpoints({ from, to, records = [], mayId, campaignId }) {
  const { start, end } = windowDays(from, to);
  const checks = [];
  for (const date of [referendum, succession]) {
    const day = gameDateDayNumber(date);
    if (day <= start || day > end) continue;
    const record = settled(records, date, campaignId);
    const vote = record?.referendumResult;
    const status = date === referendum
      ? compare(["leave", "remain"].includes(vote) ? vote : null, "leave")
      : office(record, mayId).status;
    checks.push({
      date, checkpointId: date === referendum ? "uk.referendum" : "uk.succession",
      audience: "private", status,
    });
  }
  return checks;
}
