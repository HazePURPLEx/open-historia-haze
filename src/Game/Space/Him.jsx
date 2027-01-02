/*! Open Historia — he himself in space, on the screens: going, who comes, staying and coming home © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// Every day it says is the day it will be: what he picks is tried on a copy first (runtime/space/age/him.js). Each press has its Undo.
import React, { useState } from "react";
import { himOn, spotsOn, wayFor, whoCanCome, withHim, withHimHome, withHisStay } from "../../runtime/space/age/him.js";
import { personOf } from "../../runtime/space/age/people.js";
import { ageOf } from "../../runtime/space/age/record.js";
import { diffGameDays } from "../../runtime/gameDates.js";
import { shipStays, shipWithHim } from "../../runtime/space/age/shipStays.js";
import { stoppedOf } from "../../runtime/space/age/stopped.js";
import { withTeleport } from "../../runtime/space/age/teleport.js";
import { worldOf } from "../../runtime/space/age/whereHe.js";
import { Stay } from "../Getting/GetRow.jsx";
import "../GameUI/window/openSpot.js";
import { goTo } from "../GameUI/window/trail.js";
import { shutSpace } from "./openSpace.js";
import { EarthStopped } from "./SpaceTime.jsx";
import { isLongWay } from "./send/longWay.js";
import { daySaid, shipSaid, spanSaid } from "./spaceView.js";

// Who comes: those he has picked, and everybody else he could ask.
function Along({ world, date, picked, onChange, busy = false }) {
  const all = whoCanCome(world, date), left = all.filter((one) => !picked.includes(one.id));
  if (!all.length) return null;
  return <>
    <label className="oh-space-line"><span>With you</span><select value="" disabled={busy} onChange={(event) => { if (event.target.value) onChange([...picked, event.target.value]); }}><option value="">{picked.length ? "Somebody else too" : "Nobody yet"}</option>{left.map((one) => <option key={one.id} value={one.id} data-no-translate="">{one.name}</option>)}</select></label>
    {picked.length > 0 && <div className="oh-him-along">{picked.map((id) => <button type="button" key={id} disabled={busy} aria-label={`Leave ${personOf(world, id)?.name || ""} at home`} onClick={() => onChange(picked.filter((one) => one !== id))}><span data-no-translate="">{personOf(world, id)?.name}</span><i aria-hidden="true">×</i></button>)}</div>}
  </>;
}

// Going himself: to one of the places on a world (`place`; `first`: the one he is looking at), or aboard his flagship (`to`).
// `begun`: what to choose is open already, by "Go there" on the card (Getting/GetInSpace.jsx), and `onEnd` shuts it again.
export function GoYourself({ place = "", first = "", to = "", begun = false, onEnd = null, world, when, said, go = null }) {
  const { date } = when, now = himOn(world, date), spots = to ? [{ key: to }] : spotsOn(world, place, date), [open, setOpen] = useState(begun), [spot, setSpot] = useState(first), [along, setAlong] = useState(null), [stay, setStay] = useState("7");
  const key = spots.some((one) => one.key === spot) ? spot : spots.find((one) => one.key !== now?.at)?.key, with_him = along || (now ? now.with.map((one) => one.id) : []), way = key ? wayFor(world, key, date) : null;
  if (!key || ["going", "coming"].includes(now?.state) || (now?.at === key && now.state !== "waiting")) return null;
  const tried = open && way && !way.problem ? withHim(world, { to: key, along: with_him, stay }, when) : null, goes = tried && himOn(tried.world, date);
  // (On that very world already, all there is to choose is another place on it.)
  const here = !to && Boolean(now?.at) && worldOf(world, now.at, date) === place, small = to ? "Your flagship" : here ? "Somewhere else here" : "Go yourself";
  if (!open || way.problem) return <article><small>{small}</small><p>{way.problem || (to ? "Live aboard it, with whoever you like, wherever it goes." : here ? "There is another place to go to on this world." : "Take whoever you like with you. Your plans, dates and calls go on where you are.")}</p>{!way.problem && !to && !now && !stoppedOf(world) && <p className="oh-space-under">Up there you can stop the Earth, and play on in space alone for as long as you like.</p>}{way.ship && go && <button type="button" className="oh-space-go" data-quiet="" onClick={() => go({ page: "fleets", pick: "yard" })}>Build a ship</button>}{!way.problem && <button type="button" className="oh-space-go" onClick={() => { said.clear(); setOpen(true); }}>{to ? "Go aboard" : here ? "Choose where" : "Go there yourself"}</button>}</article>;
  const shut = () => { setOpen(false); onEnd?.(); }, lasts = Math.max(0, diffGameDays(date, way.arrives) || 0), long = isLongWay(lasts);
  return <article>
    {!begun && <small>{small}</small>}
    {spots.length > 1 && <label className="oh-space-line"><span>Where</span><select value={key} onChange={(event) => setSpot(event.target.value)}>{spots.filter((one) => one.key !== now?.at).map((one) => <option key={one.key} value={one.key} data-no-translate="">{one.name}</option>)}</select></label>}
    <Along world={world} date={date} picked={with_him} onChange={setAlong} />
    <Stay value={stay} onChange={setStay} />
    {way.leaves > date && <div className="oh-space-line"><span>Leaves on</span><b data-no-translate="">{daySaid(way.leaves)}</b></div>}
    <div className="oh-space-line"><span>{to ? "Aboard" : "You are there"}</span><b data-no-translate="">{way.arrives === date ? "Today" : daySaid(way.arrives)}</b></div>
    {goes?.back && <div className="oh-space-line"><span>Home again on</span><b data-no-translate="">{daySaid(goes.back.due)}</b></div>}
    {!now && way.arrives !== date && <p className="oh-space-under">You go yourself, so you are away from home on those days, and your plans say so. To stay at home, send a ship instead.</p>}
    {!shipWithHim(world, date) && shipStays(world).place !== place && <p className="oh-space-under"><span>{shipSaid(world, date)}</span> It doesn't come with you. Once you are there, you can't fly without it.</p>}
    {tried?.problem && <p className="oh-space-under">{tried.problem}</p>}
    <button type="button" className="oh-space-go" disabled={said.busy || Boolean(tried?.problem)} onClick={() => void said.write((was) => withHim(was, { to: key, along: with_him, stay }, when), shut)}>{to ? "Go aboard" : long ? <><span>Go</span>, <span>{`${spanSaid(lasts)} on the way`}</span></> : "Go"}</button>
    <button type="button" className="oh-win-quiet" onClick={shut}>Not now</button>
    {said.error && <p role="alert" className="oh-space-no">{said.error}</p>}
  </article>;
}

// Being there at once, by a power (runtime/space/age/teleport.js), with whoever he picks: opened by "Teleport there" (Getting/GetInSpace.jsx). `onGone`: he is there.
export function TeleportThere({ to, name, world, player, when, said, onEnd, onGone }) {
  const { date } = when, now = himOn(world, date), [along, setAlong] = useState(() => (now ? now.with.map((one) => one.id) : []));
  return <article>
    <Along world={world} date={date} picked={along} onChange={setAlong} />
    <button type="button" className="oh-space-go" disabled={said.busy} onClick={() => void said.write((was) => withTeleport(was, { to, along }, when, player), () => { onEnd(); onGone(); })}>Teleport to <span data-no-translate="">{name}</span></button>
    <button type="button" className="oh-win-quiet" onClick={onEnd}>Not now</button>
    {said.error && <p role="alert" className="oh-space-no">{said.error}</p>}
  </article>;
}

// (With the Earth stopped, the way home stands with the other presses of it: SpaceTime.jsx.)
// Where he is, on the first card and on the page of the place itself: how long, who is with him, and the way home.
export function WhereYouAre({ world, when, said, only = null }) {
  const { date } = when, now = himOn(world, date), [more, setMore] = useState(false);
  if (!now || (only !== null && now.at !== only)) return null;
  const home = now.state === "coming" || (now.state !== "waiting" && stoppedOf(world)) ? null : withHimHome(world, when), stays = now.lives ? "lives" : now.back ? "" : "open", aboard = now.at === "flagship";
  const says = { waiting: now.from ? `You are at ${now.where}` : `You go to ${now.to}`, going: `On your way to ${now.to}`, there: now.lives ? (aboard ? `You live aboard ${now.where}` : `You live at ${now.where}`) : aboard ? `You are aboard ${now.where}` : `You are at ${now.where}`, coming: "On your way home" }[now.state];
  return <article>
    <small>You</small>
    <h3 data-no-translate="">{says}</h3>
    {now.state === "waiting" && <div className="oh-space-line"><span>Leaves on</span><b data-no-translate="">{daySaid(now.left)}</b></div>}
    {["waiting", "going"].includes(now.state) && <div className="oh-space-line"><span>There on</span><b data-no-translate="">{daySaid(now.due)}</b></div>}
    {now.back && <div className="oh-space-line"><span>Home on</span><b data-no-translate="">{daySaid(now.back.due)}</b></div>}
    {now.with.length > 0 && !more && <div className="oh-space-line"><span>With you</span><b data-no-translate="">{now.with.map((one) => one.name).join(", ")}</b></div>}
    <button type="button" className="oh-win-quiet" onClick={() => { shutSpace(); goTo({ screen: "plan", tab: "week" }); }}>See these days in your plans</button>
    {home && <button type="button" className="oh-space-go" disabled={said.busy} onClick={() => void said.write((was) => withHimHome(was, when), () => setMore(false))}>{now.state === "waiting" ? "Call it off" : now.state === "going" ? "Turn round" : "Come home"}{home.back && home.back.due > date && now.state !== "waiting" ? `, there on ${daySaid(home.back.due)}` : ""}</button>}
    {now.state !== "coming" && <button type="button" className="oh-win-quiet" aria-expanded={more} onClick={() => setMore(!more)}>Who is with you, and how long you stay</button>}
    {more && now.state !== "coming" && <>
      <Along world={world} date={date} picked={now.with.map((one) => one.id)} busy={said.busy} onChange={(along) => void said.write((was) => withHisStay(was, { along }, when))} />
      <Stay value={stays} busy={said.busy} onChange={(stay) => void said.write((was) => withHisStay(was, { stay }, when))} />
    </>}
    {said.error && <p role="alert" className="oh-space-no">{said.error}</p>}
  </article>;
}
// For a world round another star: where he is, while he is on it.
export const YouThere = ({ place, world, when, said }) => <>
  {worldOf(world, ageOf(world).him?.at, when.date) === place && <><WhereYouAre world={world} when={when} said={said} /><EarthStopped brief world={world} date={when.date} /></>}
</>;
