/*! Open Historia — the storylines of his life, on the Character sheet © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// The Character sheet's Storylines tab (runtime/lifeThreads.js): what is still open in his life, what went quiet and what
// is over, each worked out from the events, with who was in it and how it stands. He lets one go here or by telling his
// Advisor, and can take it up again. What he has not read yet of the last skip is not told here either.
import React, { useEffect, useMemo, useState } from "react";
import { useRuntimeState } from "../../runtime/useRuntimeState.js";
import { mutateWorldState } from "../../runtime/gameState.js";
import { withRecordChange } from "../../runtime/recordChanges.js";
import { lifeThreads, withThreadDropped, withThreadKept } from "../../runtime/lifeThreads.js";
import { formatGameDateReadable } from "../../runtime/gameDates.js";
import { UNSEEN_EVENTS_CHANGED, unseenEvents, withoutUnseenEvents } from "../../runtime/unseenEvents.js";
import { assertNoTurnRunning } from "../AI/simulationStatus.js";

const soft = { color: "rgba(255,255,255,0.6)", fontSize: "0.75rem", lineHeight: 1.45 };
const card = { background: "rgba(255,255,255,0.03)", border: "1px solid rgba(255,255,255,0.08)", borderRadius: "10px", marginBottom: "0.55rem", padding: "0.65rem 0.75rem" };
const link = { background: "transparent", border: "none", color: "rgba(255,255,255,0.7)", cursor: "pointer", fontFamily: "inherit", fontSize: "0.75rem", fontWeight: 600, minHeight: "2rem", padding: "0.2rem 0.4rem" };
const heading = { fontSize: "0.8rem", fontWeight: 700, margin: "0.9rem 0 0.4rem" };
const day = (date) => formatGameDateReadable(date) || date;

const selectDropped = (world) => world?.lifeThreads ?? null;
const selectLatestTurn = (world) => world?.simulationHistory?.[0] ?? null;

const Thread = ({ one, locked, busy, onMove, kept }) => (
  <div style={card}>
    <div style={{ alignItems: "baseline", display: "flex", gap: "0.5rem" }}>
      <strong data-no-translate style={{ flex: 1, fontSize: "0.85rem", minWidth: 0, overflowWrap: "anywhere" }}>{one.name}</strong>
      {!locked && one.state !== "ended" && <button type="button" disabled={busy} style={link} onClick={() => onMove(one.name, kept)}>{kept ? "Take it up again" : "Let it go"}</button>}
    </div>
    <div data-no-translate style={{ fontSize: "0.8rem", lineHeight: 1.5, overflowWrap: "anywhere" }}>{one.now}</div>
    <div style={{ ...soft, marginTop: "0.25rem" }}>
      <span>{one.opened === one.last ? `Since ${day(one.opened)}` : `Since ${day(one.opened)}, last moved ${day(one.last)}`}</span>
      {one.who.length > 0 && <span data-no-translate>{` · ${one.who.join(", ")}`}</span>}
    </div>
  </div>
);

export const StorylinesTab = ({ game, locked }) => {
  const events = useRuntimeState("events");
  const dropped = useRuntimeState("world", selectDropped);
  const latestTurn = useRuntimeState("world", selectLatestTurn);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [showOver, setShowOver] = useState(false);
  const [readTick, setReadTick] = useState(0);
  const date = String(game?.gameDate || "");
  useEffect(() => {
    const onRead = () => setReadTick((tick) => tick + 1);
    window.addEventListener(UNSEEN_EVENTS_CHANGED, onRead);
    return () => window.removeEventListener(UNSEEN_EVENTS_CHANGED, onRead);
  }, []);
  const { threads, waiting } = useMemo(() => {
    const unseen = unseenEvents.unseenFor({ simulationHistory: latestTurn ? [latestTurn] : [] });
    return { threads: lifeThreads(withoutUnseenEvents(events, unseen), { date, dropped }), waiting: unseen.size > 0 };
  // readTick: reading the events changes what is unread, kept outside the world.
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [events, dropped, latestTurn, date, readTick]);
  const move = async (name, kept) => {
    setBusy(true);
    setError("");
    try {
      assertNoTurnRunning();
      await mutateWorldState((world) => withRecordChange(world, { ...world, lifeThreads: (kept ? withThreadKept : withThreadDropped)(world?.lifeThreads, name) }, { source: "You (Storylines)", date, round: Number(game?.round) || 0, player: game?.country || "" }));
    } catch (caught) {
      setError(String(caught?.message || caught));
    } finally {
      setBusy(false);
    }
  };
  const live = threads.filter((one) => one.state === "live");
  const quiet = threads.filter((one) => ["quiet", "faded"].includes(one.state));
  const over = threads.filter((one) => ["ended", "dropped"].includes(one.state));
  const row = (one) => <Thread key={one.name} one={one} locked={locked} busy={busy} onMove={move} kept={one.state === "dropped"} />;
  return (
    <>
      {error ? <div role="alert" style={{ color: "#fca5a5", fontSize: "0.75rem", marginBottom: "0.5rem" }}>{error}</div> : null}
      <div style={{ ...soft, marginBottom: "0.5rem" }}>What's still open in your life. Your time skips pick these up from where they stand, and you can ignore any of them. Let one go here or tell your Advisor, and the story leaves it alone.</div>
      {waiting && <div style={{ ...soft, marginBottom: "0.5rem" }}>Finish reading the latest events to see what they changed.</div>}
      {threads.length === 0 && <div style={soft}>Nothing open yet. Storylines start from what happens to you in time skips.</div>}
      {live.map(row)}
      {quiet.length > 0 && <><h3 style={heading}>Gone quiet</h3>{quiet.map(row)}</>}
      {over.length > 0 && <button type="button" style={link} onClick={() => setShowOver((now) => !now)}>{showOver ? "Hide the finished ones" : `Show the finished ones (${over.length})`}</button>}
      {showOver && over.map(row)}
    </>
  );
};
