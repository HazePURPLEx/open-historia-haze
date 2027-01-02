/*! Open Historia — his home's and his work's card in a city: going there, and what there is to do © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// As a bar's or a shop's is (SpotCard.jsx), with the same going, the same evening and the same plans. His pages have the rest.
import React, { useMemo, useState } from "react";
import { normalizeCharacter, paydayAhead } from "../../../runtime/character.js";
import { withHimBack } from "../../../runtime/goOnEarth.js";
import { placeSaid, withHimAt } from "../../../runtime/townPlaces.js";
import { askForEvening } from "../../GameUI/evening/eveningOpen.js";
import { useSaid } from "../../GameUI/power/useSaid.js";
import { LIFE_ICONS } from "../../Map/lifeIcons.js";
import { placeProperty, placeWork } from "../../Map/placingProperty.js";
import { openLife } from "../openHis.js";
import { atHis, livesIn } from "./inTown.js";
import { DO_LOOKS } from "./looks.js";
import { Close, Line } from "./PlaceParts.jsx";
import { Company, GoThere, PlanIt, whoMayCome } from "./SpotCard.jsx";

// `row`: his home or his job as the map has it (lifeMarks.js lifeOn), `lng` and `lat` with it; `him`: where he is, by the map.
export function HisCard({ row, town, him, world, date, player, round, onClose }) {
  const said = useSaid({ player, date, round, source: "You (The map)" }), [open, setOpen] = useState(""), [done, setDone] = useState("");
  const work = row.kind === "job", lives = !work && livesIn(world, row.id), job = work ? normalizeCharacter(world.character).jobs.find((one) => one.id === row.id) : null;
  const { here, back } = atHis(world, { ...row, lives }, town, him, date), where = placeSaid(row, town), people = useMemo(() => (lives ? whoMayCome(world, date) : work ? whoMayCome(world, date, { against: true }) : []), [lives, work, world, date]);
  const turn = (key) => { setDone(""); said.setError(""); setOpen((was) => (was === key ? "" : key)); }, finish = (key) => () => { setOpen(""); setDone(key); };
  const go = () => void said.write((was) => (lives && back ? withHimBack(was) : withHimAt(was, row, { town, stay: 1 }, { date })));
  const does = [
    (lives || work) && { key: "evening", needs: true, paths: DO_LOOKS.people, title: "Be here with someone", sub: "Talk, or do something together", form: <Company people={people} onPick={(who) => askForEvening({ with: who, at: work ? "work" : "home", place: where })} /> },
    { key: "plan", paths: DO_LOOKS.plan, title: here ? "Plan something here" : "Plan something there", sub: done === "plan" ? "It's in your week" : "Pick a day and who with. It goes in your week", form: <PlanIt kind={row.kind} date={date} people={whoMayCome(world, date)} said={said} where={where} onDone={finish("plan")} /> },
    { key: "page", paths: LIFE_ICONS[row.kind].paths, title: work ? "Open your work" : "Open your property", sub: work ? "Your jobs, and the ones going near you" : "What it is worth, who lives there and what you can change", press: () => openLife(row) },
    { key: "move", paths: DO_LOOKS.marker, title: "Move it on the map", sub: "Then press where it is", press: () => { onClose(); (work ? placeWork : placeProperty)({ id: row.id }); } },
  ].filter(Boolean);
  return <>
    <Close press={onClose} label="Close this place" />
    <h2 data-no-translate="">{row.name}</h2>
    <p>{work ? <><span>You work here</span>{job?.role && <><span>: </span><span data-no-translate="">{job.role}</span></>}</> : <span>{lives ? "You live here" : "This is yours"}</span>}</p>
    <GoThere here={here} back={back && !lives} home={lives} world={world} date={date} said={said} onGo={go} onBack={() => void said.write((was) => withHimBack(was))} />
    {said.error && <p role="alert" className="warn">{said.error}</p>}
    <h3>{here ? "What you can do here" : "What you can do there"}</h3>
    <div className="oh-spot-lines">{does.map(({ key, needs = false, form = null, press = null, ...line }) => { const can = here || !needs; return <React.Fragment key={key}>
      <Line {...line} busy={said.busy} press={!can ? null : form ? () => turn(key) : press} open={can && form ? open === key : undefined} />
      {can && form && open === key && form}
    </React.Fragment>; })}</div>
    {work && <p className="oh-spot-note">{paydayAhead(world, player, date) ? "Your wages come on the 1st of each month." : "Your wages come with every time skip."}</p>}
    {!here && does.some((one) => one.needs) && <p className="oh-spot-note">Go there first. You can plan it from here.</p>}
  </>;
}
