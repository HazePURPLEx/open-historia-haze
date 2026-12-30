/*! Open Historia — a picture of the biggest thing that came about in space © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// On the card after a skip (GameUI/whatChanged.jsx), fetched only when there is one: the world it happened to, the colony from above, or the ship. Pressed, it
// leads there. Drawn from the record as it stands, with what draws the pages of the Space screen.
import React, { useEffect, useMemo, useRef, useState } from "react";
import { reduceMotionEnabled } from "../../runtime/mapSettings.js";
import { useRuntimeState } from "../../runtime/useRuntimeState.js";
import { normalizeSpace } from "../../runtime/space/atWork.js";
import { placeAt, placeSaid } from "../../runtime/space/places.js";
import { designOf } from "../../runtime/space/age/design.js";
import { fleetsOf } from "../../runtime/space/age/fleets.js";
import { barsOf, canGreen } from "../../runtime/space/age/green.js";
import { homeWorldOf } from "../../runtime/space/age/homes.js";
import { standsAt } from "../../runtime/space/age/lands.js";
import { LISS } from "../../runtime/space/age/liss.js";
import { speakerOf } from "../../runtime/space/age/races.js";
import { standsOn } from "../../runtime/space/age/plots.js";
import { ageOf } from "../../runtime/space/age/record.js";
import { coloniesOf } from "../../runtime/space/age/standing.js";
import { worldsRound } from "../../runtime/space/age/stars.js";
import { vaultOf } from "../../runtime/space/age/vault.js";
import { bigFirst } from "../../runtime/space/age/whatHappened.js";
import { workNamed } from "../../runtime/space/age/works.js";
import { weaponNamed, weaponsIn } from "../../runtime/space/age/weapons.js";
import { groundOf } from "./colonySaid.js";
import { GroundFlat } from "./ground/GroundFlat.jsx";
import { openSpace } from "./openSpace.js";
import { PeoplePicture } from "./others/PeoplePicture.jsx";
import { ShipPicture } from "./ships/ShipPicture.jsx";
import { VaultDoor } from "./VaultCard.jsx";
import { barsNow } from "./world/worldLook.js";
import { WorkPicture } from "./works/WorkPicture.jsx";
import { WorldView } from "./world/WorldView.jsx";
import "./ground/ground.css";
import "./happened.css";

// (Less than this is news in words alone.)
const BIG = 5.5, ENOUGH = 4;
// { row, world } | { row, colony } | { row, ship } | { row, vault } | { row, work } | { row, weapon } | { row, people: whoever came to speak with him } | { row, lost: the world that was destroyed }, of the biggest that can be drawn; or null.
export const pictureOf = (world, from, to) => {
  for (const row of bigFirst(world, { from, to }).filter((one) => one.size >= BIG).slice(0, 5)) {
    const colony = coloniesOf(world, to).find(({ id }) => id === row.id), base = normalizeSpace(world?.hisSpace).bases.find(({ id }) => id === row.id), round = row.what === "star" ? worldsRound(row.id) : [], place = row.what === "world" ? row.id : round.length ? (round.find(({ kind }) => kind === "green") || round[0]).key : colony?.place || base?.place || row.place;
    if (colony && colony.plots.length >= ENOUGH) return { row, colony };
    if (row.what === "gone") return { row, lost: row.id, weapon: weaponNamed("sunderer") };
    if (row.what === "weapon") { const one = weaponsIn(world).find(({ id }) => id === row.id); if (one) return { row, weapon: weaponNamed(one.kind), at: one.at }; continue; }
    if (row.what === "work") return { row, work: workNamed(row.id), at: ageOf(world).works[row.id]?.at || "sun" };
    if (row.what === "visit") return { row, people: speakerOf(row.id) ? row.id : LISS };
    if (row.what === "vault") return { row, vault: true, place: vaultOf(world)?.place || "moon" };
    if (row.what === "built") { const fleet = fleetsOf(world).find(({ id }) => id === row.id), ship = fleet && Object.keys(fleet.ships)[0]; if (ship) return { row, ship }; continue; }
    if (place && place !== "orbit" && placeAt(place) && canGreen(place, world)) return { row, place };
  }
  return null;
};
const whole = (world) => world;
export default function HappenedPicture({ from, to }) {
  const world = useRuntimeState("world", whole), it = useMemo(() => (world ? pictureOf(world, from, to) : null), [world, from, to]), { colony, place, ship, vault, work, weapon, people, lost } = it || {};
  const at = colony?.place || place || "", bars = useMemo(() => (at ? barsNow(barsOf(world, at, to)) : null), [world, at, to]), plots = useMemo(() => (colony ? colony.plots.map((one) => ({ at: one.at, what: standsOn(one, to) || "site" })) : []), [colony, to]);
  const towns = useMemo(() => (place ? coloniesOf(world, to).filter((one) => one.place === place).map((one) => ({ id: one.id, name: one.name, people: one.people, lng: standsAt(one).lng, lat: standsAt(one).lat })) : []), [world, place, to]);
  // (Drawn only while he can see it: the card stands in a panel that is there, shut, all through the game.)
  const box = useRef(null), [seen, setSeen] = useState(false), some = Boolean(it);
  useEffect(() => { if (!some || !box.current) return undefined; const watch = new IntersectionObserver(([one]) => setSeen(one.isIntersecting)); watch.observe(box.current); return () => watch.disconnect(); }, [some]);
  if (!it) return null;
  return <button type="button" ref={box} className="oh-happened" aria-label={it.row.says} title={lost ? "See it happen" : "See it in Space"} onClick={() => openSpace(lost ? { place: lost, breaks: true } : weapon ? { level: 2, star: it.at } : work ? { level: 2, star: it.at } : people ? { place: "peoples", craft: people } : { place: ship ? "fleets" : at })}>
    <span inert aria-hidden="true" data-size={colony ? (plots.length <= 7 ? "small" : plots.length <= 19 ? "town" : undefined) : undefined}>
      {!seen ? null : colony ? <GroundFlat {...{ plots, bars }} place={at} home={homeWorldOf(world, at, to)?.look || ""} {...groundOf(colony)} label={colony.name} /> : ship ? <ShipPicture kind={ship} long={210} high={120} design={designOf(world)} /> : work || weapon ? <WorkPicture one={work || weapon} moves={false} /> : people ? <PeoplePicture id={people} /> : vault ? <VaultDoor open moves={!reduceMotionEnabled()} /> : <WorldView inPage place={place} bars={bars} towns={towns} sea={ageOf(world).worlds[place]?.named?.sea || ""} label={placeSaid(place)} />}
    </span>
  </button>;
}
