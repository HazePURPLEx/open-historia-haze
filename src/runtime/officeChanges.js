/*! Open Historia — who now holds an office, as the skip writes it © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// The politics stage of the engine rework (HazePURPLEx, 2026-12-20: "the political system is trash"). A change of who
// holds an office was written as a Political World operation whose arguments are one opaque JSON string (argsJson),
// so the answer's format could not tell the AI the allowed values. It guessed natural ones and every guess was
// refused: "office must be headOfState or headOfGovernment" five times for Cameron's death, and May's government as
// { "primeMinister": "Theresa May" }, emptied and refused (the owner's 6.5 game's log, 2026-12-20).
//
// officeChanges are written in the answer one line each, "country~office~name~party~died" (compact, as the answer's other
// ledgers are, so every skip's format still fits its ceiling): the country, the office (one of OFFICES, told in the
// levers and read exactly), the person now in it, and for a party leader the party by its name. Here each becomes the record's own operation,
// replace-leader or set-party-leader, before the political checks run, so nothing about it is guessed. A party the
// country's record does not have, by name, alias or id, is not guessed either: it comes back unresolved.
//
// Pure: no IO.

import { getPoliticalProfile, politicalKeyNamed, politicalPartyMatches } from "./politicalActors.js";
import { electionObligationOf } from "./electionSchedule.js";
import { diffGameDays, isCanonicalGameDate } from "./gameDates.js";
import { samePerson } from "./leadersChanged.js";
import { applyPoliticalActorOperation } from "./politicalActorOps.js";

export const OFFICES = Object.freeze(["headOfState", "headOfGovernment", "partyLeader"]);

const clean = (value) => String(value ?? "").replace(/\s+/g, " ").trim();
const list = (value) => (Array.isArray(value) ? value : []);
const pack = (op, polityKey, args) => ({ op, polityKey, argsJson: JSON.stringify(args) });

// An event's officeChanges as written: lines "country~office~name~party~died" (the answer's compact form; `died` where whoever held it
// before has died), or objects { polityKey, office, name, party, died }.
export const readOfficeChanges = (value) => (Array.isArray(value) && value.some((row) => typeof row === "string") ? value.flatMap((row) => (typeof row === "string" ? readOfficeChanges(row) : [row])) : typeof value === "string"
  ? value.split(/\n|;/).map((line) => line.trim()).filter(Boolean).map((line) => {
    const [polityKey, office, name, ...rest] = line.split("~").map(clean), isDied = (part) => part.toLowerCase() === "died";
    return { polityKey, office, name, party: rest.find((part) => !isDied(part)), ...(rest.some(isDied) ? { died: true } : {}) };
  })
  : list(value));

// { ops: [packed operation], unresolved: [{ change, reason }] } for an event's officeChanges, read against `world`.
export const officeChangeOps = (world, changes) => {
  const ops = [];
  const unresolved = [];
  for (const change of readOfficeChanges(changes)) {
    const polityKey = politicalKeyNamed(world, change?.polityKey) || clean(change?.polityKey);
    const office = clean(change?.office);
    const name = clean(change?.name);
    if (!polityKey || !name || !OFFICES.includes(office)) {
      unresolved.push({ change, reason: "needs a country, one of the offices and the name of who now holds it" });
      continue;
    }
    if (office !== "partyLeader") {
      const actor = getPoliticalProfile(world, polityKey);
      const holder = (key) => clean(actor?.government?.[key]?.name ?? actor?.government?.[key]);
      // Where one person held both offices, whoever takes one takes both: "I become President" named a head of state and left
      // Obama the head of government. (Unless the same answer says who has the other.)
      const other = office === "headOfState" ? "headOfGovernment" : "headOfState";
      const both = samePerson(holder(office), holder(other)) && !readOfficeChanges(changes).some((one) => one !== change && (politicalKeyNamed(world, one?.polityKey) || clean(one?.polityKey)) === polityKey && clean(one?.office) === other);
      // And the office keeps what it is called.
      const title = samePerson(clean(actor?.leader?.name ?? actor?.leader), holder(office)) ? clean(actor?.leader?.title) : "";
      const leader = { name, ...(title ? { title } : {}) }, died = change?.died === true ? { died: true } : {};
      if (both) ops.push(pack("replace-leader", polityKey, { office: other, leader }));
      ops.push(pack("replace-leader", polityKey, { office, leader, ...died }));
      continue;
    }
    const party = politicalPartyMatches(getPoliticalProfile(world, polityKey), clean(change?.party))[0];
    if (!party) {
      unresolved.push({ change, reason: `no party "${clean(change?.party)}" in ${polityKey}'s record` });
      continue;
    }
    ops.push(pack("set-party-leader", polityKey, { partyId: party.id, leader: { name } }));
  }
  return { ops, unresolved };
};

// The same, on every event of an answer in place: each event's officeChanges join its politicalActorOps and are taken
// off it. Returns the unresolved, each with its event's title.
export const withOfficeChanges = (world, events) => {
  const unresolved = [];
  for (const event of list(events)) {
    const impacts = event?.impacts;
    if (!impacts || impacts.officeChanges === undefined) continue;
    const { ops, unresolved: left } = officeChangeOps(world, impacts.officeChanges);
    if (ops.length) impacts.politicalActorOps = [...list(impacts.politicalActorOps), ...ops];
    delete impacts.officeChanges;
    for (const row of left) unresolved.push({ ...row, title: clean(event?.title) });
  }
  return unresolved;
};

// One change recorded by hand (GameUI/recordOfficeChange.jsx), applied to a copy of `world`: { world, error }. The
// world given is untouched; on an error it comes back as it was.
export const recordOfficeChange = (world, change) => {
  const { ops, unresolved } = officeChangeOps(world, [change]);
  if (unresolved.length) return { world, error: `It ${unresolved[0].reason}.` };
  const next = { ...world, politicalActors: { ...world.politicalActors, byPolity: { ...world.politicalActors?.byPolity } } };
  for (const packed of ops) {
    const outcome = applyPoliticalActorOperation(next, { ...JSON.parse(packed.argsJson), op: packed.op, polityKey: packed.polityKey });
    if (!outcome.applied) return { world, error: outcome.error || "The record refused it." };
  }
  return { world: next, error: "" };
};

// The office the form by hand opens on: the one the country's record has a vote for about `date` (Portugal's president, not its prime minister:
// BUGS.md B-122), else its head of government.
const VOTE_NEAR_DAYS = 62;
export const officeVotedOn = (world, polityKey, date = "") => {
  const due = electionObligationOf(getPoliticalProfile(world, clean(polityKey))?.government);
  const near = due && isCanonicalGameDate(date) && diffGameDays(date, due.earliestDate) <= VOTE_NEAR_DAYS;
  return near && due.kind === "head-of-state" ? "headOfState" : "headOfGovernment";
};
