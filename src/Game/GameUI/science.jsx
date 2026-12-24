/*! Open Historia — the science panel © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// The player's science (runtime/science.js) on a launcher of the dock: the tech tree by field and tier, what is being
// researched with its pace, cost and the days left, the labs and scientists, what has been discovered, the rivals'
// breakthroughs, and the settings (which stat pays, how long and how dear each tier is, the fields and their stats).
// The game moves research every time skip; the Advisor and the time skips change the rest as the story goes. Nothing
// is written while a turn is being worked out, nor in a shared game.

import React, { useMemo, useState } from "react";
import { useRuntimeState } from "../../runtime/useRuntimeState.js";
import { mutateWorldState } from "../../runtime/gameState.js";
import { withRecordChange } from "../../runtime/recordChanges.js";
import {
  FUNDING, SCIENTIST_STATUSES, TIERS, applyScienceOps, daysLeft, effectsText, lockedUnitTypes, missingFor, normalizeScience, onlyGranted, paceOf, techStatus, withKnownTechs,
  withScienceRecord, withScienceSettings, withoutScienceRecord, yearlyCostOf,
} from "../../runtime/science.js";
import { techDoes, techTold } from "../../runtime/techAtWork.js";
import { openSpace } from "../Space/openSpace.js";
import { hasFigures } from "../../runtime/countryParts.js";
import { assertNoTurnRunning } from "../AI/simulationStatus.js";
import { inSharedGame } from "../../multiplayer/client/sharedGameBridge.js";

const selectGame = (game) => ({ country: String(game?.country ?? ""), gameDate: String(game?.gameDate ?? "") });
const selectScience = (world) => world?.science ?? null;
const selectStats = (world) => world?.countryStats ?? null;
const NO_TYPES = Object.freeze([]);
const selectUnitTypes = (world) => (Array.isArray(world?.unitTypes) ? world.unitTypes : NO_TYPES);

const soft = { color: "rgba(255,255,255,0.55)", fontSize: "0.75rem", lineHeight: 1.45 };
const field = {
  background: "rgba(0,0,0,0.35)",
  border: "1px solid rgba(255,255,255,0.14)",
  borderRadius: "8px",
  boxSizing: "border-box",
  color: "white",
  fontFamily: "inherit",
  fontSize: "0.8rem",
  padding: "0.4rem 0.55rem",
  width: "100%",
};
const pill = (active = false) => ({
  background: active ? "var(--oh-ui-glass-active, rgba(59,130,246,0.16))" : "var(--oh-ui-glass-chip, rgba(255,255,255,0.05))",
  border: "1px solid var(--oh-ui-glass-line, rgba(255,255,255,0.12))",
  borderRadius: "999px",
  color: active ? "white" : "rgba(255,255,255,0.75)",
  cursor: "pointer",
  fontFamily: "inherit",
  fontSize: "0.72rem",
  fontWeight: 600,
  padding: "0.3rem 0.75rem",
  whiteSpace: "nowrap",
});
const action = (tone = "plain") => ({
  background: "transparent",
  border: "none",
  color: tone === "danger" ? "#fca5a5" : "rgba(255,255,255,0.7)",
  cursor: "pointer",
  fontFamily: "inherit",
  fontSize: "0.72rem",
  fontWeight: 600,
  padding: "0.15rem 0.35rem",
});
const card = { background: "rgba(255,255,255,0.03)", border: "1px solid rgba(255,255,255,0.08)", borderRadius: "10px", marginBottom: "0.45rem", padding: "0.55rem 0.7rem" };
const money = (value) => (Number.isFinite(Number(value)) ? Number(value).toLocaleString("en-US", { maximumFractionDigits: 0 }) : "—");
const STATUS_COLOUR = { known: "#a7f3d0", discovered: "#86efac", researching: "#93c5fd", available: "rgba(255,255,255,0.8)", locked: "rgba(255,255,255,0.4)" };

// A flask: the launcher's mark.
export const ScienceDockIcon = () => (
  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d="M9 3h6" />
    <path d="M10 3v6.5L4.6 18.4A1.8 1.8 0 0 0 6.2 21h11.6a1.8 1.8 0 0 0 1.6-2.6L14 9.5V3" />
    <path d="M7.5 15h9" />
  </svg>
);

const FIELDS = {
  tree: [["name", "Technology"], ["field", "Field", "field"], ["tier", "Tier", "tier"], ["requires", "Needs first (comma-separated)"], ["unlocks", "Unlocks unit types (comma-separated)"], ["effects", "Effects when discovered (stat +N, comma-separated; also military.technology, economy.gdpGrowth, population.annualGrowthRate, indices.energyAutonomy, stability…)"], ["secret", "Secret", "check"], ["description", "What it is and what it lets you do"]],
  labs: [["name", "Lab"], ["field", "Field", "field"], ["quality", "Quality (0 to 50)", "number"], ["location", "Where"], ["secret", "Secret", "check"], ["notes", "Notes"]],
  scientists: [["name", "Scientist"], ["field", "Field", "field"], ["lab", "Lab", "lab"], ["skill", "Skill (0 to 25)", "number"], ["status", "Status", "status"], ["notes", "Notes"]],
  discoveries: [["name", "Discovery"], ["field", "Field", "field"], ["tier", "Tier", "tier"], ["date", "Date", "date"], ["stolenFrom", "Stolen from"], ["secret", "Secret", "check"], ["notes", "Notes"]],
  rivals: [["country", "Power"], ["name", "Breakthrough"], ["field", "Field", "field"], ["date", "Date", "date"], ["stolenFromUs", "Stolen from us", "check"], ["notes", "Notes"]],
};
const TITLE = { tree: (r) => r.name, labs: (r) => r.name, scientists: (r) => r.name, discoveries: (r) => r.name, rivals: (r) => `${r.country}: ${r.name}` };
const LINE = {
  tree: (r) => [r.field, `tier ${r.tier}`, r.requires.length ? `needs ${r.requires.join(", ")}` : "", r.unlocks.length ? `unlocks ${r.unlocks.join(", ")}` : "", r.effects?.length ? effectsText(r.effects) : "", r.secret ? "secret" : ""].filter(Boolean).join(" · "),
  labs: (r) => [r.field, `quality ${r.quality}`, r.location, r.secret ? "secret" : ""].filter(Boolean).join(" · "),
  scientists: (r) => [r.field, r.lab, `skill ${r.skill}`, r.status].filter(Boolean).join(" · "),
  discoveries: (r) => [r.field, `tier ${r.tier}`, r.date, r.stolenFrom ? `stolen from ${r.stolenFrom}` : "", r.manifested ? "manifested" : "", r.boost ? `+${r.boost} to its stat` : "", r.secret ? "secret" : ""].filter(Boolean).join(" · "),
  rivals: (r) => [r.field, r.date, r.stolenFromUs ? "stolen from us" : ""].filter(Boolean).join(" · "),
};

const RecordForm = ({ collection, initial, science, busy, onSave, onCancel }) => {
  const [values, setValues] = useState(() => ({ ...(initial || {}), requires: (initial?.requires || []).join(", "), unlocks: (initial?.unlocks || []).join(", "), effects: effectsText(initial?.effects) }));
  const set = (key, value) => setValues((current) => ({ ...current, [key]: value }));
  const first = FIELDS[collection][0][0];
  const ready = String(values[first] ?? "").trim().length > 0 && !busy;
  const options = { field: science.settings.fields.map((entry) => entry.name), tier: TIERS.map(String), status: SCIENTIST_STATUSES, lab: ["", ...science.labs.map((lab) => lab.name)] };
  return (
    <form onSubmit={(event) => { event.preventDefault(); if (ready) onSave(values); }} style={{ ...card, display: "grid", gap: "0.4rem", gridTemplateColumns: "repeat(auto-fill, minmax(9.5rem, 1fr))" }}>
      {FIELDS[collection].map(([key, label, type]) => (
        <label key={key} style={{ ...soft, display: "grid", gap: "0.15rem", gridColumn: ["notes", "description", "requires", "unlocks", "effects"].includes(key) ? "1 / -1" : "auto" }}>
          <span>{label}</span>
          {options[type] ? (
            <select value={String(values[key] ?? options[type][0])} onChange={(event) => set(key, event.target.value)} style={field}>
              {options[type].map((choice) => <option key={choice} value={choice}>{choice || "—"}</option>)}
            </select>
          ) : type === "check" ? (
            <input type="checkbox" checked={values[key] === true} onChange={(event) => set(key, event.target.checked)} />
          ) : (
            <input type={type === "date" ? "date" : type === "number" ? "number" : "text"} min={type === "number" ? 0 : undefined} value={values[key] ?? ""} onChange={(event) => set(key, event.target.value)} style={field} />
          )}
        </label>
      ))}
      <div style={{ display: "flex", gap: "0.5rem", gridColumn: "1 / -1", justifyContent: "flex-end" }}>
        <button type="button" onClick={onCancel} style={pill(false)}>Cancel</button>
        <button type="submit" disabled={!ready} style={{ ...pill(true), opacity: ready ? 1 : 0.5 }}>Save</button>
      </div>
    </form>
  );
};

// What a technology does in play for the one person whose life it is (runtime/techAtWork.js).
const TechDoes = ({ science, tech }) => {
  const { label, does, own, opens } = techDoes(science, tech);
  return <span style={{ ...soft, flexBasis: "100%" }}><b data-no-translate>{label}:</b> <span data-no-translate>{does}{own.length ? ` Also: ${own.join(", ")}.` : ""}{opens ? ` ${opens}` : ""}</span></span>;
};

const RecordList = ({ collection, records, science, locked, busy, write, empty, extra = null, adds = true }) => {
  const [editing, setEditing] = useState(null);
  const [sure, setSure] = useState("");
  return (
    <>
      {editing ? (
        <RecordForm key={editing === "new" ? "new" : editing.id} collection={collection} initial={editing === "new" ? null : editing} science={science} busy={busy} onCancel={() => setEditing(null)}
          onSave={async (values) => { if (await write((s) => withScienceRecord(s, collection, values))) setEditing(null); }} />
      ) : !locked && adds ? (
        <button type="button" onClick={() => setEditing("new")} style={{ ...pill(false), marginBottom: "0.6rem" }}>Add</button>
      ) : null}
      {records.length === 0 && <div style={{ ...soft, marginBottom: "0.5rem" }}>{empty}</div>}
      {records.map((record) => (
        <div key={record.id} style={card}>
          <div style={{ alignItems: "baseline", display: "flex", gap: "0.5rem" }}>
            <span data-no-translate style={{ flex: 1, fontSize: "0.85rem", fontWeight: 700 }}>{TITLE[collection](record)}</span>
            {extra ? extra(record) : null}
            {!locked && (sure === record.id ? (
              <><span style={soft}>Remove it?</span><button type="button" style={action("danger")} onClick={() => { setSure(""); write((s) => withoutScienceRecord(s, collection, record.id)); }}>Remove</button><button type="button" style={action()} onClick={() => setSure("")}>Keep it</button></>
            ) : (
              <><button type="button" style={action()} onClick={() => setEditing(record)}>Edit</button><button type="button" style={action("danger")} onClick={() => setSure(record.id)}>Remove</button></>
            ))}
          </div>
          {LINE[collection](record) ? <div data-no-translate style={{ ...soft, marginTop: "0.2rem" }}>{LINE[collection](record)}</div> : null}
          {record.description ? <div data-no-translate style={{ ...soft, marginTop: "0.15rem" }}>{record.description}</div> : null}
          {record.notes ? <div data-no-translate style={{ ...soft, marginTop: "0.15rem" }}>{record.notes}</div> : null}
        </div>
      ))}
    </>
  );
};

const SettingsForm = ({ science, locked, busy, write }) => {
  const s = science.settings;
  const [values, setValues] = useState(() => ({
    moneyStat: s.moneyStat,
    costScale: String(s.costScale),
    baseDays: s.baseDays.join(", "),
    yearlyCost: s.yearlyCost.join(", "),
    boost: s.boost.join(", "),
    fields: s.fields.map((entry) => `${entry.name}${entry.stat ? ` = ${entry.stat}` : ""}`).join("\n"),
    reporter: s.reporter,
    tierFrom: String(s.tierFrom),
    tierStep: String(s.tierStep),
    grantedFrom: String(s.grantedFrom),
  }));
  const rows = [
    ["moneyStat", "The stat that pays for research (its key; empty for free research)"],
    ["costScale", "Cost multiplier"],
    ["baseDays", "Days each tier takes at standard funding (tiers 1 to 10)"],
    ["yearlyCost", "What each tier costs a year at standard funding (tiers 1 to 10)"],
    ["boost", "How much a discovery of each tier raises its field's stat (tiers 1 to 10)"],
    ["reporter", "Who writes to you of breakthroughs (a channel's name, or empty)"],
    ["tierFrom", "The score at which a field's first tier is already known"],
    ["tierStep", "Points of score for each tier after that"],
    ["grantedFrom", "The first tier you only grant, never researched (11 for none)"],
  ];
  return (
    <form
      onSubmit={(event) => {
        event.preventDefault();
        write((current) => withScienceSettings(current, {
          ...values,
          fields: values.fields.split("\n").map((line) => { const [name, stat = ""] = line.split("="); return { name: name.trim(), stat: stat.trim() }; }).filter((entry) => entry.name),
        }));
      }}
      style={{ display: "grid", gap: "0.5rem" }}
    >
      {rows.map(([key, label]) => (
        <label key={key} style={{ ...soft, display: "grid", gap: "0.15rem" }}>
          <span>{label}</span>
          <input disabled={locked} value={values[key]} onChange={(event) => setValues((current) => ({ ...current, [key]: event.target.value }))} style={field} />
        </label>
      ))}
      <label style={{ ...soft, display: "grid", gap: "0.15rem" }}>
        <span>Fields, one a line, each with the stat it reads and raises (Physics = physicsTech)</span>
        <textarea rows={7} disabled={locked} value={values.fields} onChange={(event) => setValues((current) => ({ ...current, fields: event.target.value }))} style={{ ...field, resize: "vertical" }} />
      </label>
      {!locked && <button type="submit" disabled={busy} style={{ ...pill(true), justifySelf: "end" }}>Save settings</button>}
    </form>
  );
};

const TABS = [["tree", "Tech tree"], ["research", "Research"], ["labs", "Labs"], ["discoveries", "Discoveries"], ["rivals", "Rivals"], ["settings", "Settings"]];

const SciencePanel = ({ onClose }) => {
  const game = useRuntimeState("game", selectGame);
  const stored = useRuntimeState("world", selectScience);
  const stats = useRuntimeState("world", selectStats);
  const unitTypes = useRuntimeState("world", selectUnitTypes);
  const science = useMemo(() => normalizeScience(stored), [stored]);
  const [tab, setTab] = useState("tree");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const locked = inSharedGame();
  const world = { countryStats: stats };
  // What the player's standing in each field already knows (runtime/science.js withKnownTechs): shown as Known,
  // never researched. Only for what is shown: every change is written to the stored science.
  const view = useMemo(() => withKnownTechs(science, { world: { countryStats: stats }, player: game.country }), [science, stats, game.country]);
  const purse = stats?.[game.country]?.customStats?.[science.settings.moneyStat];

  const write = async (change) => {
    setBusy(true);
    setError("");
    try {
      assertNoTurnRunning();
      // Entered in the history of changes as the player's own (runtime/recordChanges.js).
      await mutateWorldState((current) => withRecordChange(current, { ...current, science: change(normalizeScience(current?.science)) }, { source: "You (Science)", date: game?.gameDate || "", round: Number(game?.round) || 0, player: game?.country || "" }));
      return true;
    } catch (caught) {
      setError(String(caught?.message || caught));
      return false;
    } finally {
      setBusy(false);
    }
  };
  const countries = useMemo(() => (world?.person ? Object.keys(world?.politicalActors?.byPolity || {}).filter(hasFigures).sort() : []), [world?.person, world?.politicalActors]);
  const heading = (label) => <div style={{ ...soft, fontWeight: 700, letterSpacing: "0.06em", margin: "0.6rem 0 0.4rem", textTransform: "uppercase" }}>{label}</div>;
  const common = { science, locked, busy, write };
  const startResearch = (tech) => write((s) => withScienceRecord(s, "research", { tech: tech.name, funding: "standard", started: game.gameDate }));
  // Only the scenario's own unit types: an unlock naming none of them locks nothing.
  const typeNames = new Set(unitTypes.map((type) => String(type?.name ?? "").trim().toLowerCase()).filter(Boolean));
  const locks = lockedUnitTypes(view).filter((lock) => !typeNames.size || typeNames.has(String(lock.unit).trim().toLowerCase()));
  const yearly = science.research.reduce((sum, project) => sum + yearlyCostOf(science, project), 0);

  return (
    <div
      role="dialog"
      aria-label="Science"
      data-oh-science-panel=""
      style={{
        background: "var(--oh-ui-glass-panel, rgba(13,18,27,0.94))",
        backdropFilter: "blur(14px)",
        border: "1px solid var(--oh-ui-glass-line, rgba(255,255,255,0.1))",
        borderRadius: "14px",
        bottom: "calc(4.75rem + env(safe-area-inset-bottom, 0px))",
        boxShadow: "0 18px 48px rgba(0,0,0,0.45)",
        color: "white",
        display: "flex",
        flexDirection: "column",
        left: "0.5rem",
        maxHeight: "min(80vh, 780px)",
        position: "fixed",
        width: "min(680px, calc(100vw - 1rem))",
        zIndex: 9998,
      }}
    >
      <header style={{ alignItems: "center", borderBottom: "1px solid rgba(255,255,255,0.08)", display: "flex", gap: "0.6rem", padding: "0.85rem 1.1rem" }}>
        <ScienceDockIcon />
        <div style={{ flex: 1 }}>
          <div style={{ fontSize: "1.05rem", fontWeight: 700 }}>Science</div>
          <div style={soft}>Research moves on its own every time skip.</div>
        </div>
        <button type="button" aria-label="Close" onClick={onClose} style={{ ...action(), fontSize: "1rem" }}>✕</button>
      </header>
      <nav aria-label="Science" style={{ display: "flex", flexWrap: "wrap", gap: "0.35rem", padding: "0.6rem 1.1rem 0" }}>
        {TABS.map(([key, label]) => <button key={key} type="button" aria-pressed={tab === key} onClick={() => setTab(key)} style={pill(tab === key)}>{label}</button>)}
      </nav>
      {/* Above the scrolling list, so a change refused far down it is still seen (it was shown at the list's top, out
          of sight, and a lab or funding picked there seemed simply to jump back). */}
      {error && <div role="alert" style={{ background: "rgba(239,68,68,0.12)", borderBottom: "1px solid rgba(239,68,68,0.3)", color: "#fca5a5", fontSize: "0.75rem", padding: "0.45rem 1.1rem" }}>{error}</div>}
      <div style={{ overflowY: "auto", padding: "0.6rem 1.1rem 1.1rem" }}>
        {locked ? <div style={{ ...soft, marginBottom: "0.5rem" }}>In a shared game the host keeps the science.</div> : null}
        {tab === "tree" && (<>
          <div style={{ ...soft, marginBottom: "0.4rem" }}>A technology can be researched once everything it needs is discovered. A field's score already knows its first tiers (see Settings). Ask the Advisor to draw up a tree for your scenario, or add technologies here.</div>
          {locks.length > 0 && <div style={{ ...card, borderColor: "rgba(251,191,36,0.35)" }}><div style={{ fontSize: "0.75rem", fontWeight: 700 }}>Locked units</div><div data-no-translate style={soft}>{locks.map((lock) => `${lock.unit} (needs ${lock.tech})`).join(" · ")}</div></div>}
          {science.settings.fields.map((entry) => {
            const here = science.tree.filter((tech) => tech.field === entry.name).sort((a, b) => a.tier - b.tier || a.name.localeCompare(b.name));
            if (!here.length) return null;
            return (
              <section key={entry.name} aria-label={entry.name}>
                {heading(entry.name)}
                <RecordList collection="tree" records={here} empty="" adds={false} {...common} extra={(tech) => {
                  const status = techStatus(view, tech);
                  // Fork: a tier past what research reaches (settings.grantedFrom) is only ever granted by the player.
                  const granted = ["available", "locked"].includes(status) && onlyGranted(view, tech);
                  return (
                    <>
                      <span style={{ color: granted ? STATUS_COLOUR.locked : STATUS_COLOUR[status], fontSize: "0.7rem", fontWeight: 700 }}>
                        {granted ? <>Only by your grant</> : status === "known" ? <>Known</> : status === "discovered" ? <>Discovered</> : status === "researching" ? <>Researching</> : status === "available" ? <>Available</> : <>Locked</>}
                      </span>
                      {status === "locked" && !granted && <span data-no-translate style={soft}>({missingFor(view, tech).join(", ")})</span>}
                      {status === "available" && !granted && !locked && <button type="button" style={pill(true)} onClick={() => startResearch(tech)}>Research</button>}
                      {world?.person && <TechDoes science={science} tech={tech} />}
                    </>
                  );
                }} />
              </section>
            );
          })}
          {/* (Those that take him into space are kept off his tree, which his Advisor is told, until he begins one: runtime/space/program.js.) */}
          {world?.person && <div style={{ ...card, alignItems: "center", display: "flex", flexWrap: "wrap", gap: "0.6rem", justifyContent: "space-between" }}><span style={soft}>Rockets, engines and living on other worlds have their own technologies, on the Space screen.</span><button type="button" style={pill(true)} onClick={() => { onClose(); openSpace(); }}>Open Space</button></div>}
          {heading("Add a technology")}
          <RecordList collection="tree" records={[]} empty={science.tree.length ? "" : "The tree is empty."} {...common} />
        </>)}
        {tab === "research" && (<>
          {/* The game chooses the research (runtime/science.js autoResearch). */}
          <label style={{ ...card, alignItems: "center", cursor: locked ? "default" : "pointer", display: "flex", gap: "0.6rem" }}>
            <input type="checkbox" disabled={locked || busy} checked={science.settings.auto} onChange={(event) => { const on = event.target.checked; void write((current) => withScienceSettings(current, { auto: on })); }} />
            <span>
              <span style={{ display: "block", fontSize: "0.8rem", fontWeight: 700 }}>Choose research automatically</span>
              <span style={soft}>Every time skip, each lab with nothing to do starts the next technology of its field, lowest tier first.</span>
            </span>
          </label>
          <div style={{ ...card, display: "flex", flexWrap: "wrap", gap: "1.2rem" }}>
            <div><div style={soft}>Paid from</div><div data-no-translate style={{ fontWeight: 700 }}>{science.settings.moneyStat || "nothing"}{purse !== undefined ? ` (${money(purse)})` : ""}</div></div>
            <div><div style={soft}>Research costs a year</div><div data-no-translate style={{ fontWeight: 700 }}>{money(yearly)}</div></div>
          </div>
          {science.research.length === 0 && <div style={soft}>Nothing is being researched. Pick an available technology on the tree.</div>}
          {science.research.map((project) => {
            const { perDay } = paceOf(science, project, { world, player: game.country });
            const left = daysLeft(science, project, { world, player: game.country });
            return (
              <div key={project.id} style={card}>
                <div style={{ alignItems: "baseline", display: "flex", gap: "0.5rem" }}>
                  <span data-no-translate style={{ flex: 1, fontSize: "0.85rem", fontWeight: 700 }}>{project.tech}</span>
                  {project.stalled && <span style={{ color: "#fca5a5", fontSize: "0.7rem", fontWeight: 700 }}>Stalled</span>}
                  {!locked && <button type="button" style={action("danger")} onClick={() => write((s) => withoutScienceRecord(s, "research", project.id))}>Stop</button>}
                </div>
                <div style={{ background: "rgba(255,255,255,0.08)", borderRadius: "999px", height: "0.45rem", margin: "0.4rem 0", overflow: "hidden" }}>
                  <div style={{ background: "#60a5fa", height: "100%", width: `${project.progress}%` }} />
                </div>
                <div data-no-translate style={soft}>{Math.floor(project.progress)}% · {perDay}%/day{left ? ` · about ${left} days left` : ""} · {money(yearlyCostOf(science, project))} a year</div>
                {!locked && (
                  // The choice is read when it is made: write() runs the change later, in the world's queue, and by
                  // then React had put the select back to what it showed, so every pick was saved as the old value.
                  <div style={{ display: "flex", flexWrap: "wrap", gap: "0.4rem", marginTop: "0.4rem" }}>
                    <select aria-label="Funding" value={project.funding} onChange={(event) => { const funding = event.target.value; write((s) => withScienceRecord(s, "research", { ...project, funding })); }} style={{ ...field, width: "auto" }}>
                      {Object.keys(FUNDING).map((level) => <option key={level} value={level}>{level}</option>)}
                    </select>
                    <select aria-label="Lab" value={project.lab} onChange={(event) => { const lab = event.target.value; write((s) => withScienceRecord(s, "research", { ...project, lab })); }} style={{ ...field, width: "auto" }}>
                      <option value="">—</option>
                      {science.labs.map((lab) => <option key={lab.id} value={lab.name}>{lab.name}</option>)}
                    </select>
                  </div>
                )}
              </div>
            );
          })}
        </>)}
        {tab === "labs" && (<>
          {heading("Labs")}
          <RecordList collection="labs" records={science.labs} empty="No labs yet. A lab and its scientists make research in their field faster." {...common} />
          {heading("Scientists")}
          <RecordList collection="scientists" records={science.scientists} empty="No scientists yet." {...common} />
        </>)}
        {tab === "discoveries" && (<>
          {/* What it all comes to in play (runtime/techAtWork.js), in a one-person game. */}
          {world?.person && science.discoveries.length > 0 && (<>
            {heading("What they do for you")}
            <ul style={{ ...card, margin: 0, padding: "0.6rem 0.8rem 0.6rem 1.6rem" }}>{techTold(world).map((line) => <li key={line.words} data-no-translate style={{ fontSize: "0.8rem", lineHeight: 1.5 }}>{line.words}</li>)}</ul>
          </>)}
          {heading("Discoveries")}<RecordList collection="discoveries" records={[...science.discoveries].reverse()} empty="Nothing discovered yet." {...common} extra={world?.person ? (found) => {
            const tech = science.tree.find((entry) => entry.name === found.name) || found, withThem = science.shared.filter((gift) => gift.name === found.name).map((gift) => gift.country);
            return (<>
              <TechDoes science={science} tech={tech} />
              {withThem.length > 0 && <span style={soft}>Shared with <span data-no-translate>{withThem.join(", ")}</span></span>}
              {!locked && <select aria-label={`Share ${found.name} with a country`} value="" disabled={busy} style={{ ...field, flex: "1 1 12rem" }} onChange={(event) => { const country = event.target.value; if (country) void write((s) => applyScienceOps(s, [{ kind: "share", op: "set", fields: { name: found.name, with: country } }], { date: game?.gameDate || "", round: Number(game?.round) || 0 }).science); }}>
                <option value="">Share with a country…</option>
                {countries.filter((country) => !withThem.includes(country)).map((country) => <option key={country} value={country} data-no-translate="">{country}</option>)}
              </select>}
            </>);
          } : undefined} />
        </>)}
        {tab === "rivals" && (<>
          {/* The tech shield (runtime/science.js holdRivals): no thefts, no rival rising but by what is shared. */}
          <label style={{ ...card, alignItems: "center", cursor: locked ? "default" : "pointer", display: "flex", gap: "0.6rem" }}>
            <input type="checkbox" disabled={locked || busy} checked={science.settings.shield} onChange={(event) => { const on = event.target.checked; void write((current) => withScienceSettings(current, { shield: on })); }} />
            <span>
              <span style={{ display: "block", fontSize: "0.8rem", fontWeight: 700 }}>Tech shield</span>
              <span style={soft}>Nobody can steal your technology, and in the fields you lead no other power's score rises past where it stands, except by what you share with them. Ask the Advisor to share a technology.</span>
            </span>
          </label>
          {science.shared.length > 0 && (<>
            {heading("Shared by you")}
            {science.shared.map((gift) => (
              <div key={gift.id} style={card}>
                <div data-no-translate style={{ fontSize: "0.8rem", fontWeight: 700 }}>{gift.name} → {gift.country}</div>
                <div data-no-translate style={soft}>{[gift.field, `tier ${gift.tier}`, gift.date].filter(Boolean).join(" · ")}</div>
              </div>
            ))}
          </>)}
          {heading("Rivals' breakthroughs")}<RecordList collection="rivals" records={[...science.rivals].reverse()} empty="No rival breakthroughs told of yet." {...common} />
        </>)}
        {tab === "settings" && <SettingsForm key={JSON.stringify(science.settings)} science={science} locked={locked} busy={busy} write={write} />}
      </div>
    </div>
  );
};

// The dock's launcher, and the panel it opens.
export const Science = ({ hovered, setHovered, isOpen, onToggle }) => (
  <>
    {isOpen && <SciencePanel onClose={onToggle} />}
    <button
      type="button"
      title="Science"
      aria-label="Science"
      aria-pressed={isOpen}
      data-oh-dock-launcher="science"
      style={{
        alignItems: "center",
        background: isOpen
          ? "var(--oh-ui-glass-active, rgba(59,130,246,0.16))"
          : hovered
            ? "var(--oh-ui-glass-hover, rgba(255,255,255,0.08))"
            : "var(--oh-ui-glass-chip, rgba(255,255,255,0.04))",
        border: isOpen ? "1px solid var(--oh-ui-glass-active-line, rgba(96,165,250,0.34))" : "1px solid var(--oh-ui-glass-line, rgba(255,255,255,0.1))",
        borderRadius: "10px",
        boxShadow: "inset 0 1px 0 rgba(255,255,255,0.05)",
        color: "white",
        cursor: "pointer",
        display: "flex",
        fontFamily: "inherit",
        height: "3.3rem",
        justifyContent: "center",
        outline: "none",
        transform: hovered ? "translateY(-1px)" : "translateY(0)",
        transition: "all 0.12s ease",
        width: "3.3rem",
      }}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      onClick={onToggle}
    >
      <ScienceDockIcon />
    </button>
  </>
);
