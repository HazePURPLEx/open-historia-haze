/*! Open Historia — the Liss' watch over their ring, on the screen of the flight © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// For Flight.jsx. What the watch does is patrol.js and watch.js, what comes of it age/defences.js; here is what he reads, what he can answer, and what is written down.
import React, { useCallback, useEffect, useRef, useState } from "react";
import { getRuntimeValue } from "../../../../runtime/runtimeStore.js";
import { creditsWhole } from "../../../../runtime/space/coins.js";
import { attackOf, defenceAt, watchRules, withAnswerPaid, withHeld, withSlipped } from "../../../../runtime/space/age/defences.js";
import { fliesRound } from "../../../../runtime/space/age/pilot.js";
import { fightBy } from "./theirs.js";

const today = () => { const game = getRuntimeValue("game"), world = getRuntimeValue("world"), date = String(game?.gameDate ?? "").slice(0, 10), place = world ? fliesRound(world, date) : ""; return { world, date, place, at: place ? defenceAt(world, place, date) : null }; };
// `said`: useSpaceSaid; `player`; `fly()`: the flight; `talk(words)`: a line on the screen; `onFight(fight)`: into a battle; `onDock(party)`: his ship is brought to their dock.
// Gives `look()`: what they have against him is read anew; `told(guard)`: what the flight says of it with every picture; `press(code)`: a key was meant for it; `barred()`: why he can't land there, or ""; `goes()`: he leaves by another way than flying; `view`.
export const useWatch = ({ said, player, fly, talk, onFight, onDock }) => {
  const [now, setNow] = useState(null), latest = useRef({}); useEffect(() => { latest.current = { said, player, fly, talk, onFight, onDock }; });
  const wrote = useCallback(async (does) => { let came = null, kept = false; await latest.current.said.write((world) => (came = does(world, today().date)), () => { kept = true; }, { stay: true }); return kept && came && !came.problem ? came : { problem: came?.problem || "This couldn't be written down, so it hasn't happened." }; }, []);
  const fights = useCallback(() => {
    const { fly: its, onFight: into, talk: says } = latest.current, { world, date, place, at } = today(), flight = its(); if (!at || !flight?.patrol) return; const [ball] = flight.state.balls, near = flight.state.at.clone().sub(ball.at).toArray(), { cannons, seas } = fightBy(near, ball.r), one = attackOf(world, at, { place, date, cannons, seas });
    if (!Object.keys(one.sides[1].ships).length && !one.defends.shield) { flight.patrol.watch.rest(); says("They have nothing left to send against you"); return; } into({ ...one, near });
  }, []);
  const tell = useCallback((what) => {
    const { talk: says, player: he, onDock: docks } = latest.current, { at } = today(), why = latest.current.fly()?.patrol?.watch.why; if (!at) return;
    if (what === "called") says(""); else if (what === "wall") says(`Their shield stands. Nobody comes through it while ${at.name.replace(/^The /, "the ")} are at war with you`); else if (what === "left") says("You are far enough from their ring. They let you go"); else if (what === "patrol") says("Their patrol comes out of the gate for you"); else if (what === "attack") says(why === "war" ? "" : "You have hit something of theirs"); else if (what === "fight") fights();
    else if (what === "held") void wrote((world, date) => withHeld(world, he, at.people, why, { date })).then((came) => { says(came.problem || came.says); if (!came.problem) docks(at.party); });
    else if (what === "away") void wrote((world, date) => withSlipped(world, at.people, why, { date })).then((came) => says(came.problem || came.says));
  }, [fights, wrote]);
  const look = useCallback(() => { const flight = latest.current.fly?.(), { world, at } = today(); if (flight) flight.guarded = at ? { rules: watchRules(world), at, tell } : null; }, [tell]);
  const told = useCallback((guard) => setNow((had) => (JSON.stringify(had) === JSON.stringify(guard || null) ? had : guard || null)), []);
  const pays = useCallback(async () => { const { at } = today(), { player: he, talk: says } = latest.current; if (!at?.price) return; const came = await wrote((world, date) => withAnswerPaid(world, he, at.people, { date })); if (came.problem) says(came.problem); else { says(`You paid ${creditsWhole(came.paid)}. ${at.name} want nothing more from you`); look(); } }, [look, wrote]);
  const quiet = useCallback(() => { latest.current.fly()?.patrol?.watch.settle(); latest.current.talk("Your weapons are away. They let you go"); }, []);
  const can = now && (now.step === 1 || now.step === 2) ? (now.why === "shot" ? (now.step === 1 ? "quiet" : "") : "pay") : "";
  const press = useCallback((code) => { if (code === "KeyP" && can === "pay") { void pays(); return true; } if (code === "KeyX" && can === "quiet") { quiet(); return true; } return false; }, [can, pays, quiet]);
  // (By the map, down to the ground or into a harbour: whoever a patrol is after has slipped away from it so, and what he owes stays.)
  const goes = useCallback(() => { const its = latest.current.fly?.()?.patrol?.watch; if (!its?.step) return; if (its.step === 2) tell("away"); its.rest(); }, [tell]);
  const barred = useCallback(() => { const { at } = today(); return at && !at.open ? `${at.name} are at war with you, and their shield stands. Break it, or pay the price on your head` : ""; }, []);
  const at = now ? today().at : null, their = at?.name.replace(/^The /, "the "), price = creditsWhole(at?.price || 0);
  const view = !now || !at ? null : <div className="oh-flight-foes oh-flight-watch" data-step={now.step}>
    {now.step === 1 && <><b>{`${at.name} call you`}</b><p>{now.why === "wanted" ? `There are ${price} on your head with them. Pay it or leave their ring, or their patrol comes for you.` : now.why === "war" ? "You are at war with them. Leave their ring, or all they have comes for you. Paying the price on your head ends the war." : "You fired a weapon by their ring. Put your weapons away or leave, or their patrol comes for you."}</p><p role="timer" className="oh-flight-left">{Number.isFinite(now.left) ? `${now.left} s` : ""}</p></>}
    {now.step === 2 && <><b>{now.held ? "Their light holds your ship" : `The patrol of ${their} is after you`}</b><p>{now.held ? "Held a few seconds longer, they bring you in. Fly away from it at full speed." : "Far enough from the ring and from them, you have got away."}</p></>}
    {now.step === 3 && <b>Their cannons open, and their shield goes up</b>}
    {can === "pay" && <button type="button" onClick={() => void pays()}>{`Pay ${price}`} <kbd>P</kbd></button>}{can === "quiet" && <button type="button" onClick={quiet}>Put your weapons away <kbd>X</kbd></button>}
  </div>;
  return { look, told, press, barred, goes, view };
};
