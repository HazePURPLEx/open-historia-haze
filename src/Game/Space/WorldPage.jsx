/*! Open Historia — one world from space, and making it green © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
import React, { useMemo, useState } from "react";
import { coloniesOf } from "../../runtime/space/age/colony.js";
import { asFound, greenOn } from "../../runtime/space/age/green.js";
import { leftWith } from "../../runtime/space/age/theirs.js";
import { placeAt, placeName } from "../../runtime/space/places.js";
import { GreenCard } from "./GreenCard.jsx";
import { daySaid } from "./spaceView.js";
import { usePlayed } from "./usePlayed.js";
import { barsNow } from "./world/worldLook.js";
import { WorldView } from "./world/WorldView.jsx";
import "./colony.css";

// Its bars for drawing: today's, and about what they were a year ago.
export const useWorldBars = (world, place, date, key, ready) => {
  const { now, bars, before } = useMemo(() => { const it = greenOn(world, place, date), found = asFound(place); return { now: it, bars: barsNow(it.bars), before: barsNow(it.bars.map((one, n) => Math.max(Math.min(one, found[n]), one - it.pace[n]))) }; }, [world, place, date]);
  const played = usePlayed(key, bars, before, ready); return { ...played, now, again: () => played.again(barsNow(asFound(place))) };
};
export function WorldPage({ game, place, world, player, when, said, onBack, onClose, onTree, onColony, onFleets }) {
  const [ready, setReady] = useState(false), { shown, playing, again, now } = useWorldBars(world, place, when.date, `${game}:${place}:space`, ready), sea = now.sea;
  const towns = useMemo(() => coloniesOf(world, when.date).filter((one) => one.place === place).map((one) => ({ id: one.id, name: one.name, people: one.people, theirs: Boolean(leftWith(world, one.id)), ...one.spot })), [world, place, when.date]), moon = placeAt(place)?.lands || "";
  return <section className="ohc-screen oh-win oh-space oh-colony" role="dialog" aria-label={`${placeName(place)} from space`}>
    <div className="oh-colony-ground"><WorldView place={place} bars={shown} towns={towns} sea={sea} mirrors={now.pace[1] > 0} comets={now.pace[2] > 0} label={`${placeName(place)} from space, as it is now`} onReady={() => setReady(true)} /></div>
    <header>
      <h2><button type="button" onClick={onBack} aria-label="Back">‹</button>{["jupiter", "saturn", "uranus", "neptune"].includes(place) ? moon : place === "ceres" ? "Ceres" : placeName(place)}</h2>
      <p>{now.stage.name}, <span data-no-translate="">{daySaid(when.date)}</span></p>
    </header>
    <button type="button" className="ohc-close oh-win-close" aria-label="Close" onClick={onClose}>✕</button>
    <aside aria-label="Making it green"><GreenCard {...{ place, world, player, when, said, onTree, onColony, onFleets, playing }} onAgain={again} /></aside>
  </section>;
}
export default WorldPage;
