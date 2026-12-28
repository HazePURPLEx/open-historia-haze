/*! Open Historia — getting to a place on the Earth's maps © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// At the top of a province's card and of a plot's, on the Political map and the Atlas (PoliticalMap/PoliticalMap.jsx), in a game played as one person. He is there the same day; from
// up in space, on the day he lands. Which town he goes to is his to choose, and at first the one nearest to where he pressed.
import React, { useState } from "react";
import { formatGameDateReadable } from "../../runtime/gameDates.js";
import { earthNow, onEarthBy, withHimBack, withHimGoing } from "../../runtime/goOnEarth.js";
import { useSaid } from "../GameUI/power/useSaid.js";
import { GetRow, Stay } from "./GetRow.jsx";

const daySaid = (date) => formatGameDateReadable(date, "D MMMM YYYY"), alike = (a, b) => String(a).trim().toLowerCase() === String(b).trim().toLowerCase();
// `towns`: [{ name, far }], `far` how far each is from where he pressed; `inside`: what the towns are in ("United Kingdom"); `at`: the town he is at now, if it is one of them, by the map.
export function GetOnEarth({ towns, inside = "", at = "", world, date, player, round }) {
  const near = towns.length ? towns.reduce((a, b) => (b.far < a.far ? b : a)).name : "", [picked, setPicked] = useState(""), [open, setOpen] = useState(false), [stay, setStay] = useState("open"), said = useSaid({ player, date, round, source: "You (The map)" });
  const town = towns.some(({ name }) => name === picked) ? picked : near; if (!town || !world || !date) return null;
  const where = inside && !alike(inside, town) ? `${town}, ${inside}` : town, now = earthNow(world, date), here = Boolean(now) && (alike(now.where, where) || (!now.went && at === town)), by = onEarthBy(world, date), several = towns.length > 1;
  const choose = several && <label><span>Where</span><select value={town} onChange={(event) => setPicked(event.target.value)}>{towns.map(({ name }) => <option key={name} value={name} data-no-translate="">{name}</option>)}</select></label>;
  if (here) return <GetRow line={["You are here", now.until ? `until ${daySaid(now.until)}` : several ? town : ""]} busy={said.busy} error={said.error} ways={now.went ? [{ key: "back", label: "Go home", press: () => void said.write((was) => withHimBack(was)) }] : []}>{several && <div className="oh-get-form">{choose}</div>}</GetRow>;
  return <GetRow line={by.problem ? null : by.on === date ? ["You would be there", "Today", true] : ["You would be there on", daySaid(by.on)]} problem={by.problem} busy={said.busy} error={said.error} ways={by.problem ? [] : [{ key: "go", label: "Go there", open, press: () => setOpen(!open) }]}>
    {open && !by.problem && <div className="oh-get-form">{choose}<Stay value={stay} busy={said.busy} onChange={setStay} /><button type="button" className="oh-get-go" disabled={said.busy} onClick={() => void said.write((was) => withHimGoing(was, { where, stay }, { date }), () => setOpen(false))}>Go</button></div>}
  </GetRow>;
}
