/*! Open Historia — his ships, beside Actions: pick one, and pick where it goes © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// What the button of that name on a phone's bar opens, once he has a ship (GameUI/chat.jsx). On a computer his ships have one page, among the stars (Fleets.jsx), with this list of places in it. First his ships, each with where it is; then, for the one he picks, every place there is, with the day it would be there. The sums and the
// rules are those of a press on the map of space (whereTo.js). It is the map that sends it, so that he sees it go (SpaceMap.jsx, `sends`).
import React, { useEffect, useMemo, useRef, useState } from "react";
import { placeName } from "../../../runtime/space/places.js";
import { designOf, OWN_DESIGN } from "../../../runtime/space/age/design.js";
import { whereSaid } from "../../../runtime/space/age/roads.js";
import { engineNeeds } from "../../../runtime/space/age/starMap.js";
import { starOf } from "../../../runtime/space/age/stars.js";
import { stoppedOf } from "../../../runtime/space/age/stopped.js";
import { useRuntimeState } from "../../../runtime/useRuntimeState.js";
import { useDay } from "../../Live/clock.js";
import { showEventOnTimeline } from "../../GameUI/turnReveal.js";
import { useEscape } from "../../GameUI/useEscape.js";
import { useUnseenEventIds } from "../../GameUI/useUnseenEvents.js";
import { openSpace, shutSpace } from "../openSpace.js";
import { ShipPicture } from "../ships/ShipPicture.jsx";
import { daySaid, shipSaid, spanSaid } from "../spaceView.js";
import { asker, boundOn, pickOf, placesFor, placesNamed, shipsHad } from "./whereTo.js";
import "./shipsPanel.css";

const dateOf = (game) => String(game?.gameDate ?? "").slice(0, 10), playerOf = (game) => String(game?.country ?? ""), roundOf = (game) => Number(game?.round) || 0;
const TITLES = { sun: "Round the Sun", his: "Your places", stations: "Stations", stars: "The near stars" }, FEW = 6;

const Face = ({ world, ship }) => (!ship.own ? <i className="oh-ships-dot" data-colour={ship.colour} aria-hidden="true" /> : ship.kind === OWN_DESIGN ? <span className="oh-ships-face"><ShipPicture kind="cruiser" long={70} high={40} design={designOf(world)} /></span> : <img className="oh-ships-face" src={`${import.meta.env.BASE_URL}space-age/own-ships/${ship.kind}.webp`} alt="" />);
const Name = ({ ship }) => <b data-no-translate={ship.own && ship.kind === OWN_DESIGN ? undefined : ""}>{ship.name}</b>;
// Where it is now, in a line.
function Where({ world, ship, date }) {
  if (ship.own && !ship.here) return <span>{shipSaid(world, date)}</span>;
  if (!ship.at) return <span><span>{`On its way to ${whereSaid(world, ship.to)}`}</span>, <span className="oh-ships-day"><span>there on</span> <span data-no-translate="">{daySaid(ship.due)}</span></span></span>;
  if (ship.dock) return <span><span>In the station:</span> <span data-no-translate="">{ship.dock}</span></span>;
  const it = whereSaid(world, ship.at); return <span>{ship.landed ? `On the ground: ${it}` : ship.at === "earth" ? "Over the Earth" : `At ${it}`}</span>;
}

// One place in the list: its name and how long it takes; pressed, the day it is there and the button that sends the ship.
function Place({ world, one, open, seen, onOpen, onGo }) {
  const its = seen(one.on), row = useRef(null), [part, setPart] = useState(""); useEffect(() => { if (open) row.current?.scrollIntoView({ block: "nearest" }); }, [open, part]);
  // (At a star he says which of its worlds: where people of his live, or the first, unless he picks another.)
  const worlds = open && one.star ? one.worlds : [], on = part && worlds.some(({ key }) => key === part) ? { place: part } : one.on, now = on === one.on ? its : seen(on), goes = now?.state === "goes", [act] = goes ? now.acts : [];
  return <div className="oh-ships-place" ref={row} data-open={open ? "" : undefined}>
    <button type="button" aria-expanded={open} onClick={onOpen}><span data-no-translate={one.given ? "" : undefined}>{one.name}{one.of && placeName(one.of) !== one.name && <i>{placeName(one.of) || "The Earth"}</i>}</span><em>{its?.state === "goes" ? (its.days > 0 ? spanSaid(its.days) : "Today") : its?.state === "there" ? "It is here" : its?.state === "told" ? "On its way" : "Can't"}</em></button>
    {open && <div>
      {worlds.length > 1 && <p className="oh-ships-worlds" role="group" aria-label="Which world">{worlds.map(({ key, name }) => <button type="button" key={key} aria-pressed={now?.to === key} onClick={() => setPart(key)}>{name}</button>)}</p>}
      {goes ? <>
        <p>{now.days > 0 ? <><span>There on</span> <b data-no-translate="">{daySaid(now.due)}</b></> : <span>There today</span>}{now.first && <>. <span>It calls at</span> <b>{now.first}</b> <span>first</span></>}{now.note && <>. <span>{now.note}</span></>}</p>
        {now.days > 0 && <p>{stoppedOf(world) ? "Only space moves on. The Earth is stopped till you go home." : "Time goes by on the way, here and on the Earth."}</p>}
        <button type="button" className="oh-ships-go" onClick={() => onGo(on)}>{act.label}</button>
      </> : <p>{now?.state === "there" ? "It is there already" : now?.state === "told" ? "It is on its way there" : now?.problem}</p>}
    </div>}
  </div>;
}

function Group({ world, group, open, setOpen, seen, onGo, date }) {
  const [all, setAll] = useState(false), { key, rows } = group, needs = key === "stars" ? engineNeeds(world, date) : "";
  // (None of them can be reached yet: said once, and not on forty lines.)
  const none = key === "stars" && rows.every(({ on }) => seen(on)?.state === "no") ? seen(rows[0].on).problem : "", shown = none ? [] : all || rows.length <= FEW + 2 || key === "sun" ? rows : rows.slice(0, FEW);
  return <section>
    <h3 data-no-translate={group.star ? "" : undefined}>{group.star || TITLES[key]}</h3>
    {none && <p>{needs ? <><span>No ship of yours can reach a star yet. First you need:</span> <b>{needs}</b></> : none}</p>}
    {shown.map((one) => <Place key={one.key} {...{ world, one, seen, onGo }} open={open === `${key}:${one.key}`} onOpen={() => setOpen(open === `${key}:${one.key}` ? "" : `${key}:${one.key}`)} />)}
    {shown.length > 0 && shown.length < rows.length && <button type="button" className="oh-ships-all" onClick={() => setAll(true)}>{`Show all ${rows.length}`}</button>}
  </section>;
}

// What he wrote in the box, found among all the places and the stars of the whole galaxy.
function Found({ world, groups, words, open, setOpen, seen, onGo }) {
  const found = useMemo(() => placesNamed(world, groups, words), [world, groups, words]);
  return <section>{found.length ? found.map((one) => <Place key={one.key} {...{ world, one, seen, onGo }} open={open === one.key} onOpen={() => setOpen(open === one.key ? "" : one.key)} />) : <p>Nothing in the galaxy is called that.</p>}</section>;
}

// (Each is asked once for a day, as it comes into the list: `seen`.)
function WhereTo({ world, player, ship, when, onGo }) {
  const { date } = when, [words, setWords] = useState(""), [open, setOpen] = useState("");
  const groups = useMemo(() => placesFor(world, ship, date), [world, ship, date]), shown = { world, seen: useMemo(() => asker(world, player, ship, when), [world, player, ship, when]), open, setOpen, onGo };
  const bound = ship.at ? null : boundOn(groups, shown.seen);
  if (ship.own && !ship.here) return <p className="oh-ships-none">{shipSaid(world, date)}</p>;
  return <>
    <input type="search" value={words} placeholder="Any world, star or place of yours" aria-label="Where to" onChange={(event) => { setWords(event.target.value); setOpen(""); }} />
    <div className="oh-ships-list">
      {words.trim() ? <Found {...shown} {...{ groups, words }} /> : bound ? <section><p>{bound.why}</p>{bound.rows.map((one) => <Place key={one.key} {...{ world, one, onGo }} seen={shown.seen} open={open === one.key} onOpen={() => setOpen(open === one.key ? "" : one.key)} />)}</section>
        : groups.map((group) => <Group key={group.key} {...shown} {...{ group, date }} />)}
    </div>
  </>;
}

// The same list of places on the page of his ships among the stars (Fleets.jsx), under the one he has open: the one page there is for them on the main screen. `ship`: its key in shipsHad.
export function SendIt({ world, player, when, ship: key }) {
  const [open, setOpen] = useState(false), ship = shipsHad(world, when.date).find((one) => one.key === key); if (!ship) return null;
  const go = (on) => { setOpen(false); openSpace(mapOf(ship, on)); };
  return <><button type="button" className="oh-win-quiet" aria-expanded={open} onClick={() => setOpen(!open)}>Send it to a place by name</button>{open && <div className="oh-ships" data-in=""><WhereTo key={ship.key} {...{ world, player, ship, when }} onGo={go} /></div>}</>;
}
// On the map: the star it is at, or the road it is on, with it picked. There a press on any world or star sends it as well. (`on`: where it goes now.)
export const mapOf = (ship, on = null) => ({ sends: { pick: pickOf(ship), level: !ship.at && ship.to && starOf(ship.to) ? 3 : 2, star: starOf(ship.at || ship.to) || "sun", on: on && { ...on, ...(ship.own ? { ship: ship.key } : {}) } } });

export function ShipsPanel({ onClose }) {
  const world = useRuntimeState("world", (value) => value), saved = useRuntimeState("game", dateOf) || "", player = useRuntimeState("game", playerOf) || "", round = useRuntimeState("game", roundOf) || 0, date = useDay(saved), unread = useUnseenEventIds().size > 0;
  const when = useMemo(() => ({ date, round }), [date, round]), ships = shipsHad(world, date), [pick, setPick] = useState(() => (ships.length === 1 ? ships[0].key : "")), ship = ships.find(({ key }) => key === pick) || null, box = useRef(null);
  useEscape(() => { if (ship && ships.length > 1) setPick(""); else onClose(); });
  useEffect(() => { box.current?.focus({ preventScroll: true }); }, [pick]);
  const onMap = (on = null) => { onClose(); openSpace(mapOf(ship, on)); };
  if (!ships.length) return null;
  return <div className="oh-ships" ref={box} tabIndex={-1} role="dialog" aria-label="Your ships">
    <header>{ship ? <>{ships.length > 1 && <button type="button" aria-label="All your ships" onClick={() => setPick("")}>‹</button>}<Face {...{ world, ship }} /><p><Name ship={ship} /><Where {...{ world, ship, date }} /></p></> : <p><b>Your ships</b></p>}<button type="button" aria-label="Close" onClick={onClose}>×</button></header>
    {unread ? <><p className="oh-ships-none">Finish reading the latest events first.</p><button type="button" className="oh-ships-go" onClick={() => { onClose(); shutSpace(); showEventOnTimeline("", { open: true }); }}>Read them</button></>
      : ship ? <><WhereTo key={ship.key} {...{ world, player, ship, when }} onGo={onMap} /><footer><button type="button" onClick={() => onMap()}>Pick it on the map</button></footer></>
      : <div className="oh-ships-list">{[["Yours to fly", ships.filter(({ own }) => own)], ["Your fleets", ships.filter(({ own }) => !own)]].map(([title, all]) => all.length > 0 && <section key={title}><h3>{title}</h3>{all.map((one) => <button type="button" className="oh-ships-one" key={one.key} onClick={() => setPick(one.key)}><Face {...{ world }} ship={one} /><p><Name ship={one} /><Where {...{ world, date }} ship={one} /></p>{one.own ? one.flown && all.length > 1 && <em>The one you fly</em> : <em>{one.ships}</em>}{one.part > 0 && !one.at && <i aria-hidden="true"><b style={{ width: `${Math.round(one.part * 100)}%` }} /></i>}</button>)}</section>)}</div>}
  </div>;
}
export default ShipsPanel;
