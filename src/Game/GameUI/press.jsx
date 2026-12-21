/*! Open Historia — his press, and showing off what he builds, on the Character sheet © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// The Character sheet's Press tab and the workshop's "Show it off" (runtime/press.js): "Do 1/2/3 and 4" (HazePURPLEx,
// 2026-12-17). He pitches an outlet about something of his, sees how likely they are to say yes, answers those that ask
// him, and reads how each one went. What comes of it is worked out at the time skip that reaches its day. Each change goes
// in the history of changes as his, with its Undo; none is written while a turn is being worked out.

import React, { useMemo, useState } from "react";
import { useRuntimeState } from "../../runtime/useRuntimeState.js";
import { mutateWorldState } from "../../runtime/gameState.js";
import { withRecordChange } from "../../runtime/recordChanges.js";
import { HOME_KINDS, homeKindOf } from "../../runtime/homeRise.js";
import { MOMENTS, momentWent } from "../../runtime/moments.js";
import { fortuneOf } from "../../runtime/character.js";
import { askAdvisor } from "../../runtime/quickCommands.js";
import { answerPress, playedOut, throwParty, normalizePress, normalizePressOfficer, oddsWord, pitchPress, pressAbout, pressOdds, pressTitle, PRESS_OFFICER_SALARY, PRESS_SIZES, showBuild, SHOW_PLACES, withPressOfficer, withoutPress } from "../../runtime/press.js";
import { normalizeVentures } from "../../runtime/ventures.js";
import { assertNoTurnRunning } from "../AI/simulationStatus.js";

const selectPress = (world) => world?.deals?.press ?? null;
const selectOfficer = (world) => JSON.stringify(world?.deals?.pressOfficer ?? null);
// What the odds are worked out from, as one string so the tab draws again only when it changes.
const selectStory = (world) => JSON.stringify({
  person: { stats: world?.person?.stats || [], values: world?.person?.values || {} },
  character: { builds: (world?.character?.builds || []).filter((build) => build?.status === "ready").map(({ name, size, mark, status }) => ({ name, size, mark, status })) },
  ventures: { ventures: normalizeVentures(world?.ventures).ventures.filter((venture) => venture.stage !== "closed").map(({ id, name, kind, stage, audience, quality, buzz, owner }) => ({ id, name, kind, stage, audience, quality, buzz, owner })) },
});
const soft = { color: "rgba(255,255,255,0.6)", fontSize: "0.75rem", lineHeight: 1.45 };
const field = { background: "rgba(0,0,0,0.35)", border: "1px solid rgba(255,255,255,0.14)", borderRadius: "8px", boxSizing: "border-box", color: "white", fontFamily: "inherit", fontSize: "0.8rem", minWidth: 0, padding: "0.4rem 0.55rem", width: "100%" };
const pill = (active = false) => ({ background: active ? "var(--oh-ui-glass-active, rgba(59,130,246,0.16))" : "var(--oh-ui-glass-chip, rgba(255,255,255,0.05))", border: "1px solid var(--oh-ui-glass-line, rgba(255,255,255,0.12))", borderRadius: "999px", color: active ? "white" : "rgba(255,255,255,0.8)", cursor: "pointer", fontFamily: "inherit", fontSize: "0.74rem", fontWeight: 600, padding: "0.38rem 0.85rem", whiteSpace: "nowrap" });
const action = { background: "transparent", border: "none", color: "rgba(255,255,255,0.7)", cursor: "pointer", fontFamily: "inherit", fontSize: "0.72rem", fontWeight: 600, padding: "0.25rem 0.35rem" };
const card = { background: "rgba(255,255,255,0.03)", border: "1px solid rgba(255,255,255,0.08)", borderRadius: "10px", marginBottom: "0.55rem", padding: "0.65rem 0.75rem" };
const chip = (tone) => ({ border: `1px solid ${tone}`, borderRadius: "999px", color: tone, fontSize: "0.65rem", fontWeight: 700, letterSpacing: "0.05em", padding: "0.05rem 0.5rem", textTransform: "uppercase" });
const row = { display: "flex", flexWrap: "wrap", gap: "0.5rem" };
const label = (text, control) => <label style={{ ...soft, display: "grid", flex: "1 1 140px", gap: "0.15rem", minWidth: 0 }}><span>{text}</span>{control}</label>;
const WENT = { bad: ["Went badly", "#fca5a5"], fine: ["Went fine", "#94a3b8"], good: ["Went well", "#4ade80"], great: ["Huge", "#4ade80"] };
const STANDS = { asked: ["They want you", "#fbbf24"], refused: ["They said no", "#94a3b8"], declined: ["You said no", "#94a3b8"] };
const count = (value) => Number(value || 0).toLocaleString("en-GB");

const selectHome = (world) => homeKindOf(world?.character);
const usePressWrite = (game, source) => {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const date = String(game?.gameDate || "");
  const write = async (change) => {
    setBusy(true);
    setError("");
    try {
      assertNoTurnRunning();
      await mutateWorldState((world) => withRecordChange(world, change(world), { source, date, round: Number(game?.round) || 0, player: game?.country || "" }));
      return true;
    } catch (caught) {
      setError(String(caught?.message || caught));
      return false;
    } finally {
      setBusy(false);
    }
  };
  return { busy, error, date, write };
};
const useStory = () => {
  const said = useRuntimeState("world", selectStory);
  return useMemo(() => JSON.parse(said || "{}"), [said]);
};
const Problem = ({ error }) => (error ? <div role="alert" style={{ color: "#fca5a5", fontSize: "0.75rem", marginBottom: "0.5rem" }}>{error}</div> : null);
const Mention = ({ story, value, onChange }) => label("Mention an app or business", <select value={value} onChange={(event) => onChange(event.target.value)} style={field}><option value="">None</option>{(story.ventures?.ventures || []).map((venture) => <option key={venture.name} value={venture.name} data-no-translate>{venture.name}</option>)}</select>);

// "Show it off" on a thing he has built (workshopTab.jsx).
export const ShowOff = ({ build, game, onClose }) => {
  const story = useStory();
  const { busy, error, date, write } = usePressWrite(game, "You (Workshop)");
  const [place, setPlace] = useState("street");
  const [mention, setMention] = useState("");
  const [where, setWhere] = useState("");
  return (
    <form style={{ marginTop: "0.45rem" }} onSubmit={async (event) => { event.preventDefault(); if (await write((world) => showBuild(world, { build: build.name, place, mention, where }, { date }))) onClose(); }}>
      <div style={row}>
        {label("How", <select value={place} onChange={(event) => setPlace(event.target.value)} style={field}>{Object.entries(SHOW_PLACES).map(([key, entry]) => <option key={key} value={key}>{entry.label}</option>)}</select>)}
        {label("Where (if you like)", <input value={where} onChange={(event) => setWhere(event.target.value)} placeholder="Shoreditch" style={field} data-no-translate />)}
        <Mention story={story} value={mention} onChange={setMention} />
      </div>
      <div style={{ ...soft, marginTop: "0.35rem" }}>{place === "stage" ? "A big reveal: more fame and more people, and more to lose if it goes wrong." : "Walk around with it and let people stare."} It happens at your next time skip. Each new Mark is fresh news; the same one again is worth less each time.</div>
      <Problem error={error} />
      <div style={{ ...row, justifyContent: "flex-end", marginTop: "0.45rem" }}>
        <button type="button" style={pill()} onClick={onClose}>Cancel</button>
        <button type="submit" disabled={busy} style={pill(true)}>Show it off</button>
      </div>
    </form>
  );
};

// A party at the place he lives in.
const PartyForm = ({ story, kind, busy, fmt, fortune, onSend, onCancel }) => {
  const [mention, setMention] = useState("");
  const { party, label: place } = HOME_KINDS[kind];
  const short = typeof fortune === "number" && fortune < party.cost;
  return (
    <form style={card} onSubmit={(event) => { event.preventDefault(); onSend({ mention }); }}>
      <div style={{ fontSize: "0.84rem", fontWeight: 700 }}>{`About ${party.guests} people, ${fmt(party.cost)}`}</div>
      <div style={{ ...soft, margin: "0.2rem 0 0.4rem" }}>You live in: <span>{place}</span>. A better place means a bigger party, better guests and more fame. It happens at your next time skip.</div>
      <div style={row}><Mention story={story} value={mention} onChange={setMention} /></div>
      {short && <div style={{ ...soft, color: "#fca5a5", marginTop: "0.35rem" }}>You can't afford it yet.</div>}
      <div style={{ ...row, justifyContent: "flex-end", marginTop: "0.5rem" }}>
        <button type="button" style={pill()} onClick={onCancel}>Cancel</button>
        <button type="submit" disabled={busy || short} style={{ ...pill(true), opacity: short ? 0.5 : 1 }}>Throw it</button>
      </div>
    </form>
  );
};

// His press officer (runtime/press.js): hired here with a name and a salary, or let go.
const Officer = ({ officer, locked, busy, fmt, onHire, onLetGo }) => {
  const [hiring, setHiring] = useState(false);
  const [values, setValues] = useState({ name: "", salary: String(PRESS_OFFICER_SALARY) });
  const set = (key) => (event) => setValues((now) => ({ ...now, [key]: event.target.value }));
  if (officer) return (
    <div style={card} data-oh-press-officer>
      <div style={{ ...row, alignItems: "center", justifyContent: "space-between" }}>
        <div><div style={{ fontSize: "0.85rem", fontWeight: 700 }}><span data-no-translate>{officer.name}</span>, your press officer</div><div style={soft}>{fmt(officer.salary)} a year</div></div>
        {!locked && <button type="button" disabled={busy} style={action} onClick={() => void onLetGo()}>Let them go</button>}
      </div>
      <div style={{ ...soft, marginTop: "0.35rem" }}>They say yes to every interview and invitation, pitch for you at each time skip, and answer journalists for you. You can still give an interview or go to an event yourself.</div>
    </div>
  );
  if (locked) return null;
  if (!hiring) return <button type="button" style={{ ...pill(), marginBottom: "0.5rem", marginLeft: "0.4rem" }} onClick={() => setHiring(true)}>Hire a press officer</button>;
  return (
    <form style={card} onSubmit={async (event) => { event.preventDefault(); if (values.name.trim() && await onHire({ name: values.name.trim(), salary: Number(values.salary) || PRESS_OFFICER_SALARY })) setHiring(false); }}>
      <div style={row}>
        {label("Their name", <input value={values.name} onChange={set("name")} placeholder="Priya Shah" maxLength={60} style={field} data-no-translate />)}
        {label("Salary a year", <input type="number" min="0" step="1000" value={values.salary} onChange={set("salary")} style={field} />)}
      </div>
      <div style={{ ...soft, marginTop: "0.4rem" }}>Paid from your Fortune at each time skip. They deal with all your press for you.</div>
      <div style={{ ...row, justifyContent: "flex-end", marginTop: "0.5rem" }}>
        <button type="button" style={pill()} onClick={() => setHiring(false)}>Cancel</button>
        <button type="submit" disabled={busy || !values.name.trim()} style={pill(true)}>Hire</button>
      </div>
    </form>
  );
};
const PitchForm = ({ story, busy, onSend, onCancel }) => {
  const builds = story.character?.builds || [];
  const ventures = story.ventures?.ventures || [];
  const [values, setValues] = useState({ outlet: "", size: "local", about: builds.at(-1)?.name || ventures[0]?.name || "", mention: "", angle: "" });
  const set = (key) => (value) => setValues((now) => ({ ...now, [key]: value?.target ? value.target.value : value }));
  const build = builds.some((one) => one.name === values.about);
  const about = { build: build ? values.about : "", venture: build ? values.mention : values.about };
  const odds = pressOdds(story, values.size, about);
  return (
    <form style={card} onSubmit={(event) => { event.preventDefault(); if (values.outlet.trim()) onSend({ ...values, mention: build ? values.mention : "" }); }}>
      <div style={row}>
        {label("Who to pitch", <input value={values.outlet} onChange={set("outlet")} placeholder="Hackney Gazette" style={field} data-no-translate />)}
        {label("How big they are", <select value={values.size} onChange={set("size")} style={field}>{Object.entries(PRESS_SIZES).map(([key, entry]) => <option key={key} value={key}>{entry.label}</option>)}</select>)}
      </div>
      <div style={{ ...row, marginTop: "0.4rem" }}>
        {label("What it's about", <select value={values.about} onChange={set("about")} style={field}>
          <option value="">You</option>
          {builds.length > 0 && <optgroup label="Things you've built">{builds.map((one) => <option key={one.name} value={one.name} data-no-translate>{one.name}</option>)}</optgroup>}
          {ventures.length > 0 && <optgroup label="Your ventures">{ventures.map((one) => <option key={one.name} value={one.name} data-no-translate>{one.name}</option>)}</optgroup>}
        </select>)}
        {build && <Mention story={story} value={values.mention} onChange={set("mention")} />}
      </div>
      <div style={{ marginTop: "0.4rem" }}>{label("The story (if you like)", <input value={values.angle} onChange={set("angle")} placeholder="18-year-old builds a talking robot in his bedroom" maxLength={240} style={field} data-no-translate />)}</div>
      <div style={{ fontSize: "0.8rem", marginTop: "0.5rem" }}><span style={soft}>Will they say yes?</span> <b style={{ color: odds >= 0.5 ? "#4ade80" : odds > 0 ? "#fbbf24" : "#fca5a5" }}>{oddsWord(odds)}</b></div>
      <div style={{ ...row, justifyContent: "flex-end", marginTop: "0.5rem" }}>
        <button type="button" style={pill()} onClick={onCancel}>Cancel</button>
        <button type="submit" disabled={busy || !values.outlet.trim()} style={pill(true)}>Send the pitch</button>
      </div>
    </form>
  );
};

const Entry = ({ entry, locked, busy, date, player, write }) => {
  const moment = entry.kind === "moment";
  // (An interview he said yes to is played the same way, in the chat.)
  const interview = entry.kind === "interview";
  const night = entry.status === "waiting" && (moment || interview || entry.kind === "party");
  const waiting = entry.kind === "show" || entry.kind === "party" ? ["Set", "#38bdf8"] : entry.sure ? ["You said yes", "#38bdf8"] : ["Waiting", "#38bdf8"];
  const [word, tone] = entry.told ? ["Ran", "#93c5fd"] : entry.status === "out" ? [moment ? momentWent(entry.size, entry.verdict) : WENT[entry.verdict][0], WENT[entry.verdict][1]] : moment && entry.status === "asked" ? ["You're invited", "#fbbf24"] : STANDS[entry.status] || waiting;
  const about = pressAbout(entry);
  return (
    <div style={card} data-oh-press="">
      <div style={{ alignItems: "center", display: "flex", flexWrap: "wrap", gap: "0.5rem" }}>
        <span data-no-translate style={{ fontSize: "0.88rem", fontWeight: 700 }}>{pressTitle(entry)}</span>
        <span style={chip(tone)}>{word}</span>
        <span style={{ flex: 1 }} />
        {!locked && entry.status === "waiting" && <button type="button" disabled={busy} style={action} onClick={() => void write((world) => answerPress(world, entry.id, false, { date, player }))}>Call it off</button>}
        {!locked && !["waiting", "asked"].includes(entry.status) && <button type="button" disabled={busy} aria-label="Remove it from the list" style={action} onClick={() => void write((world) => withoutPress(world, entry.id))}>×</button>}
      </div>
      {entry.headline && <div data-no-translate style={{ fontSize: "0.84rem", fontStyle: "italic", margin: "0.25rem 0" }}>{`“${entry.headline.replace(/^["“]|["”]$/g, "")}”`}</div>}
      <div style={soft}>
        {entry.kind === "interview" && <span>{PRESS_SIZES[entry.size].label}</span>}
        {moment && <span>{{ award: "Award night", list: "A list everyone reads", talk: "A talk to thousands", cover: "Magazine cover", show: "Live television" }[MOMENTS[entry.size].sort]}</span>}
        {about && <span data-no-translate>{`${entry.kind === "interview" || moment ? " · " : ""}${about}`}</span>}
        {entry.date && <span data-no-translate>{`${entry.kind === "interview" || moment || about ? " · " : ""}${entry.date}`}</span>}
      </div>
      {entry.status === "out" && (entry.users !== 0 || entry.fame > 0) && <div style={{ fontSize: "0.8rem", marginTop: "0.2rem" }}>{entry.users !== 0 && <span data-no-translate style={{ color: entry.users > 0 ? "#86efac" : "#fca5a5", fontWeight: 700 }}>{`${entry.users > 0 ? "+" : "−"}${count(Math.abs(entry.users))} ${entry.venture}`}</span>}{entry.users !== 0 && entry.fame > 0 ? " · " : ""}{entry.fame > 0 && <span style={{ color: "#86efac", fontWeight: 700 }}>{`Public profile +${entry.fame}`}</span>}</div>}
      {!locked && night && MOMENTS[entry.size]?.sort !== "list" && (entry.played
        ? <div style={{ ...soft, marginTop: "0.35rem" }}>{interview ? "You've given this interview. What runs, and what comes of it, lands at your next time skip." : "You've played this night out. What comes of it lands at your next time skip."}</div>
        : <div style={{ ...row, marginTop: "0.45rem" }}><button type="button" disabled={busy} style={pill(true)} onClick={async () => { if (await write((world) => playedOut(world, entry.id))) askAdvisor(interview ? `It's my interview with ${entry.outlet}. Play it out with me from the moment it starts, with the interviewer asking the questions. I'll say what I answer.` : `It's the night of ${entry.kind === "party" ? "my party" : entry.outlet}. Play it out with me from the moment ${entry.kind === "party" ? "the first guests arrive" : "I arrive"}. I'll say what I do.`); }}>{interview ? "Play the interview" : "Play the night"}</button><span style={{ ...soft, alignSelf: "center" }}>or just skip time</span></div>)}
      {!locked && entry.status === "asked" && (
        <div style={{ ...row, marginTop: "0.45rem" }}>
          <button type="button" disabled={busy} style={pill(true)} onClick={() => void write((world) => answerPress(world, entry.id, true, { date }))}>{moment ? "Accept" : "Say yes"}</button>
          <button type="button" disabled={busy} style={pill()} onClick={() => void write((world) => answerPress(world, entry.id, false, { date }))}>{moment ? "Turn it down" : "Say no"}</button>
        </div>
      )}
    </div>
  );
};

export const PressTab = ({ game, locked, fmt = count }) => {
  const kind = useRuntimeState("world", selectHome) || "room";
  const player = String(game?.country || "");
  const fortune = useRuntimeState("world", (world) => fortuneOf(world, player));
  const [partying, setPartying] = useState(false);
  const stored = useRuntimeState("world", selectPress);
  const press = useMemo(() => normalizePress(stored), [stored]);
  const officerSaid = useRuntimeState("world", selectOfficer);
  const officer = useMemo(() => normalizePressOfficer(JSON.parse(officerSaid || "null")), [officerSaid]);
  const story = useStory();
  const { busy, error, date, write } = usePressWrite(game, "You (Press)");
  const [pitching, setPitching] = useState(false);
  const order = { asked: 0, waiting: 1 };
  const shown = [...press].reverse().sort((a, b) => (order[a.status] ?? 2) - (order[b.status] ?? 2));
  return (
    <>
      <Problem error={error} />
      <div style={{ ...soft, marginBottom: "0.5rem" }}>Pitch yourself, your apps or what you've built. The more people know you and the better the story, the bigger the names that say yes. A good piece brings users and fame, a bad one costs you. You hear back at a time skip. As your numbers grow, award nights, magazine covers and rich lists will invite you too.</div>
      {!locked && !pitching && <button type="button" style={{ ...pill(true), marginBottom: "0.5rem" }} onClick={() => setPitching(true)}>+ Pitch someone</button>}
      {!locked && !partying && !press.some((entry) => entry.kind === "party" && entry.status === "waiting") && <button type="button" style={{ ...pill(), marginBottom: "0.5rem", marginLeft: pitching ? 0 : "0.4rem" }} onClick={() => setPartying(true)}>Throw a party</button>}
      <Officer officer={officer} locked={locked} busy={busy} fmt={fmt} onHire={(hired) => write((world) => withPressOfficer(world, hired, { date, player }))} onLetGo={() => write((world) => withPressOfficer(world, null, { date, player }))} />
      {!locked && partying && <PartyForm story={story} kind={kind} busy={busy} fmt={fmt} fortune={fortune} onCancel={() => setPartying(false)} onSend={async (values) => { if (await write((world) => throwParty(world, values, { date, player }))) setPartying(false); }} />}
      {!locked && pitching && <PitchForm story={story} busy={busy} onCancel={() => setPitching(false)} onSend={async (values) => { if (await write((world) => pitchPress(world, values, { date }))) setPitching(false); }} />}
      {press.length === 0 && <div style={soft}>No press yet.</div>}
      {shown.map((entry) => <Entry key={entry.id} entry={entry} locked={locked} busy={busy} date={date} player={player} write={write} />)}
    </>
  );
};
