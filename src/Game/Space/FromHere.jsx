/*! Open Historia — from Plan to the map of space, and from a find back to its world © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// The sums are runtime/links/theWay.js's and his own days' (schedule.js `there`, written by space/age/him.js).
import React from "react";
import { getRuntimeValue } from "../../runtime/useRuntimeState.js";
import { wayBack } from "../../runtime/links/theWay.js";
import { placeSaid } from "../../runtime/space/places.js";
import { findHim } from "./findHim.js";
import { openSpace } from "./openSpace.js";
import { daySaid } from "./spaceView.js";

// On the days of Plan that he is up there: his journey on the map.
const show = (date) => { window.dispatchEvent(new CustomEvent("oh:open-panel", { detail: { panel: "map" } })); openSpace({ place: findHim(getRuntimeValue("world"), date) || "" }); };
export const SeeJourney = ({ date }) => <button type="button" className="oh-win-quiet" onClick={() => show(date)}>See the journey</button>;

// On the card of a find, where he came to it from a world that asks for it: what is still in the way there, and back to that very world.
export function BackToWorld({ world, find, at, date, go }) {
  const way = at?.place ? wayBack(world, find, at.place, date) : null; if (!way) return null;
  const others = way.needs.filter((one) => one !== find);
  return <article>
    <small>To live on <span data-no-translate="">{placeSaid(way.place)}</span></small>
    {way.needs.includes(find) && <p>People need this before they can live there.</p>}
    {others.length > 0 && <p>{way.needs.includes(find) ? "They need this too:" : "Still to find:"} <b>{others.join(", ")}</b>.</p>}
    {way.site && <p>Your rockets need a launch site of their own first.</p>}
    {way.leaves && <p>Nothing is in the way any more. {way.now ? "People can leave today." : <>The next ship can leave on <b data-no-translate="">{daySaid(way.leaves)}</b>.</>}</p>}
    <button type="button" className="oh-space-go" data-quiet="" onClick={() => go({ place: way.place, page: "", pick: "", level: 1, form: way.needs.length ? "" : "base" })}>Back to <span data-no-translate="">{placeSaid(way.place)}</span></button>
  </article>;
}
