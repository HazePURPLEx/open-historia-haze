/*! Open Historia — the card of one star, and of its worlds © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// Beside the one map while he looks at a star that isn't the Sun. What its worlds look like anybody can see; what they are good for is told by the Star Map, or by a ship of his that has been.
import React, { useEffect, useRef } from "react";
import { devModeOn } from "../../../runtime/devMode.js";
import { AGE_ENGINES } from "../../../runtime/space/orbits.js";
import { coloniesOf } from "../../../runtime/space/age/colony.js";
import { shipsSaid } from "../../../runtime/space/age/fleets.js";
import { starPost } from "../../../runtime/space/age/governed.js";
import { barsOf } from "../../../runtime/space/age/green.js";
import { isHole } from "../../../runtime/space/age/gone.js";
import { homesRound, homeWorldOf } from "../../../runtime/space/age/homes.js";
import { holderOf, fleetsSeen, warsSeen } from "../../../runtime/space/age/powers.js";
import { roadOn } from "../../../runtime/space/age/roads.js";
import { gateOpen, goodKnown, hisStar, seenOn } from "../../../runtime/space/age/starMap.js";
import { regionOfStar, starNamed, worldsRound } from "../../../runtime/space/age/stars.js";
import { knownOn } from "../../../runtime/space/age/lifeFound.js";
import { peopleSaid } from "../colonySaid.js";
import { LastFight } from "../Battles.jsx";
import { Governor, whoGoes } from "../Governor.jsx";
import { Lines } from "../Lines.jsx";
import { LanesHere } from "../galaxy/Dark.jsx";
import { NextUp } from "../NextUp.jsx";
import { PirateBase, Roads, Storm } from "../Roads.jsx";
import { daySaid, farSaid } from "../spaceView.js";
import { WeaponsHere } from "../weapons/Weapons.jsx";
import { WorksHere } from "../works/Works.jsx";
import { Gate } from "./Gate.jsx";
import { GoodFor, kindSaid, NotKnown } from "./GoodFor.jsx";
import { roadSaid } from "./StarsCard.jsx";
import { worldBall } from "./worldBall.js";
import "./stars.css";

// What the great peoples fight over here (powers.js), and who of them holds the region.
function WarHere({ world, date, star, go }) {
  const war = warsSeen(world, date).find((one) => one.star === star), holder = holderOf(world, regionOfStar(star), date); if (!war && !holder) return null;
  const fleets = war ? fleetsSeen(world, date).filter((one) => one.war === war.id) : [], next = fleets.find(({ meets }) => meets > date)?.meets;
  return <article>
    <small>{war ? "A war is fought here" : "Whose region it is"}</small>
    {holder && <button type="button" className="oh-win-row" onClick={() => go({ page: "peoples", pick: holder.id })}><span>{`${holder.name} hold the region`}</span><em>See them</em></button>}
    {fleets.map((one) => <div className="oh-space-line" key={one.id}><span>{`${one.name || "A people you haven't met"}, ${one.due <= date ? "here" : `here on ${daySaid(one.due)}`}`}</span><b>{one.ships === 1 ? "1 warship" : `${one.ships.toLocaleString("en-GB")} warships`}</b></div>)}
    {war && <p className="oh-space-under">{next ? `They fight on ${daySaid(next)}. Be here in a ship of your own once both are here, and you can fight beside either.` : "Nobody is on the way here just now."}</p>}
  </article>;
}

const capital = (text) => text.slice(0, 1).toUpperCase() + text.slice(1);
export const StarCard = (shared) => (starNamed(shared.at.star) ? <Star key={shared.at.star} {...shared} /> : null);
function Star({ world, player, when, said, at, go, map, onTree }) {
  const { star } = at, { date } = when, one = starNamed(star), worlds = worldsRound(star), seen = seenOn(world, star, date), good = goodKnown(world, star, date), his = hisStar(world, star, date), road = roadOn(world, "earth", worlds[0].key, date);
  return <>
    <PirateBase {...{ world, player, when, said, at, go, onTree }} />
    <LastFight world={world} date={date} star={star} />
    <Storm world={world} date={date} star={star} />
    {his.colonies.length > 0 && <NextUp {...{ world, player, when, go, onTree, star }} />}
    <article>
      <p className="oh-space-says">{isHole(world, star) ? "A black hole" : capital(one.kind)}, {farSaid(star)} away.</p>
      {isHole(world, star) && <button type="button" className="oh-space-go" data-quiet="" onClick={() => map.act({ kind: "seed" })}>See it happen</button>}
      {(one.wonder || one.says) && !isHole(world, star) && <p>{one.wonder || one.says}</p>}
      {one.wonder && <p className="oh-space-under">There is only one like it{seen ? ": all your space research goes a tenth faster since you came." : ". Get a ship there, and all your space research goes a tenth faster."}</p>}
      <div className="oh-space-line"><span>From the Earth</span><b>{road ? devModeOn(world) ? "At once" : roadSaid(road, date) === "One step" ? gateOpen(world, star, date) && gateOpen(world, "sun", date) ? "One step, by the gate" : "One step, by The Far Door" : `${roadSaid(road, date)} by ${AGE_ENGINES[road.engine]?.label || "ship"}` : "Out of reach"}</b></div>
      {!road && <button type="button" className="oh-win-quiet" onClick={() => onTree("Antimatter Engine")}>You need an engine that can leave for a star</button>}
      {homesRound(world, star, date).map((one) => <div className="oh-space-line" key={one.world}><span>Home of the <span data-no-translate="">{one.name}</span></span><b data-no-translate="">{one.world}</b></div>)}
      {seen && <div className="oh-space-line"><span>Your first ship came</span><b data-no-translate="">{daySaid(seen)}</b></div>}
    </article>
    <WarHere {...{ world, date, star, go }} />
    {his.fleets.length > 0 && <article><small>Your fleets here</small>{his.fleets.map((fleet) => <button type="button" className="oh-win-row" key={fleet.id} onClick={() => go({ page: "fleets", pick: fleet.id })}><span data-no-translate="">{fleet.name}</span><em>{shipsSaid(fleet.ships)}</em></button>)}</article>}
    <WorksHere {...{ world, when, said, at }} part="here" />
    <article>
      <small>{worlds.length === 1 ? "Its world" : `Its ${worlds.length} worlds`}</small>
      {!good && (worlds.length === 1 ? <NotKnown one onTree={onTree} /> : <NotKnown onTree={onTree} />)}
      {worlds.map((it) => <World key={it.key} it={it} good={good} {...{ world, date, go }} />)}
    </article>
    <LanesHere {...{ star, world, date, go }} />
    <WorksHere {...{ world, when, said, at }} part="can" />
    <WeaponsHere {...{ world, player, when, said, go, star, map }} />
    <Governor world={world} post={starPost(star)} when={when} said={said} go={go} onUp={(post) => go(whoGoes(post))} />
    <Lines world={world} date={date} at={star} />
    <Roads {...{ world, player, when, said, at, go, onTree }} />
    <Gate star={star} world={world} player={player} when={when} said={said} onTree={onTree} />
  </>;
}

// A world as a small ball.
function Ball({ place, bars, home }) {
  const canvas = useRef(null), id = bars.map(Math.round).join();
  useEffect(() => {
    let gone = false;
    const paint = () => { const own = canvas.current, made = own && !gone ? worldBall(place, id.split(",").map(Number), 21 * Math.min(2, window.devicePixelRatio || 1), paint, home) : null; if (!made) return; own.width = made.size; own.height = made.size; own.getContext("2d").putImageData(new ImageData(made.data, made.size, made.size), 0, 0); };
    paint(); return () => { gone = true; };
  }, [place, id, home]);
  return <canvas className="oh-stars-ball" ref={canvas} aria-hidden="true" />;
}
// One world of it: a press goes there, and its own card has the rest (WorldCard.jsx).
function World({ it, good, world, date, go }) {
  const towns = coloniesOf(world, date).filter((one) => one.place === it.key), people = peopleSaid(towns.reduce((sum, one) => sum + one.people, 0)), lived = homeWorldOf(world, it.key, date), alive = knownOn(world, it.key, date).all;
  return <div className="oh-stars-world" data-his={towns.length ? "" : undefined}>
    <button type="button" onClick={() => go({ place: it.key, level: 1 })}><Ball place={it.key} bars={barsOf(world, it.key, date)} home={lived?.look || ""} /><span><b>{it.name}</b><em>{towns.length > 1 ? `${towns.length} colonies, ${people}` : towns.length ? (towns[0].name === it.name ? people : <><span data-no-translate="">{towns[0].name}</span>, {people}</>) : kindSaid(it)}{lived ? <>, home of the <span data-no-translate="">{lived.name}</span></> : alive ? ", and something lives there" : ""}</em>{good && <GoodFor place={it.key} />}</span></button>
  </div>;
}
