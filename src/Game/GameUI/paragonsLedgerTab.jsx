/*! Open Historia — the Paragon's Ledger tab © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// The Character screen's Paragon's Ledger (runtime/paragonsLedger.js): Gifts, one card per thing he brings to the world,
// with whose name is on it, how it was released, what it pays and the countries that took it up; and Movements, one
// card per movement, with its creed, its face and leader, the countries it is active in and, where it became a party,
// where that party stands in the country's politics (read live from there). Each with every dated change ("Its
// story"), as the other ledgers' cards have. It writes his sheet through the screen's own `write`.
//
// Flat colours, a green and gold accent: no gradient, nothing purple.

import React, { useState } from "react";
import { withCharacterRecord, withoutCharacterRecord } from "../../runtime/character.js";
import { partyStanding, royaltiesMonthly, standingText } from "../../runtime/paragonsLedger.js";
import { GIFT_KINDS, GIFT_RELEASES, GIFT_STATUSES, MOVEMENT_STATUSES, normalizeMovement, withCountries, withParagonStage } from "../../runtime/paragonsLedgerRecords.js";
import { useRuntimeState } from "../../runtime/useRuntimeState.js";

const GREEN = "#4ade80";
const GOLD = "#facc15";
const INK = "#f4f1ea";
const soft = { color: "rgba(244,241,234,0.6)", fontSize: "0.75rem", lineHeight: 1.45 };
const faint = { color: "rgba(244,241,234,0.42)" };
const LINE = "rgba(244,241,234,0.09)";
const card = { background: "rgba(244,241,234,0.035)", border: `1px solid ${LINE}`, borderRadius: "12px", padding: "0.75rem 0.85rem" };
const field = { background: "rgba(0,0,0,0.35)", border: "1px solid rgba(255,255,255,0.14)", borderRadius: "8px", boxSizing: "border-box", color: "white", fontFamily: "inherit", fontSize: "0.8rem", padding: "0.4rem 0.55rem", width: "100%" };
const action = (tone = "plain") => ({
  background: "transparent", border: "none", color: tone === "danger" ? "#fca5a5" : tone === "go" ? GREEN : "rgba(244,241,234,0.72)",
  cursor: "pointer", fontFamily: "inherit", fontSize: "0.72rem", fontWeight: 600, padding: "0.15rem 0.35rem",
});
const pill = (active = false) => ({
  background: active ? "rgba(74,222,128,0.16)" : "transparent", border: `1px solid ${active ? "rgba(74,222,128,0.55)" : "rgba(255,255,255,0.14)"}`, borderRadius: "999px",
  color: active ? INK : "rgba(244,241,234,0.75)", cursor: "pointer", fontFamily: "inherit", fontSize: "0.72rem", fontWeight: 700, padding: "0.3rem 0.8rem", whiteSpace: "nowrap",
});

const TONE = {
  made: "#a8a29e", released: GREEN, spreading: GREEN, "changed the world": GOLD, buried: "#9ca3af", stolen: "#f87171", failed: "#9ca3af",
  founded: "#a8a29e", growing: GREEN, national: GREEN, party: GOLD, "in government": GOLD, banned: "#f87171", split: "#fb923c", faded: "#9ca3af",
};
const LABEL = {
  made: "Made", released: "Released", spreading: "Spreading", "changed the world": "Changed the world", buried: "Buried", stolen: "Stolen", failed: "Failed",
  founded: "Founded", growing: "Growing", national: "National", party: "A party", "in government": "In government", banned: "Banned", split: "Split", faded: "Faded",
};
const KIND_LABEL = { invention: "Invention", paper: "Paper", cure: "Cure", book: "Book or idea", software: "Software", art: "Work of art", other: "Other" };
const RELEASE_LABEL = { free: "Given away freely", patented: "Patented", government: "Given to one government", licensed: "Licensed" };
const STRENGTH_LABEL = { seeded: "seeded", rising: "rising", mainstream: "mainstream", party: "a party", "in government": "in government" };
const aheadLabel = (tier) => (tier >= 9 ? "Centuries ahead" : tier >= 6 ? "Decades ahead" : tier >= 4 ? "Years ahead" : "");

const Tag = ({ tone, children }) => (
  <span style={{ border: `1px solid ${tone}`, borderRadius: "999px", color: tone, fontSize: "0.62rem", fontWeight: 700, padding: "0.05rem 0.45rem", whiteSpace: "nowrap" }}>{children}</span>
);
const Line = ({ label, value }) => (value ? <div data-no-translate style={{ ...soft, marginTop: "0.15rem" }}><span style={faint}>{label}: </span>{value}</div> : null);

const Story = ({ record }) => (
  <div style={{ marginTop: "0.35rem" }}>
    {record.stages.length === 0 && <div style={soft}>No changes recorded yet.</div>}
    {[...record.stages].reverse().map((stage, index) => (
      <div key={`${stage.date}${stage.status}${index}`} style={{ ...soft, display: "flex", gap: "0.5rem" }}>
        <span data-no-translate style={{ ...faint, minWidth: "4.8rem" }}>{stage.date || "—"}</span>
        <span style={{ color: TONE[stage.status], fontWeight: 700, minWidth: "6.2rem" }}>{LABEL[stage.status]}</span>
        <span data-no-translate style={{ flex: 1 }}>{stage.why}</span>
      </div>
    ))}
  </div>
);

const selectPolitics = (world) => world?.politicalActors ?? null;
const selectDiscoveries = (world) => (Array.isArray(world?.science?.discoveries) ? world.science.discoveries : null);
const countriesText = (movement) => movement.countries.map((country) => `${country.name} (${country.strength})`).join(", ");

const ParagonForm = ({ kind, initial, identities, discoveries, busy, onSave, onCancel }) => {
  const [values, setValues] = useState(() => (kind === "gift"
    ? { ...initial, adoptedBy: (initial.adoptedBy || []).join(", "), why: "" }
    : { ...initial, creed: (initial.creed || []).join("\n"), countries: initial.countries ? countriesText(initial) : "", why: "" }));
  const set = (key, value) => setValues((current) => ({ ...current, [key]: value }));
  const text = (key, label, { wide = false, list = "" } = {}) => (
    <label style={{ ...soft, display: "grid", gap: "0.15rem", gridColumn: wide ? "1 / -1" : "auto" }}>
      <span>{label}</span>
      <input value={values[key] ?? ""} onChange={(event) => set(key, event.target.value)} style={field} list={list || undefined} data-no-translate />
    </label>
  );
  const choice = (key, label, options) => (
    <label style={{ ...soft, display: "grid", gap: "0.15rem" }}>
      <span>{label}</span>
      <select value={values[key] ?? ""} onChange={(event) => set(key, event.target.value)} style={field}>
        {options.map(([value, shown]) => <option key={value} value={value}>{shown}</option>)}
      </select>
    </label>
  );
  const gift = kind === "gift";
  const fromDiscovery = (name) => {
    const found = (discoveries || []).find((entry) => entry.name === name);
    setValues((current) => ({ ...current, from: name, ...(found ? { name: current.name || found.name, tier: found.tier || current.tier, kind: current.kind || "invention" } : {}) }));
  };
  return (
    <form onSubmit={(event) => { event.preventDefault(); if (String(values.name || "").trim()) onSave(values); }}
      style={{ ...card, display: "grid", gap: "0.4rem", gridColumn: "1 / -1", gridTemplateColumns: "repeat(auto-fill, minmax(10rem, 1fr))" }}>
      {gift && discoveries?.length ? (
        <label style={{ ...soft, display: "grid", gap: "0.15rem", gridColumn: "1 / -1" }}>
          <span>From a discovery on the Science tab</span>
          <select value={values.from ?? ""} onChange={(event) => fromDiscovery(event.target.value)} style={field}>
            <option value="">None: made in the story</option>
            {discoveries.map((entry) => <option key={entry.id || entry.name} value={entry.name}>{entry.name}</option>)}
          </select>
        </label>
      ) : null}
      {text("name", gift ? "What it is called" : "The movement's name")}
      {gift && choice("kind", "What it is", GIFT_KINDS.map((entry) => [entry, KIND_LABEL[entry]]))}
      {choice("status", "How it stands", (gift ? GIFT_STATUSES : MOVEMENT_STATUSES).map((status) => [status, LABEL[status]]))}
      {text("why", "Why it changed (if it did)")}
      {gift && text("does", "What it does", { wide: true })}
      {gift && text("credit", "Name on it (empty: his own; or anonymous)", { list: "oh-paragon-names" })}
      {gift && choice("release", "How it was released", GIFT_RELEASES.map((entry) => [entry, RELEASE_LABEL[entry]]))}
      {gift && (values.release === "patented" || values.release === "licensed") && (
        <label style={{ ...soft, display: "grid", gap: "0.15rem" }}>
          <span>It pays him</span>
          <input type="number" min={0} step="any" value={values.royalty ?? ""} onChange={(event) => set("royalty", event.target.value)} style={field} />
        </label>
      )}
      {gift && (values.release === "patented" || values.release === "licensed") && choice("per", "Every", [["week", "week"], ["month", "month"], ["year", "year"]])}
      {gift && choice("tier", "How far ahead of its time", [["0", "Not said"], ...[1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map((tier) => [String(tier), `Tier ${tier}${tier >= 6 ? " (beyond 2016)" : ""}`])])}
      {gift && text("adoptedBy", "Taken up by (countries)", { wide: true })}
      {gift && text("reception", "How the world took it", { wide: true })}
      {!gift && (
        <label style={{ ...soft, display: "grid", gap: "0.15rem", gridColumn: "1 / -1" }}>
          <span>Its creed (up to five principles, one a line)</span>
          <textarea rows={3} value={values.creed ?? ""} onChange={(event) => set("creed", event.target.value)} style={{ ...field, resize: "vertical" }} data-no-translate />
        </label>
      )}
      {!gift && text("face", "Its face (empty: himself)", { list: "oh-paragon-names" })}
      {!gift && text("leader", "Its leader")}
      {!gift && text("countries", "Active in: France (rising), Spain (seeded)…", { wide: true })}
      {!gift && text("party", "Its party's name (if not the movement's)")}
      {text("notes", "Notes", { wide: true })}
      <datalist id="oh-paragon-names">{[...identities.map((identity) => identity.name), "anonymous"].map((name) => <option key={name} value={name} />)}</datalist>
      <div style={{ display: "flex", gap: "0.5rem", gridColumn: "1 / -1", justifyContent: "flex-end" }}>
        <button type="button" onClick={onCancel} style={pill(false)}>Cancel</button>
        <button type="submit" disabled={busy} style={pill(true)}>Save</button>
      </div>
    </form>
  );
};

// A form's values as a record: lists split, numbers read, a movement's countries parsed.
const fromForm = (kind, values, base = {}) => {
  const { why, ...rest } = values;
  if (kind === "gift") return { ...base, ...rest, royalty: Number(rest.royalty) || 0, tier: Number(rest.tier) || 0, adoptedBy: String(rest.adoptedBy || "").split(/[,;]/).map((entry) => entry.trim()).filter(Boolean) };
  const shaped = normalizeMovement({ ...base, ...rest, countries: [] }) || { ...base, ...rest, countries: [] };
  return { ...withCountries(shaped, rest.countries), id: base.id || "", stages: base.stages || [] };
};

const ParagonCard = ({ kind, record, sheet, world, discoveries, date, fmt, locked, busy, write }) => {
  const collection = kind === "gift" ? "gifts" : "movements";
  const [editing, setEditing] = useState(false);
  const [story, setStory] = useState(false);
  const [sure, setSure] = useState(false);
  const move = (status) => write((c) => withCharacterRecord(c, collection, withParagonStage(kind, record, status, { date })));
  if (editing) {
    return (
      <ParagonForm kind={kind} initial={record} identities={sheet.identities} discoveries={discoveries} busy={busy} onCancel={() => setEditing(false)} onSave={async (values) => {
        const kept = fromForm(kind, { ...values, status: record.status }, record);
        if (await write((c) => withCharacterRecord(c, collection, withParagonStage(kind, kept, values.status, { date, why: values.why })))) setEditing(false);
      }} />
    );
  }
  const identity = (name) => sheet.identities.some((entry) => entry.name.toLowerCase() === String(name || "").toLowerCase());
  const credit = kind === "gift" ? (!record.credit ? "his own" : /^anon/i.test(record.credit) ? "nobody's: anonymous" : `${record.credit}${identity(record.credit) ? " (identity)" : ", fronting for him"}`) : "";
  const paying = kind === "gift" && (record.release === "patented" || record.release === "licensed") && record.royalty > 0;
  const live = ["released", "spreading", "changed the world"].includes(record.status);
  return (
    <div style={{ ...card, display: "flex", flexDirection: "column", gap: "0.1rem" }} data-oh-paragon-card={kind}>
      <div style={{ alignItems: "baseline", display: "flex", flexWrap: "wrap", gap: "0.4rem" }}>
        <span data-no-translate style={{ fontSize: "0.9rem", fontWeight: 700 }}>{record.name}</span>
        <Tag tone={TONE[record.status]}>{LABEL[record.status]}</Tag>
        {kind === "gift" && <Tag tone="rgba(244,241,234,0.55)">{KIND_LABEL[record.kind]}</Tag>}
        {kind === "gift" && aheadLabel(record.tier) && <Tag tone={GOLD}>{aheadLabel(record.tier)}</Tag>}
      </div>
      {kind === "gift" ? (
        <>
          <Line label="Does" value={record.does} />
          <Line label="Name on it" value={credit} />
          <Line label="Released" value={`${RELEASE_LABEL[record.release]}${paying ? `, paying ${fmt(record.royalty)} a ${record.per}${live ? "" : " (once it is out)"}` : ""}`} />
          <Line label="From" value={record.from} />
          <Line label="Taken up by" value={record.adoptedBy.join(", ")} />
          <Line label="Received" value={record.reception} />
        </>
      ) : (
        <>
          {record.creed.length > 0 && (
            <ul data-no-translate style={{ ...soft, margin: "0.25rem 0 0.1rem", paddingLeft: "1.1rem" }}>
              {record.creed.map((line) => <li key={line}>{line}</li>)}
            </ul>
          )}
          <div data-no-translate style={{ ...soft, marginTop: "0.15rem" }}><span style={faint}>Its face: </span>{record.face ? `${record.face}${identity(record.face) ? " (identity)" : ""}` : "himself"}</div>
          <Line label="Led by" value={record.leader} />
          {record.countries.length > 0 && (
            <div style={{ marginTop: "0.3rem" }}>
              {record.countries.map((country) => {
                const standing = partyStanding(world, country.name, record);
                return (
                  <div key={country.name} data-no-translate style={{ ...soft, borderLeft: `2px solid ${standing.found ? GOLD : "rgba(74,222,128,0.4)"}`, marginTop: "0.2rem", paddingLeft: "0.5rem" }}>
                    <span style={{ color: INK, fontWeight: 700 }}>{country.name}</span>{` · ${STRENGTH_LABEL[country.strength]}`}
                    {standing.found ? <span style={{ color: GOLD }}>{` · ${standing.name}: ${standingText(standing)}`}</span> : null}
                  </div>
                );
              })}
            </div>
          )}
        </>
      )}
      {record.notes ? <div data-no-translate style={{ ...soft, marginTop: "0.2rem" }}>{record.notes}</div> : null}
      {story && <Story record={record} />}
      <div style={{ display: "flex", flexWrap: "wrap", gap: "0.15rem", marginTop: "auto", paddingTop: "0.35rem" }}>
        <button type="button" style={action()} onClick={() => setStory((was) => !was)}>{story ? "Hide its story" : "Its story"}</button>
        {!locked && !sure && kind === "gift" && record.status === "made" && <button type="button" disabled={busy} style={action("go")} onClick={() => move("released")}>Release it</button>}
        {!locked && !sure && <button type="button" style={action()} onClick={() => setEditing(true)}>Edit</button>}
        {!locked && !sure && <button type="button" style={action("danger")} onClick={() => setSure(true)}>Remove</button>}
        {!locked && sure && (
          <>
            <span style={{ ...soft, marginRight: "auto" }}>Strike it off?</span>
            <button type="button" disabled={busy} style={action("danger")} onClick={() => { setSure(false); write((c) => withoutCharacterRecord(c, collection, record.id)); }}>Remove</button>
            <button type="button" style={action()} onClick={() => setSure(false)}>Keep</button>
          </>
        )}
      </div>
    </div>
  );
};

const Half = ({ kind, title, records, empty, adding, setAdding, sheet, world, discoveries, date, fmt, locked, busy, write }) => {
  const collection = kind === "gift" ? "gifts" : "movements";
  const add = async (values) => {
    const status = values.status || (kind === "gift" ? "made" : "founded");
    const record = { ...fromForm(kind, { ...values, status }), status, stages: [{ date, status, why: values.why || "" }] };
    if (await write((c) => withCharacterRecord(c, collection, record))) setAdding("");
  };
  return (
    <section aria-label={title} style={{ marginBottom: "1.2rem" }}>
      <div style={{ alignItems: "baseline", borderBottom: `1px solid ${LINE}`, display: "flex", gap: "0.6rem", marginBottom: "0.6rem", paddingBottom: "0.3rem" }}>
        <span style={{ color: INK, flex: 1, fontSize: "0.82rem", fontWeight: 800, letterSpacing: "0.06em", textTransform: "uppercase" }}>{title}</span>
        {!locked && adding !== kind && <button type="button" onClick={() => setAdding(kind)} style={pill(false)}>{kind === "gift" ? "Give something to the world" : "Found a movement"}</button>}
      </div>
      <div className="ohc-cards">
        {adding === kind && <ParagonForm kind={kind} initial={kind === "gift" ? { status: "made", kind: "invention", release: "free", per: "month", tier: 0 } : { status: "founded" }} identities={sheet.identities} discoveries={discoveries} busy={busy} onCancel={() => setAdding("")} onSave={add} />}
        {records.map((record) => <ParagonCard key={record.id} kind={kind} record={record} sheet={sheet} world={world} discoveries={discoveries} date={date} fmt={fmt} locked={locked} busy={busy} write={write} />)}
      </div>
      {!records.length && adding !== kind && <div style={soft}>{empty}</div>}
    </section>
  );
};

// `children`: his women, as this form keeps them (threeForms.jsx), under its heading.
export const ParagonsLedgerTab = ({ children = null, sheet, date = "", fmt, locked, busy, write }) => {
  const [adding, setAdding] = useState("");
  const politicalActors = useRuntimeState("world", selectPolitics);
  const discoveries = useRuntimeState("world", selectDiscoveries);
  const world = { politicalActors };
  const out = sheet.gifts.filter((gift) => ["released", "spreading", "changed the world"].includes(gift.status)).length;
  const reached = new Set([...sheet.gifts.flatMap((gift) => gift.adoptedBy), ...sheet.movements.flatMap((movement) => movement.countries.map((country) => country.name))].map((name) => name.toLowerCase())).size;
  const parties = sheet.movements.reduce((sum, movement) => sum + movement.countries.filter((country) => partyStanding(world, country.name, movement).found).length, 0);
  const common = { adding, setAdding, sheet, world, discoveries, date, fmt, locked, busy, write };
  return (
    <div data-oh-paragons-ledger="">
      <div style={{ ...card, alignItems: "center", background: "rgba(74,222,128,0.06)", border: "1px solid rgba(74,222,128,0.35)", display: "flex", flexWrap: "wrap", gap: "0.4rem 1.2rem", marginBottom: "1rem" }}>
        <div style={{ flex: "1 1 14rem" }}>
          <div style={{ color: "#86efac", fontSize: "0.82rem", fontWeight: 800, letterSpacing: "0.08em", textTransform: "uppercase" }}>The Paragon's Ledger</div>
          <div style={soft}>Kept by the Paragon: what he brings to the world, and the movements it starts.</div>
        </div>
        <div><div style={soft}>Gifts out in the world</div><div data-no-translate style={{ fontSize: "1rem", fontWeight: 800 }}>{out}</div></div>
        <div><div style={soft}>Countries reached</div><div data-no-translate style={{ fontSize: "1rem", fontWeight: 800 }}>{reached}</div></div>
        <div><div style={soft}>Parties</div><div data-no-translate style={{ fontSize: "1rem", fontWeight: 800 }}>{parties}</div></div>
        <div><div style={soft}>Royalties a month</div><div data-no-translate style={{ fontSize: "1rem", fontWeight: 800 }}>{fmt(royaltiesMonthly(sheet))}</div></div>
      </div>
      {children}
      <Half kind="gift" title="Gifts" records={sheet.gifts} empty="Nothing given yet. An invention, a paper, a cure or a work he brings to the world goes here, with whose name is on it and who has taken it up." {...common} />
      <Half kind="movement" title="Movements" records={sheet.movements} empty="No movement yet. One he founds goes here, from its first followers to a party in a country's politics." {...common} />
    </div>
  );
};
