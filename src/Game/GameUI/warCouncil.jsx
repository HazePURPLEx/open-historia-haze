/*! Open Historia — War Command: the War Council © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// The head of state's War Council (docs/war-command.md, stage 2): his wars and what he wants from each, how far the
// country is mobilised, and each of his fronts with its stance, its general, its armies, the balance of strength, the
// attacks his generals mean to make next (each with its odds and reasons, and a veto) and the enemy's. Also his
// generals, appointed and made here, and the latest dispatches and battles.
//
// While War Command is being tested it is behind its feature switch, and the time skip still fights with the old
// system: the screen shows what War Command WOULD do. Nothing is written while a turn is being worked out, nor in a
// shared game.

import React, { useCallback, useEffect, useState } from "react";
import { mutateWorldState } from "../../runtime/gameState.js";
import { useRuntimeState } from "../../runtime/useRuntimeState.js";
import { MOBILISATION, MOBILISATION_LEVELS, STANCES, STANCE_WORDS, TRAITS, TRAIT_KEYS, WAR_GOALS, WAR_GOAL_WORDS, withAim, withFrontGeneral, withGeneral, withGeneralDismissed, withMobilisation, withStance, withVeto } from "../../runtime/warCommand/model.js";
import { readWarCouncil } from "../AI/warCommandData.js";
import { assertNoTurnRunning } from "../AI/simulationStatus.js";
import { inSharedGame } from "../../multiplayer/client/sharedGameBridge.js";

const RED = "#f87171";
const GREEN = "#4ade80";
const AMBER = "#fbbf24";
const soft = { color: "rgba(255,255,255,0.58)", fontSize: "0.74rem", lineHeight: 1.45 };
const card = { background: "rgba(255,255,255,0.03)", border: "1px solid rgba(255,255,255,0.09)", borderRadius: "10px", marginBottom: "0.6rem", padding: "0.7rem 0.85rem" };
const heading = (text) => <div style={{ ...soft, fontWeight: 800, letterSpacing: "0.08em", margin: "0.9rem 0 0.45rem", textTransform: "uppercase" }}>{text}</div>;
const pill = (on = false, tone = "rgba(96,165,250,0.18)") => ({ background: on ? tone : "rgba(255,255,255,0.05)", border: `1px solid ${on ? "rgba(255,255,255,0.35)" : "rgba(255,255,255,0.12)"}`, borderRadius: "999px", color: on ? "white" : "rgba(255,255,255,0.75)", cursor: "pointer", fontFamily: "inherit", fontSize: "0.72rem", fontWeight: 700, padding: "0.28rem 0.7rem" });
const plain = (tone = "rgba(255,255,255,0.75)") => ({ background: "transparent", border: "none", color: tone, cursor: "pointer", fontFamily: "inherit", fontSize: "0.72rem", fontWeight: 700, padding: "0.15rem 0.35rem" });
const field = { background: "rgba(0,0,0,0.35)", border: "1px solid rgba(255,255,255,0.14)", borderRadius: "8px", color: "white", fontFamily: "inherit", fontSize: "0.78rem", padding: "0.35rem 0.5rem" };
const oddsTone = (odds) => (odds >= 1.5 ? GREEN : odds >= 1 ? AMBER : RED);
const oddsWords = (odds) => (odds >= 1 ? `${odds.toFixed(1)} to 1 for us` : `${(1 / Math.max(odds, 0.01)).toFixed(1)} to 1 against`);
const men = (n) => Number(n || 0).toLocaleString("en-GB");
const selectGame = (game) => ({ country: String(game?.country ?? ""), gameDate: String(game?.gameDate ?? ""), round: Number(game?.round) || 0 });
// What the screen is read from again when it changes: the record, the wars and who holds what.
const selectInputs = (world) => [world?.warCommand, world?.wars, world?.regionOwnershipOverrides];

const CouncilIcon = () => (
  <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d="M4 20 20 4" /><path d="M14 4h6v6" /><path d="M20 20 4 4" /><path d="M10 4H4v6" /><circle cx="12" cy="12" r="2.2" fill="currentColor" stroke="none" />
  </svg>
);

const NewGeneral = ({ onSave, busy }) => {
  const [name, setName] = useState("");
  const [traits, setTraits] = useState([]);
  const [skill, setSkill] = useState(2);
  const toggle = (t) => setTraits((now) => (now.includes(t) ? now.filter((x) => x !== t) : now.length < 2 ? [...now, t] : now));
  return (
    <form style={{ ...card, display: "grid", gap: "0.45rem" }} onSubmit={(event) => { event.preventDefault(); if (name.trim()) { onSave({ name: name.trim(), traits, skill }); setName(""); setTraits([]); } }}>
      <div style={{ display: "flex", flexWrap: "wrap", gap: "0.45rem" }}>
        <input value={name} onChange={(event) => setName(event.target.value)} placeholder="New general's name" style={{ ...field, flex: "1 1 12rem" }} />
        <label style={{ ...soft, alignItems: "center", display: "flex", gap: "0.3rem" }}>Skill
          <select value={skill} onChange={(event) => setSkill(Number(event.target.value))} style={field}>{[1, 2, 3, 4, 5].map((n) => <option key={n} value={n}>{n}</option>)}</select>
        </label>
        <button type="submit" disabled={busy || !name.trim()} style={pill(true)}>Add general</button>
      </div>
      <div style={{ display: "flex", flexWrap: "wrap", gap: "0.35rem" }}>
        {TRAIT_KEYS.map((t) => <button key={t} type="button" title={TRAITS[t].words} onClick={() => toggle(t)} style={pill(traits.includes(t))}>{t}</button>)}
      </div>
      <div style={soft}>Up to two traits. Hover one to see what it does.</div>
    </form>
  );
};

const WarCouncilPanel = ({ onClose }) => {
  const game = useRuntimeState("game", selectGame);
  const inputs = useRuntimeState("world", selectInputs);
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const locked = inSharedGame();

  const load = useCallback(async () => {
    setLoading(true);
    try {
      setData(await readWarCouncil({ country: game.country }));
      setError("");
    } catch (caught) {
      setError(String(caught?.message || caught));
    } finally {
      setLoading(false);
    }
  }, [game.country]);
  // Read again whenever the record, the wars or the map's holders change.
  useEffect(() => { void load(); }, [load, inputs[0], inputs[1], inputs[2]]);

  const write = async (change) => {
    setBusy(true);
    setError("");
    try {
      assertNoTurnRunning();
      await mutateWorldState((world) => ({ ...world, warCommand: change(world?.warCommand) }));
    } catch (caught) {
      setError(String(caught?.message || caught));
    } finally {
      setBusy(false);
    }
  };
  const view = data?.view;
  const me = game.country;

  return (
    <div role="dialog" aria-label="War Council" data-oh-war-council="" style={{ background: "var(--oh-ui-glass-panel, rgba(13,18,27,0.96))", backdropFilter: "blur(14px)", border: "1px solid rgba(248,113,113,0.25)", borderRadius: "14px", bottom: "calc(4.75rem + env(safe-area-inset-bottom, 0px))", boxShadow: "0 18px 48px rgba(0,0,0,0.5)", color: "white", display: "flex", flexDirection: "column", left: "0.5rem", maxHeight: "min(84vh, 860px)", position: "fixed", width: "min(1040px, calc(100vw - 1rem))", zIndex: 9998 }}>
      <header style={{ alignItems: "center", borderBottom: "1px solid rgba(255,255,255,0.08)", display: "flex", flexWrap: "wrap", gap: "0.6rem", padding: "0.85rem 1.1rem" }}>
        <span style={{ color: RED, display: "inline-flex" }}><CouncilIcon /></span>
        <div style={{ flex: 1, minWidth: "14rem" }}>
          <div style={{ fontSize: "1.05rem", fontWeight: 800 }}>War Council</div>
          <div style={soft}>Testing War Command: this shows what it would do. Time skips still fight with the old system for now.</div>
        </div>
        <button type="button" style={plain()} onClick={() => void load()} disabled={loading}>{loading ? "Reading…" : "Refresh"}</button>
        <button type="button" aria-label="Close" onClick={onClose} style={{ ...plain(), fontSize: "1rem" }}>✕</button>
      </header>
      <div style={{ flex: 1, minHeight: 0, overflowY: "auto", padding: "0.4rem 1.1rem 1.1rem" }}>
        {error && <div role="alert" style={{ color: "#fca5a5", fontSize: "0.75rem", margin: "0.5rem 0" }}>{error}</div>}
        {!view && !loading && <div style={{ ...soft, marginTop: "0.8rem" }}>No map to read yet.</div>}
        {view && (
          <>
            {heading("The war effort")}
            <div role="radiogroup" aria-label="Mobilisation" style={{ display: "flex", flexWrap: "wrap", gap: "0.4rem" }}>
              {MOBILISATION_LEVELS.map((level) => <button key={level} type="button" role="radio" aria-checked={view.mobilisation.level === level} disabled={locked || busy} onClick={() => write((s) => withMobilisation(s, me, level))} style={pill(view.mobilisation.level === level, "rgba(248,113,113,0.22)")}>{MOBILISATION[level].words}</button>)}
            </div>
            <div style={{ ...soft, marginTop: "0.3rem" }}>More men in the field and faster refills, at a greater cost at home.</div>

            {heading("Your wars")}
            {view.wars.length === 0 && <div style={soft}>{me ? `${me} is at war with nobody.` : "No country chosen."}</div>}
            {view.wars.map((war) => (
              <div key={war.id} style={card}>
                <div style={{ display: "flex", flexWrap: "wrap", gap: "0.5rem", alignItems: "baseline" }}>
                  <span data-no-translate style={{ fontWeight: 800 }}>{war.title}</span>
                  <span style={soft}>against <span data-no-translate>{war.enemies.join(", ")}</span>{war.allies.length ? <>, with <span data-no-translate>{war.allies.join(", ")}</span></> : null}</span>
                </div>
                <div style={{ alignItems: "center", display: "flex", flexWrap: "wrap", gap: "0.4rem", marginTop: "0.45rem" }}>
                  <span style={soft}>War aim:</span>
                  {WAR_GOALS.map((goal) => <button key={goal} type="button" disabled={locked || busy} onClick={() => write((s) => withAim(s, me, war.id, { goal, regions: war.aim?.regions ?? [] }))} style={pill(war.aim?.goal === goal)}>{WAR_GOAL_WORDS[goal]}</button>)}
                  {!war.aim && <span style={soft}>(none set: your generals decide)</span>}
                </div>
              </div>
            ))}

            {heading("Your fronts")}
            {view.fronts.length === 0 && view.wars.length > 0 && <div style={soft}>No front: your land doesn't border the enemy's anywhere.</div>}
            {view.fronts.map((front) => (
              <div key={front.id} style={{ ...card, borderColor: "rgba(248,113,113,0.22)" }}>
                <div style={{ alignItems: "baseline", display: "flex", flexWrap: "wrap", gap: "0.6rem" }}>
                  <span data-no-translate style={{ fontSize: "0.95rem", fontWeight: 800 }}>{front.name}</span>
                  <span style={soft}>{front.length} region{front.length === 1 ? "" : "s"} long</span>
                  {front.balance !== null && <span style={{ color: oddsTone(front.balance), fontSize: "0.76rem", fontWeight: 800 }}>Balance: {oddsWords(front.balance)}</span>}
                </div>
                <div style={{ alignItems: "center", display: "flex", flexWrap: "wrap", gap: "0.35rem", marginTop: "0.5rem" }}>
                  <span style={soft}>Stance:</span>
                  <button type="button" disabled={locked || busy} onClick={() => write((s) => withStance(s, me, front.id, ""))} style={pill(!front.ordered)}>Let the general decide</button>
                  {STANCES.map((stance) => <button key={stance} type="button" disabled={locked || busy} onClick={() => write((s) => withStance(s, me, front.id, stance))} style={pill(front.ordered && front.stance === stance, "rgba(248,113,113,0.22)")}>{STANCE_WORDS[stance]}</button>)}
                </div>
                {!front.ordered && <div style={{ ...soft, marginTop: "0.25rem" }}>The general has chosen: <strong style={{ color: "white" }}>{front.stanceWords}</strong>.</div>}
                <div style={{ alignItems: "center", display: "flex", flexWrap: "wrap", gap: "0.4rem", marginTop: "0.5rem" }}>
                  <span style={soft}>General:</span>
                  <select disabled={locked || busy} value={front.general?.id ?? ""} onChange={(event) => event.target.value && write((s) => withFrontGeneral(s, me, front.id, event.target.value))} style={field}>
                    <option value="">{front.general ? "" : "None appointed"}</option>
                    {view.generals.filter((g) => g.status === "serving" || g.status === "reserve").map((g) => <option key={g.id} value={g.id}>{g.name}{g.traits.length ? ` (${g.traits.join(", ")})` : ""}</option>)}
                  </select>
                  {front.general && <span style={soft}>skill {front.general.skill}, renown {front.general.renown}</span>}
                </div>
                <div style={{ display: "flex", flexWrap: "wrap", gap: "0.8rem", marginTop: "0.55rem" }}>
                  {front.armies.map((army) => (
                    <div key={army.id} style={{ minWidth: "9rem" }}>
                      <div style={{ fontSize: "0.78rem", fontWeight: 700 }}>{army.name}</div>
                      <div style={soft}>{men(army.men)} of {men(army.full)} men</div>
                      <div aria-label={`Organisation ${army.org}%`} style={{ background: "rgba(255,255,255,0.08)", borderRadius: "3px", height: "5px", marginTop: "0.2rem", width: "100%" }}>
                        <div style={{ background: army.org >= 50 ? GREEN : army.org >= 25 ? AMBER : RED, borderRadius: "3px", height: "100%", width: `${army.org}%` }} />
                      </div>
                    </div>
                  ))}
                </div>
                {front.planned.length > 0 && (
                  <div style={{ marginTop: "0.6rem" }}>
                    <div style={{ ...soft, fontWeight: 700 }}>Your generals plan to attack next</div>
                    {front.planned.map((plan) => (
                      <div key={plan.region} title={plan.why.join("\n")} style={{ alignItems: "center", display: "flex", gap: "0.5rem", marginTop: "0.2rem" }}>
                        <span style={{ color: RED }}>➜</span>
                        <span data-no-translate style={{ fontSize: "0.8rem", fontWeight: 700 }}>{plan.name}</span>
                        <span style={{ color: oddsTone(plan.odds), fontSize: "0.74rem", fontWeight: 700 }}>{oddsWords(plan.odds)}</span>
                        {!plan.goes && <span style={soft}>(the odds are too poor: they'll wait)</span>}
                        {plan.progress > 0 && <span style={soft}>{plan.progress}% of the way</span>}
                        {!locked && <button type="button" disabled={busy} onClick={() => write((s) => withVeto(s, me, plan.region, true))} style={plain(RED)}>Veto</button>}
                      </div>
                    ))}
                  </div>
                )}
                {front.vetoed.length > 0 && (
                  <div style={{ ...soft, marginTop: "0.4rem" }}>Vetoed: {front.vetoed.map((v) => (
                    <span key={v.region} style={{ marginRight: "0.5rem" }}><span data-no-translate>{v.name}</span>{!locked && <button type="button" disabled={busy} onClick={() => write((s) => withVeto(s, me, v.region, false))} style={plain()}>lift</button>}</span>
                  ))}</div>
                )}
                {front.threatened.length > 0 && (
                  <div style={{ marginTop: "0.5rem" }}>
                    <div style={{ ...soft, fontWeight: 700 }}>The enemy is going for</div>
                    {front.threatened.map((t) => <div key={t.region} style={{ fontSize: "0.78rem", marginTop: "0.15rem" }}><span data-no-translate>{t.name}</span> <span style={{ color: oddsTone(1 / Math.max(t.odds, 0.01)), fontWeight: 700 }}>{oddsWords(1 / Math.max(t.odds, 0.01))}</span>{t.progress > 0 ? <span style={soft}> · {t.progress}% taken</span> : null}</div>)}
                  </div>
                )}
              </div>
            ))}

            {heading("Your generals")}
            {view.generals.length === 0 && <div style={soft}>No generals yet. Name one here and appoint him to a front.</div>}
            {view.generals.map((g) => (
              <div key={g.id} style={{ alignItems: "center", display: "flex", flexWrap: "wrap", gap: "0.5rem", marginBottom: "0.3rem" }}>
                <span data-no-translate style={{ fontSize: "0.82rem", fontWeight: 700 }}>{g.name}</span>
                <span style={soft}>{g.traits.map((t) => TRAITS[t].words.split(":")[0]).join(", ") || "no traits"} · skill {g.skill} · {g.status}{g.front ? " · on a front" : ""}</span>
                {!locked && g.status !== "dismissed" && <button type="button" disabled={busy} onClick={() => write((s) => withGeneralDismissed(s, g.id))} style={plain(RED)}>Dismiss</button>}
              </div>
            ))}
            {!locked && <NewGeneral busy={busy} onSave={(values) => write((s) => withGeneral(s, { ...values, id: `${me}#gen-${Date.now().toString(36)}`, country: me, status: "reserve" }))} />}

            {view.dispatches.length > 0 && heading("Dispatches")}
            {view.dispatches.map((d, at) => (
              <div key={at} style={card}>
                <div style={soft}>{d.date}{d.general ? <> · <span data-no-translate>{d.general}</span></> : null}</div>
                {d.lines.map((line) => <div key={line} style={{ fontSize: "0.8rem", marginTop: "0.15rem" }}>{line}</div>)}
              </div>
            ))}
          </>
        )}
      </div>
    </div>
  );
};

export const WarCouncil = ({ hovered, setHovered, isOpen, onToggle }) => (
  <>
    {isOpen && <WarCouncilPanel onClose={onToggle} />}
    <button
      type="button"
      title="War Council"
      aria-label="War Council"
      aria-pressed={isOpen}
      data-oh-dock-launcher="council"
      style={{ alignItems: "center", background: isOpen ? "rgba(248,113,113,0.16)" : hovered ? "var(--oh-ui-glass-hover, rgba(255,255,255,0.08))" : "var(--oh-ui-glass-chip, rgba(255,255,255,0.04))", border: isOpen ? "1px solid rgba(248,113,113,0.4)" : "1px solid var(--oh-ui-glass-line, rgba(255,255,255,0.1))", borderRadius: "10px", boxShadow: "inset 0 1px 0 rgba(255,255,255,0.05)", color: "white", cursor: "pointer", display: "flex", fontFamily: "inherit", height: "3.3rem", justifyContent: "center", outline: "none", transform: hovered ? "translateY(-1px)" : "translateY(0)", transition: "all 0.12s ease", width: "3.3rem" }}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      onClick={onToggle}
    >
      <CouncilIcon />
    </button>
  </>
);
