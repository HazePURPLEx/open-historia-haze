/*! Open Historia — Nova Prime, beside it on the one map © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// "its a lush paradise but empty" (HazePURPLEx, 2026-12-26). The world with the three places he stood in, and each of them close up (`at.spot`, one of
// NOVA_PLACES): as he remembers it until a ship of his is there, and as it is from then on. What he does there is for him to begin: a fleet sent, a city
// founded, a scene with the Mirror of that life (the scene screen's own picker, with the place filled in). Only there once he has been in the Vault: runtime/space/age/nova.js.
import React, { useEffect, useMemo } from "react";
import { withOrder, fleetsOf } from "../../runtime/space/age/fleets.js";
import { NOVA, novaOn, withNovaCapital } from "../../runtime/space/age/nova.js";
import { AGE_ENGINES } from "../../runtime/space/orbits.js";
import { placeAt } from "../../runtime/space/places.js";
import { askForScene } from "../GameUI/sceneOpen.js";
import { peopleSaid } from "./colonySaid.js";
import { YouThere } from "./Him.jsx";
import { OnePerson } from "./OnePerson.jsx";
import { daySaid, spanSaid } from "./spaceView.js";
import { WorkIt } from "./weapons/AtWork.jsx";
import { DestroyIt, FreezeIt } from "./weapons/Weapons.jsx";
import "./colony.css";
import { NewStation, StationsHere } from "./stations/StationsHere.jsx";

const NOTHING = [], WORLD = placeAt(NOVA);
const LIFE = { warlord: "the Warlord", architect: "the Architect", paragon: "the Paragon" };

export function NovaCard({ at, world, player, when, said, go, map, close, onTree }) {
  const { date } = when, now = useMemo(() => novaOn(world, date), [world, date]), one = now?.places.find(({ key }) => key === at.spot), first = (name) => name.split(" ")[0], { ground } = map, shore = one?.key || "";
  // (Nothing stands on the three shores but what he left there, and nothing is built on them.)
  useEffect(() => { if (!shore) return undefined; ground({ shore, plots: NOTHING, free: NOTHING, pick: -1, towers: false }); return () => ground(null); }, [ground, shore]);
  if (!now) return null;
  const free = fleetsOf(world).filter((fleet) => !now.fleets.some((each) => each.fleet === fleet)), write = (change) => void said.write(change);
  return <>
    {one ? <article>
      <small>Where you stood as {LIFE[one.form]}</small>
      <p>{one.says}</p>
      {one.her ? now.here ? <button type="button" className="oh-space-go" onClick={() => { askForScene({ with: [one.her.name], place: `Nova Prime, ${one.name.toLowerCase()}`, form: one.form }); close(); }}>Be here with <span data-no-translate="">{first(one.her.name)}</span></button>
        : <p className="oh-space-under">You can bring <span data-no-translate="">{first(one.her.name)}</span> here once a ship of yours has come.</p> : null}
    </article> : <article>
      <p>{now.colony ? "Seas, forests, and air to breathe. Nobody lived here before you." : WORLD.says}</p>
      <div className="oh-space-line"><span>Size</span><b>{WORLD.about.split(". ")[0]}</b></div>
      {now.reached ? <div className="oh-space-line"><span>Reached</span><b data-no-translate="">{daySaid(now.reached)}</b></div> : <div className="oh-space-line"><span>The way there</span><b>{now.road ? now.road.days ? `${spanSaid(now.road.days)} by ${AGE_ENGINES[now.road.engine]?.label || "your fastest ship"}` : "One step" : "No ship of yours can reach it yet"}</b></div>}
      {now.colony && <div className="oh-space-line"><span>Living there</span><b>{peopleSaid(now.colonies.reduce((sum, each) => sum + each.people, 0))}</b></div>}
    </article>}
    <article>
      <small>Where you stood</small>
      {now.places.map(({ key, name, form }) => <button type="button" className="oh-win-row" key={key} aria-pressed={key === shore} onClick={() => go({ spot: key === shore ? "" : key })}><span>{name}</span><em>As {LIFE[form]}</em></button>)}
    </article>
    {!one && now.reached && <StationsHere first place={NOVA} {...{ world, player, when, said, go, map, onTree }} pick={at.pick} />}
    {!one && now.reached && <StationsHere place={NOVA} {...{ world, player, when, said, go, map, onTree }} pick={at.pick} />}
    {!one && now.reached && <NewStation place={NOVA} form={at.form} {...{ world, player, when, said, go, map, onTree }} />}
    {!one && <OnePerson {...{ world, player }}><YouThere place={NOVA} world={world} when={when} said={said} /></OnePerson>}
    {!one && <article>
      <small>Your ships</small>
      {now.fleets.map(({ fleet, there, on }) => <p key={fleet.id}><span data-no-translate="">{fleet.name}</span> {there ? "is there." : <>gets there on <span data-no-translate="">{daySaid(on)}</span>.</>}</p>)}
      {now.road && free.map((fleet) => <button type="button" className="oh-win-row" key={fleet.id} disabled={said.busy} onClick={() => write((was) => withOrder(was, player, fleet.id, { do: fleet.ships.ark && !now.colony ? "carry" : "go", to: NOVA }, when))}><span>Send <span data-no-translate="">{fleet.name}</span></span><em>{fleet.ships.ark && !now.colony ? "To settle it" : "To go there"}</em></button>)}
      {!fleetsOf(world).length && <button type="button" className="oh-win-row" onClick={() => go({ page: "fleets", pick: "yard" })}><span>Build your first ship</span></button>}
    </article>}
    {!one && now.colony && <article>
      <small>The city</small>
      {now.colonies.map((each) => <button type="button" className="oh-win-row" key={each.id} onClick={() => go({ colony: each.id })}><span>Go down to <span data-no-translate="">{each.name}</span></span></button>)}
      {now.capital ? <><p>Your capital since <span data-no-translate="">{daySaid(now.capital)}</span>. Ships can be built and sent out from here.</p><button type="button" className="oh-win-quiet" disabled={said.busy} onClick={() => write((was) => withNovaCapital(was, false, when))}>Make it an ordinary city again</button></>
        : <button type="button" className="oh-space-go" data-quiet="" disabled={said.busy} onClick={() => write((was) => withNovaCapital(was, true, when))}>Make it your capital</button>}
    </article>}
    <DestroyIt aimed {...{ place: NOVA, world, player, when, said }} />
    <FreezeIt hung {...{ place: NOVA, world, when, said }} />
    <WorkIt busy {...{ place: NOVA, world, when, said }} />
    <DestroyIt {...{ place: NOVA, world, player, when, said }} />
    <FreezeIt {...{ place: NOVA, world, when, said }} />
    <WorkIt {...{ place: NOVA, world, when, said }} />
    {said.error && <p role="alert" className="oh-space-no">{said.error}</p>}
  </>;
}
export default NovaCard;
