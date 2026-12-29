/*! Open Historia — a battle of the great peoples with somebody of the Earth in it © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// Where two of their fleets have met at a star, there are some days before they fight (powerWars.js). Whoever is there in a ship of their own by then can fight it beside either side, flown like any
// other battle (Game/Space/fly/battle). What it comes to is what happens: the ships that go down are gone from their houses, and the war goes on from there. Left alone it is fought without them.
// Both sides remember it. The numbers: rules/numbers.js "o-far-beside", "o-far-against", "o-far-both". Nothing is told to the AI. Pure.
import { ruleNumber } from "../../rules/numbers.js";
import { ledByHim, starAt, withBattle } from "./battles.js";
import { hasMet, withMark } from "./others.js";
import { fliesRound, flownShip } from "./pilot.js";
import { partyOfPower, starName } from "./powerWars.js";
import { fightsOpen, POWER_ROWS, withPowerFight, withPowers } from "./powers.js";
import { told, withAge } from "./record.js";

const named = (world, id, date) => (hasMet(world, id, date) ? { name: POWER_ROWS[id].name, in: POWER_ROWS[id].in } : { name: "A people you haven't met", in: "a people you haven't met" });
/** The battles to be fought where he is, one for each side he could take: [fight], as withBattle takes it, with `beside`: whose side, and `by`: the day they fight without him. */
export const joinsHere = (world, date) => {
  const place = flownShip(world) ? fliesRound(world, date) : ""; if (!place || place === "earth") return []; const star = starAt(place), led = ledByHim(world);
  return fightsOpen(world, date).filter((one) => one.star === star).flatMap(({ war, sides, by }) => [0, 1].map((n) => {
    const id = [war.by, war.on].find((each) => partyOfPower(each) === sides[n].party), other = id === war.by ? war.on : war.by, us = named(world, id, date), them = named(world, other, date);
    return { what: "war", id: war.id, key: "powers", kind: "beside", beside: id, against: other, besideIn: us.in, againstIn: them.in, star, place, at: starName(star), by, fleets: [], sides: [{ ...sides[n], ...(led > 1 ? { guns: (sides[n].guns || 1) * led } : {}), name: us.name }, { ...sides[1 - n], name: them.name }] };
  }));
};
/** It has ended: { world, row, battle, wakes, won }, as bands.js withFought gives it. */
export const withJoined = (world, player, { fight, result, ship }, date) => {
  const won = result.won === fight.sides[0].party, done = withBattle(withPowers(world, date), player, { fight, result, ship }, date), fought = withPowerFight(done.world, fight, { ...result, won: fight.sides[won ? 0 : 1].party }, date), n = (id) => ruleNumber(world, `o-far-${id}`);
  let next = fought.world; for (const [id, kind, worth] of [[fight.beside, "beside", n("beside")], [fight.against, "fought", -n("against")]]) if (worth && n("both") && hasMet(next, id, date)) next = withMark(next, id, kind, worth, date, Math.round(n("both") * 12));
  const row = { on: date, what: "powers", id: done.row.id, place: fight.place, says: `You fought beside ${fight.besideIn} against ${fight.againstIn} at ${fight.at}, and ${won ? "won" : "lost"}` };
  return { world: withAge(next, (age) => told(age, row)), row, battle: done.row, wakes: done.wakes, won };
};
