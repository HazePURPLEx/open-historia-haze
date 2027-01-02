/*! Open Historia — the one map's card in a game run as a country © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// Going up there is what one person does with his own money and what he has found (runtime/space/). Whoever leads a country or a group has neither, so
// the map is his to look at: every world and star, and who has a base where, his own country among them. Nothing here is written, and nothing bought.
import React, { useState } from "react";
import { spaceBodyOf } from "../../runtime/markerFamily.js";
import { kmBetween } from "../../runtime/space/orbits.js";
import { PLACES, placeAt } from "../../runtime/space/places.js";
import { GREAT_PLACES, REGION_COUNT } from "../../runtime/space/age/galaxy.js";
import { REGION_WORLDS, REGIONS, regionAt } from "../../runtime/space/age/galaxyShape.js";
import { landAt } from "../../runtime/space/age/lands.js";
import { othersOn } from "../../runtime/space/age/settled.js";
import { STARS, starNamed, worldsRound } from "../../runtime/space/age/stars.js";
import { sightOfRegion } from "../../runtime/space/map/sight.js";
import { DarkCard, DarkRest } from "./galaxy/Dark.jsx";
import { lightYears, manySaid } from "./galaxy/galaxySaid.js";
import { Country, LandHead, LandsList, Theirs } from "./LandCard.jsx";
import { SightCard, sightAt } from "./Sights.jsx";
import { farSaid, kmSaid } from "./spaceView.js";

const capital = (text) => text.slice(0, 1).toUpperCase() + text.slice(1), clean = (value) => String(value ?? "").trim();
const UP = new Set(["", "active", "damaged", "inactive", "under_construction"]);
// What everybody has round the Earth.
const roundEarth = (world) => (world?.markers || []).filter((one) => clean(one?.name) && UP.has(clean(one.status).toLowerCase()) && spaceBodyOf(one) === "orbit");
const GROUNDS = Object.keys(PLACES).filter((key) => key !== "orbit");

export function Looking({ at, world, when, go }) {
  const { level, star, place, spot } = at;
  if (level === 4 || (level === 3 && at.region)) return at.region ? sightOfRegion(world, at.region, when.date) === "dark" ? <DarkCard /> : <Region n={at.region} /> : <Galaxy {...{ go, world, when }} />;
  if (level < 3 && sightAt(at)) return <SightCard at={at} />;
  if (place === "orbit") return <Earth world={world} />;
  if (place) return <World key={place} {...{ place, spot, world, when, go }} />;
  if (level === 3) return <Stars go={go} />;
  return star === "sun" ? <Sun when={when} world={world} go={go} /> : <Star star={star} go={go} />;
}

function Galaxy({ go, world, when }) {
  const known = (one) => sightOfRegion(world, regionAt(one.x, one.y).n, when.date) !== "dark";
  return <>
    <article><p>{`Its ${REGION_COUNT} regions, and nobody from the Earth in any of them.`}</p><DarkRest /></article>
    <article>
      <small>Great places</small>
      {GREAT_PLACES.filter(known).map((one) => <button type="button" className="oh-win-row" key={one.key} onClick={() => go(one.key === "sun" ? { star: "sun", level: 2 } : { region: regionAt(one.x, one.y).n, level: 4 })}><span>{one.name}</span></button>)}
    </article>
  </>;
}

// One region of it, pressed or come close to.
function Region({ n }) {
  const region = REGIONS[n - 1], home = region?.fromSun < 1;
  if (!region) return null;
  return <article>
    <p>{home ? "The Earth is in it, and every star near it." : "Nobody has been here."}</p>
    <div className="oh-space-line"><span>From the Sun</span><b>{home ? "Around it" : lightYears(region.fromSun)}</b></div>
    <div className="oh-space-line"><span>Worlds worth living on</span><b>{`About ${manySaid(REGION_WORLDS)}`}</b></div>
  </article>;
}

function Stars({ go }) {
  const [all, setAll] = useState(false);
  return <>
    <article><p className="oh-space-says">Nobody has been to any of them.</p></article>
    <article>
      <small>The nearest first</small>
      <button type="button" className="oh-win-row" onClick={() => go({ star: "sun", level: 2 })}><span>The Sun</span><em>Home</em></button>
      {(all ? STARS : STARS.slice(0, 10)).map(({ key, name }) => <button type="button" className="oh-win-row" key={key} onClick={() => go({ star: key, level: 2 })}><span>{name}</span><em>{farSaid(key)}</em></button>)}
      <button type="button" className="oh-win-quiet" onClick={() => setAll(!all)}>{all ? "Show fewer" : `Show all ${STARS.length}`}</button>
    </article>
  </>;
}

function Star({ star, go }) {
  const one = starNamed(star), worlds = worldsRound(star);
  return <>
    <article><p className="oh-space-says">{capital(one.kind)}, {farSaid(star)} away.</p>{(one.wonder || one.says) && <p>{one.wonder || one.says}</p>}</article>
    <article>
      <small>{worlds.length === 1 ? "Its world" : `Its ${worlds.length} worlds`}</small>
      <p className="oh-space-under">A telescope shows how big they are. Nobody has seen one close up.</p>
      {worlds.map((it) => <button type="button" className="oh-win-row" key={it.key} onClick={() => go({ place: it.key, level: 1 })}><span>{it.name}</span><em>{it.real ? "Known from the Earth" : "Not visited yet"}</em></button>)}
    </article>
  </>;
}

// Everybody's bases, a world at a time.
function Sun({ world, when, go }) {
  const orbit = roundEarth(world).length, rows = GROUNDS.flatMap((place) => othersOn(world, place, when.date).map((one) => ({ ...one, place })));
  return <>
    <article>
      <small>Who is out there</small>
      <button type="button" className="oh-win-row" onClick={() => go({ place: "orbit" })}><span>Round the Earth</span><em>{orbit || "Nothing of note"}</em></button>
      {rows.map((one) => <button type="button" className="oh-win-row" key={`${one.place}:${one.id}`} onClick={() => go({ place: one.place, spot: one.land, level: 1 })}><span data-no-translate="">{one.name}{one.owner && <i><Country code={one.owner} /></i>}</span><em>{PLACES[one.place].name}</em></button>)}
      {!rows.length && <p>No country has a base on another world yet.</p>}
    </article>
    <article><small>Its worlds</small>{GROUNDS.map((place) => <button type="button" className="oh-win-row" key={place} onClick={() => go({ place })}><span>{PLACES[place].name}</span></button>)}</article>
  </>;
}

function Earth({ world }) {
  const rows = roundEarth(world);
  return <article>
    <small>Up there now</small>
    {rows.map((one) => <div className="oh-space-line" key={clean(one.id) || one.name}><span data-no-translate="">{one.name}</span>{clean(one.ownerCode) && <b><Country code={one.ownerCode} /></b>}</div>)}
    {!rows.length && <p>Nothing of note.</p>}
  </article>;
}

function World({ place, spot, world, when, go }) {
  const { date } = when, here = PLACES[place], it = placeAt(place), land = spot && landAt(place, spot), theirs = othersOn(world, place, date);
  if (land) return <>
    <LandHead {...{ place, land, world, date, go }} />
    {theirs.filter((one) => one.land === spot).map((one) => <Theirs key={one.id} one={one} />)}
  </>;
  return <>
    <article>
      {here ? <p className="oh-space-says">{here.says}</p> : <><p>{it.about}</p><p className="oh-space-under">A telescope shows how big it is. Nobody has seen it close up.</p></>}
      {here && place !== "moon" && <div className="oh-space-line"><span>From the Earth today</span><b>{kmSaid(kmBetween("earth", place, date))}</b></div>}
    </article>
    {theirs.length > 0 && <article><small>Who is there</small>{theirs.map((one) => (one.land ? <button type="button" className="oh-win-row" key={one.id} onClick={() => go({ spot: one.land })}><span data-no-translate="">{one.name}<i>{landAt(place, one.land).name}</i></span><em><Country code={one.owner} /></em></button> : <Theirs key={one.id} one={one} />))}</article>}
    {here && <LandsList {...{ place, world, when, go }} />}
  </>;
}
