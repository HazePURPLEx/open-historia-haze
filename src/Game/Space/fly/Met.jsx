/*! Open Historia — somebody he meets while he flies © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// The first meeting with a people comes about as he gets to their star himself, or in the days that go by while he flies (runtime/space/age/him.js, meetings.js, young.js). Then this lies
// over the picture of his ship: who they are, in the words of the news, and the way to their world where it goes round the star he is at. Time stands still for as long.
import React, { useEffect, useRef, useState, useSyncExternalStore } from "react";
import { getRuntimeValue, subscribeRuntime } from "../../../runtime/runtimeStore.js";
import { homeOf } from "../../../runtime/space/age/homes.js";
import { othersOf, POWERS } from "../../../runtime/space/age/others.js";
import { peopleNamed } from "../../../runtime/space/age/peoples.js";
import { fliesRound, wayToFly } from "../../../runtime/space/age/pilot.js";
import { ageOf } from "../../../runtime/space/age/record.js";
import { starOf } from "../../../runtime/space/age/stars.js";
import { placeName } from "../../../runtime/space/places.js";
import { goOn, holdTime, useTime } from "../../Live/clock.js";
import { PeoplePicture } from "../others/PeoplePicture.jsx";
import { FaceToFace } from "../races/FaceToFace.jsx";

/** Whom he met between two moments of the game, by their names in others.js. */
const metBetween = (was, now) => { const had = new Set(othersOf(was).filter(({ met }) => met).map(({ id }) => id)); return othersOf(now).filter(({ id, met }) => met && !had.has(id)).map(({ id }) => id); };

function Met({ world, date, id, onGo, onPage, onClose }) {
  const young = peopleNamed(id), says = ageOf(world).told.findLast((row) => (young ? row.what === "young" && row.id === id : row.what === "visit" && (row.id === id || (id === "liss" && row.id === "visit"))))?.says, home = homeOf(id), at = fliesRound(world, date), road = home !== at && starOf(home) === starOf(at) ? wayToFly(world, home, date) : null, way = road && !road.problem;
  return <div className="oh-flight-ask oh-flight-met" role="dialog" aria-label="You have met somebody">
    {young ? <PeoplePicture id={`young-${young.body}`} /> : <FaceToFace id={id} />}
    <h2 data-no-translate="">{young ? `The ${young.name}` : POWERS[id].name}</h2>
    <p>{says}.</p>
    <nav>
      {way && <button type="button" onClick={() => onGo(home, placeName(home))}>Fly to <span data-no-translate="">{placeName(home)}</span></button>}
      <button type="button" data-quiet={way ? "" : undefined} onClick={onClose}>Fly on</button>
      <button type="button" data-quiet="" onClick={() => onPage(young ? "life" : "peoples", id)}>Read about them</button>
    </nav>
  </div>;
}

const worldNow = () => getRuntimeValue("world"), onWorld = (take) => subscribeRuntime("world", take);
/** Whoever he has met since he took the controls, one after the other. `shows`: he flies, and nothing else lies over it; `onOpen`: a state's own setter, given how to shut it while somebody is shown, and null after. */
export function Meetings({ shows, onOpen, onGo, onPage }) {
  const { date } = useTime(), world = useSyncExternalStore(onWorld, worldNow, worldNow), was = useRef(world), [met, setMet] = useState([]), id = (shows && met[0]) || "", next = () => setMet((all) => all.slice(1));
  useEffect(() => { if (was.current === world) return; const more = metBetween(was.current, world); was.current = world; if (more.length) setMet((all) => [...all, ...more]); }, [world]);
  useEffect(() => { if (!id) return undefined; onOpen(() => () => setMet((all) => all.slice(1))); holdTime(); return () => { onOpen(null); goOn(); }; }, [id, onOpen]);
  return id ? <Met key={id} id={id} world={world} date={date} onGo={(place, name) => { next(); onGo(place, name); }} onPage={(page, who) => { next(); onPage(page, who); }} onClose={next} /> : null;
}
