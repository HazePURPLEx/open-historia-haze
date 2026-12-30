/*! Open Historia — getting to a place on the map of space © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// At the top of the card of any world, land, base or city there (Space/SpaceMap.jsx). Going is space/age/him.js's, flying age/pilot.js's and walking Space/walk/'s: this only offers them.
import React, { useState } from "react";
import { fliesRound } from "../../runtime/space/age/pilot.js";
import { stoppedOf } from "../../runtime/space/age/stopped.js";
import { spotSaid, withHimHome } from "../../runtime/space/age/him.js";
import { shipWithHim } from "../../runtime/space/age/shipStays.js";
import { EARTH, teleportTo, withTeleport } from "../../runtime/space/age/teleport.js";
import { pickedOn, waysTo } from "./pickedOn.js";
import { GoYourself, TeleportThere } from "../Space/Him.jsx";
import { pressSpaceTime } from "../Space/spaceTimePress.js";
import { daySaid, shipSaid } from "../Space/spaceView.js";
import { toGo } from "../../runtime/space/age/toGo.js";
import { GetRow } from "./GetRow.jsx";
import { GoSteps } from "./GoSteps.jsx";

// `own`: his own ship can be flown from here as well, where it is there already. (On the small card. The full one has it with the ship itself, Space/YourShip.jsx.)
export function GetInSpace({ world, player, at, when, said, map, go, own = false }) {
  const { date } = when, [open, setOpen] = useState(false), [jumps, setJumps] = useState(false), [wrong, setWrong] = useState("");
  if (!at.place || at.level > 1) return null;
  const its = waysTo(world, at, date, { seat: map.seat }), earth = at.place === "orbit", mine = own && its.mine, spot = pickedOn(world, at, date), beam = its.here ? "" : teleportTo(world, spot.place, date, { to: spot.to, player }), home = beam === EARTH; if (earth && !its.fly && !mine && !beam) return null;
  // (With the Earth stopped it catches up then, as by any way home.)
  const goHome = async () => { let done = false; await said.write((was) => withTeleport(was, { to: EARTH }, when, player), () => { done = true; map.leave(); }); if (done && stoppedOf(world)) setWrong(await pressSpaceTime({ what: "here", from: "space" }).catch((caught) => String(caught?.message || caught)) || ""); };
  const line = earth && !its.fly ? null : its.here ? ["You are here", ""] : its.on ? [its.him === "coming" ? "On your way home, there on" : "On your way, there on", daySaid(its.on)] : its.by ? [its.by === date ? "You would be there" : "You would be there on", its.by === date ? "Today" : daySaid(its.by), its.by === date] : null;
  // (On his way out he turns round from here too, for the Earth. With the Earth stopped that is the ordinary way home, and it catches up.)
  const turns = its.him === "going", still = turns && stoppedOf(world), turned = turns && !still ? withHimHome(world, when).back : null;
  const turn = async () => { if (still) setWrong(await pressSpaceTime({ what: "home", from: "space" }).catch((caught) => String(caught?.message || caught)) || ""); else void said.write((was) => withHimHome(was, when)); };
  const ways = [turns && { key: "turn", label: "Turn back", press: () => void turn() }, its.go && { key: "go", label: "Go there", open, press: () => { setJumps(false); setOpen(!open); } }, its.walk && { key: "walk", label: "Walk here", press: () => map.walk(its.walk) }, its.fly && { key: "fly", label: earth ? "Fly home" : "Fly there", press: () => map.fly(its.fly) }, mine && { key: "fly", label: "Fly", press: () => map.fly() }, beam && { key: "beam", label: home ? "Teleport home" : "Teleport there", open: home ? undefined : jumps, press: () => { said.clear(); setOpen(false); if (home) void goHome(); else setJumps(!jumps); } }].filter(Boolean);
  if (!line && !ways.length && !its.problem) return null;
  // (Without a ship the small card says all it takes, one step under the other.)
  const steps = own && its.ship ? toGo(world, player, at.place, date) : null;
  // (What flying does to the Earth, before he presses it.)
  const left = !turns && beam && !shipWithHim(world, date), under = still ? "The Earth catches up with everything it missed, in one skip." : turned ? `Turn back, and you are home on ${daySaid(turned.due)}.` : left ? shipSaid(world, date) : home && stoppedOf(world) ? "The Earth catches up with everything it missed, in one skip." : !its.fly || its.fly.place === fliesRound(world, date) ? "" : !stoppedOf(world) ? "Time goes by on the way, here and on the Earth." : earth ? "The Earth catches up with everything it missed, in one skip." : "Only space moves on. The Earth is stopped till you go home.";
  return <GetRow line={line} problem={steps ? "" : its.problem} ways={ways} under={open || jumps ? "" : under} busy={said.busy} error={open || jumps ? "" : said.error || wrong}>
    {steps && <GoSteps {...{ steps, when, said, go }} />}
    {its.ship && !steps && <button type="button" className="oh-win-quiet" onClick={() => go({ page: "fleets", pick: "yard" })}>Build a ship</button>}
    {open && its.go && <GoYourself begun place={at.place} first={its.go} {...{ world, when, said, go }} onEnd={() => setOpen(false)} />}
    {jumps && beam && !home && <TeleportThere to={beam} name={spotSaid(world, beam, date)} {...{ world, player, when, said }} onEnd={() => setJumps(false)} onGone={map.leave} />}
  </GetRow>;
}
