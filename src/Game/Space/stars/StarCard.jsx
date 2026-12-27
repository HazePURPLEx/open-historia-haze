/*! Open Historia — the card of one star, and of its worlds © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// Beside the one map while he looks at a star that isn't the Sun. What its worlds are like is told once a ship of his has been to its star.
import React, { useEffect, useRef } from "react";
import { AGE_ENGINES } from "../../../runtime/space/orbits.js";
import { coloniesOf } from "../../../runtime/space/age/colony.js";
import { shipsSaid } from "../../../runtime/space/age/fleets.js";
import { starPost } from "../../../runtime/space/age/governed.js";
import { barsOf } from "../../../runtime/space/age/green.js";
import { roadOn } from "../../../runtime/space/age/roads.js";
import { gateOpen, hisStar, seenOn } from "../../../runtime/space/age/starMap.js";
import { KINDS, starNamed, worldsRound } from "../../../runtime/space/age/stars.js";
import { peopleSaid } from "../colonySaid.js";
import { Governor, whoGoes } from "../Governor.jsx";
import { Lines } from "../Lines.jsx";
import { daySaid, farSaid } from "../spaceView.js";
import { Gate } from "./Gate.jsx";
import { roadSaid } from "./StarsCard.jsx";
import { worldBall } from "./worldBall.js";
import "./stars.css";

const capital = (text) => text.slice(0, 1).toUpperCase() + text.slice(1);
export const StarCard = (shared) => (starNamed(shared.at.star) ? <Star key={shared.at.star} {...shared} /> : null);
function Star({ world, player, when, said, at, go, onTree }) {
  const { star } = at, { date } = when, one = starNamed(star), worlds = worldsRound(star), seen = seenOn(world, star, date), his = hisStar(world, star, date), road = roadOn(world, "earth", worlds[0].key, date);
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
      {worlds.map((it) => <World key={it.key} it={it} seen={Boolean(seen)} {...{ world, date, go }} />)}
    </article>
    <Governor world={world} post={starPost(star)} when={when} said={said} onUp={(post) => go(whoGoes(post))} />
    <Lines world={world} date={date} at={star} />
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
// One world of it: a press goes there, and its own card has the rest (WorldCard.jsx).
function World({ it, seen, world, date, go }) {
  const towns = coloniesOf(world, date).filter((one) => one.place === it.key), people = peopleSaid(towns.reduce((sum, one) => sum + one.people, 0));
  return <div className="oh-stars-world" data-his={towns.length ? "" : undefined}>
    <button type="button" onClick={() => go({ place: it.key, level: 1 })}><Ball place={it.key} bars={barsOf(world, it.key, date)} seen={seen} /><span><b>{it.name}</b><em>{towns.length > 1 ? `${towns.length} colonies, ${people}` : towns.length ? (towns[0].name === it.name ? people : <><span data-no-translate="">{towns[0].name}</span>, {people}</>) : seen ? KINDS[it.kind].name : it.real ? "Known from the Earth" : "Not visited yet"}</em></span></button>
  </div>;
}
