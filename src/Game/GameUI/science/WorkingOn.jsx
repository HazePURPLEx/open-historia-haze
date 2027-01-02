/*! Open Historia — what is being researched, and what could be next © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
import React, { useMemo, useState } from "react";
import { addGameDays, formatGameDateReadable, isGameDate } from "../../../runtime/gameDates.js";
import { personStatRow } from "../../../runtime/person.js";
import { FUNDING, daysLeft, missingFor, onlyGranted, techStatus, withScienceRecord, withScienceSettings, withoutScienceRecord, yearlyCostOf } from "../../../runtime/science.js";
import { techSaid } from "../../../runtime/techAtWork.js";
import { findsUnderWay } from "../../../runtime/space/age/underWay.js";
import { hasYourStats } from "../../../runtime/yourStats.js";

const FEW = 8, money = (value) => (Number.isFinite(Number(value)) ? Math.round(Number(value)).toLocaleString("en-GB") : "—");
const FUNDED = { paused: "Paused", low: "On a little money", standard: "Paid for as usual", crash: "Everything thrown at it" };
const initials = (name) => String(name).split(/\s+/).filter(Boolean).slice(0, 2).map((word) => word[0].toUpperCase()).join("");
const about = (days) => (days === null ? "" : days <= 1 ? "About a day" : days < 14 ? `About ${days} days` : days < 60 ? `About ${Math.round(days / 7)} weeks` : days < 700 ? `About ${Math.round(days / 30.4)} months` : `About ${Math.round(days / 365.25)} years`);

// `science`: as it is kept; `view`: with what his standing knows already (runtime/science.js withKnownTechs). `does`: whether what a technology
// does is his to see: a game of one person's life (techAtWork.js).
export function WorkingOn({ science, view, world, game, does, locked, busy, write, onFind }) {
  const [all, setAll] = useState(false), sheet = { world, player: game.country };
  const next = useMemo(() => view.tree.filter((tech) => techStatus(view, tech) === "available" && !onlyGranted(view, tech))
    .map((tech) => ({ tech, days: daysLeft(view, { tech: tech.name, progress: 0, funding: "standard", lab: "" }, { world, player: game.country }) })).sort((a, b) => (a.days ?? 1e9) - (b.days ?? 1e9) || a.tech.name.localeCompare(b.tech.name)), [view, world, game.country]);
  const yearly = science.research.reduce((sum, project) => sum + yearlyCostOf(science, project), 0), sheetHas = world?.countryStats?.[game.country]?.customStats?.[science.settings.moneyStat];
  // One person pays from his own record, in its own currency (runtime/science.js settleResearch: his country's sheet has no such stat).
  const his = sheetHas === undefined ? personStatRow(world?.person, science.settings.moneyStat) : null, purse = his ? world.person.values?.[his.key] : sheetHas;
  const paid = (value) => `${his?.prefix || ""}${money(value)}${his?.suffix || ""}`;
  const lacks = (project) => { const tech = view.tree.find((one) => one.name === project.tech); return tech ? missingFor(view, tech) : []; };
  // (What is under way on the space tree and its lines of the Earth, which are kept apart: runtime/space/age/underWay.js. What is paid for here stands above already.)
  const finds = useMemo(() => (does ? findsUnderWay(world, game.country, game.date) : []), [does, world, game.country, game.date]);
  const start = (tech) => write((s) => withScienceRecord(s, "research", { tech: tech.name, funding: "standard", started: game.date }));
  return <div className="oh-sci">
    {science.research.length === 0 && finds.length === 0 && <p>Nothing is being worked on. Start one below, or let the game choose.</p>}
    <div className="oh-people">{science.research.map((project) => {
      const tech = science.tree.find((one) => one.name === project.tech) || { name: project.tech }, left = project.stalled ? null : daysLeft(science, project, sheet), done = left !== null && isGameDate(game.date) ? addGameDays(game.date, left) : "";
      return <article key={project.id} className="ohc-card oh-found">
        <div className="oh-person-top"><span className="oh-face" aria-hidden="true" data-no-translate>{initials(project.tech)}</span><span><b data-no-translate>{project.tech}</b><em>{project.stalled ? "Stalled" : <><span>{project.funding === "paused" ? "Paused" : "Working on it,"}</span> <span data-no-translate>{Math.floor(project.progress)}%</span></>}</em></span></div>
        <div className="oh-found-bar" role="img" aria-label={`${Math.floor(project.progress)}%`}><i style={{ width: `${project.progress}%` }} /></div>
        {does && <p data-no-translate>{techSaid(science, tech, { yours: hasYourStats(world) }).short}</p>}
        <p><b>{done ? <><span>Done by:</span> <span data-no-translate>{`about ${formatGameDateReadable(done, left < 300 ? "D MMMM" : "MMMM YYYY")}`}</span></> : project.funding === "paused" ? "It goes on when you pay for it again." : "Waiting for what it needs"}</b>{project.stalled && lacks(project).length > 0 && <span data-no-translate>{`: ${lacks(project).join(", ")}`}</span>}</p>
        <p data-no-translate>{paid(yearlyCostOf(science, project))} a year</p>
        {/* (The choice is read when it is made: write() runs the change later, in the world's queue, and by then React had put the select back
            to what it showed, so every pick was saved as the old value.) */}
        {!locked && <div className="oh-found-press">
          <select aria-label="Funding" value={project.funding} disabled={busy} onChange={(event) => { const funding = event.target.value; void write((s) => withScienceRecord(s, "research", { ...project, funding })); }}>{Object.keys(FUNDING).map((level) => <option key={level} value={level}>{FUNDED[level] || level}</option>)}</select>
          <select aria-label="Lab" value={project.lab} disabled={busy} onChange={(event) => { const lab = event.target.value; void write((s) => withScienceRecord(s, "research", { ...project, lab })); }}><option value="">No lab</option>{science.labs.map((lab) => <option key={lab.id} value={lab.name} data-no-translate="">{lab.name}</option>)}</select>
          <button type="button" className="oh-win-quiet" data-danger="" disabled={busy} onClick={() => void write((s) => withoutScienceRecord(s, "research", project.id))}>Stop</button>
        </div>}
      </article>;
    })}</div>
    {finds.length > 0 && <section className="ohc-card" aria-label="Under way in space and on Earth"><small>Under way in space and on Earth</small>
      {finds.map((one) => <div key={one.name} className="oh-found-next"><span><span data-no-translate>{one.name}</span><em>{one.side === "earth" ? "New on Earth" : "In space"}</em></span><b data-no-translate>{about(one.days) || "Stopped"}</b><button type="button" className="oh-win-quiet" onClick={() => onFind(one.name, one.side)}>Show</button></div>)}
    </section>}
    <section className="ohc-card" aria-label="Next, if you want it"><small>Next, if you want it</small>
      {next.length === 0 ? <p>Nothing new is open to you yet. Each thing found opens others.</p> : (all ? next : next.slice(0, FEW)).map(({ tech, days }) => <div key={tech.id || tech.name} className="oh-found-next"><span><span data-no-translate>{tech.name}</span>{does && <em data-no-translate>{techSaid(science, tech, { yours: hasYourStats(world) }).short}</em>}</span><b>{about(days)}</b>{!locked && <button type="button" className="oh-win-quiet" aria-label={`Research ${tech.name}`} disabled={busy} onClick={() => void start(tech)}>Research</button>}</div>)}
      {next.length > FEW && <button type="button" className="oh-win-quiet" onClick={() => setAll((was) => !was)}>{all ? "Show fewer" : `Show all ${next.length}`}</button>}
    </section>
    {/* The game chooses the research (runtime/science.js autoResearch). */}
    <label className="ohc-card oh-found-choice"><input type="checkbox" disabled={locked || busy} checked={science.settings.auto} onChange={(event) => { const on = event.target.checked; void write((s) => withScienceSettings(s, { auto: on })); }} />
      <span><b>Choose research automatically</b><em>Every time skip, each lab with nothing to do starts the next technology of its field, lowest tier first.</em></span></label>
    {science.research.length > 0 && <p><span>It all costs</span> <b data-no-translate>{paid(yearly)}</b> <span>a year</span>{science.settings.moneyStat ? <>, <span>paid from</span> <span data-no-translate>{science.settings.moneyStat}{purse !== undefined ? ` (${paid(purse)})` : ""}</span></> : null}.</p>}
  </div>;
}
