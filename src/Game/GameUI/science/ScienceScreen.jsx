/*! Open Historia — the Science screen © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// "Science: research, discoveries, your AIs, robots and workshop, labs and rivals" (docs/integration/one-look/plan.md; HazePURPLEx: "thats
// perfect", 2026-12-23). What stood in the Science panel, on Business' "What you make" and on the Actions panel's second page, in one window,
// on a phone too. The game moves research every time skip; the Advisor and the time skips change the rest as the story goes. Nothing is
// written while a turn is being worked out, nor in a shared game.
import React, { useEffect, useMemo, useState } from "react";
import { hasFigures } from "../../../runtime/countryParts.js";
import { ADVISOR_PROMPT_EVENT } from "../../../runtime/quickCommands.js";
import { applyScienceOps, lockedUnitTypes, missingFor, normalizeScience, onlyGranted, techStatus, withKnownTechs, withScienceRecord, withScienceSettings } from "../../../runtime/science.js";
import { armsIt, techTold } from "../../../runtime/techAtWork.js";
import { useRuntimeState } from "../../../runtime/useRuntimeState.js";
import { inSharedGame } from "../../../multiplayer/client/sharedGameBridge.js";
import { AisPanel } from "../ais.jsx";
import { usesPhoneForChats } from "../hudDock.js";
import { ProjectsBoard } from "../projects.jsx";
import { RobotsTab } from "../robotsTab.jsx";
import { RecordList, STATUS_COLOUR, SettingsForm, TechDoes } from "../science.jsx";
import { EarthResearch } from "../../Space/EarthResearch.jsx";
import { openSpace } from "../../Space/openSpace.js";
import { OneWindow } from "../window/OneWindow.jsx";
import { afresh } from "../window/trail.js";
import { WorkshopTab } from "../workshopTab.jsx";
import { WorkingOn } from "./WorkingOn.jsx";
import { openScience, SCIENCE_TABS, SPACE_TAB, onWantedScience, takeWantedScience } from "./openScience.js";
import { useDesk } from "./useDesk.js";
import "./science.css";

const selectGame = (game) => ({ country: String(game?.country ?? ""), date: String(game?.gameDate ?? ""), round: Number(game?.round) || 0 });
const selectWhole = (game) => game ?? null;
let kept = "working";
const SAID = { known: "Known", discovered: "Found", researching: "Working on it", available: "Open to you", locked: "Locked" };

export function ScienceScreen({ onOpenAdvisor, mapRef, financeRequest = null, onClose }) {
  const world = useRuntimeState("world", (value) => value), game = useRuntimeState("game", selectGame), whole = useRuntimeState("game", selectWhole), locked = inSharedGame();
  const desk = useDesk(world, game), { sheet, busy } = desk, life = Boolean(world?.person);
  const science = useMemo(() => normalizeScience(world?.science), [world?.science]);
  // What his standing in each field already knows (runtime/science.js withKnownTechs): shown as Known, never researched. Only for what is
  // shown: every change is written to the stored science.
  const view = useMemo(() => withKnownTechs(science, { world, player: game.country }), [science, world, game.country]);
  const write = (edit) => desk.change((now) => ({ ...now, science: edit(normalizeScience(now?.science)) }));
  // (Projects are here where the Actions panel isn't on the bar any more: hudDock.js.)
  const makes = life && Boolean(sheet.builds?.length || sheet.powers.some((power) => power.act === "build")), powered = useRuntimeState("world", usesPhoneForChats);
  const has = { ais: life, earth: life, robots: makes, workshop: makes, projects: powered, [SPACE_TAB]: powered }, tabs = SCIENCE_TABS.filter(([key]) => has[key] ?? true);
  const [at, setAt] = useState(() => takeWantedScience() || kept), tab = at !== SPACE_TAB && tabs.some(([key]) => key === at) ? at : "working", toSpace = (find = "") => { onClose(); openSpace({ tree: true, craft: find }); };
  useEffect(() => onWantedScience(() => { const wanted = takeWantedScience(); if (wanted) setAt(wanted); }), []);
  useEffect(() => { kept = tab; }, [tab]);
  useEffect(() => { window.addEventListener(ADVISOR_PROMPT_EVENT, onClose); return () => window.removeEventListener(ADVISOR_PROMPT_EVENT, onClose); }, [onClose]);
  // The tree, a field at a time: the first with something open to him.
  const fields = science.settings.fields.map((entry) => entry.name).filter((name) => science.tree.some((tech) => tech.field === name));
  const [field, setField] = useState(""), shown = fields.includes(field) ? field : fields.find((name) => view.tree.some((tech) => tech.field === name && techStatus(view, tech) === "available")) || fields[0] || "";
  const countries = useMemo(() => (life ? Object.keys(world?.politicalActors?.byPolity || {}).filter(hasFigures).sort() : []), [life, world?.politicalActors]);
  // Only the scenario's own unit types: an unlock naming none of them locks nothing.
  const types = new Set((Array.isArray(world?.unitTypes) ? world.unitTypes : []).map((type) => String(type?.name ?? "").trim().toLowerCase()).filter(Boolean));
  const locks = lockedUnitTypes(view).filter((lock) => !types.size || types.has(String(lock.unit).trim().toLowerCase()));
  const common = { science, locked, busy, write };
  return <OneWindow name="Science" className="oh-science" tabs={tabs} tab={tab} onTab={(key) => { if (key === SPACE_TAB) { toSpace(); return; } afresh("science"); setAt(key); }} page={tab === "tree" ? `tree:${shown}` : tab} spot={{ screen: "science", tab }} onClose={onClose}>
    {desk.error && <p role="alert" className="oh-sci-wrong">{desk.error}</p>}
    {locked && <p>In a shared game the host keeps the science.</p>}
    {tab === "working" && <WorkingOn science={science} view={view} world={world} game={game} does={life} locked={locked} busy={busy} write={write} onFind={(find, side) => { if (side !== "earth") { toSpace(find); return; } openScience("earth", find); }} />}
    {tab === "found" && <div className="oh-sci">
      {/* What it all comes to in play (runtime/techAtWork.js), in a one-person game. */}
      {life && techTold(world).length > 0 && <section className="ohc-card" aria-label="What it does for you"><small>What it does for you</small>{techTold(world).map((line) => <p key={line.words} data-no-translate><b>{line.words}</b></p>)}</section>}
      <section aria-label="Found"><small>Found</small><RecordList collection="discoveries" records={[...science.discoveries].reverse()} empty="Nothing found yet." {...common} extra={life ? (found) => {
        const tech = science.tree.find((entry) => entry.name === found.name) || found, withThem = science.shared.filter((gift) => gift.name === found.name).map((gift) => gift.country);
        return <>
          <TechDoes science={science} tech={tech} />
          {withThem.length > 0 && <span className="oh-win-top oh-sci-shared"><span>Shared with</span>{withThem.map((country) => <button key={country} type="button" title="Stop sharing it" disabled={locked || busy} onClick={() => void write((s) => applyScienceOps(s, [{ kind: "unshare", op: "set", fields: { name: found.name, with: country } }], { date: game.date }).science)}><span data-no-translate>{country}</span> ✕</button>)}</span>}
          {armsIt(science, tech) && <span className="oh-sci-line">Share it with a country and its army fights better too.</span>}
          {!locked && <select aria-label={`Share ${found.name} with a country`} value="" disabled={busy} onChange={(event) => { const country = event.target.value; if (country) void write((s) => applyScienceOps(s, [{ kind: "share", op: "set", fields: { name: found.name, with: country } }], { date: game.date }).science); }}>
            <option value="">Share with a country…</option>{countries.filter((country) => !withThem.includes(country)).map((country) => <option key={country} value={country} data-no-translate="">{country}</option>)}
          </select>}
        </>;
      } : null} /></section>
    </div>}
    {tab === "tree" && <div className="oh-sci">
      <div className="oh-win-top" role="group" aria-label="Field">{fields.map((name) => <button type="button" key={name} aria-pressed={name === shown} onClick={() => setField(name)} data-no-translate>{name}</button>)}</div>
      {locks.length > 0 && <section className="ohc-card" aria-label="Units you can't field yet"><small>Units you can't field yet</small>{locks.map((lock) => <p key={lock.unit} className="pol-line"><span data-no-translate>{lock.unit}</span><b data-no-translate>{lock.tech}</b></p>)}</section>}
      <RecordList key={shown} collection="tree" begin={{ field: shown }} records={science.tree.filter((tech) => tech.field === shown).sort((a, b) => a.tier - b.tier || a.name.localeCompare(b.name))} empty="The tree is empty." {...common} extra={(tech) => {
        const status = techStatus(view, tech), granted = ["available", "locked"].includes(status) && onlyGranted(view, tech);
        return <>
          <span style={{ color: granted ? STATUS_COLOUR.locked : STATUS_COLOUR[status], fontSize: "0.84rem", fontWeight: 700 }}>{granted ? "Only by your grant" : SAID[status]}</span>
          {status === "locked" && !granted && <span className="oh-sci-line"><span>Needs</span> <span data-no-translate>{missingFor(view, tech).join(", ")}</span></span>}
          {status === "available" && !granted && !locked && <button type="button" className="oh-win-quiet" disabled={busy} onClick={() => void write((s) => withScienceRecord(s, "research", { tech: tech.name, funding: "standard", started: game.date }))}>Research</button>}
          {life && <TechDoes science={science} tech={tech} />}
        </>;
      }} />
      {/* (Those that take him into space have a tree of their own, which nobody is told: runtime/space/age/tree.js.) */}
      {powered && <section className="ohc-card" aria-label="Space"><p>Rockets, engines and living on other worlds have a tree of their own, in Space.</p><div className="oh-win-top"><button type="button" onClick={() => toSpace()}>Open space research</button></div></section>}
    </div>}
    {/* (Earth's own lines of the second tree, told to nobody either: runtime/space/age/techsMore.js.) */}
    {tab === "earth" && <EarthResearch world={world} player={game.country} date={game.date} round={game.round} locked={locked} />}
    {tab === "ais" && <AisPanel sheet={sheet} ventures={world?.ventures} locked={locked} busy={busy} write={desk.write} />}
    {tab === "robots" && <RobotsTab sheet={sheet} locked={locked} busy={busy} fileLine={desk.fileLine} write={desk.write} date={game.date} onWorkshop={() => setAt("workshop")} onClose={onClose} />}
    {tab === "workshop" && <WorkshopTab character={sheet} builds={sheet.builds || []} fortune={desk.fortune} fmt={desk.fmt} locked={locked} busy={busy} fileLine={desk.fileLine} date={game.date} game={whole} />}
    {tab === "labs" && <div className="oh-sci">
      <section aria-label="Your labs"><small>Your labs</small><RecordList collection="labs" records={science.labs} empty="No labs yet. A lab and its scientists make research in their field faster." {...common} /></section>
      <section aria-label="Scientists"><small>Scientists</small><RecordList collection="scientists" records={science.scientists} empty="No scientists yet." {...common} /></section>
      <section aria-label="Close behind you"><small>Close behind you</small><RecordList collection="rivals" records={[...science.rivals].reverse()} empty="No rival has found anything you've been told of." {...common} /></section>
      {/* The tech shield (runtime/science.js holdRivals): no thefts, no rival rising but by what is shared. */}
      <label className="ohc-card oh-found-choice"><input type="checkbox" disabled={locked || busy} checked={science.settings.shield} onChange={(event) => { const on = event.target.checked; void write((s) => withScienceSettings(s, { shield: on })); }} />
        <span><b>Tech shield</b><em>Nobody can steal your technology, and in the fields you lead no other power's score rises past where it stands, except by what you share with them.</em></span></label>
      {science.shared.length > 0 && <section className="ohc-card" aria-label="Shared by you"><small>Shared by you</small>{science.shared.map((gift) => <p key={gift.id} className="pol-line"><span data-no-translate>{gift.country}</span><b data-no-translate>{gift.name}</b></p>)}</section>}
    </div>}
    {tab === "projects" && <div className="oh-sci-projects"><ProjectsBoard isOpen onOpenAdvisor={onOpenAdvisor} mapRef={mapRef} financeRequest={financeRequest} /></div>}
    {tab === "settings" && <SettingsForm key={JSON.stringify(science.settings)} science={science} locked={locked} busy={busy} write={write} />}
  </OneWindow>;
}
