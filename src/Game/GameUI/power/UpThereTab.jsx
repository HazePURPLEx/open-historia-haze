/*! Open Historia — who has a say in space, on the Power screen © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// What waits for an answer, how far the countries have come, those of his who want something of their own and the peoples he has met, beside how he stands on the Earth. What can be done about any of them is on their
// card over the map of space (Space/CountriesPage.jsx, Space/Factions.jsx, Space/others/PeopleCard.jsx): a press shows it there. The list is runtime/space/age/powerUpThere.js.
import React, { useMemo, useState } from "react";
import { countryUpThere, powerUpThere } from "../../../runtime/space/age/powerUpThere.js";
import { askedOnEarth, openSpace } from "../../Space/openSpace.js";
import { daySaid } from "../../Space/spaceView.js";

// (The window makes way for the card.)
const show = (to) => { window.dispatchEvent(new CustomEvent("oh:open-panel", { detail: { panel: "map" } })); openSpace(to); };
const FIRST = 6;
const Row = ({ name, says, more = "", to, calls = false }) => <button type="button" className="oh-win-row" data-calls={calls ? "" : undefined} onClick={() => show(to)}><span data-no-translate>{name}</span><em>{says}{more && <span data-no-translate>{`, ${more}`}</span>}</em></button>;
function Part({ title, rows }) {
  const [all, setAll] = useState(false); if (!rows.length) return null;
  return <article className="ohc-card"><small>{title}</small>{(all ? rows : rows.slice(0, FIRST)).map((one) => <Row key={one.name} {...one} />)}
    {rows.length > FIRST && <button type="button" className="oh-win-quiet" onClick={() => setAll(!all)}>{all ? "Show fewer" : <><span>Show all</span> <span data-no-translate>{rows.length}</span></>}</button>}</article>;
}

export function UpThereTab({ world, date }) {
  const now = useMemo(() => powerUpThere(world, date), [world, date]);
  return <div className="oh-country">
    <Part title="Waits for your answer" rows={now.asks.map(({ id, says, page, pick }) => ({ name: says, says: "Answer", to: page ? { place: { page, pick } } : askedOnEarth(id), calls: true }))} />
    <Part title="The countries in space" rows={[...now.countries.map(({ name, says, homes }) => ({ name, says, more: homes, to: { place: { page: "countries", pick: name } } })), ...now.owners.map(({ name, says, place }) => ({ name, says, to: { place } }))]} />
    <Part title="Yours who want something of their own" rows={now.factions.map(({ id, name, mood }) => ({ name, says: mood, to: { place: { page: "factions", pick: id } } }))} />
    <Part title="Peoples you have met" rows={now.peoples.map(({ id, name, met }) => ({ name, says: `Since ${daySaid(met)}`, to: { place: { page: "peoples", pick: id } } }))} />
  </div>;
}

/** On a country's own page: how far it has come up there. */
export function CountryUpThere({ world, place, date }) {
  const now = useMemo(() => countryUpThere(world, place, date), [world, place, date]); if (!now) return null;
  return <article className="ohc-card oh-win-set"><small>In space</small><Row name={now.says || now.homes} says="Show in space" to={{ place: { page: "countries", pick: place } }} />{now.says && now.homes && <p data-no-translate>{now.homes}</p>}</article>;
}
export default UpThereTab;
