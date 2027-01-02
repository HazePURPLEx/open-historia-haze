/*! Open Historia — his people in space, on the People screen © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// Who leads his fleets, who governs his worlds and who works aboard his ships, beside everybody he knows on the Earth. All there is to know of one of them, and what he can do, is on their card over the map of space
// (Space/people/People.jsx, Space/aboard/Crew.jsx): a press shows it there. The list is runtime/space/age/upThere.js.
import React, { useMemo } from "react";
import { leaderless } from "../../../runtime/space/age/names.js";
import { upThere } from "../../../runtime/space/age/upThere.js";
import { openSpace } from "../../Space/openSpace.js";
import { PersonFace } from "../../Space/people/PersonFace.jsx";

/** Their card in space, or that page of it: the window makes way for it. */
export const showUpThere = ({ page = "people", id = "" } = {}) => { window.dispatchEvent(new CustomEvent("oh:open-panel", { detail: { panel: "map" } })); openSpace({ place: { page, pick: id } }); };

const Rows = ({ name, people, date }) => (people.length > 0 && <section aria-label={name}><small>{name}</small>
  <div className="oh-people">{people.map((one) => <button type="button" className="ohc-card oh-person" data-oh-person={one.name} key={one.id} onClick={() => showUpThere(one)}>
    <span className="oh-person-top"><PersonFace one={one} date={date} /><span><b data-no-translate>{one.name}</b><em>{one.does}</em></span></span>
    <span className="oh-person-wants" data-calls={one.calls ? "" : undefined}>{one.says}</span>
  </button>)}</div>
</section>);

export function UpThereTab({ world, date }) {
  const all = useMemo(() => upThere(world), [world]), crew = all.filter(({ page }) => page === "crew"), lead = all.filter(({ page }) => page === "people"), fleets = useMemo(() => leaderless(world), [world]);
  return <>
    <Rows name="Lead your fleets and worlds" people={lead} date={date} />
    <Rows name="Aboard your ships" people={crew} date={date} />
    {fleets.length > 0 && <article className="ohc-card"><button type="button" className="oh-win-row" onClick={() => showUpThere()}>{fleets.length === 1 ? <span>Nobody leads the <span data-no-translate>{fleets[0].name}</span></span> : <span>{`${fleets.length} fleets have nobody to lead them`}</span>}<em>Choose somebody</em></button></article>}
  </>;
}
export default UpThereTab;
