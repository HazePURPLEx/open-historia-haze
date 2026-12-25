/*! Open Historia — the science records' lists and forms © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// What the Science screen (science/ScienceScreen.jsx) keeps its records with (runtime/science.js): a list of them, a form for one, and the
// settings (which stat pays, how long and how dear each tier is, the fields and their stats).

import React, { useState } from "react";
import { formatGameDateReadable } from "../../runtime/gameDates.js";
import { SCIENTIST_STATUSES, TIERS, effectsText, withScienceRecord, withScienceSettings, withoutScienceRecord } from "../../runtime/science.js";
import { techDoes } from "../../runtime/techAtWork.js";
import { useRuntimeState } from "../../runtime/useRuntimeState.js";
import { hasYourStats } from "../../runtime/yourStats.js";
import { action, card, field, pill, soft } from "./window/kit.js";

export const STATUS_COLOUR = { known: "#a7f3d0", discovered: "#86efac", researching: "#d6a54b", available: "#f4f1ea", locked: "rgba(244,241,234,0.5)" };

const FIELDS = {
  tree: [["name", "Technology"], ["field", "Field", "field"], ["tier", "Tier", "tier"], ["requires", "Needs first (comma-separated)"], ["unlocks", "Unlocks unit types (comma-separated)"], ["effects", "Effects when discovered (stat +N, comma-separated; also military.technology, economy.gdpGrowth, population.annualGrowthRate, indices.energyAutonomy, stability…)"], ["secret", "Secret", "check"], ["description", "What it is and what it lets you do"]],
  labs: [["name", "Lab"], ["field", "Field", "field"], ["quality", "Quality (0 to 50)", "number"], ["location", "Where"], ["secret", "Secret", "check"], ["notes", "Notes"]],
  scientists: [["name", "Scientist"], ["field", "Field", "field"], ["lab", "Lab", "lab"], ["skill", "Skill (0 to 25)", "number"], ["status", "Status", "status"], ["notes", "Notes"]],
  discoveries: [["name", "Discovery"], ["field", "Field", "field"], ["tier", "Tier", "tier"], ["date", "Date", "date"], ["stolenFrom", "Stolen from"], ["secret", "Secret", "check"], ["notes", "Notes"]],
  rivals: [["country", "Power"], ["name", "Breakthrough"], ["field", "Field", "field"], ["date", "Date", "date"], ["stolenFromUs", "Stolen from us", "check"], ["notes", "Notes"]],
};
const daySaid = (date) => (date && formatGameDateReadable(date, "D MMM YYYY")) || date;
const TITLE = { tree: (r) => r.name, labs: (r) => r.name, scientists: (r) => r.name, discoveries: (r) => r.name, rivals: (r) => `${r.country}: ${r.name}` };
const LINE = {
  tree: (r) => [r.field, `tier ${r.tier}`, r.requires.length ? `needs ${r.requires.join(", ")}` : "", r.unlocks.length ? `unlocks ${r.unlocks.join(", ")}` : "", r.effects?.length ? effectsText(r.effects) : "", r.secret ? "secret" : ""].filter(Boolean).join(" · "),
  labs: (r) => [r.field, `quality ${r.quality}`, r.location, r.secret ? "secret" : ""].filter(Boolean).join(" · "),
  scientists: (r) => [r.field, r.lab, `skill ${r.skill}`, r.status].filter(Boolean).join(" · "),
  discoveries: (r) => [r.field, `tier ${r.tier}`, daySaid(r.date), r.stolenFrom ? `stolen from ${r.stolenFrom}` : "", r.manifested ? "manifested" : "", r.boost ? `+${r.boost} to its stat` : "", r.secret ? "secret" : ""].filter(Boolean).join(" · "),
  rivals: (r) => [r.field, daySaid(r.date), r.stolenFromUs ? "stolen from us" : ""].filter(Boolean).join(" · "),
};

// `begin`: what a new one starts with ({ field }: the field he is looking at). A new one starts with what its lists show, so what is saved is
// what he saw: a field he left alone was saved as the last one on the list.
const RecordForm = ({ collection, initial, begin = null, science, busy, onSave, onCancel }) => {
  const options = { field: science.settings.fields.map((entry) => entry.name), tier: TIERS.map(String), status: SCIENTIST_STATUSES, lab: ["", ...science.labs.map((lab) => lab.name)] };
  const [values, setValues] = useState(() => ({ ...(initial || { ...Object.fromEntries(FIELDS[collection].filter(([, , type]) => options[type]).map(([key, , type]) => [key, options[type][0]])), ...begin }), requires: (initial?.requires || []).join(", "), unlocks: (initial?.unlocks || []).join(", "), effects: effectsText(initial?.effects) }));
  const set = (key, value) => setValues((current) => ({ ...current, [key]: value }));
  const first = FIELDS[collection][0][0];
  const ready = String(values[first] ?? "").trim().length > 0 && !busy;
  // (One kept with none, or with one that is gone, shows that and not the first of the list.)
  const choices = (type, value) => (options[type].includes(value) ? options[type] : [value, ...options[type]]);
  return (
    <form onSubmit={(event) => { event.preventDefault(); if (ready) onSave(values); }} style={{ ...card, display: "grid", gap: "0.4rem", gridTemplateColumns: "repeat(auto-fill, minmax(9.5rem, 1fr))" }}>
      {FIELDS[collection].map(([key, label, type]) => (
        <label key={key} style={{ ...soft, display: "grid", gap: "0.15rem", gridColumn: ["notes", "description", "requires", "unlocks", "effects"].includes(key) ? "1 / -1" : "auto" }}>
          <span>{label}</span>
          {options[type] ? (
            <select value={String(values[key] ?? options[type][0])} onChange={(event) => set(key, event.target.value)} style={field}>
              {choices(type, String(values[key] ?? options[type][0])).map((choice) => <option key={choice} value={choice}>{choice || "—"}</option>)}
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
export const TechDoes = ({ science, tech }) => {
  const yours = useRuntimeState("world", hasYourStats), { label, does, own, opens } = techDoes(science, tech, { yours });
  return <span style={{ ...soft, flexBasis: "100%" }}><b data-no-translate>{label}:</b> <span data-no-translate>{does}{own.length ? ` Also: ${own.join(", ")}.` : ""}{opens ? ` ${opens}` : ""}</span></span>;
};

export const RecordList = ({ collection, records, science, locked, busy, write, empty, begin = null, extra = null, adds = true }) => {
  const [editing, setEditing] = useState(null);
  const [sure, setSure] = useState("");
  return (
    <>
      {editing ? (
        <RecordForm key={editing === "new" ? "new" : editing.id} collection={collection} initial={editing === "new" ? null : editing} begin={begin} science={science} busy={busy} onCancel={() => setEditing(null)}
          onSave={async (values) => { if (await write((s) => withScienceRecord(s, collection, values))) setEditing(null); }} />
      ) : !locked && adds ? (
        <button type="button" onClick={() => setEditing("new")} style={{ ...pill(false), justifySelf: "start", marginBottom: "0.6rem" }}>Add</button>
      ) : null}
      {records.length === 0 && <div style={{ ...soft, marginBottom: "0.5rem" }}>{empty}</div>}
      {records.map((record) => (
        <div key={record.id} style={card}>
          <div style={{ alignItems: "baseline", display: "flex", gap: "0.5rem" }}>
            <span data-no-translate style={{ flex: 1, fontSize: "1rem", fontWeight: 700 }}>{TITLE[collection](record)}</span>
            {!locked && (sure === record.id ? (
              <><span style={soft}>Remove it?</span><button type="button" style={action("danger")} onClick={() => { setSure(""); write((s) => withoutScienceRecord(s, collection, record.id)); }}>Remove</button><button type="button" style={action()} onClick={() => setSure("")}>Keep it</button></>
            ) : (
              <><button type="button" style={action()} onClick={() => setEditing(record)}>Edit</button><button type="button" style={action("danger")} onClick={() => setSure(record.id)}>Remove</button></>
            ))}
          </div>
          {extra ? <div className="oh-sci-more">{extra(record)}</div> : null}
          {LINE[collection](record) ? <div data-no-translate style={{ ...soft, marginTop: "0.2rem" }}>{LINE[collection](record)}</div> : null}
          {record.description ? <div data-no-translate style={{ ...soft, marginTop: "0.15rem" }}>{record.description}</div> : null}
          {record.notes ? <div data-no-translate style={{ ...soft, marginTop: "0.15rem" }}>{record.notes}</div> : null}
        </div>
      ))}
    </>
  );
};

export const SettingsForm = ({ science, locked, busy, write }) => {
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
