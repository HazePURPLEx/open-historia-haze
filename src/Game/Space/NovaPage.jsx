/*! Open Historia — Nova Prime © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// "its a lush paradise but empty" (HazePURPLEx, 2026-12-26). The world from space with the three places he stood in, and each of them close up: as he
// remembers it until a ship of his is there, and as it is from then on. What he does there is for him to begin: a fleet sent, a city founded, a scene
// with the Mirror of that life (the scene screen's own picker, with the place filled in). Only there once he has been in the Vault: runtime/space/age/nova.js.
import React, { useMemo, useState } from "react";
import { withOrder, fleetsOf } from "../../runtime/space/age/fleets.js";
import { NOVA, novaOn, withNovaCapital } from "../../runtime/space/age/nova.js";
import { asFound } from "../../runtime/space/age/green.js";
import { AGE_ENGINES } from "../../runtime/space/orbits.js";
import { placeAt } from "../../runtime/space/places.js";
import { askForScene } from "../GameUI/sceneOpen.js";
import { peopleSaid } from "./colonySaid.js";
import { Ground } from "./Ground.jsx";
import { YouThere } from "./Him.jsx";
import { daySaid, spanSaid } from "./spaceView.js";
import { barsNow } from "./world/worldLook.js";
import { WorldView } from "./world/WorldView.jsx";
import "./colony.css";

const NOTHING = [], BARS = barsNow(asFound(NOVA)), WORLD = placeAt(NOVA);
const LIFE = { warlord: "the Warlord", architect: "the Architect", paragon: "the Paragon" };
// (Nobody lives at the three places, so they have no lights.)
const townsOf = (now) => [...(now?.places || []).map(({ key, name, spot }) => ({ id: key, name, people: 0, ...spot })), ...(now?.colony ? [{ id: now.colony.id, name: now.colony.name, people: now.colony.people, ...now.colony.spot }] : [])];

export function NovaPage({ world, player, when, said, onBack, onClose, onColony, onFleets }) {
  const { date } = when, { now, towns } = useMemo(() => { const it = novaOn(world, when.date); return { now: it, towns: townsOf(it) }; }, [world, when.date]), [at, setAt] = useState(""), [flat, setFlat] = useState(false), one = now?.places.find(({ key }) => key === at), first = (name) => name.split(" ")[0];
  if (!now) return null;
  const free = fleetsOf(world).filter((fleet) => !now.fleets.some((each) => each.fleet === fleet)), write = (change) => void said.write(change);
  return <section className="ohc-screen oh-win oh-space oh-colony" role="dialog" aria-label={WORLD.name}>
    <div className="oh-colony-ground">{one ? <Ground key={one.key} place={NOVA} shore={one.key} plots={NOTHING} free={NOTHING} bars={BARS} flat={flat} label={`${one.name} on Nova Prime`} /> : <WorldView place={NOVA} bars={BARS} towns={towns} label="Nova Prime from space" />}</div>
    <header>
      <h2><button type="button" onClick={one ? () => setAt("") : onBack} aria-label="Back">‹</button>{one ? one.name : WORLD.name}</h2>
      <p>{now.reached || !one ? "100 light years from the Sun" : "As you remember it"}</p>
    </header>
    <button type="button" className="ohc-close oh-win-close" aria-label="Close" onClick={onClose}>✕</button>
    {one && <button type="button" className="oh-colony-far" aria-pressed={flat} onClick={() => setFlat(!flat)}>{flat ? "In 3D" : "From above"}</button>}
    <aside aria-label={one ? one.name : WORLD.name}>
      {one ? <article>
        <small>Where you stood as {LIFE[one.form]}</small>
        <p>{one.says}</p>
        {one.her ? now.here ? <button type="button" className="oh-space-go" onClick={() => { askForScene({ with: [one.her.name], place: `Nova Prime, ${one.name.toLowerCase()}`, form: one.form }); onClose(); }}>Be here with <span data-no-translate="">{first(one.her.name)}</span></button>
          : <p className="oh-space-under">You can bring <span data-no-translate="">{first(one.her.name)}</span> here once a ship of yours has come.</p> : null}
      </article> : <article>
        <p>{now.colony ? "Seas, forests, and air to breathe. Nobody lived here before you." : WORLD.says}</p>
        <div className="oh-space-line"><span>Size</span><b>{WORLD.about.split(". ")[0]}</b></div>
        {now.reached ? <div className="oh-space-line"><span>Reached</span><b data-no-translate="">{daySaid(now.reached)}</b></div> : <div className="oh-space-line"><span>The way there</span><b>{now.road ? now.road.days ? `${spanSaid(now.road.days)} by ${AGE_ENGINES[now.road.engine]?.label || "your fastest ship"}` : "One step" : "No ship of yours can reach it yet"}</b></div>}
        {now.colony && <div className="oh-space-line"><span>Living there</span><b>{peopleSaid(now.colony.people)}</b></div>}
      </article>}
      <article>
        <small>Where you stood</small>
        {now.places.map(({ key, name, form }) => <button type="button" className="oh-win-row" key={key} aria-pressed={key === at} onClick={() => setAt(key === at ? "" : key)}><span>{name}</span><em>As {LIFE[form]}</em></button>)}
      </article>
      {!one && <YouThere place={NOVA} world={world} when={when} said={said} />}
      {!one && <article>
        <small>Your ships</small>
        {now.fleets.map(({ fleet, there, on }) => <p key={fleet.id}><span data-no-translate="">{fleet.name}</span> {there ? "is there." : <>gets there on <span data-no-translate="">{daySaid(on)}</span>.</>}</p>)}
        {now.road && free.map((fleet) => <button type="button" className="oh-win-row" key={fleet.id} disabled={said.busy} onClick={() => write((was) => withOrder(was, player, fleet.id, { do: fleet.ships.ark && !now.colony ? "carry" : "go", to: NOVA }, when))}><span>Send <span data-no-translate="">{fleet.name}</span></span><em>{fleet.ships.ark && !now.colony ? "To settle it" : "To go there"}</em></button>)}
        {!fleetsOf(world).length && <button type="button" className="oh-win-row" onClick={onFleets}><span>Build your first ship</span></button>}
      </article>}
      {!one && now.colony && <article>
        <small>The city</small>
        <button type="button" className="oh-win-row" onClick={() => onColony(now.colony.id)}><span>Go down to <span data-no-translate="">{now.colony.name}</span></span></button>
        {now.capital ? <><p>Your capital since <span data-no-translate="">{daySaid(now.capital)}</span>. Ships can be built and sent out from here.</p><button type="button" className="oh-win-quiet" disabled={said.busy} onClick={() => write((was) => withNovaCapital(was, false, when))}>Make it an ordinary city again</button></>
          : <button type="button" className="oh-space-go" data-quiet="" disabled={said.busy} onClick={() => write((was) => withNovaCapital(was, true, when))}>Make it your capital</button>}
      </article>}
      {said.error && <p role="alert" className="oh-space-no">{said.error}</p>}
    </aside>
  </section>;
}
export default NovaPage;
