/*! Open Historia — what the colours on the flat Political map mean © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
import React, { useEffect, useRef } from "react";
import { badge } from "./marks.js";
import { HIS_COLOUR } from "./turfOver.js";
import { RAMP, sidesOf } from "./paint.js";

const Mark = ({ war }) => {
  const at = useRef(null);
  useEffect(() => { const g = at.current.getContext("2d"); g.clearRect(0, 0, 52, 52); badge(g, 26, 26, 22, { war }); }, [war]);
  return <canvas ref={at} width={52} height={52} aria-hidden="true" />;
};
// `on`: { layer, spread } of the button that is pressed, { wars: true }, or { turf: the city }.
export function MapKey({ on: { layer, spread, wars, turf } }) {
  if (turf) return <ul className="oh-flat-key" data-many=""><li><i style={{ background: HIS_COLOUR }} />Yours</li>{turf.gangs.map((gang) => <li key={gang.id}><i style={{ background: gang.colour }} /><span data-no-translate>{gang.name}</span></li>)}</ul>;
  if (wars) return <ul className="oh-flat-key"><li><Mark war />Warzone</li><li><Mark />Damaged</li></ul>;
  if (layer.kind === "two sides") return <ul className="oh-flat-key">{(layer.sides || []).slice(0, 2).map((side, at) => <li key={side}><i style={{ background: sidesOf(layer)[at] }} /><span data-no-translate>{side}</span></li>)}</ul>;
  if (layer.kind === "sides") return <ul className="oh-flat-key" data-many={layer.ahead.length > 4 ? "" : undefined}>{layer.ahead.map((at) => <li key={layer.sides[at]}><i style={{ background: layer.colours[at] }} /><span data-no-translate>{layer.sides[at]}</span></li>)}</ul>;
  if (spread.alike) return null;
  const say = layer.short || layer.say;
  return <p className="oh-flat-key" data-no-translate><span>{say(spread.low)}</span><span aria-hidden="true">{RAMP.map((colour) => <i key={colour} style={{ background: colour }} />)}</span><span>{say(spread.high)}</span></p>;
}
