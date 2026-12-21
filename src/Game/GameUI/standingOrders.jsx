/*! Open Historia — his standing orders to the Advisor, beside his calendar © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// What he has told the Advisor to keep doing (runtime/commitments.js): time kept free, invitations and their answers,
// reminders, the work he handed over and how far it has got, and what the last time skip did with all of it. He can
// cancel any of it here, or record an answer someone gave him in person. Every change goes into the history of changes
// with its Undo; nothing is written while a turn runs.
import React, { useMemo, useState } from "react";
import { useRuntimeState } from "../../runtime/useRuntimeState.js";
import { mutateWorldState } from "../../runtime/gameState.js";
import { withRecordChange } from "../../runtime/recordChanges.js";
import { commitmentsOf, describe, isLive, withCommitmentCancelled, withInviteAnswer, withSuggestionAccepted } from "../../runtime/commitments.js";
import { assertNoTurnRunning } from "../AI/simulationStatus.js";

const selectOrders = (world) => world?.advisorOrders ?? null;
const soft = { color: "rgba(255,255,255,0.55)", fontSize: "0.75rem", lineHeight: 1.45 };
const card = { background: "rgba(255,255,255,0.03)", border: "1px solid rgba(255,255,255,0.08)", borderRadius: "10px", marginBottom: "0.45rem", padding: "0.5rem 0.7rem" };
const action = (tone = "plain") => ({ background: "transparent", border: "none", color: tone === "danger" ? "#fca5a5" : "rgba(255,255,255,0.75)", cursor: "pointer", fontFamily: "inherit", fontSize: "0.72rem", fontWeight: 600, padding: "0.15rem 0.35rem" });
const bar = { background: "rgba(255,255,255,0.08)", borderRadius: 999, height: 5, marginTop: 5, overflow: "hidden", position: "relative" };
const KIND = { protect: "Kept free", invite: "Invitation", reminder: "Reminder", delegate: "Handed over", policy: "Standing permission" };

export const StandingOrders = ({ game, locked }) => {
  const orders = useRuntimeState("world", selectOrders);
  const player = String(game?.country || "");
  const date = String(game?.gameDate || "");
  const items = useMemo(() => commitmentsOf({ advisorOrders: orders }, player), [orders, player]);
  const live = items.filter(isLive);
  const last = orders?.lastSettlement?.player === player ? orders.lastSettlement : null;
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [sure, setSure] = useState("");
  if (!live.length && !last?.report?.length) return null;
  const write = async (change, what) => {
    setBusy(true);
    setError("");
    try {
      assertNoTurnRunning();
      await mutateWorldState((world) => withRecordChange(world, change(world), { source: `You (${what})`, date, round: Number(game?.round) || 0, player }));
    } catch (caught) {
      setError(String(caught?.message || caught));
    } finally {
      setBusy(false);
    }
  };
  const off = locked || busy;
  return (
    <section aria-label="Standing orders" style={{ marginBottom: "0.8rem" }}>
      <div style={{ color: "rgba(255,255,255,0.6)", fontSize: "0.68rem", fontWeight: 700, letterSpacing: "0.08em", margin: "0.8rem 0 0.35rem", textTransform: "uppercase" }}>Standing orders</div>
      {error && <div role="alert" style={{ color: "#fca5a5", fontSize: "0.75rem", marginBottom: "0.4rem" }}>{error}</div>}
      <div style={{ ...soft, marginBottom: "0.4rem" }}>What you have told the Advisor to keep doing. The game carries it out at every time skip; you only hear about what needs you.</div>
      {live.map((item) => (
        <div key={item.id} style={card}>
          <div style={{ alignItems: "baseline", display: "flex", flexWrap: "wrap", gap: "0.45rem" }}>
            <span style={{ fontSize: "0.7rem", fontWeight: 700, color: "#7dd3fc" }}>{KIND[item.kind]}</span>
            <span data-no-translate style={{ fontSize: "0.8rem", flex: 1 }}>{describe(item)}</span>
            {item.kind === "invite" && item.answer === "suggested" && item.suggestion && !off ? (
              <button type="button" style={action()} onClick={() => write((world) => withSuggestionAccepted(world, player, item.id, date), "Standing orders")}>{`Agree to ${item.suggestion.date}`}</button>
            ) : null}
            {item.kind === "invite" && item.status === "awaiting" && item.answer !== "suggested" && !off ? (<>
              <button type="button" style={action()} onClick={() => write((world) => withInviteAnswer(world, player, item.id, "accepted", date), "Standing orders")}>She said yes</button>
              <button type="button" style={action()} onClick={() => write((world) => withInviteAnswer(world, player, item.id, "declined", date), "Standing orders")}>She said no</button>
            </>) : null}
            {off ? null : sure === item.id ? (<>
              <span style={soft}>{item.kind === "delegate" || item.kind === "policy" ? "Revoke it?" : "Cancel it?"}</span>
              <button type="button" style={action("danger")} onClick={() => { setSure(""); write((world) => withCommitmentCancelled(world, player, item.id, date), "Standing orders"); }}>Yes</button>
              <button type="button" style={action()} onClick={() => setSure("")}>Keep it</button>
            </>) : <button type="button" style={action("danger")} onClick={() => setSure(item.id)}>{item.kind === "delegate" || item.kind === "policy" ? "Revoke" : "Cancel"}</button>}
          </div>
          <div data-no-translate style={soft}>
            {item.kind === "invite" ? (item.status === "accepted" ? `Accepted${item.why ? `: ${item.why}` : ""}.` : item.answer === "suggested" && item.suggestion ? `She suggested ${item.suggestion.date} (${item.suggestion.part}): ${item.why}.` : "Awaiting an answer.") : null}
            {item.kind === "protect" && item.of ? `Kept ${item.kept} of ${item.of} so far.` : null}
            {item.kind === "delegate" && item.eventDate ? `Booked for ${item.eventDate} (${item.eventPart}), ${item.guests} guests expected.` : null}
            {item.kind === "delegate" && (item.detail || (item.domain === "research" ? "Every project keeps moving; an idle lab starts the next thing it can." : null))}
            {" "}Since {item.created}.
          </div>
          {item.kind === "delegate" && Number.isFinite(item.progress) && item.domain !== "research" && item.status !== "scheduled" ? (
            <div style={bar} aria-label={`${Math.round(item.progress)}% done`}><div style={{ background: "#7dd3fc", height: "100%", width: `${Math.round(item.progress)}%` }} /></div>
          ) : null}
        </div>
      ))}
      {last?.report?.length ? (
        <div style={{ ...card, ...soft }}>
          <div style={{ fontWeight: 700, color: "rgba(255,255,255,0.75)", marginBottom: 3 }}>Last time skip, {last.from} to {last.to}</div>
          {last.report.slice(0, 12).map((row) => <div key={row.id} data-no-translate>{row.date}: {row.text}</div>)}
        </div>
      ) : null}
    </section>
  );
};
