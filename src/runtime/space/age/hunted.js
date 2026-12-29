/*! Open Historia — a ship somebody pays to have brought down, and the fight it gives © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// jobs.js says who pays and which ship it is (age.vessels). Once he has found it (Game/Space/fly/jobs) it turns on him, with a few small ships beside it, and that is a battle like any other: here is
// what it is fought by, and what comes of it. The battle's row names the ship that went down (`downed: [{ …, vessel }]`), and jobs.js pays by that. Left half way, or lost, the job is still his.
//
// How many are with it: rules/numbers.js SPACE_BATTLES "b-hunted". Nothing is told to the AI. Pure.
import { ruleNumber } from "../../rules/numbers.js";
import { KINDS } from "../battleKinds.js";
import { fleetNamed, whereIs } from "./aloft.js";
import { forceOf, starAt, withBattle } from "./battles.js";
import { otherBy } from "./others.js";
import { jobGoal, placeCalled, ROAD_PIRATES, vesselBy, withJobsPaid } from "./jobs.js";
import { partyOf, partyRead, YOU } from "./parties.js";
import { warshipsAt } from "./raids.js";
import { told, withAge } from "./record.js";

const robs = (world, party) => party === ROAD_PIRATES || otherBy(world, partyRead(party)?.id)?.kind === "band";
/** The battle a hunt of his comes to, as withBattle takes it, or null where its ship isn't there. His warships over the same world fight beside him. */
export const huntOf = (world, job, date) => {
  const vessel = vesselBy(world, job.goal.target), { world: place } = jobGoal(world, job, date); if (job.goal.do !== "down" || !vessel || !place) return null;
  const star = starAt(place), kind = KINDS[vessel.kind] ? vessel.kind : "gunboat", small = robs(world, vessel.party) ? "raider" : "fighter", many = Math.round(ruleNumber(world, "b-hunted")), ships = { [kind]: 1 };
  if (many > 0) ships[small] = (ships[small] || 0) + many;
  const fleets = warshipsAt(world, star, date).filter((one) => fleetNamed(world, one.id) && whereIs(one, date).from === place), name = vessel.party === ROAD_PIRATES ? "Pirates" : partyOf(world, vessel.party)?.name || "Pirates";
  return { what: "job", id: job.id, key: "hunt", kind: "hunt", vessel: vessel.id, star, place, at: placeCalled(world, job.at, date), by: "", fleets: fleets.map(({ id }) => id), sides: [{ party: YOU, name: fleets.map((one) => one.name).join(", "), mends: true, ...forceOf(world, fleets, date, { beside: true }) }, { party: vessel.party, name, ships, lead: kind, guns: 1, shield: 1 }] };
};
/** It has ended: { world, row, battle, wakes, won, pay }, as bands.js withFought gives it, and `pay`: what the job brought. */
export const withHunted = (world, player, { job, fight, result, ship }, date) => {
  const done = withBattle(world, player, { fight, result, ship }, date), paid = withJobsPaid(done.world, player, date), down = paid.rows.some(({ id }) => id === job.id);
  const says = down ? `You brought down the ship you were paid for, near ${fight.at}` : `The ship you were paid for got the better of you, near ${fight.at}. The job is still yours`, row = { on: date, what: "battle", id: done.row.id, place: fight.place, says };
  return { world: withAge(paid.world, (age) => told(age, row)), row, battle: done.row, wakes: done.wakes, won: result.won === YOU, pay: down ? paid.money : 0 };
};
