/*! Open Historia — the women carrying his children, and the children © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// What runtime/expecting.js lives by itself, as he sees it and has his say in it: how far along each is, whose everybody thinks
// it is, the names, boy or girl if he wants to know, and each child after. A screen shows it with one line: <Expecting /> for
// all of them, with when the game may begin one, or <Expecting mother={name} /> for hers alone, nothing where there is none.
import React, { useMemo, useState } from "react";
import { actExpecting, expectingOf, withBegins, withBirthControl } from "../../runtime/expecting.js";
import { mutateWorldState } from "../../runtime/gameState.js";
import { formatGameDateReadable } from "../../runtime/gameDates.js";
import { withHouseholdStats } from "../../runtime/household.js";
import { withRecordChange } from "../../runtime/recordChanges.js";
import { useRuntimeState } from "../../runtime/useRuntimeState.js";
import { inSharedGame } from "../../multiplayer/client/sharedGameBridge.js";
import { assertNoTurnRunning } from "../AI/simulationStatus.js";
import { card, field as kitField, pill, soft } from "./window/kit.js";
import { Link } from "./window/Link.jsx";

const PINK = "#f9a8d4";
const field = { ...kitField, flex: "1 1 8rem", minWidth: 0, width: "auto" };
const row = { alignItems: "center", display: "flex", flexWrap: "wrap", gap: "0.35rem", marginTop: "0.45rem" };
// (What he has chosen is marked, not filled: only what does something is gold.)
const chosen = { background: "rgba(214,165,75,0.14)", borderColor: "#d6a54b", color: "#f4f1ea" };
const Button = ({ on = undefined, children, ...rest }) => <button type="button" aria-pressed={on} style={{ ...pill(), ...(on ? chosen : {}) }} {...rest}>{children}</button>;

const selectGame = (game) => game;
// (Whether the Earth is stopped, and who is up there with him, for those he hears nothing of till he is back.)
const selectWorld = (world) => { const stopped = world?.hisSpace?.age?.stopped; return { household: world?.household, circle: world?.circle, character: world?.character, person: world?.person, ...(stopped ? { hisSpace: { age: { stopped } }, schedule: world.schedule } : {}) }; };
const day = (date) => formatGameDateReadable(date, "D MMMM YYYY");

// His own write of it, entered in the history of changes, where it can be undone.
const useWrite = (game) => {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const write = async (change) => {
    setBusy(true);
    setError("");
    try {
      assertNoTurnRunning({ kind: "space" });
      await mutateWorldState((world) => withRecordChange(world, withHouseholdStats(change(world), game.country), { source: "You (Household)", date: game.gameDate || "", round: Number(game.round) || 0, player: game.country || "" }));
      return true;
    } catch (caught) {
      setError(String(caught?.message || caught));
      return false;
    } finally {
      setBusy(false);
    }
  };
  const act = (action) => write((world) => {
    const done = actExpecting(world, action, { date: game.gameDate || "", player: game.country || "" });
    if (done.problem) throw new Error(done.problem);
    return done.world;
  });
  return { busy, error, write, act };
};

const Names = ({ entry, busy, act }) => {
  const [open, setOpen] = useState(false);
  const { names, wanted } = entry;
  const [draft, setDraft] = useState({});
  const slots = ["girl", "boy"].flatMap((sex) => Array.from({ length: wanted[sex] }, (_, index) => ({ sex, index, key: `${sex}${index}` })));
  const kept = ({ sex, index }) => names[sex]?.[index] || (index === 0 ? names.any : "") || "";
  const picked = [...new Set(slots.map(kept).filter(Boolean))];
  const save = async (event) => {
    event.preventDefault();
    const given = (sex) => slots.filter((slot) => slot.sex === sex).map((slot) => draft[slot.key] ?? kept(slot));
    if (await act({ id: entry.id, do: "names", value: { girl: given("girl"), boy: given("boy") } })) setOpen(false);
  };
  return (
    <>
      <div style={row}>
        <span style={soft}>Name</span>
        <span data-no-translate style={{ fontSize: "0.95rem", fontWeight: 700 }}>{picked.join(", ")}</span>
        <Button on={open} disabled={busy} onClick={() => setOpen((was) => !was)}>{entry.theirs ? "Suggest a name" : "Choose a name"}</Button>
        <Button on={names.her === true} disabled={busy} onClick={() => act({ id: entry.id, do: "names", value: names.her ? {} : { her: true } })}>Leave it to her</Button>
      </div>
      {open && (
        <form onSubmit={save} style={row}>
          {slots.map((slot) => <input key={slot.key} aria-label={slot.sex === "girl" ? "A girl's name" : "A boy's name"} placeholder={slot.sex === "girl" ? "If it's a girl" : "If it's a boy"} maxLength={60} value={draft[slot.key] ?? kept(slot)} onChange={(event) => { const { value } = event.target; setDraft((was) => ({ ...was, [slot.key]: value })); }} style={field} />)}
          <button type="submit" disabled={busy} style={pill(true)}>Save</button>
        </form>
      )}
    </>
  );
};
const Say = ({ entry, busy, act }) => {
  const [paying, setPaying] = useState(false);
  const [amount, setAmount] = useState("");
  if (!entry.choices.length) return null;
  const pay = async (event) => { event.preventDefault(); if (await act({ id: entry.id, do: "pay", value: amount })) { setPaying(false); setAmount(""); } };
  return (
    <>
      <div style={row}>
        {entry.choices.map((choice) => (choice.do === "pay"
          ? <Button key="pay" on={paying} disabled={busy} onClick={() => setPaying((was) => !was)}>{choice.label}</Button>
          : <Button key={choice.do} on={choice.on} disabled={busy} onClick={() => act({ id: entry.id, do: choice.do })}>{choice.label}</Button>))}
      </div>
      {paying && (
        <form onSubmit={pay} style={row}>
          <input type="number" min="1" step="any" aria-label="How much" placeholder="How much" value={amount} onChange={(event) => setAmount(event.target.value)} style={field} />
          <button type="submit" disabled={busy || !(Number(amount) > 0)} style={pill(true)}>Send it</button>
        </form>
      )}
    </>
  );
};
const Stands = ({ lines }) => lines.map((line) => <div key={line} data-no-translate style={soft}>{line}</div>);

// `alone`: on her own page, where her name needs no way there.
const Pregnancy = ({ entry, locked, busy, act, alone }) => (
  <article style={card} data-oh-expecting="">
    <div style={{ alignItems: "baseline", display: "flex", flexWrap: "wrap", gap: "0.5rem" }}>
      <strong style={{ fontSize: "1.05rem" }}>{alone ? <span data-no-translate>{entry.mother}</span> : <Link to={{ kind: "person", name: entry.mother }}>{entry.mother}</Link>}</strong>
      {entry.week !== null && <span style={{ color: PINK, fontSize: "0.88rem", fontWeight: 700 }}>Week <span data-no-translate>{entry.week}</span> of 40</span>}
      {entry.expecting && <span data-no-translate style={{ fontSize: "0.88rem", fontWeight: 700 }}>{entry.expecting}</span>}
    </div>
    {entry.week !== null && (
      <div role="progressbar" aria-valuenow={entry.part} aria-valuemin={0} aria-valuemax={100} aria-label="How far along" style={{ background: "rgba(255,255,255,0.1)", borderRadius: "999px", height: "6px", margin: "0.4rem 0", overflow: "hidden" }}>
        <div style={{ background: PINK, height: "100%", width: `${entry.part}%` }} />
      </div>
    )}
    {entry.due && <div style={soft}><span data-no-translate>{entry.stage}</span> · due <span data-no-translate>{day(entry.due)}</span></div>}
    <Stands lines={entry.stands} />
    {!locked && entry.mayAsk && (
      <div style={row}>
        <span style={soft}>Boy or girl?</span>
        <Button on={entry.want === "yes"} disabled={busy} onClick={() => act({ id: entry.id, do: "want", value: "yes" })}>I want to know</Button>
        <Button on={entry.want === "no"} disabled={busy} onClick={() => act({ id: entry.id, do: "want", value: "no" })}>I'd rather wait</Button>
      </div>
    )}
    {!locked && <Names entry={entry} busy={busy} act={act} />}
    {!locked && <Say entry={entry} busy={busy} act={act} />}
  </article>
);

const Child = ({ entry, locked, busy, act }) => {
  const [name, setName] = useState("");
  const [open, setOpen] = useState(false);
  const call = async (event) => { event.preventDefault(); if (await act({ id: entry.id, do: "call", value: name })) { setOpen(false); setName(""); } };
  return (
    <article style={card} data-oh-child="">
      <div style={{ alignItems: "baseline", display: "flex", flexWrap: "wrap", gap: "0.5rem" }}>
        <strong data-no-translate style={{ fontSize: "1.05rem" }}>{entry.name || `${entry.mother}'s child`}</strong>
        {entry.age !== null && <span style={{ color: PINK, fontSize: "0.88rem", fontWeight: 700 }}>{entry.age === 0 ? "Under a year old" : entry.age === 1 ? "A year old" : <><span data-no-translate>{entry.age}</span> years old</>}</span>}
        {entry.twin && <span style={soft}>A twin</span>}
      </div>
      {entry.born && <div style={soft}>Born <span data-no-translate>{[day(entry.born), entry.arrived].filter(Boolean).join(", ")}</span></div>}
      <div data-no-translate style={soft}>{[entry.lives, entry.knows].filter(Boolean).join(" · ")}</div>
      <Stands lines={entry.stands} />
      {!locked && entry.mayRename && <div style={row}><Button on={open} disabled={busy} onClick={() => setOpen((was) => !was)}>Change the name</Button></div>}
      {!locked && (entry.mayName || (entry.mayRename && open)) && (
        <form onSubmit={call} style={row}>
          <input aria-label="Name" placeholder="A name for the baby" maxLength={80} value={name} onChange={(event) => setName(event.target.value)} style={field} />
          <button type="submit" disabled={busy || !name.trim()} style={pill(true)}>Name the baby</button>
        </form>
      )}
      {!locked && <Say entry={entry} busy={busy} act={act} />}
    </article>
  );
};

const CHOICES = [
  ["let", "Let it happen", "A night without protection can lead to a child, by where she is in her month. She tells you some weeks later."],
  ["trying", "Only when I'm trying", "Only with a woman who has agreed to try for a child with you."],
  ["never", "Never", "The game never begins one by itself. If the story says a woman is pregnant, she still is."],
];
const Begins = ({ shown, busy, write }) => {
  const choose = (begins) => write((world) => ({ ...world, household: withBegins(world?.household, begins) }));
  const control = (name, on) => write((world) => ({ ...world, household: withBirthControl(world?.household, name, on) }));
  const others = shown.women.filter((name) => !shown.control.includes(name));
  return (
    <section style={card} aria-label="New pregnancies">
      <strong style={{ fontSize: "1rem" }}>New pregnancies</strong>
      <div role="group" aria-label="New pregnancies" style={row}>
        {CHOICES.map(([key, label]) => <Button key={key} on={shown.begins === key} disabled={busy} onClick={() => choose(key)}>{label}</Button>)}
      </div>
      <div style={{ ...soft, marginTop: "0.35rem" }}>{CHOICES.find(([key]) => key === shown.begins)[2]}</div>
      {shown.begins === "trying" && <div style={soft}>{shown.trying.length ? <>Trying with <span data-no-translate>{shown.trying.join(", ")}</span>.</> : "Nobody yet. Ask her in the story, and it's kept when she says yes."}</div>}
      {shown.begins !== "never" && (shown.control.length > 0 || others.length > 0) && (
        <div style={row}>
          <span style={soft}>On birth control</span>
          {shown.control.map((name) => <button key={name} type="button" title="Take her off this list" disabled={busy} onClick={() => control(name, false)} style={pill(true)}><span data-no-translate>{name}</span> ✕</button>)}
          {others.length > 0 && (
            <select aria-label="Add someone on birth control" value="" disabled={busy} onChange={(event) => { if (event.target.value) control(event.target.value, true); }} style={{ ...field, flex: "0 1 11rem" }}>
              <option value="">Add someone</option>
              {others.map((name) => <option key={name} value={name} data-no-translate>{name}</option>)}
            </select>
          )}
        </div>
      )}
    </section>
  );
};

export const Expecting = ({ mother = "" }) => {
  const game = useRuntimeState("game", selectGame);
  const world = useRuntimeState("world", selectWorld);
  const date = game?.gameDate || "";
  const shown = useMemo(() => expectingOf(world, date, { mother }), [world, date, mother]);
  const { busy, error, write, act } = useWrite(game || {});
  const locked = inSharedGame();
  if (mother && !shown.pregnancies.length && !shown.children.length && !shown.ages.length && !shown.mine) return null;
  return (
    <div>
      {error && <div role="alert" style={{ color: "#f28b82", fontSize: "0.88rem", marginBottom: "0.4rem" }}>{error}</div>}
      {!mother && !locked && <Begins shown={shown} busy={busy} write={write} />}
      {shown.mine && <div style={{ ...soft, marginBottom: "0.4rem" }}>Your own date of birth isn't on the You screen yet.</div>}
      {shown.ages.map((name) => <div key={name} style={{ ...soft, marginBottom: "0.4rem" }}>{`How old is ${name}? It isn't on their page yet.`}</div>)}
      {(shown.mine || shown.ages.length > 0) && <div style={{ ...soft, marginBottom: "0.6rem" }}>Once it's there, the weeks and the child's days are kept here.</div>}
      {shown.pregnancies.map((entry) => <Pregnancy key={entry.id} alone={Boolean(mother)} entry={entry} locked={locked} busy={busy} act={act} />)}
      {shown.children.map((entry) => <Child key={entry.id} entry={entry} locked={locked} busy={busy} act={act} />)}
    </div>
  );
};
