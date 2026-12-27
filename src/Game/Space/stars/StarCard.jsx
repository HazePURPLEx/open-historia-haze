/*! Open Historia — the card of one star, and of its worlds © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// Beside the one map while he looks at a star that isn't the Sun. What a world is like is told once a ship of his has been to its star.
import React, { useEffect, useRef, useState } from "react";
import { AGE_ENGINES } from "../../../runtime/space/orbits.js";
import { coloniesOf } from "../../../runtime/space/age/colony.js";
import { shipsSaid } from "../../../runtime/space/age/fleets.js";
import { barsOf, BARS, stageOfWorld } from "../../../runtime/space/age/green.js";
import { roadOn } from "../../../runtime/space/age/roads.js";
import { GOODS } from "../../../runtime/space/age/spots.js";
import { gateOpen, hisStar, seenOn } from "../../../runtime/space/age/starMap.js";
import { KINDS, starNamed, worldsRound } from "../../../runtime/space/age/stars.js";
import { peopleSaid } from "../colonySaid.js";
import { YouThere } from "../Him.jsx";
import { daySaid, farSaid } from "../spaceView.js";
import { Gate } from "./Gate.jsx";
import { SendHere } from "./SendHere.jsx";
import { roadSaid } from "./StarsCard.jsx";
import { worldBall } from "./worldBall.js";
import "./stars.css";

const capital = (text) => text.slice(0, 1).toUpperCase() + text.slice(1);
export const StarCard = (shared) => (starNamed(shared.at.star) ? <Star key={shared.at.star} {...shared} /> : null);
function Star({ world, player, when, said, at, go, map, onTree }) {
  const { star } = at, { date } = when, [open, setOpen] = useState(at.place || ""), one = starNamed(star), worlds = worldsRound(star), seen = seenOn(world, star, date), his = hisStar(world, star, date), road = roadOn(world, "earth", worlds[0].key, date);
  return <>
    <article>
      <p className="oh-space-says">{capital(one.kind)}, {farSaid(star)} away.</p>
      {one.wonder && <p>{one.wonder}</p>}
      {one.wonder && <p className="oh-space-under">There is only one like it{seen ? ": all your space research goes a tenth faster since you came." : ". Get a ship there, and all your space research goes a tenth faster."}</p>}
      <div className="oh-space-line"><span>From the Earth</span><b>{road ? roadSaid(road, date) === "One step" ? gateOpen(world, star, date) && gateOpen(world, "sun", date) ? "One step, by the gate" : "One step, by The Far Door" : `${roadSaid(road, date)} by ${AGE_ENGINES[road.engine]?.label || "ship"}` : "Out of reach"}</b></div>
      {!road && <button type="button" className="oh-win-quiet" onClick={() => onTree("Antimatter Engine")}>You need an engine that can leave for a star</button>}
      {seen && <div className="oh-space-line"><span>Your first ship came</span><b data-no-translate="">{daySaid(seen)}</b></div>}
    </article>
    {his.fleets.length > 0 && <article><small>Your fleets here</small>{his.fleets.map((fleet) => <button type="button" className="oh-win-row" key={fleet.id} onClick={() => go({ page: "fleets", pick: fleet.id })}><span data-no-translate="">{fleet.name}</span><em>{shipsSaid(fleet.ships)}</em></button>)}</article>}
    <article>
      <small>{worlds.length === 1 ? "Its world" : `Its ${worlds.length} worlds`}</small>
      {!seen && <p className="oh-space-under">A telescope shows how big they are. What they are like is known once a ship of yours has been here.</p>}
      {worlds.map((it) => <World key={it.key} it={it} seen={Boolean(seen)} open={open === it.key} onOpen={() => { said.clear(); setOpen(open === it.key ? "" : it.key); }} {...{ world, player, when, said, go, map }} />)}
    </article>
    <Gate star={star} world={world} player={player} when={when} said={said} onTree={onTree} />
  </>;
}

// A world as a small ball, or a dark one while nobody has been there.
function Ball({ place, bars, seen }) {
  const canvas = useRef(null), id = bars.map(Math.round).join();
  useEffect(() => {
    if (!seen) return undefined; let gone = false;
    const paint = () => { const own = canvas.current, made = own && !gone ? worldBall(place, id.split(",").map(Number), 21 * Math.min(2, window.devicePixelRatio || 1), paint) : null; if (!made) return; own.width = made.size; own.height = made.size; own.getContext("2d").putImageData(new ImageData(made.data, made.size, made.size), 0, 0); };
    paint(); return () => { gone = true; };
  }, [place, id, seen]);
  return seen ? <canvas className="oh-stars-ball" ref={canvas} aria-hidden="true" /> : <i className="oh-stars-ball" data-dark="" aria-hidden="true" />;
}
function World({ it, seen, open, onOpen, world, player, when, said, go, map }) {
  const { date } = when, bars = barsOf(world, it.key, date), towns = coloniesOf(world, date).filter((one) => one.place === it.key), people = towns.reduce((sum, one) => sum + one.people, 0), row = useRef(null);
  useEffect(() => { if (open) row.current?.scrollIntoView({ block: "nearest" }); }, [open]);
  return <div className="oh-stars-world" data-open={open ? "" : undefined} data-his={towns.length ? "" : undefined} ref={row}>
    <button type="button" aria-expanded={open} onClick={onOpen}><Ball place={it.key} bars={bars} seen={seen} /><span><b>{it.name}</b><em>{towns.length > 1 ? `${towns.length} colonies, ${peopleSaid(people)}` : towns.length ? (towns[0].name === it.name ? peopleSaid(people) : <><span data-no-translate="">{towns[0].name}</span>, {peopleSaid(people)}</>) : seen ? KINDS[it.kind].name : it.real ? "Known from the Earth" : "Not visited yet"}</em></span></button>
    {open && <div>
      {seen && <p>{it.says}</p>}<p>{it.about}</p>
      {seen && <><p className="oh-space-under">{it.finds.join(" ")}</p>
        <div className="oh-space-line"><span>Its ground is good for</span><b>{GOODS[it.good].name}</b></div>
        <div className="oh-space-line"><span>The world today</span><b>{bars.some((bar) => bar >= 20) && stageOfWorld(bars).key === "dead" ? "Dead" : stageOfWorld(bars).name}</b></div>
        <dl className="oh-stars-bars">{BARS.map(([key, name], n) => <div key={key}><dt>{name}</dt><dd><i style={{ width: `${bars[n]}%` }} /></dd></div>)}</dl></>}
      <button type="button" className="oh-space-go" data-quiet="" onClick={() => go({ place: it.key, level: 1 })}>Go to {it.name}</button>
      {towns.map((one) => <button type="button" className="oh-win-row" key={one.id} onClick={() => go({ colony: one.id })}><span data-no-translate="">{one.name}</span><em>{peopleSaid(one.people)}</em></button>)}
      <SendHere key={it.key} place={it.key} {...{ world, player, when, said, go, map }} />
      {seen && <YouThere place={it.key} world={world} when={when} said={said} />}
    </div>}
  </div>;
}

