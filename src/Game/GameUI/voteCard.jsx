/*! Open Historia — a vote on the time panel © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// A vote he can swing (runtime/votes.js voteCards), on the Timeline panel where he skips time: where each side stands, what
// he has done for it, how long is left, and how the country feels about its government. "a skip should stop on election days
// so it plays out" (HazePURPLEx, 2026-12-22): the card says that time stops there.
import React, { useState } from "react";
import { formatGameDateReadable } from "../../runtime/gameDates.js";

// A colour for each side, in the calendar's order. None is any party's.
const SIDE_COLOURS = ["#38bdf8", "#fbbf24", "#4ade80", "#f87171"];
const FEW = 3;
const quiet = { color: "rgba(255,255,255,0.62)", fontSize: "0.7rem", lineHeight: 1.45 };

const VoteCard = ({ vote, country }) => {
  const [all, setAll] = useState(false);
  const moved = all ? vote.moved : vote.moved.slice(0, FEW);
  const colourOf = (name) => SIDE_COLOURS[vote.sides.findIndex((side) => side.name === name) % SIDE_COLOURS.length];
  return (
    <section aria-label={vote.name} style={{ background: "var(--oh-ui-overlay-card, rgba(255,255,255,0.05))", border: "1px solid var(--oh-ui-line, rgba(255,255,255,0.16))", borderRadius: "14px", boxSizing: "border-box", color: "#e4e4e7", display: "flex", flexDirection: "column", gap: "0.5rem", marginBottom: "0.8rem", padding: "0.75rem 0.85rem", width: "100%" }}>
      <div style={{ alignItems: "baseline", display: "flex", gap: "0.5rem", justifyContent: "space-between" }}>
        <span data-no-translate style={{ fontSize: "0.9rem", fontWeight: 700 }}>{vote.name}</span>
        <span style={{ ...quiet, whiteSpace: "nowrap" }}>{vote.won ? formatGameDateReadable(vote.date) : !vote.called ? "No date yet" : vote.days === 1 ? "Tomorrow" : `${vote.days} days left`}</span>
      </div>
      <div aria-hidden="true" style={{ borderRadius: "6px", display: "flex", gap: "2px", height: "0.6rem", overflow: "hidden" }}>
        {vote.sides.map((side) => <div key={side.name} style={{ background: colourOf(side.name), opacity: vote.won && vote.won !== side.name ? 0.4 : 1, width: `${side.share}%` }} />)}
      </div>
      <div style={{ display: "flex", flexWrap: "wrap", gap: "0.2rem 0.9rem", justifyContent: "space-between" }}>
        {vote.sides.map((side) => (
          <span key={side.name} style={{ alignItems: "center", display: "inline-flex", fontSize: "0.8rem", fontWeight: vote.won === side.name ? 800 : 600, gap: "0.35rem" }}>
            <span aria-hidden="true" style={{ background: colourOf(side.name), borderRadius: "3px", height: "0.6rem", width: "0.6rem" }} />
            <span data-no-translate>{side.name} {side.share}%</span>
            {vote.won === side.name && <span style={{ color: "#86efac", fontSize: "0.7rem" }}>Won</span>}
          </span>
        ))}
      </div>
      {vote.moved.length > 0 && (
        <div style={{ display: "flex", flexDirection: "column", gap: "0.2rem" }}>
          <div style={{ fontSize: "0.72rem", fontWeight: 700 }}>What you did</div>
          {moved.map((push, index) => (
            <div key={index} style={quiet}>
              <span data-no-translate style={{ color: colourOf(push.side), fontWeight: 700 }}>{push.side}{push.wins ? "" : ` +${Math.round(push.points * 10) / 10}`}</span>
              {push.what ? <span data-no-translate> {push.what}</span> : null}
              {push.secret ? <span> (nobody knows it was you)</span> : null}
            </div>
          ))}
          {vote.moved.length > FEW && (
            <button type="button" className="oh-tap-row" aria-expanded={all} onClick={() => setAll((now) => !now)} style={{ alignSelf: "flex-start", background: "transparent", border: "none", color: "var(--oh-ui-accent, #93c5fd)", cursor: "pointer", fontSize: "0.7rem", fontWeight: 600, padding: "0.2rem 0" }}>
              {all ? "Show fewer" : "Show all"}
            </button>
          )}
        </div>
      )}
      {country && vote.numbers && (
        <div style={{ borderTop: "1px solid var(--oh-ui-line, rgba(255,255,255,0.12))", display: "flex", flexWrap: "wrap", gap: "0.15rem 0.9rem", paddingTop: "0.45rem", ...quiet }}>
          <span data-no-translate style={{ color: "#e4e4e7", fontWeight: 700 }}>{vote.country}</span>
          <span>Government support <b data-no-translate>{Math.round(vote.numbers.support)}</b></span>
          <span>Stability <b data-no-translate>{Math.round(vote.numbers.stability)}</b></span>
        </div>
      )}
      {!vote.won && vote.called && <div style={quiet}>{`Time stops on ${formatGameDateReadable(vote.date)}, when the votes are counted.`}</div>}
    </section>
  );
};

// (Each country's numbers once, on its first card.)
const VoteCards = ({ votes = [] }) => votes.map((vote, index) => <VoteCard key={vote.id} vote={vote} country={votes.findIndex((one) => one.country === vote.country) === index} />);

export default VoteCards;
