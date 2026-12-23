/*! Open Historia — his robots © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// "One whole separate page for robots", never the People screen: fifty of them would fill it (HazePURPLEx, 2026-12-22;
// docs/integration/robots/plan.md). A card for each one or squad with a job, the little one first; those with none fold into a line.
// Building and bettering them stays in the Workshop. Each change is the Advisor's own record line (runtime/workers.js), so what he
// does here and what he tells his Advisor are the same thing.
import React, { useMemo, useState } from "react";
import { askAdvisor } from "../../runtime/quickCommands.js";
import { partsOf } from "../../runtime/hisPart.js";
import { useRuntimeState } from "../../runtime/useRuntimeState.js";
import { formatGameDateReadable } from "../../runtime/gameDates.js";
import { AI_TIERS, aisOf } from "../../runtime/ais.js";
import { brainOf, COMPANION, companionOf, couldWork, doesOf, headsOf, jobText, talkersOf, talks, tierName, withCompanionFound, workersOf } from "../../runtime/workers.js";
import { roleOfRobot, robotTexting } from "../../runtime/robotPeople.js";
import { buildTitle, countOf } from "../../runtime/workshopRecords.js";
import { robotsLost } from "../../runtime/regions/his/robots.js";
import { getPlaceFinder } from "../Map/whereHeIs.js";
import { openTextsWith } from "./personOpen.js";

const soft = { color: "rgba(255,255,255,0.55)", fontSize: "0.75rem", lineHeight: 1.45 };
const field = { background: "rgba(0,0,0,0.35)", border: "1px solid rgba(255,255,255,0.14)", borderRadius: 8, boxSizing: "border-box", color: "white", fontFamily: "inherit", fontSize: "0.8rem", minHeight: "var(--oh-press, auto)", minWidth: 0, padding: "0.45rem 0.55rem", width: "100%" };
const button = { background: "rgba(255,255,255,0.07)", border: "1px solid rgba(255,255,255,0.16)", borderRadius: 8, color: "#e5e7eb", cursor: "pointer", fontFamily: "inherit", fontSize: "0.75rem", fontWeight: 600, minHeight: "var(--oh-press, auto)", padding: "0.4rem 0.7rem" };
const main = { ...button, background: "#fbbf24", border: 0, color: "#1a1405" };
const row = { display: "flex", flexWrap: "wrap", gap: "0.4rem", marginTop: "0.5rem" };
const card = { display: "block", marginBottom: "0.6rem" };
// Words put into a record line: a bar would end the field.
const said = (text) => String(text ?? "").replace(/[|\n]+/g, " ").trim();
// i18n-ignore: who it is to him, for the AI.
const upper = (text) => (text ? text[0].toUpperCase() + text.slice(1) : "");
const day = (date) => (date ? formatGameDateReadable(date, "D MMM") || date : "");

// i18n-ignore: a record line, read by the game.
const jobLine = (build, job) => `[CHARACTER] worker job | name: ${said(build.name)} | what: ${said(job.what)} | place: ${said(job.place) || "none"} | with: ${said(job.with) || "none"}`;
// i18n-ignore: a record line, read by the game.
const nameLine = (build, name) => `[CHARACTER] worker name | name: ${said(build.name)} | to: ${said(name)}`;
// i18n-ignore: a record line, read by the game.
const markLine = (build, robot) => `[CHARACTER] worker mark | name: ${said(build.name)} | robot: ${robot ? "yes" : "no"}`;
// i18n-ignore: a record line, read by the game.
const mendLine = (name) => `[CHARACTER] worker repair | name: ${said(name)}`;
// i18n-ignore: a record line, read by the game.
const voiceLine = (build, how) => `[CHARACTER] worker voice | name: ${said(build.name)} | how: ${said(how) || "none"}`;
// i18n-ignore: a record line, read by the game.
const mindLine = (build, { tier = "", ai = "" }) => `[CHARACTER] worker brain | name: ${said(build.name)} | ${ai ? `ai: ${said(ai)}` : `tier: ${tier}`}`;

// Those with a voice whose name is somebody's he knows, so a text by it goes to that person (robotPeople.js).
const selectNamesakes = (world) => JSON.stringify(talkersOf(world?.character).filter((build) => !robotTexting(world, build.name)).map((build) => build.name));
// Which of them are away at a war (hisPart.js), as one string so the page draws again only when that changes.
const selectAway = (world) => JSON.stringify(partsOf(world).filter((one) => one.force).map((one) => ({ name: (one.force.kind === "robots" && workersOf(world.character).find((build) => build.id === one.force.id)?.name) || one.force.name, count: one.force.count, war: (world?.wars || []).find((war) => war.id === one.war)?.title || "" })));
const JobForm = ({ build, off, onSave, onCancel }) => {
  const [job, setJob] = useState({ what: build.job?.what || "", place: build.job?.place || "", with: build.job?.with || "" });
  const set = (key) => (event) => { const { value } = event.target; setJob((now) => ({ ...now, [key]: value })); };
  return (
    <form onSubmit={(event) => { event.preventDefault(); onSave(job); }} style={{ display: "grid", gap: "0.4rem", marginTop: "0.5rem" }}>
      <input aria-label="What its job is" placeholder="What its job is, in your own words" value={job.what} onChange={set("what")} style={field} />
      <div style={{ display: "grid", gap: "0.4rem", gridTemplateColumns: "repeat(auto-fit, minmax(9rem, 1fr))" }}>
        <input aria-label="Where" placeholder="Where (if anywhere)" value={job.place} onChange={set("place")} style={field} />
        <input aria-label="Who with" placeholder="Who with (if anyone)" value={job.with} onChange={set("with")} style={field} />
      </div>
      <div style={{ ...row, marginTop: 0 }}>
        <button type="submit" disabled={off || !job.what.trim()} style={{ ...main, opacity: off || !job.what.trim() ? 0.5 : 1 }}>Save the job</button>
        {build.job && <button type="button" disabled={off} style={button} onClick={() => onSave({ what: "none" })}>Take it off the job</button>}
        <button type="button" style={button} onClick={onCancel}>Cancel</button>
      </div>
    </form>
  );
};

const NameForm = ({ build, taken, off, label, onSave, onCancel }) => {
  const [name, setName] = useState(build.name === COMPANION.name ? "" : build.name);
  const clash = taken(name) && name.trim().toLowerCase() !== build.name.toLowerCase();
  return (
    <form onSubmit={(event) => { event.preventDefault(); if (name.trim() && !clash) onSave(name); }} style={row}>
      <input aria-label="Its name" placeholder="What you call it" value={name} onChange={(event) => setName(event.target.value)} style={{ ...field, flex: "1 1 10rem", width: "auto" }} />
      <button type="submit" disabled={off || !name.trim() || clash} style={{ ...main, opacity: off || !name.trim() || clash ? 0.5 : 1 }}>{label}</button>
      {onCancel && <button type="button" style={button} onClick={onCancel}>Cancel</button>}
      {clash && <div style={{ ...soft, flexBasis: "100%" }}>Something you built has that name already.</div>}
    </form>
  );
};

// How it talks, in his words. Saved empty, it has no voice.
const VoiceForm = ({ build, off, onSave, onCancel }) => {
  const [how, setHow] = useState(build.voice || "");
  return (
    <form onSubmit={(event) => { event.preventDefault(); onSave(how); }} style={row}>
      <input aria-label="How it talks" placeholder="How it talks, in your own words" value={how} maxLength={200} onChange={(event) => setHow(event.target.value)} style={{ ...field, flex: "1 1 14rem", width: "auto" }} />
      <button type="submit" disabled={off || !how.trim()} style={{ ...main, opacity: off || !how.trim() ? 0.5 : 1 }}>Save its voice</button>
      {build.voice && <button type="button" disabled={off} style={button} onClick={() => onSave("")}>Take its voice away</button>}
      <button type="button" style={button} onClick={onCancel}>Cancel</button>
    </form>
  );
};
// Its mind: one of its own, by how clever, or one of his AIs. Pressed, it's done.
const MindForm = ({ mind, ais, off, onSave, onCancel }) => (
  <div style={{ marginTop: "0.5rem" }}>
    <div style={{ ...row, marginTop: 0 }} role="group" aria-label="Its mind">
      {[["none", "None"], ...AI_TIERS].map(([key, label]) => <button key={key} type="button" disabled={off} aria-pressed={(mind?.tier || "none") === key} style={(mind?.tier || "none") === key ? main : button} onClick={() => onSave({ tier: key })}>{label}</button>)}
      {ais.length > 0 && <select aria-label="One of your AIs" value="" disabled={off} onChange={(event) => event.target.value && onSave({ ai: event.target.value })} style={{ ...field, width: "auto" }}>
        <option value="">One of your AIs</option>
        {ais.map((ai) => <option key={ai.id} value={ai.name} data-no-translate="">{ai.name}</option>)}
      </select>}
      <button type="button" style={button} onClick={onCancel}>Cancel</button>
    </div>
  </div>
);

const Robot = ({ build, taken, off, line, away, lost, namesakes, sheet, onClose }) => {
  const mind = brainOf(sheet, build), namesake = namesakes.includes(build.name), could = talks(build) && !namesake;
  const [open, setOpen] = useState(false);
  const [doing, setDoing] = useState("");
  const count = countOf(build), history = [...(build.history || [])].reverse(), last = history[0];
  const done = async (text) => { if (await line(text)) setDoing(""); };
  return (
    <div className="ohc-card" data-oh-robot={build.name} style={card}>
      <button type="button" aria-expanded={open} onClick={() => setOpen((now) => !now)} style={{ background: "transparent", border: 0, color: "inherit", cursor: "pointer", display: "block", font: "inherit", padding: 0, textAlign: "left", width: "100%" }}>
        <span style={{ alignItems: "baseline", display: "flex", gap: "0.5rem", justifyContent: "space-between" }}>
          <span style={{ fontSize: "0.9rem", fontWeight: 700 }}><span data-no-translate>{buildTitle(build)}</span>{count > 1 && <span data-no-translate style={{ color: "#fbbf24", marginLeft: "0.45rem" }}>×{count}</span>}</span>
          <span style={{ ...soft, whiteSpace: "nowrap" }}>{build.status === "building" ? <span>{`Ready ${day(build.ready)}`}</span> : build.companion ? <span>Goes where you go</span> : null}<span aria-hidden="true" style={{ display: "inline-block", marginLeft: "0.45rem", transform: open ? "rotate(180deg)" : "none" }}>▾</span></span>
        </span>
        <span data-no-translate style={{ display: "block", fontSize: "0.8rem", marginTop: "0.2rem" }}>{upper(jobText(build.job))}</span>
        {away.filter((one) => one.name === build.name).map((one, at) => <span key={at} style={{ color: "#fbbf24", display: "block", fontSize: "0.78rem" }}><span data-no-translate>{count > 1 ? one.count.toLocaleString("en-GB") : ""}</span> <span>At war:</span> <span data-no-translate>{one.war}</span></span>)}
        {lost.includes(build.name) && <span style={{ ...soft, display: "block" }}>The map doesn't know where that is</span>}
        {namesake && <span style={{ ...soft, display: "block" }}>Somebody you know has that name. Rename it to text it</span>}
        {!build.job && !build.companion && <span style={{ ...soft, display: "block" }}>No job</span>}
        {last && <span data-no-translate style={{ ...soft, display: "block", marginTop: "0.15rem" }}>{last.date ? `${day(last.date)}: ` : ""}{upper(last.text)}</span>}
      </button>
      {build.coming && <div style={{ ...soft, color: "#fbbf24", marginTop: "0.3rem" }}>{`${build.coming.count} more, ready ${day(build.coming.ready)}`}</div>}
      {open && <div style={{ borderTop: "1px solid rgba(255,255,255,0.1)", marginTop: "0.6rem", paddingTop: "0.55rem" }}>
        {build.does && <div data-no-translate style={{ fontSize: "0.78rem", lineHeight: 1.5 }}>{upper(doesOf(build))}</div>}
        {(build.voice || mind) && <div style={{ ...soft, marginTop: "0.35rem" }}>
          {build.voice && <div><span>Its voice:</span> <span data-no-translate style={{ color: "#e5e7eb" }}>{upper(build.voice)}</span></div>}
          {mind && <div><span>Its mind:</span> <span data-no-translate style={{ color: "#e5e7eb" }}>{mind.name === build.name ? tierName(mind.tier) : `${mind.name}, ${tierName(mind.tier)}`}</span></div>}
        </div>}
        {history.length > 1 && <div style={{ marginTop: "0.5rem" }}>
          <div style={{ ...soft, fontWeight: 700 }}>What it has done</div>
          {history.map((entry, at) => <div key={at} data-no-translate style={{ fontSize: "0.77rem", lineHeight: 1.6 }}>{entry.date ? `${day(entry.date)}: ` : ""}{upper(entry.text)}</div>)}
        </div>}
        {doing === "job" ? <JobForm build={build} off={off} onCancel={() => setDoing("")} onSave={(job) => void done(jobLine(build, job))} />
          : doing === "name" ? <NameForm build={build} taken={taken} off={off} label="Rename it" onCancel={() => setDoing("")} onSave={(name) => void done(nameLine(build, name))} />
            : doing === "voice" ? <VoiceForm build={build} off={off} onCancel={() => setDoing("")} onSave={(how) => void done(voiceLine(build, how))} />
              : doing === "mind" ? <MindForm mind={mind} ais={aisOf(sheet).filter((ai) => ai.id !== mind?.id && !ai.on)} off={off} onCancel={() => setDoing("")} onSave={(to) => void done(mindLine(build, to))} />
            : <div style={row}>
              {could && <button type="button" style={main} onClick={() => { onClose(); openTextsWith({ name: build.name, role: roleOfRobot(build) }); }}>{count > 1 ? "Text them" : "Text it"}</button>}
              <button type="button" disabled={off} style={button} onClick={() => setDoing("job")}>{build.job ? "Change its job" : "Give it a job"}</button>
              {build.status === "ready" && <button type="button" disabled={off} style={button} onClick={() => setDoing("voice")}>{build.voice ? "Change its voice" : "Give it a voice"}</button>}
              {build.status === "ready" && <button type="button" disabled={off} style={button} onClick={() => setDoing("mind")}>{mind ? "Its mind" : "Give it a mind"}</button>}
              <button type="button" disabled={off} style={button} onClick={() => setDoing("name")}>Rename it</button>
              {!build.companion && <button type="button" disabled={off} style={button} onClick={() => void done(markLine(build, false))}>It's not a robot</button>}
            </div>}
      </div>}
    </div>
  );
};

const Little = ({ found, taken, off, line, onFind }) => (
  <div className="ohc-card" data-oh-little-robot="" style={card}>
    {!found ? <>
      <div style={{ fontSize: "0.9rem", fontWeight: 700 }}>There's an old box under your workbench</div>
      <div style={{ ...soft, marginTop: "0.2rem" }}>Something small inside it rattles.</div>
      <div style={row}><button type="button" disabled={off} style={main} onClick={onFind}>Open it</button></div>
    </> : <>
      <div style={{ fontSize: "0.9rem", fontWeight: 700 }}>The little robot</div>
      <div style={{ fontSize: "0.8rem", lineHeight: 1.5, marginTop: "0.2rem" }}>The first one you ever built, broken. You could have it working again in an evening, with parts you already have. What will you call it?</div>
      <NameForm build={found} taken={taken} off={off} label="Mend it" onSave={(name) => void line(mendLine(name))} />
    </>}
  </div>
);

export const RobotsTab = ({ sheet, locked, busy, fileLine, write, date, onWorkshop, onClose }) => {
  const [showIdle, setShowIdle] = useState(false);
  const [showOther, setShowOther] = useState(false);
  const off = locked || busy, away = JSON.parse(useRuntimeState("world", selectAway) || "[]"), namesakes = JSON.parse(useRuntimeState("world", selectNamesakes) || "[]");
  // Those told to work somewhere the map can't find, as one string.
  const selectLost = useMemo(() => (world) => JSON.stringify(world ? robotsLost(world, { date, find: getPlaceFinder() }) : []), [date]), lost = JSON.parse(useRuntimeState("world", selectLost) || "[]");
  const all = workersOf(sheet), little = companionOf(sheet), other = couldWork(sheet);
  const taken = (name) => (sheet.builds || []).some((build) => build !== little && build.name.toLowerCase() === said(name).toLowerCase());
  const shown = all.filter((build) => build.status !== "broken");
  // The little one first, then those at work, the last sent first; those with no job fold into a line.
  const working = shown.filter((build) => build.companion || build.job || build.status === "building" || away.some((one) => one.name === build.name)).sort((a, b) => Number(Boolean(b.companion)) - Number(Boolean(a.companion)) || String(b.job?.since || "").localeCompare(String(a.job?.since || "")));
  const idle = shown.filter((build) => !working.includes(build)), heads = headsOf(sheet);
  const props = { taken, off, line: fileLine, away, lost, namesakes, sheet, onClose };
  return (
    <div data-oh-robots="">
      {(!little || little.status === "broken") && <Little found={little} taken={taken} off={off} line={fileLine} onFind={() => void write((c) => withCompanionFound(c, date))} />}
      {heads > 1 && <div style={{ ...soft, marginBottom: "0.5rem" }}>{`${heads.toLocaleString("en-GB")} robots in all`}</div>}
      {working.map((build) => <Robot key={build.id} build={build} {...props} />)}
      {idle.length > 0 && <>
        <button type="button" className="ohc-card" aria-expanded={showIdle} onClick={() => setShowIdle((now) => !now)} style={{ ...card, color: "inherit", cursor: "pointer", font: "inherit", fontSize: "0.82rem", textAlign: "left", width: "100%" }}>
          {`${idle.reduce((sum, build) => sum + countOf(build), 0).toLocaleString("en-GB")} with no job`} <span aria-hidden="true">{showIdle ? "▴" : "▾"}</span>
        </button>
        {showIdle && idle.map((build) => <Robot key={build.id} build={build} {...props} />)}
      </>}
      {!working.length && !idle.length && little?.status !== "broken" && <div style={{ ...soft, marginBottom: "0.6rem" }}>No robots yet. Build one in the Workshop, or tell your Advisor what you want.</div>}
      {other.length > 0 && <>
        <button type="button" aria-expanded={showOther} onClick={() => setShowOther((now) => !now)} style={{ ...button, background: "transparent", border: 0, padding: "0.3rem 0" }}>{`Other things you built (${other.length})`} <span aria-hidden="true">{showOther ? "▴" : "▾"}</span></button>
        {showOther && other.map((build) => <div key={build.id} className="ohc-card" style={{ ...card, alignItems: "center", display: "flex", gap: "0.6rem", justifyContent: "space-between" }}>
          <span data-no-translate style={{ fontSize: "0.82rem", fontWeight: 600 }}>{buildTitle(build)}</span>
          <button type="button" disabled={off} style={button} onClick={() => void fileLine(markLine(build, true))}>It's a robot</button>
        </div>)}
      </>}
      <div style={row}>
        <button type="button" style={button} onClick={onWorkshop}>Build more in the Workshop</button>
        {heads > 0 && <button type="button" style={button} onClick={() => { onClose(); askAdvisor("What have my robots been doing?"); }}>Ask what they've been doing</button>}
      </div>
    </div>
  );
};
