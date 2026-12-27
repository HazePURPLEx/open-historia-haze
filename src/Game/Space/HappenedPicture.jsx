/*! Open Historia — a picture of the biggest thing that came about in space © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// On the card after a skip (GameUI/whatChanged.jsx), fetched only when there is one: the world it happened to, the colony from above, the ship, or a wonder. Pressed, it
// leads there. Drawn from the record as it stands, with what draws the pages of the Space screen.
import React, { useEffect, useMemo, useRef, useState } from "react";
import { useRuntimeState } from "../../runtime/useRuntimeState.js";
import { normalizeSpace } from "../../runtime/space/atWork.js";
import { placeAt, placeSaid } from "../../runtime/space/places.js";
import { fleetsOf } from "../../runtime/space/age/fleets.js";
import { barsOf, canGreen } from "../../runtime/space/age/green.js";
import { standsOn } from "../../runtime/space/age/plots.js";
import { ageOf } from "../../runtime/space/age/record.js";
import { coloniesOf } from "../../runtime/space/age/standing.js";
import { worldsRound } from "../../runtime/space/age/stars.js";
import { bigFirst } from "../../runtime/space/age/whatHappened.js";
import { wonderAt } from "../../runtime/space/age/wonders.js";
import { seedOf } from "./colonySaid.js";
import { GroundFlat } from "./ground/GroundFlat.jsx";
import { WonderPicture } from "./galaxy/Wonder.jsx";
import { openSpace } from "./openSpace.js";
import { ShipPicture } from "./ships/ShipPicture.jsx";
import { barsNow } from "./world/worldLook.js";
import { WorldView } from "./world/WorldView.jsx";
import "./ground/ground.css";
import "./happened.css";

// (Less than this is news in words alone.)
const BIG = 5.5, ENOUGH = 4;
// { row, world } | { row, colony } | { row, ship } | { row, wonder }, of the biggest that can be drawn; or null.
export const pictureOf = (world, from, to) => {
  for (const row of bigFirst(world, { from, to }).filter((one) => one.size >= BIG).slice(0, 5)) {
    if (row.what === "wonder") { const wonder = wonderAt(row.id); if (wonder) return { row, wonder }; continue; }
    const colony = coloniesOf(world, to).find(({ id }) => id === row.id), base = normalizeSpace(world?.hisSpace).bases.find(({ id }) => id === row.id), round = row.what === "star" ? worldsRound(row.id) : [], place = row.what === "world" ? row.id : round.length ? (round.find(({ kind }) => kind === "green") || round[0]).key : colony?.place || base?.place || row.place;
    if (colony && colony.plots.length >= ENOUGH) return { row, colony };
    if (row.what === "built") { const fleet = fleetsOf(world).find(({ id }) => id === row.id), ship = fleet && Object.keys(fleet.ships)[0]; if (ship) return { row, ship }; continue; }
    if (place && place !== "orbit" && placeAt(place) && canGreen(place)) return { row, place };
  }
  return null;
};
const whole = (world) => world;
export default function HappenedPicture({ from, to }) {
  const world = useRuntimeState("world", whole), it = useMemo(() => (world ? pictureOf(world, from, to) : null), [world, from, to]), { colony, place, ship, wonder } = it || {};
  const at = colony?.place || place || "", bars = useMemo(() => (at ? barsNow(barsOf(world, at, to)) : null), [world, at, to]), plots = useMemo(() => (colony ? colony.plots.map((one) => ({ at: one.at, what: standsOn(one, to) || "site" })) : []), [colony, to]);
  const towns = useMemo(() => (place ? coloniesOf(world, to).filter((one) => one.place === place).map((one) => ({ id: one.id, name: one.name, people: one.people, ...one.spot })) : []), [world, place, to]);
  // (Drawn only while he can see it: the card stands in a panel that is there, shut, all through the game.)
  const box = useRef(null), [seen, setSeen] = useState(false), some = Boolean(it);
  useEffect(() => { if (!some || !box.current) return undefined; const watch = new IntersectionObserver(([one]) => setSeen(one.isIntersecting)); watch.observe(box.current); return () => watch.disconnect(); }, [some]);
  if (!it) return null;
  return <button type="button" ref={box} className="oh-happened" aria-label={it.row.says} title="See it on the Space screen" onClick={() => openSpace(wonder ? { place: "stars", craft: wonder.key } : { place: ship ? "fleets" : at.includes(":") ? "" : at })}>
    <span inert aria-hidden="true" data-size={colony ? (plots.length <= 7 ? "small" : plots.length <= 19 ? "town" : undefined) : undefined}>
      {!seen ? null : wonder ? <WonderPicture one={wonder} /> : colony ? <GroundFlat {...{ plots, bars }} place={at} seed={seedOf(colony)} label={colony.name} /> : ship ? <ShipPicture kind={ship} long={210} high={120} /> : <WorldView inPage place={place} bars={bars} towns={towns} sea={ageOf(world).worlds[place]?.named?.sea || ""} label={placeSaid(place)} />}
    </span>
  </button>;
}
