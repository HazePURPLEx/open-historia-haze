/*! Open Historia — "Your legend", beside "Your story so far" © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// The great days of his in space, what they call him for them and how well he is known up there. A press opens the day in Space, where he can put something up for it.
import React from "react";
import { legendOf } from "../../../runtime/space/age/legendKept.js";
import { useRuntimeState } from "../../../runtime/useRuntimeState.js";
import { openSpace } from "../../Space/openSpace.js";
import { DAY_PICK, LegendRows, LegendTop } from "../../Space/people/Legend.jsx";
import "../../Space/people/people.css";

const whole = (value) => value;
export function YourLegend({ onClose }) {
  const world = useRuntimeState("world", whole), all = [...legendOf(world)].reverse(), open = (pick) => { onClose?.(); openSpace({ place: { page: "people", pick } }); };
  return <div className="oh-legend-page">
    <section className="ohc-card" aria-label="Your legend">{all.length ? <LegendTop world={world} /> : <><p>Your great days in space are kept here, for good. There are none yet.</p><p>The first is the day people of yours stand on another world. Then come new stars, worlds turned green and pirates beaten. You can put up a monument for each, and have the day kept every year.</p><button type="button" className="oh-win-quiet" onClick={() => open("")}>Open Space</button></>}</section>
    {all.length > 0 && <LegendRows world={world} days={all} onDay={(id) => open(`${DAY_PICK}${id}`)} />}
  </div>;
}
