/*! Open Historia — in a prison: what the guards do and see, and his cell, on the screen © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// For doings/CityWalk.jsx. What he has before him and what an escape costs is written in the save by runtime/space/age/prison.js.
import React, { useState } from "react";
import { cantStop, stoppedOf } from "../../../../runtime/space/age/stopped.js";
import { heldOn } from "../../../../runtime/space/age/held.js";
import { longSaid } from "../../../../runtime/space/age/prison.js";
import { ruleNumber } from "../../../../runtime/rules/numbers.js";
import { pressSpaceTime } from "../../spaceTimePress.js";
import "../law/law.css";

/** What the screen says of the guards just now, for React: it changes seldom. */
export const keepNow = (keep) => ({ alarm: keep.alarm, over: keep.over, inside: keep.inside, seen: keep.inside && (keep.sure > 0 || keep.seen), rang: keep.rang, /** (Any guard, also on the walk: then he doesn't go through the hatch.) */ seen_: keep.seen });

export function KeepScreen({ now, armed }) {
  if (!now) return null; const { alarm, over, inside, seen, rang } = now;
  return <div className="oh-law-top">
    {alarm ? <p className="oh-law-warn" role="alert"><b>They have seen you.</b><span>{over ? "They have you." : "Every door is shut, and they are coming."}</span></p> : inside && <div className="oh-law oh-keep" role="status" data-seen={seen || undefined}><b>{seen ? "A guard looks your way" : "Nobody sees you"}</b><span>{seen ? "Get behind something." : "Whoever runs is heard close by."}</span>{armed && <span>You have your weapons. You can draw them again once you are out.</span>}</div>}
    {rang && !alarm && <div className="oh-law oh-keep" role="status"><b>{rang === "goes" ? "A bell. The guards behind the hatch go off." : "A bell. Other guards come."}</b></div>}
  </div>;
}

const WAITS = [["A day", 1], ["A month", 30], ["A year", 365]];
/** His cell: how long he has, and how he lets it pass. `onWait(days)`. */
export function Cell({ world, when, busy, onWait }) {
  const held = heldOn(world, when.date), [sure, setSure] = useState(false), [error, setError] = useState(""), [stops, setStops] = useState(false); if (!held) return null; const change = ruleNumber(world, "city-change-every");
  const stop = async () => { setStops(true); const problem = await pressSpaceTime({ what: "stop", from: "space" }).catch((caught) => String(caught?.message || caught)); setStops(false); setError(problem || ""); };
  return <><p><b>{`You have ${longSaid(held.days)} left to serve.`}</b></p><p>{`Time passes only when you say so. Your companies, your people and your orders on Earth go on as they always do.`}</p>
    <article className="oh-city-deal"><h3>Wait in your cell</h3><div className="oh-city-hues" role="group" aria-label="How long">{WAITS.filter(([, days]) => days < held.days).map(([name, days]) => <button type="button" key={days} disabled={busy} onClick={() => onWait(days)}>{name}</button>)}<button type="button" disabled={busy} aria-pressed={sure} onClick={() => (sure ? onWait(held.days) : setSure(true))}>{sure ? `Yes, all ${longSaid(held.days)}` : "Serve it all"}</button></div>
      {!cantStop(world, when.date) && <><p>Or stop the Earth, and only space moves on.</p><button type="button" className="oh-space-go" disabled={busy || stops} onClick={() => void stop()}>Stop the Earth</button></>}{stoppedOf(world) && <p>The Earth is stopped. Only space moves on.</p>}{error && <p role="alert">{error}</p>}</article>
    <article className="oh-city-deal"><h3>Or get out</h3><p>{`At the western end of the walk, beside the great door, is a low hatch. It leads past the pumps and over a covered way to the lift. Guards walk there, and about every ${Math.round(change / 60) === 1 ? "minute" : `${Math.max(2, Math.round(change / 60))} minutes`} a bell rings and they change. You see them come out through the great door.`}</p></article></>;
}
