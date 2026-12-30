/*! Open Historia — what his three forms keep of his women, on their ledgers © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// The Character screen's three ledgers each show his women their own way (runtime/threeForms.js): the Warlord's
// conquests, orders, photos, videos and tattoos; the Architect's arrangements, roster and training; what the Paragon
// says and does, and the piercings he asks for; and on each, the cults that form keeps. "Ask her" writes the words in the
// Advisor's box for him to send, and puts it on the ledger as asked: she answers in the story.
//
// Flat colours, each form's own: no gradient, nothing purple.

import { formatGameDateReadable } from "../../runtime/gameDates.js";
import React, { useMemo, useState } from "react";
import { devotionOf, devotionWord } from "../../runtime/devotion.js";
import { mutateWorldState } from "../../runtime/gameState.js";
import { knownWomen, normalizeHousehold } from "../../runtime/household.js";
import { withoutFamily } from "../../runtime/people.js";
import { askAdvisor } from "../../runtime/quickCommands.js";
import { withRecordChange } from "../../runtime/recordChanges.js";
import { sceneGate } from "../../runtime/sceneGate.js";
import { conquestsOf, doubleLifeOf, rosterOf } from "../../runtime/threeForms.js";
import { PIERCINGS, SHOTS, SHOT_LABEL, SKILLS, SKILL_LABEL, SKILL_MEANS, formsOf, skillNext, skillWord, statusesOf, withForm, withoutForm } from "../../runtime/threeFormsRecords.js";
import { useRuntimeState } from "../../runtime/useRuntimeState.js";
import { assertNoTurnRunning } from "../AI/simulationStatus.js";
import { action, card as kitCard, faint, field, soft } from "./window/kit.js";
import { Link } from "./window/Link.jsx";
const dayWords = (date) => formatGameDateReadable(date, "D MMM YYYY") || date;

const INK = "#f4f1ea";
const LINE = "rgba(244,241,234,0.09)";
const card = { ...kitCard, marginBottom: 0 };
const TONES = { warlord: "#ef4444", architect: "#2dd4bf", paragon: "#93c5fd" };
const WASH = { warlord: "rgba(239,68,68,0.16)", architect: "rgba(45,212,191,0.14)", paragon: "rgba(147,197,253,0.14)" };
const pill = (voice, active = true) => ({ background: active ? WASH[voice] : "transparent", border: `1px solid ${active ? TONES[voice] : "rgba(244,241,234,0.16)"}`, borderRadius: "999px", color: INK, cursor: "pointer", fontFamily: "inherit", fontSize: "0.86rem", fontWeight: 700, padding: "0.32rem 0.85rem", whiteSpace: "nowrap" });
const STATUS_TONE = { asked: "#fbbf24", agreed: "#86efac", refused: "#f28b82", done: "#4ade80", taken: "#4ade80", trying: "#4ade80", ended: "#9ca3af" };
const STATUS_LABEL = { asked: "Asked", agreed: "Agreed", refused: "Refused", done: "Done", taken: "Taken", trying: "Trying", ended: "Ended" };

const selectRecords = (world) => world?.household ?? null;
const selectCircle = (world) => world?.circle ?? null;
const selectBorn = (world) => world?.character?.born ?? "";
// (Whoever is on his Blood Roll is an enemy, not one of them: Sir Julian Marchbank was offered for the Roster.)
const selectEnemies = (world) => (world?.character?.rivals || []).map((rival) => String(rival?.name ?? "").trim().toLowerCase()).filter(Boolean).join("|");

// (The machine that runs his affairs is no woman to ask either: JAX was offered for the Roster.)
const selectMachine = (world) => String(world?.ventures?.settings?.manager ?? "").trim().toLowerCase();

// His women's records as the panel reads them, and a change to them as his own. { world, forms, women, change, error, busy }.
const useForms = ({ date, player, round }) => {
  const household = useRuntimeState("world", selectRecords);
  const circle = useRuntimeState("world", selectCircle);
  const born = useRuntimeState("world", selectBorn);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const enemies = useRuntimeState("world", selectEnemies) || "";
  const machine = useRuntimeState("world", selectMachine) || "";
  const world = useMemo(() => ({ household, circle, character: { born } }), [household, circle, born]);
  const h = useMemo(() => normalizeHousehold(household), [household]);
  const women = useMemo(() => withoutFamily([...knownWomen(household), ...(circle?.people || []).map((person) => person?.name)], circle)
    .filter((name) => name.toLowerCase() !== machine && !enemies.split("|").includes(name.toLowerCase()) && sceneGate({ household, circle, character: { born } }, [name], { date }).ok).sort((a, b) => a.localeCompare(b)), [household, circle, born, date, enemies, machine]);
  const change = async (next) => {
    setBusy(true);
    setError("");
    try {
      assertNoTurnRunning({ kind: "space" });
      await mutateWorldState((now) => {
        const before = normalizeHousehold(now?.household);
        return withRecordChange(now, { ...now, household: normalizeHousehold({ ...before, forms: next(before.forms) }) }, { source: "You (Ledgers)", date, round, player });
      });
      return true;
    } catch (caught) {
      setError(String(caught?.message || caught));
      return false;
    } finally {
      setBusy(false);
    }
  };
  return { world, h, forms: h.forms, women, change, error, busy };
};

// What he says when he asks, put in the Advisor's box for him to read over and send.
const WORDS = {
  order: (name, what) => `I tell ${name}: "${what}"`,
  tattoo: (name, what) => `I ask ${name} to get a tattoo: ${what}.`,
  piercing: (name, what) => `I ask ${name} to get a piercing: ${what}.`,
  video: (name, what) => `I ask ${name} to make a video with me${what ? `: ${what}` : ""}.`,
  terms: (name, what) => `I put an arrangement to ${name}: ${what}`,
  trying: (name) => `I ask ${name} if she wants to try for a child with me.`,
  training: (name, what) => `I tell ${name} I want to train her: ${SKILL_LABEL[what]}, ${SKILL_MEANS[what]}.`,
  says: (name, what) => `I tell ${name}: "${what}"`,
};
const SHOT_WORDS = {
  nude: (name) => `I ask ${name} for a nude photo, just for me.`,
  during: (name) => `I ask ${name} if I can take a photo of us during sex.`,
  claim: (name) => `I ask ${name} for The Claim: a photo of her with my dick on her face.`,
};

const Tag = ({ status }) => <span style={{ border: `1px solid ${STATUS_TONE[status]}`, borderRadius: "999px", color: STATUS_TONE[status], fontSize: "0.78rem", fontWeight: 700, padding: "0.05rem 0.45rem", whiteSpace: "nowrap" }}>{STATUS_LABEL[status]}</span>;
const Part = ({ title, help, children, first = false }) => (
  <section aria-label={title} style={{ marginTop: first ? 0 : "1.2rem" }}>
    <div style={{ borderBottom: `1px solid ${LINE}`, marginBottom: "0.55rem", paddingBottom: "0.3rem" }}>
      <div style={{ color: INK, fontSize: "0.96rem", fontWeight: 800 }}>{title}</div>
      {help && <div style={soft}>{help}</div>}
    </div>
    {children}
  </section>
);
const Who = ({ women, value, onChange }) => (
  <select value={value} onChange={(event) => onChange(event.target.value)} aria-label="Who" style={{ ...field, flex: "1 1 9rem", width: "auto" }} data-no-translate>
    <option value="">{"—"}</option>
    {women.map((name) => <option key={name} value={name}>{name}</option>)}
  </select>
);

// Asking for one thing: who, the words, and the button.
const AskForm = ({ voice, kind, records, date, label, placeholder = "", button = "Ask her", options = null, needsWords = true }) => {
  const [name, setName] = useState("");
  const [what, setWhat] = useState(options ? options[0][0] : "");
  const ready = name && (!needsWords || String(what).trim()) && !records.busy;
  const ask = async () => {
    const said = String(what).trim();
    const entry = kind === "training" ? { kind, name, status: "asked", date } : { kind, name, what: said, status: statusesOf(kind)[0], date };
    const keep = kind === "training" && formsOf(records.forms, name).some((one) => one.kind === "training" && one.status === "agreed");
    if (keep || await records.change((forms) => withForm(forms, entry))) { askAdvisor(WORDS[kind](name, said)); if (!options) setWhat(""); }
  };
  if (!records.women.length) return <div style={soft}>Nobody to ask yet. Anyone you meet whose page says Adult or Ageless can be picked here.</div>;
  return (
    <form onSubmit={(event) => { event.preventDefault(); if (ready) void ask(); }} style={{ display: "flex", flexWrap: "wrap", gap: "0.4rem", marginBottom: "0.55rem" }} aria-label={label}>
      <Who women={records.women} value={name} onChange={setName} />
      {options
        ? <select value={what} onChange={(event) => setWhat(event.target.value)} aria-label={label} style={{ ...field, flex: "1 1 8rem", minWidth: 0, width: "auto" }}>{options.map(([key, text]) => <option key={key} value={key}>{text}</option>)}</select>
        : kind !== "trying" && <input value={what} onChange={(event) => setWhat(event.target.value)} placeholder={placeholder} aria-label={label} style={{ ...field, flex: "3 1 12rem", width: "auto" }} data-no-translate />}
      <button type="submit" disabled={!ready} style={{ ...pill(voice), opacity: ready ? 1 : 0.5 }}>{button}</button>
    </form>
  );
};

// One thing on the ledger: whose, what, her answer, and putting it right by hand.
const Entry = ({ entry, records, locked, more = null }) => {
  const [open, setOpen] = useState(false);
  const statuses = statusesOf(entry.kind);
  return (
    <div style={{ borderBottom: `1px solid ${LINE}`, padding: "0.35rem 0" }} data-oh-form-entry={entry.kind}>
      <div style={{ alignItems: "baseline", display: "flex", flexWrap: "wrap", gap: "0.25rem 0.5rem" }}>
        <span data-no-translate style={{ color: INK, fontSize: "0.96rem", fontWeight: 700 }}>{entry.name}</span>
        <span data-no-translate style={{ ...soft, color: "rgba(244,241,234,0.85)", flex: "1 1 10rem" }}>{entry.what}</span>
        {statuses.length > 1 && <Tag status={entry.status} />}
        {entry.date && <span data-no-translate style={{ ...soft, ...faint }}>{dayWords(entry.date)}</span>}
        {!locked && <button type="button" style={action()} onClick={() => setOpen(!open)} aria-expanded={open}>{open ? "Close" : "Edit"}</button>}
      </div>
      {entry.said && <div data-no-translate style={soft}>{`“${entry.said}”`}</div>}
      {more}
      {open && (
        <div style={{ alignItems: "center", display: "flex", flexWrap: "wrap", gap: "0.35rem", marginTop: "0.3rem" }}>
          {statuses.length > 1 && <select value={entry.status} disabled={records.busy} onChange={(event) => { const status = event.target.value; void records.change((forms) => withForm(forms, { ...entry, status })); }} aria-label="Her answer" style={{ ...field, flex: "0 1 8rem", width: "auto" }}>{statuses.map((status) => <option key={status} value={status}>{STATUS_LABEL[status]}</option>)}</select>}
          <button type="button" disabled={records.busy} style={action("danger")} onClick={() => void records.change((forms) => withoutForm(forms, entry.id))}>Remove</button>
        </div>
      )}
    </div>
  );
};
const Entries = ({ kind, records, locked, empty }) => {
  const mine = records.forms.filter((entry) => entry.kind === kind).reverse();
  return mine.length ? mine.map((entry) => <Entry key={entry.id} entry={entry} records={records} locked={locked} />) : <div style={soft}>{empty}</div>;
};

// His cults this form keeps, each member with how devoted she is.
const Cults = ({ voice, records }) => {
  const cults = records.h.cults.filter((cult) => cult.voice === voice);
  if (!cults.length) return null;
  return (
    <Part title="Your cults" help="How devoted each member is goes by how you treat her: nights, gifts and a word from you raise it, weeks of nothing lower it. At nothing she walks out, and one treated badly may turn on you.">
      <div className="ohc-cards">
        {cults.map((cult) => (
          <div key={cult.id} style={card} data-oh-form-cult="">
            <b style={{ color: INK, fontSize: "1.05rem" }}><Link to={{ kind: "cult", id: cult.id, name: cult.name }}>{cult.name}</Link></b>
            <div style={soft}>{cult.members.length} {cult.members.length === 1 ? "member" : "members"}{cult.secret ? " · hidden" : ""}</div>
            {cult.members.filter((member) => member.name.toLowerCase() !== cult.head.toLowerCase()).sort((a, b) => devotionOf(b.devotion) - devotionOf(a.devotion)).map((member) => (
              <div key={member.id} style={{ marginTop: "0.4rem" }}>
                <div style={{ ...soft, display: "flex", gap: "0.5rem", justifyContent: "space-between" }}>
                  <span data-no-translate style={{ color: INK }}><Link to={{ kind: "person", name: member.name }}>{member.name}</Link>{member.rank ? <span style={faint}> · {member.rank}</span> : null}</span>
                  <span style={{ color: member.betrayed ? "#f28b82" : TONES[voice], fontWeight: 700 }}>{member.betrayed ? "Turned on you" : `${devotionWord(member.devotion).charAt(0).toUpperCase()}${devotionWord(member.devotion).slice(1)}`}</span>
                </div>
                <div style={{ background: "rgba(244,241,234,0.08)", borderRadius: "4px", height: "5px", marginTop: "0.15rem", overflow: "hidden" }} aria-hidden="true"><div style={{ background: member.betrayed ? "#ef4444" : TONES[voice], height: "100%", width: `${devotionOf(member.devotion)}%` }} /></div>
              </div>
            ))}
          </div>
        ))}
      </div>
    </Part>
  );
};
const Problem = ({ error }) => (error ? <div role="alert" style={{ ...soft, color: "#f28b82", marginBottom: "0.5rem" }}>{error}</div> : null);

// The three photos of one woman: what is there, or the button that asks for it.
const Photos = ({ name, records, locked, date }) => {
  const mine = formsOf(records.forms, name).filter((entry) => entry.kind === "photo");
  const ask = async (shot) => { if (await records.change((forms) => withForm(forms, { kind: "photo", name, what: shot, status: "asked", date }))) askAdvisor(SHOT_WORDS[shot](name)); };
  return (
    <div style={{ display: "grid", gap: "0.4rem", gridTemplateColumns: "repeat(3, minmax(0, 1fr))", marginTop: "0.45rem" }}>
      {SHOTS.map((shot) => {
        const entry = mine.find((one) => one.what === shot);
        const taken = entry?.status === "taken";
        return (
          <div key={shot} style={{ background: taken ? "rgba(239,68,68,0.14)" : "rgba(0,0,0,0.25)", border: `1px ${taken ? "solid rgba(239,68,68,0.6)" : "dashed rgba(244,241,234,0.18)"}`, borderRadius: "8px", display: "flex", flexDirection: "column", gap: "0.15rem", minHeight: "4.2rem", padding: "0.4rem" }} data-oh-photo={shot}>
            <span style={{ color: taken ? INK : "rgba(244,241,234,0.6)", fontSize: "0.84rem", fontWeight: 700 }}>{SHOT_LABEL[shot]}</span>
            {taken ? <span data-no-translate style={{ ...soft, fontSize: "0.8rem" }}>{[entry.date, entry.place, entry.said ? `“${entry.said}”` : ""].filter(Boolean).join(" · ")}</span> : entry ? <span style={{ alignSelf: "flex-start" }}><Tag status={entry.status} /></span> : null}
            {!locked && !taken && <button type="button" disabled={records.busy} style={{ ...action(), color: "#f28b82", marginTop: "auto", padding: 0, textAlign: "left" }} onClick={() => void ask(shot)}>{entry ? "Ask again" : "Ask her"}</button>}
            {!locked && taken && <button type="button" disabled={records.busy} style={{ ...action(), marginTop: "auto", padding: 0, textAlign: "left" }} onClick={() => void records.change((forms) => withoutForm(forms, entry.id))}>Delete</button>}
          </div>
        );
      })}
    </div>
  );
};

export const WarlordWomen = ({ date, player, round, locked }) => {
  const records = useForms({ date, player, round });
  const conquests = useMemo(() => conquestsOf(records.world), [records.world]);
  const [all, setAll] = useState(false);
  const shown = all ? conquests : conquests.slice(0, 12);
  const asked = [...new Set(records.forms.filter((entry) => entry.kind === "photo").map((entry) => entry.name))].filter((name) => !conquests.some((row) => row.name === name));
  return (
    <div data-oh-form="warlord" style={{ marginBottom: "1.4rem" }}>
      <Problem error={records.error} />
      <Part first title="Conquests" help={conquests.length ? `${conquests.length} so far. JAX keeps the photos and videos, so none of them can ever get out.` : "Every woman you have had goes here, with her photos. JAX keeps them, so none can ever get out."}>
        <div className="ohc-cards">
          {shown.map((row) => (
            <div key={row.name} style={card} data-oh-conquest="">
              <div style={{ alignItems: "baseline", display: "flex", gap: "0.5rem", justifyContent: "space-between" }}>
                <b style={{ color: INK, fontSize: "1.05rem" }}><Link to={{ kind: "person", name: row.name }}>{row.name}</Link></b>
                <span style={{ color: "#f28b82", fontSize: "0.88rem", fontWeight: 700 }}>{row.nights === 1 ? "One night" : `${row.nights} nights`}</span>
              </div>
              <div style={soft}>{row.first ? <>First <span data-no-translate>{row.first}</span></> : null}{row.last && row.last !== row.first ? <> · last <span data-no-translate>{row.last}</span></> : null}{row.most ? <> · mostly <span data-no-translate>{row.most}</span></> : null}</div>
              <Photos name={row.name} records={records} locked={locked} date={date} />
            </div>
          ))}
          {asked.map((name) => <div key={name} style={card}><div data-no-translate style={{ color: INK, fontSize: "1.05rem", fontWeight: 700 }}>{name}</div><div style={soft}>Not yet</div><Photos name={name} records={records} locked={locked} date={date} /></div>)}
        </div>
        {conquests.length > 12 && <button type="button" style={action()} onClick={() => setAll(!all)}>{all ? "Show fewer" : `Show all ${conquests.length}`}</button>}
      </Part>
      <Part title="Orders" help="Tell one of them what to do, in your own words. She decides.">
        {!locked && <AskForm voice="warlord" kind="order" records={records} date={date} label="What you tell her to do" placeholder="Wear the red dress and nothing under it" button="Tell her" />}
        <Entries kind="order" records={records} locked={locked} empty="No orders given yet." />
      </Part>
      <Part title="Videos">
        {!locked && <AskForm voice="warlord" kind="video" records={records} date={date} label="What is on it" placeholder="What is on it, if you want to say" needsWords={false} />}
        <Entries kind="video" records={records} locked={locked} empty="No videos yet." />
      </Part>
      <Part title="Tattoos" help="Ask for anything, anywhere.">
        {!locked && <AskForm voice="warlord" kind="tattoo" records={records} date={date} label="The tattoo and where it goes" placeholder="A small crown, on her hip" />}
        <Entries kind="tattoo" records={records} locked={locked} empty="No tattoos asked for yet." />
      </Part>
      <Cults voice="warlord" records={records} />
    </div>
  );
};

export const ArchitectWomen = ({ date, player, round, locked }) => {
  const records = useForms({ date, player, round });
  const roster = useMemo(() => rosterOf(records.world), [records.world]);
  const training = records.forms.filter((entry) => entry.kind === "training");
  return (
    <div data-oh-form="architect" style={{ marginBottom: "1.4rem" }}>
      <Problem error={records.error} />
      <Part first title="The Roster" help="The women you are trying for a child with, knowing it and wanting it, and those carrying or raising one of yours.">
        {!locked && <AskForm voice="architect" kind="trying" records={records} date={date} label="Try for a child" needsWords={false} />}
        {roster.length === 0 ? <div style={soft}>Nobody on it yet.</div> : (
          <div className="ohc-cards">
            {roster.map((row) => (
              <div key={row.name} style={card} data-oh-roster="">
                <div style={{ alignItems: "baseline", display: "flex", flexWrap: "wrap", gap: "0.4rem" }}>
                  <b style={{ color: INK, flex: 1, fontSize: "1.05rem" }}><Link to={{ kind: "person", name: row.name }}>{row.name}</Link></b>
                  {row.pregnancy ? <span style={{ border: "1px solid #f9a8d4", borderRadius: "999px", color: "#f9a8d4", fontSize: "0.78rem", fontWeight: 700, padding: "0.05rem 0.45rem" }}>Pregnant</span> : row.trying ? <Tag status={row.trying.status} /> : null}
                </div>
                {row.pregnancy?.due && <div style={soft}>Due <span data-no-translate>{row.pregnancy.due}</span></div>}
                {!row.pregnancy && row.trying?.status === "trying" && row.trying.date && <div style={soft}>Since <span data-no-translate>{dayWords(row.trying.date)}</span></div>}
                {row.trying?.said && <div data-no-translate style={soft}>{`“${row.trying.said}”`}</div>}
                {row.children.map((child) => <div key={child.id} style={soft}><span data-no-translate style={{ color: INK }}>{child.name || "Not yet named"}</span>{child.born ? <> · born <span data-no-translate>{dayWords(child.born)}</span></> : null} · <span data-no-translate>{child.raisedBy ? `raised by ${child.raisedBy}` : `with ${row.name}`}</span></div>)}
                {!locked && row.trying && <button type="button" disabled={records.busy} style={{ ...action("danger"), padding: "0.2rem 0" }} onClick={() => void records.change((forms) => withoutForm(forms, row.trying.id))}>Take her off</button>}
              </div>
            ))}
          </div>
        )}
      </Part>
      <Part title="Arrangements" help="What you offer, and what it asks of her. She agrees, refuses or names her own terms.">
        {!locked && <AskForm voice="architect" kind="terms" records={records} date={date} label="The arrangement" placeholder="A flat in Mayfair, and Thursdays are mine" button="Offer it" />}
        <Entries kind="terms" records={records} locked={locked} empty="No arrangements yet." />
      </Part>
      <Part title="Training" help="Each night you work on one moves her on: learning, good, then yours.">
        {!locked && <AskForm voice="architect" kind="training" records={records} date={date} label="What to train" options={SKILLS.map((key) => [key, `${SKILL_LABEL[key]}: ${SKILL_MEANS[key]}`])} />}
        {training.length === 0 ? <div style={soft}>Nobody in training yet.</div> : (
          <div className="ohc-cards">
            {training.map((entry) => (
              <div key={entry.id} style={card} data-oh-training="">
                <div style={{ alignItems: "baseline", display: "flex", gap: "0.4rem" }}><span data-no-translate style={{ color: INK, flex: 1, fontSize: "1.05rem", fontWeight: 700 }}>{entry.name}</span>{entry.status !== "agreed" && <Tag status={entry.status} />}</div>
                {SKILLS.map((key) => {
                  const next = skillNext(entry.skills[key]);
                  return (
                    <div key={key} style={{ marginTop: "0.35rem" }}>
                      <div style={{ ...soft, display: "flex", justifyContent: "space-between" }}><span style={{ color: INK }}>{SKILL_LABEL[key]}</span><span style={{ color: next ? "rgba(244,241,234,0.7)" : "#2dd4bf", fontWeight: 700 }}>{skillWord(entry.skills[key]).charAt(0).toUpperCase() + skillWord(entry.skills[key]).slice(1)}</span></div>
                      <div style={{ background: "rgba(244,241,234,0.08)", borderRadius: "4px", height: "5px", overflow: "hidden" }} aria-hidden="true"><div style={{ background: "#2dd4bf", height: "100%", width: `${Math.min(100, (entry.skills[key] / 7) * 100)}%` }} /></div>
                    </div>
                  );
                })}
                {!locked && <button type="button" disabled={records.busy} style={{ ...action("danger"), padding: "0.3rem 0 0" }} onClick={() => void records.change((forms) => withoutForm(forms, entry.id))}>Remove</button>}
              </div>
            ))}
          </div>
        )}
      </Part>
      <Cults voice="architect" records={records} />
    </div>
  );
};

export const ParagonWomen = ({ date, player, round, locked }) => {
  const records = useForms({ date, player, round });
  const life = useMemo(() => doubleLifeOf(records.world), [records.world]);
  const column = { flex: "1 1 14rem", minWidth: 0 };
  return (
    <div data-oh-form="paragon" style={{ marginBottom: "1.4rem" }}>
      <Problem error={records.error} />
      <Part first title="What you say, what you do" help="A one-woman man, to hear you tell it.">
        {!locked && <AskForm voice="paragon" kind="says" records={records} date={date} label="What you tell her" placeholder="There's nobody else. Only you." button="Tell her" />}
        {life.length === 0 ? <div style={soft}>You haven't promised anyone anything yet.</div> : life.map((entry) => (
          <div key={entry.id} style={{ ...card, display: "flex", flexWrap: "wrap", gap: "0.5rem 1rem", marginBottom: "0.5rem" }} data-oh-double-life="">
            <div style={column}>
              <div style={{ ...soft, color: TONES.paragon, fontWeight: 700 }}>What you say</div>
              <div data-no-translate style={{ color: INK, fontSize: "0.84rem" }}>{`“${entry.what}”`}</div>
              <div style={soft}>To <span data-no-translate>{entry.name}</span>{entry.date ? <>, <span data-no-translate>{dayWords(entry.date)}</span></> : null}</div>
            </div>
            <div style={column}>
              <div style={{ ...soft, color: entry.since.length ? "#f28b82" : "#86efac", fontWeight: 700 }}>What you do</div>
              {entry.since.length === 0 ? <div style={soft}>Nothing since. So far it is true.</div> : entry.since.map((other) => <div key={other.name} style={{ color: INK, fontSize: "0.95rem" }}><span data-no-translate>{other.name}</span> <span style={soft}>{other.nights === 1 ? "once" : `${other.nights} times`}</span></div>)}
            </div>
            {!locked && <button type="button" disabled={records.busy} aria-label="Remove" style={{ ...action("danger"), alignSelf: "flex-start" }} onClick={() => void records.change((forms) => withoutForm(forms, entry.id))}>×</button>}
          </div>
        ))}
      </Part>
      <Part title="Piercings" help="Yours to ask for. On her tongue, nipples or clit hood it changes how things feel; anywhere else is looks.">
        {!locked && <AskForm voice="paragon" kind="piercing" records={records} date={date} label="Where" options={PIERCINGS.map((where) => [where, where.charAt(0).toUpperCase() + where.slice(1)])} />}
        <Entries kind="piercing" records={records} locked={locked} empty="None asked for yet." />
      </Part>
      <Cults voice="paragon" records={records} />
    </div>
  );
};
