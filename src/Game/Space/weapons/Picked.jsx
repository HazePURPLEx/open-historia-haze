/*! Open Historia — the superweapon he has picked on the map, at the top of the card beside it © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// What it does, where it is, and what to press next (mover.js). Its own star's card has the rest (Weapons.jsx).
import React from "react";
import { atSaid, legSaid, starSaid, weaponBrings, weaponsIn } from "../../../runtime/space/age/weapons.js";
import { moonPlace } from "../../../runtime/space/age/stars.js";
import { daySaid } from "../spaceView.js";
import { TakeIt } from "./TakeIt.jsx";
import { DestroyIt, FreezeIt } from "./Weapons.jsx";

export function Picked({ id, ...shared }) {
  const { world, go, when, map } = shared;
  const one = weaponsIn(world).find((each) => each.id === id); if (!one) return null; const at = one.aim?.place || one.over || one.work?.place || one.by;
  return <><article className="oh-works">
    <h2>{one.name}</h2>
    <p>{weaponBrings(world, one.kind)}</p>
    {one.leg ? <div className="oh-space-line"><span>{`On its way to ${legSaid(one.leg)}`}</span><b data-no-translate="">{daySaid(one.leg.due)}</b></div> : <><div className="oh-space-line"><span>Where it is</span><b>{at ? atSaid(at) : starSaid(one.at)}</b></div><p className="oh-space-says">{one.kind === "stone" ? "Press a region of a world, and it flies there and strikes it." : one.kind === "scythe" ? "Press a region of a world, and it flies there and burns its trench." : one.kind === "moon" ? "Press the star it should go to, on the map." : "Press where it should go, on the map."}</p></>}
    {one.kind === "moon" && !one.leg && <button type="button" className="oh-space-go" data-quiet="" onClick={() => go({ page: "", pick: "", place: moonPlace(one.at) })}>Go to it</button>}
    <TakeIt {...{ one, world, when, map }} />
    <button type="button" className="oh-win-quiet" onClick={() => go({ page: "", pick: "" })}>Leave it</button>
  </article>
    {/* What it can do to the world it stands by, without looking for it on that world's own card. */}
    {at && !one.leg && one.kind === "sunderer" && <DestroyIt aimed={Boolean(one.aim)} {...shared} place={at} />}
    {at && !one.leg && one.kind === "winter" && <FreezeIt hung={Boolean(one.over)} {...shared} place={at} />}
  </>;
}
