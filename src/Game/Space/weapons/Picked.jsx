/*! Open Historia — the superweapon he has picked on the map, at the top of the card beside it © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// What it does, where it is, and what to press next (mover.js). Its own star's card has the rest (Weapons.jsx).
import React from "react";
import { atSaid, legSaid, starSaid, weaponBrings, weaponsIn } from "../../../runtime/space/age/weapons.js";
import { moonPlace } from "../../../runtime/space/age/stars.js";
import { daySaid } from "../spaceView.js";
import { StarPart, WARS } from "./AtWork.jsx";
import { TakeIt } from "./TakeIt.jsx";
import { DestroyIt, FreezeIt } from "./Weapons.jsx";

const upper = (text) => text.replace(/^the /, "The ");
export function Picked({ id, ...shared }) {
  const { world, player, go, when, said, map } = shared;
  const one = weaponsIn(world).find((each) => each.id === id); if (!one) return null; const at = one.aim?.place || one.over || (one.kind !== "maw" && one.work?.place) || one.by; // (The Maw eats from beside its star, where the map has it: onMap.js.)
  return <><article className="oh-works">
    <h2>{one.name}</h2>
    <p>{weaponBrings(world, one.kind)}</p>
    {one.leg ? <div className="oh-space-line"><span>{`On its way to ${legSaid(one.leg)}`}</span><b data-no-translate="">{daySaid(one.leg.due)}</b></div> : <><div className="oh-space-line"><span>Where it is</span><b>{upper(at ? atSaid(at) : starSaid(one.at))}</b></div>{/* (What it is at work on, and into a war on the Earth from here: there is nothing to press for that on the map.) */}{(one.work || (WARS.has(one.kind) && one.at === "sun")) && <StarPart {...{ one, world, player, when, said }} />}<p className="oh-space-says">{one.kind === "stone" ? "Right-click a region of a world, and it flies there and strikes it." : one.kind === "scythe" ? "Right-click a region of a world, and it flies there and burns its trench." : one.kind === "moon" ? "Right-click the star it should go to, on the map." : WARS.has(one.kind) && one.at === "sun" ? "Or right-click a star on the map, and it goes there." : "Right-click where it should go, on the map."}</p></>}
    {one.kind === "moon" && !one.leg && <button type="button" className="oh-space-go" data-quiet="" onClick={() => go({ page: "", pick: "", place: moonPlace(one.at) })}>Go to it</button>}
    <TakeIt {...{ one, world, when, map }} />
    <button type="button" className="oh-win-quiet" onClick={() => go({ page: "", pick: "" })}>Leave it</button>
  </article>
    {/* What it can do to the world it stands by, without looking for it on that world's own card. */}
    {at && !one.leg && one.kind === "sunderer" && <DestroyIt aimed={Boolean(one.aim)} {...shared} place={at} />}
    {at && !one.leg && one.kind === "winter" && <FreezeIt hung={Boolean(one.over)} {...shared} place={at} />}
  </>;
}
