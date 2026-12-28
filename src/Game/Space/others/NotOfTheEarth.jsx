/*! Open Historia — all he knows of that isn't from the Earth © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// On the card of the solar system, from the first sign on: what was found, heard and seen, each with its day, and whoever he has met, with what they think of him
// and every reason for it (runtime/space/age/meetings.js, others.js). Nothing stands here before there is something.
import React from "react";
import { signsOf } from "../../../runtime/space/age/meetings.js";
import { hasMet, moodOf, othersOf, POWERS } from "../../../runtime/space/age/others.js";
import { daySaid } from "../spaceView.js";
import "./others.css";

const SIGN = {
  relic: ["A thing nobody on the Earth could have made", "Found by your people"], signal: ["A signal from outside the solar system", "Nobody can read it"],
  ship: ["A white ship at the edge of the solar system", ""],
};
const SHIP = { "": "It watches, and doesn't answer", wait: "You let it watch", guns: "You raised your guns, and it was gone" };
// (What a people thinks of him for, in his words.)
const WHY = { start: "As they came", wait: "You let their ship watch", guns: "You raised your guns at their ship" };
const points = (worth) => (worth > 0 ? `+${worth}` : String(worth).replace("-", "−"));

export function NotOfTheEarth({ world, date }) {
  const signs = signsOf(world).filter(({ key, on }) => SIGN[key] && on <= date), met = othersOf(world).filter(({ id }) => POWERS[id] && hasMet(world, id, date)); if (!signs.length) return null;
  return <article className="oh-others">
    <small>Not of the Earth</small>
    {met.map(({ id, met: since }) => { const { mood, reasons } = moodOf(world, id, date); return <details key={id} className="oh-others-people">
      <summary><i aria-hidden="true" style={{ background: POWERS[id].colour }} /><span data-no-translate="">{POWERS[id].name}</span><em>{POWERS[id].word}. They think of you: <b data-no-translate="">{mood}</b> of 100</em></summary>
      <p>You have known them since <span data-no-translate="">{daySaid(since)}</span>.</p>
      <ul>{reasons.map(({ kind, worth }) => <li key={kind}><span>{WHY[kind] || kind}</span><em data-no-translate="">{kind === "start" ? worth : points(worth)}</em></li>)}</ul>
    </details>; })}
    {signs.map(({ key, on, did }) => <p className="oh-space-news" key={key}><em data-no-translate="">{daySaid(on)}</em>{SIGN[key][0]}. {key === "ship" ? SHIP[did || ""] : SIGN[key][1]}.</p>)}
  </article>;
}
