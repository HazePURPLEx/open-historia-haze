/*! Open Historia — somebody he meets while he flies © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// The first meeting with a people comes about in the days of a trip (runtime/space/age/meetings.js, young.js). Then this lies over the picture of his ship: who they are, in the words of the news,
// and the way to their world where it goes round the star he is at.
import React from "react";
import { homeOf } from "../../../runtime/space/age/homes.js";
import { othersOf, POWERS } from "../../../runtime/space/age/others.js";
import { peopleNamed } from "../../../runtime/space/age/peoples.js";
import { waysToFly } from "../../../runtime/space/age/pilot.js";
import { ageOf } from "../../../runtime/space/age/record.js";
import { PeoplePicture } from "../others/PeoplePicture.jsx";

/** Whom he met between two moments of the game, by their names in others.js. */
export const metBetween = (was, now) => { const had = new Set(othersOf(was).filter(({ met }) => met).map(({ id }) => id)); return othersOf(now).filter(({ id, met }) => met && !had.has(id)).map(({ id }) => id); };

export function Met({ world, date, id, onGo, onPage, onClose }) {
  const young = peopleNamed(id), says = ageOf(world).told.findLast((row) => (young ? row.what === "young" && row.id === id : row.what === "visit"))?.says, home = homeOf(id), way = waysToFly(world, date).find((one) => one.place === home && !one.here && !one.problem);
  return <div className="oh-flight-ask oh-flight-met" role="dialog" aria-label="You have met somebody">
    <PeoplePicture id={young ? `young-${young.body}` : id} />
    <h2 data-no-translate="">{young ? `The ${young.name}` : POWERS[id].name}</h2>
    <p>{says}.</p>
    <nav>
      {way && <button type="button" onClick={() => onGo(home, way.name)}>Fly to <span data-no-translate="">{way.name}</span></button>}
      <button type="button" data-quiet={way ? "" : undefined} onClick={onClose}>Fly on</button>
      <button type="button" data-quiet="" onClick={() => onPage(young ? "life" : "peoples")}>Read about them</button>
    </nav>
  </div>;
}
