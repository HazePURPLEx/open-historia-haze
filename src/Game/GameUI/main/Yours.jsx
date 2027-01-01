/*! Open Historia — what is his, at the left of the one main screen © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
import React, { useMemo, useState } from "react";
import { formatGameDateShort } from "../../../runtime/gameDates.js";
import { personStatRow } from "../../../runtime/person.js";
import { openSpace } from "../../Space/openSpace.js";
import { mapOf } from "../../Space/send/ShipsPanel.jsx";
import { shortMoneyWith } from "../characterScreen.jsx";
import { openCharacterTab } from "../characterTabs.js";
import { Icon } from "../menu/icons.jsx";
import { PhotoOr } from "../people/FacePhoto.jsx";
import { openPeople, openPersonPage } from "../personOpen.js";
import { openPower } from "../power/openPower.js";
import { showOnMap } from "../../PoliticalMap/store.js";
import { spotOf } from "../window/spots.js";
import { goTo } from "../window/trail.js";
import { useLife } from "./useLife.js";
import { startDay, yoursOf } from "./yours.js";

const initials = (name) => String(name).split(/\s+/).filter(Boolean).slice(0, 2).map((word) => word[0]).join("").toUpperCase();
const many = (count) => (count >= 1e6 ? `${(count / 1e6).toFixed(count >= 1e7 ? 0 : 1)}m` : count >= 1e4 ? `${Math.round(count / 1e3)}k` : Number(count).toLocaleString("en-GB"));

export function Yours() {
  const { world, date, player } = useLife(), [whole, setWhole] = useState(false), parts = useMemo(() => yoursOf(world, { player, date, whole }), [world, player, date, whole]);
  if (!parts.length) return null;
  const row = personStatRow(world?.person, world?.character?.settings?.fortuneStat || "fortune"), said = shortMoneyWith({ prefix: row?.prefix ?? "£", suffix: row?.suffix ?? "" });
  const page = (key) => { if (key === "people") openPeople(); else if (key === "business") openCharacterTab("corporation"); else if (key === "power") openPower(); else if (key === "ships") openSpace({ place: "fleets" }); };
  const go = (to) => () => {
    if (to.tab) openCharacterTab(to.tab); else if (to.person) openPersonPage(to.person); else if (to.company) { const spot = spotOf(world, { kind: "company", name: to.company }); if (!spot || !goTo(spot)) openCharacterTab("corporation"); }
    else if (to.country) showOnMap({ country: to.country }); else if (to.world) openSpace({ place: { colony: to.world } }); else if (to.ship) openSpace(mapOf(to.ship));
  };
  const note = (one) => one.sum !== undefined ? (one.sum ? <em data-no-translate="" data-up={one.sum > 0 ? "" : undefined}>{said(one.sum, { signed: true })}</em> : null)
    : one.starts ? <em>Starts <span data-no-translate="">{startDay(one.starts, date)}</span></em> : one.cost ? <em><span data-no-translate="">{said(one.cost)}</span> a month</em> : one.jobs ? <em>{`${one.jobs} ${one.jobs === 1 ? "job" : "jobs"} this month`}</em>
      : one.people !== undefined ? (one.people > 0 ? <em><span data-no-translate="">{many(one.people)}</span> people</em> : null)
        : one.note ? <em data-calls={one.calls ? "" : undefined}>{one.note}{one.due && <>, <span data-no-translate="">{formatGameDateShort(one.due)}</span></>}</em> : null;
  return <nav className="oh-main-box oh-main-yours oh-along" aria-label="Yours">
    {parts.map(({ key, title, all, many: had, rows }) => <section key={key}>
      {title && (all || had > rows.length || whole ? <button type="button" className="oh-main-head" onClick={all ? () => page(all.page) : () => setWhole(!whole)} aria-expanded={all ? undefined : whole}><span>{title}</span>{had > rows.length ? <i data-no-translate="">{had}</i> : null}</button> : <h2>{title}</h2>)}
      {rows.map((one) => <button type="button" key={one.key} onClick={go(one.go)}>
        <span className="oh-main-face" aria-hidden="true">{one.face ? <PhotoOr name={one.face}><b data-no-translate="">{initials(one.face)}</b></PhotoOr> : <Icon name={one.icon} />}</span>
        <span data-no-translate={one.key === "nowork" ? undefined : ""}>{one.name}</span>{note(one)}{one.calls && !one.note && <u role="img" aria-label="Waits for you" />}
      </button>)}
    </section>)}
  </nav>;
}
