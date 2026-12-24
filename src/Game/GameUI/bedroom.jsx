/*! Open Historia — the Household's Bedroom tab © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// The player's own rules for sex (runtime/bedroom.js): how it works, how a scene is played out, who else talks, and
// what is done (positions among them). All of it his own words; the game writes none of it. Written through the
// People screen's own write, so each change enters the history of changes with its Undo.

import React, { useEffect, useState } from "react";
import { BEDROOM_MOST, bandRule, bandsOf, bedroomCardClash, favoursOf, summaryLabelsOf, whereOf, withBedroomBands, withBedroomBar, withBedroomInches, withBedroomCard, withBedroomLabels, withBedroomText, withoutBedroomCard } from "../../runtime/bedroom.js";
import { bedroomSummary, knownWomen, withBand, withHouseholdSettings, withSceneTrait } from "../../runtime/household.js";
import { EXPERIENCE, SIZE_TASTE, easeOf } from "../../runtime/sceneEase.js";
import { sceneGate } from "../../runtime/sceneGate.js";
import { action, card, field, pill, soft } from "./window/kit.js";

const area = { ...field, lineHeight: 1.5, minHeight: "9rem", resize: "vertical" };
const heading = (label) => <div style={{ ...soft, fontWeight: 700, margin: "0.9rem 0 0.4rem" }}>{label}</div>;

// A long text of the Bedroom, saved with its own button.
const TextPart = ({ label, help, part, value, most, locked, busy, write }) => {
  const [text, setText] = useState(value);
  useEffect(() => { setText(value); }, [value]);
  const changed = text !== value;
  return (
    <>
      {heading(label)}
      <div style={{ ...soft, marginBottom: "0.35rem" }}>{help}</div>
      <textarea disabled={locked} value={text} maxLength={most} onChange={(event) => setText(event.target.value)} style={area} data-no-translate />
      <div style={{ alignItems: "center", display: "flex", gap: "0.5rem", justifyContent: "flex-end", marginTop: "0.3rem" }}>
        <span style={soft}>{text.length.toLocaleString()} / {most.toLocaleString()}</span>
        {!locked && changed && <button type="button" style={pill(false)} onClick={() => setText(value)}>Cancel</button>}
        {!locked && <button type="button" disabled={busy || !changed} style={{ ...pill(changed), opacity: changed ? 1 : 0.5 }} onClick={() => write((h) => ({ ...h, bedroom: withBedroomText(h.bedroom, part, text) }))}>Save</button>}
      </div>
    </>
  );
};

const VOICE_FIELDS = [
  ["name", "Name (as it is labelled)"],
  ["is", "What it is"],
  ["hears", "Who hears it"],
  ["when", "When it speaks", "when"],
  ["lines", "How much (lines a reply or a stage)"],
  ["sounds", "How it sounds", "area"],
  ["examples", "Example lines", "area"],
  ["everywhere", "Also in your other chats (diplomats, strangers)", "check"],
];
const PRACTICE_FIELDS = [
  ["name", "Name"],
  ["does", "What it is", "area"],
  ["counts", "Counted in the log as (blank: its name)"],
  ["women", "The fewest women it takes (blank: one)"],
  ["favours", "Who it brings on fastest", "favours"],
  ["finish", "Where he finishes: a button on the scene screen once he is close, counted every time", "check"],
  ["where", "Where that is, for the bars", "where"],
  ["label", "Its label in the night summary", "label"],
];
// A practice's `favours` (runtime/bedroom.js): which bar it moves more on the scene screen.
const FAVOURS_LABEL = { him: "Him", her: "Her", both: "Both the same" };
// And where a finish goes, which says which of the small bars it fills.
const WHERE_LABEL = { inside: "Inside her", anal: "Inside her (anal)", swallowed: "Swallowed", elsewhere: "Somewhere else" };
const WHEN_LABEL = { always: "In every reply", woman: "Whenever a woman is in the scene", sex: "Only in sex scenes" };

const CardForm = ({ fields, initial, busy, onSave, onCancel, labels = [] }) => {
  const [values, setValues] = useState(() => ({ when: "sex", ...(initial || {}) }));
  const set = (key, value) => setValues((current) => ({ ...current, [key]: value }));
  const ready = String(values.name ?? "").trim().length > 0 && !busy;
  return (
    <form onSubmit={(event) => { event.preventDefault(); if (ready) onSave(values); }} style={{ ...card, display: "grid", gap: "0.4rem" }}>
      {fields.filter(([key]) => (key === "where" ? values.finish === true : key === "favours" ? values.finish !== true : true)).map(([key, label, type]) => (
        <label key={key} style={{ ...soft, display: "grid", gap: "0.15rem", ...(type === "check" ? { alignItems: "center", gridTemplateColumns: "auto 1fr" } : {}) }}>
          {type === "check" ? (
            <><input type="checkbox" checked={values[key] === true} onChange={(event) => set(key, event.target.checked)} /><span>{label}</span></>
          ) : (
            <>
              <span>{label}</span>
              {type === "area" ? <textarea value={values[key] ?? ""} onChange={(event) => set(key, event.target.value)} style={{ ...area, minHeight: "5rem" }} data-no-translate />
                : type === "when" ? (
                  <select value={values[key] || "sex"} onChange={(event) => set(key, event.target.value)} style={field}>
                    {Object.entries(WHEN_LABEL).map(([value, text]) => <option key={value} value={value}>{text}</option>)}
                  </select>
                ) : type === "favours" ? (
                  <select value={values.favours || favoursOf(values)} onChange={(event) => set("favours", event.target.value)} style={field}>
                    {Object.entries(FAVOURS_LABEL).map(([value, text]) => <option key={value} value={value}>{text}</option>)}
                  </select>
                ) : type === "where" ? (
                  <select value={values.where || whereOf(values)} onChange={(event) => set("where", event.target.value)} style={field}>
                    {Object.entries(WHERE_LABEL).map(([value, text]) => <option key={value} value={value}>{text}</option>)}
                  </select>
                ) : type === "label" ? (
                  <select value={values[key] || ""} onChange={(event) => set(key, event.target.value)} style={field} data-no-translate>
                    <option value="">None: not in the summary</option>
                    {labels.map((label) => <option key={label} value={label}>{label}</option>)}
                  </select>
                ) : <input value={values[key] ?? ""} onChange={(event) => set(key, event.target.value)} style={field} data-no-translate />}
            </>
          )}
        </label>
      ))}
      <div style={{ display: "flex", gap: "0.5rem", justifyContent: "flex-end" }}>
        <button type="button" onClick={onCancel} style={pill(false)}>Cancel</button>
        <button type="submit" disabled={!ready} style={{ ...pill(true), opacity: ready ? 1 : 0.5 }}>Save</button>
      </div>
    </form>
  );
};

const Cards = ({ label, help, collection, fields, cards, most, locked, busy, write, describe, bedroom }) => {
  const [editing, setEditing] = useState(null);
  const [sure, setSure] = useState("");
  const [clash, setClash] = useState("");
  // A card renamed onto another's name is refused, and said so (runtime/bedroom.js bedroomCardClash).
  const save = async (values) => {
    const taken = bedroomCardClash(bedroom, collection, values);
    setClash(taken);
    if (taken) return;
    if (await write((h) => ({ ...h, bedroom: withBedroomCard(h.bedroom, collection, values) }))) setEditing(null);
  };
  return (
    <>
      {heading(label)}
      <div style={{ ...soft, marginBottom: "0.35rem" }}>{help}</div>
      {editing && clash ? <div role="alert" style={{ color: "#fca5a5", fontSize: "0.88rem", marginBottom: "0.3rem" }}><span>Another card already has this name:</span> <span data-no-translate>{clash}</span></div> : null}
      {editing ? (
        <CardForm key={editing.id || "new"} fields={fields} initial={editing} busy={busy} onSave={save} onCancel={() => { setClash(""); setEditing(null); }} labels={summaryLabelsOf(bedroom)} />
      ) : !locked && cards.length < most ? (
        <button type="button" onClick={() => setEditing({})} style={{ ...pill(false), marginBottom: "0.5rem" }}>Add</button>
      ) : null}
      {cards.map((entry) => (
        <div key={entry.id} style={card}>
          <div style={{ alignItems: "baseline", display: "flex", gap: "0.5rem" }}>
            <span data-no-translate style={{ flex: 1, fontSize: "1rem", fontWeight: 700 }}>{entry.name}</span>
            {!locked && (sure === entry.id ? (
              <><span style={soft}>Remove it?</span><button type="button" style={action("danger")} onClick={() => { setSure(""); write((h) => ({ ...h, bedroom: withoutBedroomCard(h.bedroom, collection, entry.id) })); }}>Remove</button><button type="button" style={action()} onClick={() => setSure("")}>Keep it</button></>
            ) : (
              <><button type="button" style={action()} onClick={() => setEditing(entry)}>Edit</button><button type="button" style={action("danger")} onClick={() => setSure(entry.id)}>Remove</button></>
            ))}
          </div>
          {describe(entry).filter(Boolean).map((line) => <div key={line} data-no-translate style={{ ...soft, marginTop: "0.15rem", whiteSpace: "pre-wrap" }}>{line}</div>)}
        </div>
      ))}
    </>
  );
};

// The summary at the top: nights, partners, his stage and what is done most, all counted by the game from the log.
const tile = { background: "rgba(255,255,255,0.04)", border: "1px solid rgba(255,255,255,0.08)", borderRadius: "10px", minWidth: 0, padding: "0.5rem 0.6rem" };
const tileLabel = { ...soft, fontSize: "0.78rem", fontWeight: 700, letterSpacing: "0.06em", textTransform: "uppercase" };
const Summary = ({ summary }) => (
  <div style={{ display: "grid", gap: "0.4rem", gridTemplateColumns: "repeat(auto-fit, minmax(7rem, 1fr))", margin: "0.2rem 0 0.4rem" }}>
    <div style={tile}><div style={tileLabel}>Nights</div><div data-no-translate style={{ fontSize: "1.25rem", fontWeight: 800 }}>{summary.nights}</div></div>
    <div style={tile}><div style={tileLabel}>Partners</div><div data-no-translate style={{ color: "#fb7185", fontSize: "1.25rem", fontWeight: 800 }}>{summary.partners}</div></div>
    <div style={tile}><div style={tileLabel}>Stage</div><div data-no-translate style={{ color: "#fbbf24", fontSize: "0.95rem", fontWeight: 800, marginTop: "0.25rem", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{summary.stage.tier || "—"}</div></div>
    <div style={tile}><div style={tileLabel}>Most often</div><div data-no-translate style={{ fontSize: "1rem", fontWeight: 700, marginTop: "0.3rem", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{summary.mostOften ? `${summary.mostOften.name} · ${summary.mostOften.count}` : "—"}</div></div>
  </div>
);

// His stamina stage (household.js stageOf): where the count stands on the scenario's stages, and an editor for them.
const STAGES_HELP = "Each stage and the count it starts at, and how many times he can finish in a night at it after an x, e.g. Virgin Phase 0 x3, Awakening 5 x4, Mastery 20 x6, Apex 60 (Awakening once 5 are done; no x, no limit). The scene screen ends the night when he reaches it.";
const Stages = ({ household, stage, locked, busy, write }) => {
  const [editing, setEditing] = useState(false);
  const [tiers, setTiers] = useState(household.settings.tiers);
  const [by, setBy] = useState(household.settings.tiersBy);
  const [same, setSame] = useState(String(household.settings.samePartner));
  const unit = { nights: "night", scenes: "played scene", times: "time" }[stage.by];
  // Each stage's share of the bar is its own span; the last open one as long as the one before it (or ten).
  const spans = stage.tiers.map((tier, index) => {
    const end = stage.tiers[index + 1]?.from;
    const before = index > 0 ? tier.from - stage.tiers[index - 1].from : 10;
    const span = Math.max(1, end === undefined ? before : end - tier.from);
    const filled = Math.max(0, Math.min(1, (stage.count - tier.from) / span));
    return { ...tier, span, filled, end };
  });
  return (
    <>
      {heading("Stamina stage")}
      {stage.tiers.length ? (
        <div style={card}>
          <div data-no-translate style={{ fontSize: "1rem", marginBottom: "0.45rem" }}>
            <strong style={{ color: "#fbbf24" }}>{stage.tier || "—"}</strong>, {unit} {stage.count}{stage.next ? ` · ${stage.next.name} after ${unit} ${stage.next.from}` : ""}
          </div>
          <div aria-hidden="true" style={{ display: "grid", gap: "3px", gridTemplateColumns: spans.map((s) => `${s.span}fr`).join(" ") }}>
            {spans.map((s, at) => (
              <div key={at} style={{ background: "rgba(255,255,255,0.1)", borderRadius: "4px", height: "8px", overflow: "hidden" }}>
                <div style={{ background: "#fbbf24", height: "8px", width: `${Math.round(s.filled * 100)}%` }} />
              </div>
            ))}
          </div>
          <div style={{ display: "grid", gap: "3px", gridTemplateColumns: spans.map((s) => `${s.span}fr`).join(" "), marginTop: "0.3rem" }}>
            {spans.map((s, at) => (
              <div key={at} data-no-translate style={{ ...soft, color: s.name === stage.tier ? "#fde68a" : soft.color, fontSize: "0.8rem", minWidth: 0, overflow: "hidden" }}>
                {s.name}<br />{s.end === undefined ? `${s.from + 1}+` : `${s.from + 1}–${s.end}`}
              </div>
            ))}
          </div>
        </div>
      ) : <div style={{ ...soft, marginBottom: "0.35rem" }}>No stages yet. Add them, and the game works out his stage from the log and tells the AI.</div>}
      {editing ? (
        <form onSubmit={async (event) => { event.preventDefault(); if (await write((h) => withHouseholdSettings(h, { tiers, tiersBy: by, samePartner: Number(same) }))) setEditing(false); }} style={{ ...card, display: "grid", gap: "0.45rem" }}>
          <label style={{ ...soft, display: "grid", gap: "0.15rem" }}>
            <span>Stages</span>
            <input value={tiers} onChange={(event) => setTiers(event.target.value)} style={field} data-no-translate />
            <span>{STAGES_HELP}</span>
          </label>
          <label style={{ ...soft, display: "grid", gap: "0.15rem" }}>
            <span>Counted by</span>
            <select value={by} onChange={(event) => setBy(event.target.value)} style={field}>
              <option value="nights">Nights (a group night is one)</option>
              <option value="scenes">Played scenes (not arranged nights)</option>
              <option value="times">Times (every time in every night)</option>
            </select>
          </label>
          {by === "scenes" ? (
            <label style={{ ...soft, display: "grid", gap: "0.15rem" }}>
              <span>A scene with someone he has been with before counts</span>
              <select value={same} onChange={(event) => setSame(event.target.value)} style={field}>
                <option value="1">The same as a new partner (1)</option>
                <option value="0.5">Half (½): new partners raise his stage faster</option>
                <option value="0.25">A quarter (¼)</option>
              </select>
            </label>
          ) : null}
          <div style={{ display: "flex", gap: "0.4rem", justifyContent: "flex-end" }}>
            <button type="button" style={pill(false)} onClick={() => setEditing(false)}>Cancel</button>
            <button type="submit" disabled={busy} style={pill(true)}>Save</button>
          </div>
        </form>
      ) : !locked ? <button type="button" onClick={() => { setTiers(household.settings.tiers); setBy(household.settings.tiersBy); setSame(String(household.settings.samePartner)); setEditing(true); }} style={{ ...pill(false), marginBottom: "0.2rem" }}>Edit stages</button> : null}
    </>
  );
};

// His own bar on the scene screen (GameUI/scene.jsx): a yellow bar, its name and what moves it in his words.
const OwnBar = ({ bar, locked, busy, write }) => {
  const [name, setName] = useState(bar.name);
  const [moves, setMoves] = useState(bar.moves);
  useEffect(() => { setName(bar.name); setMoves(bar.moves); }, [bar.name, bar.moves]);
  const changed = name !== bar.name || moves !== bar.moves;
  return (
    <>
      {heading("Your bar")}
      <div style={{ ...soft, marginBottom: "0.35rem" }}>A yellow bar of your own on the scene screen. Name it and say what moves it; the Advisor moves it each beat by what you write. Leave the name empty for no bar.</div>
      <label style={{ ...soft, display: "grid", gap: "0.15rem" }}>
        <span>Name</span>
        <input disabled={locked} value={name} maxLength={40} onChange={(event) => setName(event.target.value)} style={field} data-no-translate />
      </label>
      <label style={{ ...soft, display: "grid", gap: "0.15rem", marginTop: "0.35rem" }}>
        <span>What moves it</span>
        <textarea disabled={locked} value={moves} maxLength={2000} onChange={(event) => setMoves(event.target.value)} style={{ ...area, minHeight: "4rem" }} data-no-translate />
      </label>
      <div style={{ alignItems: "center", display: "flex", gap: "0.5rem", justifyContent: "flex-end", marginTop: "0.3rem" }}>
        {!locked && changed && <button type="button" style={pill(false)} onClick={() => { setName(bar.name); setMoves(bar.moves); }}>Cancel</button>}
        {!locked && <button type="button" disabled={busy || !changed} style={{ ...pill(changed), opacity: changed ? 1 : 0.5 }} onClick={() => write((h) => ({ ...h, bedroom: withBedroomBar(h.bedroom, { name, moves }) }))}>Save</button>}
      </div>
    </>
  );
};

// The partner bands, from the least experienced: each woman's is on her profile and told to every beat of a scene, and
// the first moves up after her first night with him (runtime/household.js).
const Bands = ({ bands, locked, busy, write }) => {
  const [value, setValue] = useState(bands);
  useEffect(() => { setValue(bands); }, [bands]);
  const changed = value !== bands;
  return (
    <>
      {heading("Partner bands")}
      <div style={{ ...soft, marginBottom: "0.35rem" }}>The bands a woman can be in, from the least experienced, e.g. Virgin, Tight, Accommodating, Mature. The Advisor gives each woman hers (you can change it on her card), every beat of a scene is told it with what your rules say of it, and a woman in the first band moves to the next after her first night with you.</div>
      <input disabled={locked} value={value} maxLength={200} onChange={(event) => setValue(event.target.value)} style={field} data-no-translate />
      <div style={{ alignItems: "center", display: "flex", gap: "0.5rem", justifyContent: "flex-end", marginTop: "0.3rem" }}>
        {!locked && changed && <button type="button" style={pill(false)} onClick={() => setValue(bands)}>Cancel</button>}
        {!locked && <button type="button" disabled={busy || !changed} style={{ ...pill(changed), opacity: changed ? 1 : 0.5 }} onClick={() => write((h) => ({ ...h, bedroom: withBedroomBands(h.bedroom, value) }))}>Save</button>}
      </div>
    </>
  );
};

// Each person's band, picked here ("a option in sex area where i can enter each persons band", HazePURPLEx, 2026-12-16):
// his pick stays his (household.js withBand), and what the Bedroom's rules say of it is shown under it, as every beat of a
// scene is told it. Everyone of his Household, and anyone else he adds from his cards; for those the age check lets a scene
// be with (sceneGate.js).
const WhoIsInWhich = ({ household, circle, date, locked, busy, write }) => {
  const [added, setAdded] = useState([]);
  const bands = bandsOf(household.bedroom);
  if (!bands.length) return null;
  const gate = (name) => sceneGate({ circle, household }, [name], { date });
  const profileOf = (name) => household.profiles.find((profile) => profile.name.toLowerCase() === name.toLowerCase());
  const listed = [...new Set([...knownWomen(household), ...added])];
  const shown = listed.filter((name) => gate(name).ok);
  const ageless = listed.filter((name) => gate(name).needsAge.length);
  const others = (circle?.people || []).filter((person) => person?.name && person.status !== "dead" && !listed.includes(person.name) && gate(person.name).ok).map((person) => person.name);
  return (
    <>
      {heading("Who's in which band")}
      <div style={{ ...soft, marginBottom: "0.35rem" }}>Pick one for each person. It changes how every scene with them plays, by your rules for that band. Your Advisor never changes one you picked. How used to you she is goes up with each night, faster when you take it slow.</div>
      {shown.map((name) => {
        const profile = profileOf(name);
        const band = profile?.band || "";
        const rule = band ? bandRule(household.bedroom, band) : "";
        return (
          <div key={name} data-oh-band={name} style={{ borderTop: "1px solid rgba(255,255,255,0.08)", display: "grid", gap: "0.2rem 0.6rem", gridTemplateColumns: "minmax(0, 1fr) minmax(8rem, 11rem)", padding: "0.45rem 0" }}>
            <span style={{ alignSelf: "center", fontSize: "0.95rem", fontWeight: 600 }}><span data-no-translate>{name}</span>{band && profile?.bandBy !== "you" ? <span style={{ ...soft, fontWeight: 400 }}> · set by your Advisor</span> : null}</span>
            <select aria-label={`Band for ${name}`} value={band} disabled={locked || busy} onChange={(event) => { const picked = event.target.value; void write((h) => withBand(h, name, picked)); }} style={field}>
              <option value="">Let your Advisor decide</option>
              {[...bands, ...(band && !bands.includes(band) ? [band] : [])].map((known) => <option key={known} value={known}>{known}</option>)}
            </select>
            {rule ? <span data-no-translate style={{ ...soft, gridColumn: "1 / -1" }}>{rule}</span> : null}
            {/* Her experience, what she makes of his size, and how used to him she is (runtime/sceneEase.js). */}
            <div style={{ alignItems: "center", display: "flex", flexWrap: "wrap", gap: "0.4rem 0.9rem", gridColumn: "1 / -1" }}>
              <label style={{ ...soft, alignItems: "center", display: "flex", gap: "0.35rem" }}><span>Experience</span>
                <select aria-label={`Experience of ${name}`} value={profile?.experience || ""} disabled={locked || busy} onChange={(event) => { const experience = event.target.value; void write((h) => withSceneTrait(h, name, { experience })); }} style={{ ...field, width: "auto" }}>
                  <option value="">Not set</option>
                  {Object.entries(EXPERIENCE).map(([key, word]) => <option key={key} value={key}>{word}</option>)}
                </select>
              </label>
              <label style={{ ...soft, alignItems: "center", display: "flex", gap: "0.35rem" }}><span>Your size</span>
                <select aria-label={`Your size, for ${name}`} value={profile?.size || ""} disabled={locked || busy} onChange={(event) => { const size = event.target.value; void write((h) => withSceneTrait(h, name, { size })); }} style={{ ...field, width: "auto" }}>
                  <option value="">Not set</option>
                  {Object.entries(SIZE_TASTE).map(([key, word]) => <option key={key} value={key}>{word}</option>)}
                </select>
              </label>
              <span style={soft}>{`Used to you: ${easeOf(profile)} of 100`}</span>
            </div>
          </div>
        );
      })}
      {ageless.length > 0 && <div style={{ ...soft, marginTop: "0.35rem" }}>Put their age on their page first: <span data-no-translate>{ageless.join(", ")}</span></div>}
      {!locked && others.length > 0 && (
        <select aria-label="Add someone else" value="" disabled={busy} onChange={(event) => { const name = event.target.value; if (name) setAdded((now) => [...now, name]); }} style={{ ...field, marginTop: "0.45rem", width: "auto" }}>
          <option value="">Add someone else…</option>
          {others.map((name) => <option key={name} value={name}>{name}</option>)}
        </select>
      )}
    </>
  );
};

// The night summary's labels, in his words: each practice belongs to one (its card), and a night's summary adds them up.
const SummaryLabels = ({ labels, locked, busy, write }) => {
  const [value, setValue] = useState(labels);
  useEffect(() => { setValue(labels); }, [labels]);
  const changed = value !== labels;
  return (
    <>
      {heading("Night summary labels")}
      <div style={{ ...soft, marginBottom: "0.35rem" }}>What a night's summary adds up, in your words, separated by commas. Give each practice its label on its card; one with none is kept in the log but left out of the summary.</div>
      <input disabled={locked} value={value} maxLength={300} onChange={(event) => setValue(event.target.value)} style={field} data-no-translate />
      <div style={{ alignItems: "center", display: "flex", gap: "0.5rem", justifyContent: "flex-end", marginTop: "0.3rem" }}>
        {!locked && changed && <button type="button" style={pill(false)} onClick={() => setValue(labels)}>Cancel</button>}
        {!locked && <button type="button" disabled={busy || !changed} style={{ ...pill(changed), opacity: changed ? 1 : 0.5 }} onClick={() => write((h) => ({ ...h, bedroom: withBedroomLabels(h.bedroom, value) }))}>Save</button>}
      </div>
    </>
  );
};

export const BedroomTab = ({ household, circle = null, date = "", locked, busy, write }) => {
  const b = household.bedroom;
  const summary = bedroomSummary(household);
  return (
    <>
      <div style={{ ...soft, marginBottom: "0.3rem" }}>Your own rules for sex.</div>
      <Summary summary={summary} />
      <Stages household={household} stage={summary.stage} locked={locked} busy={busy} write={write} />
      <TextPart label="His body" help="His body as it matters in bed. The Advisor always has it, and so do the women's own chats. His look for everyone else stays on the You screen, under Body and looks." part="body" value={b.body} most={BEDROOM_MOST.body} locked={locked} busy={busy} write={write} />
      <label style={{ ...soft, alignItems: "center", display: "flex", flexWrap: "wrap", gap: "0.5rem", marginBottom: "0.7rem" }}>
        <span>How long he is, in inches, for the scene screen to show how much she takes</span>
        <input key={b.inches} type="number" min="0" max="20" step="0.5" defaultValue={b.inches || ""} disabled={locked || busy} aria-label="How long he is, in inches" onBlur={(event) => { const inches = Number(event.target.value) || 0; if (inches !== b.inches) void write((h) => ({ ...h, bedroom: withBedroomInches(h.bedroom, inches) })); }} style={{ ...field, width: "5rem" }} />
      </label>
      <TextPart label="Rules" help="How sex works in this world: what is normal, how often, pregnancy, what the women expect, anything the AI must keep to." part="rules" value={b.rules} most={BEDROOM_MOST.rules} locked={locked} busy={busy} write={write} />
      <TextPart label="How scenes are played" help="How a sex scene goes: its stages, how long each reply is, the choices offered at each stage, the style." part="scenes" value={b.scenes} most={BEDROOM_MOST.scenes} locked={locked} busy={busy} write={write} />
      <OwnBar bar={b.bar || { name: "", moves: "" }} locked={locked} busy={busy} write={write} />
      <Bands bands={b.bands || ""} locked={locked} busy={busy} write={write} />
      <WhoIsInWhich household={household} circle={circle} date={date} locked={locked} busy={busy} write={write} />
      <SummaryLabels labels={b.labels || ""} locked={locked} busy={busy} write={write} />
      <Cards
        label="Voices" collection="voices" fields={VOICE_FIELDS} cards={b.voices} bedroom={b} most={BEDROOM_MOST.voices} locked={locked} busy={busy} write={write}
        help="Who else talks with you besides the people in the scene, and when. A voice heard in every reply is told to the Advisor always; tick the box for it to be heard in your other chats too."
        describe={(voice) => [[voice.is, voice.hears ? `heard by ${voice.hears}` : "", WHEN_LABEL[voice.when], voice.lines, voice.everywhere ? "in every chat" : ""].filter(Boolean).join(" · "), voice.sounds, voice.examples]}
      />
      <Cards
        label="Practices" collection="practices" fields={PRACTICE_FIELDS} cards={b.practices} bedroom={b} most={BEDROOM_MOST.practices} locked={locked} busy={busy} write={write}
        help="What is done, positions among them. The log's keeper counts nights by these names; each woman's likes on her profile say which she prefers."
        describe={(practice) => [[practice.finish ? "Where he finishes" : "", practice.label ? `In the summary: ${practice.label}` : ""].filter(Boolean).join(" · "), practice.does, practice.counts ? `Counted as: ${practice.counts}` : ""]}
      />
    </>
  );
};
