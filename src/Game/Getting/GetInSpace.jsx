/*! Open Historia — getting to a place on the map of space © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// At the top of the card of any world, land, base or city there (Space/SpaceMap.jsx). Going is space/age/him.js's, flying age/pilot.js's and walking Space/walk/'s: this only offers them.
import React, { useState } from "react";
import { fliesRound } from "../../runtime/space/age/pilot.js";
import { himOn } from "../../runtime/space/age/him.js";
import { stoppedOf } from "../../runtime/space/age/stopped.js";
import { waysTo } from "./pickedOn.js";
import { GoYourself } from "../Space/Him.jsx";
import { daySaid } from "../Space/spaceView.js";
import { GetRow } from "./GetRow.jsx";

export function GetInSpace({ world, at, when, said, map, go }) {
  const { date } = when, [open, setOpen] = useState(false);
  if (!at.place || at.level > 1) return null;
  const its = waysTo(world, at, date), earth = at.place === "orbit"; if (earth && !its.fly) return null;
  const line = its.here ? ["You are here", ""] : its.on ? [its.him === "coming" ? "On your way home, there on" : "On your way, there on", daySaid(its.on)] : its.by ? [its.by === date ? "You would be there" : "You would be there on", its.by === date ? "Today" : daySaid(its.by), its.by === date] : null;
  const ways = [its.go && { key: "go", label: "Go there", open, press: () => setOpen(!open) }, its.walk && { key: "walk", label: "Walk here", press: () => map.walk(its.walk) }, its.fly && { key: "fly", label: earth ? "Fly home" : "Fly there", press: () => map.fly(its.fly) }].filter(Boolean);
  if (!line && !ways.length && !its.problem) return null;
  // (What flying does to the Earth, before he presses it.)
  const out = Boolean(stoppedOf(world) || himOn(world, date)), under = !its.fly || its.fly.place === fliesRound(world, date) ? "" : earth ? (out ? "Flying home, the Earth catches up with everything it missed, in one skip." : "") : out ? "Flying, only space moves on. The Earth is stopped till you go home." : "Flying, the Earth stops as you leave it, and catches up when you come home.";
  return <GetRow line={line} problem={its.problem} ways={ways} under={open ? "" : under} busy={said.busy} error={open ? "" : said.error}>
    {its.ship && <button type="button" className="oh-win-quiet" onClick={() => go({ page: "fleets", pick: "yard" })}>Build a ship</button>}
    {open && its.go && <GoYourself begun place={at.place} first={its.go} {...{ world, when, said, go }} onEnd={() => setOpen(false)} />}
  </GetRow>;
}
