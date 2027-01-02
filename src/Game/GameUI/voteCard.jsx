/*! Open Historia — a vote on the time panel © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// A vote he can swing (runtime/votes.js voteCards), on the Timeline panel where he skips time: where each side stands, what
// he has done for it, how long is left, and how the country feels about its government. "a skip should stop on election days
// so it plays out" (HazePURPLEx, 2026-12-22): the card says that time stops there.
import React, { useState } from "react";
import { formatGameDateReadable } from "../../runtime/gameDates.js";
import { VoteStepIn } from "./voteStepIn.jsx";

// A colour for each side, in the calendar's order, where the vote has none of its own. None is any party's.
const SIDE_COLOURS = ["#38bdf8", "#fbbf24", "#4ade80", "#f87171"];
const FEW = 3;
// (No smaller than twelve pixels on a phone: styles.css.)
const SMALL = "var(--oh-small-print, 0.7rem)", SMALL_HEAD = "var(--oh-small-print, 0.72rem)";
const quiet = { color: "rgba(255,255,255,0.62)", fontSize: SMALL, lineHeight: 1.45 };

// `at`: { world, date, beats, player, round }, where he can step in to a vote from its card (voteStepIn.jsx).
export const VoteCard = ({ vote, country, at = null }) => {
  const [open, setOpen] = useState(false);
  const [all, setAll] = useState(false);
  const moved = all ? vote.moved : vote.moved.slice(0, FEW);
  const colours = vote.colours || SIDE_COLOURS, colourOf = (name) => colours[vote.sides.findIndex((side) => side.name === name) % colours.length];
  // (Won by electors: how many each would have is what decides it, and the votes come after.)
  const electors = vote.seats || 0, seats = vote.sides[0]?.unit === "seats", mps = vote.of === "MPs", means = vote.won ? [] : vote.means || [];
  // What the folded card leaves out: nothing, for a vote that is over and that he had no hand in.
  const numbers = country && vote.numbers;
  const more = electors > 0 || Boolean(vote.space) || vote.moved.length > 0 || Boolean(numbers) || (!vote.won && vote.called), stepsIn = Boolean(at && vote.stepIn);
  return (
    <section aria-label={vote.name} className="oh-vote-card" style={{ background: "var(--oh-ui-overlay-card, rgba(255,255,255,0.05))", border: "1px solid var(--oh-ui-line, rgba(255,255,255,0.16))", borderRadius: "12px", boxSizing: "border-box", color: "#e4e4e7", marginBottom: "0.5rem", width: "100%" }}>
      {/* Folded, it is its name, its bar and its numbers ("the two cards push the skip buttons out of sight": Claude A, trying it,
          2026-12-22). */}
      <button type="button" className="oh-tap-row" aria-expanded={more ? open : undefined} disabled={!more} onClick={() => setOpen((now) => !now)} style={{ background: "transparent", border: "none", color: "inherit", cursor: more ? "pointer" : "default", display: "flex", flexDirection: "column", font: "inherit", gap: "0.35rem", padding: "0.5rem 0.75rem", textAlign: "left", width: "100%" }}>
        <span style={{ alignItems: "baseline", display: "flex", gap: "0.5rem", justifyContent: "space-between", width: "100%" }}>
          <span data-no-translate style={{ fontSize: "0.85rem", fontWeight: 700 }}>{vote.name}</span>
          <span style={{ ...quiet, whiteSpace: "nowrap" }}>
            <span>{vote.won ? formatGameDateReadable(vote.date) : !vote.called ? "No date yet" : vote.days === 1 ? "Tomorrow" : `${vote.days} days left`}</span>
            {stepsIn && !open ? <> · <span style={{ color: "var(--oh-ui-accent, #93c5fd)", fontWeight: 700 }}>Step in</span></> : null}
            {more ? <span aria-hidden="true" style={{ display: "inline-block", marginLeft: "0.45rem", transform: open ? "rotate(180deg)" : "none" }}>▾</span> : null}
          </span>
        </span>
        <span aria-hidden="true" style={{ borderRadius: "5px", display: "flex", gap: "2px", height: "0.4rem", overflow: "hidden", width: "100%" }}>
          {vote.sides.map((side) => <span key={side.name} style={{ background: colourOf(side.name), opacity: vote.won && vote.won !== side.name ? 0.4 : 1, width: `${electors ? (100 * side.electors) / electors : side.share}%` }} />)}
        </span>
        <span style={{ display: "flex", flexWrap: "wrap", gap: "0.1rem 0.9rem", justifyContent: "space-between", width: "100%" }}>
          {vote.sides.map((side) => (
            <span key={side.name} style={{ alignItems: "center", display: "inline-flex", fontSize: "0.76rem", fontWeight: vote.won === side.name ? 800 : 600, gap: "0.35rem" }}>
              <span aria-hidden="true" style={{ background: colourOf(side.name), borderRadius: "3px", height: "0.55rem", width: "0.55rem" }} />
              <span data-no-translate>{side.name} {mps ? side.electors : `${electors ? `${side.electors} · ` : ""}${side.share}%`}</span>
              {vote.won === side.name && <span style={{ color: "#86efac", fontSize: SMALL }}>Won</span>}
            </span>
          ))}
        </span>
      </button>
      {open && more && (
        <div style={{ display: "flex", flexDirection: "column", gap: "0.45rem", padding: "0 0.75rem 0.6rem" }}>
          {means.length > 0 && <div style={quiet}>
            {means.map(({ side, text }) => <div key={side}><span>{!mps ? <span data-no-translate>{side}</span> : side === vote.sides[0].name ? "Passed" : "Beaten"}</span>: <span>{text}</span>{vote.turn?.side === side ? <> <span data-no-translate>{vote.turn.mps}</span> <span>{vote.turn.mps === 1 ? "MP changing sides would do it." : "MPs changing sides would do it."}</span></> : null}</div>)}
          </div>}
          {vote.moved.length > 0 && (
            <div style={{ display: "flex", flexDirection: "column", gap: "0.2rem" }}>
              <div style={{ fontSize: SMALL_HEAD, fontWeight: 700 }}>What you did</div>
              {moved.map((push, index) => (
                <div key={index} style={quiet}>
                  <span data-no-translate style={{ color: colourOf(push.side), fontWeight: 700 }}>{push.side}{push.wins ? "" : ` +${push.mps || Math.round(push.points * 10) / 10}`}</span>
                  {push.what ? <span data-no-translate> {push.what}</span> : null}
                  {push.secret ? <span> (nobody knows it was you)</span> : null}
                </div>
              ))}
              {vote.moved.length > FEW && (
                <button type="button" className="oh-tap-row" aria-expanded={all} onClick={() => setAll((now) => !now)} style={{ alignSelf: "flex-start", background: "transparent", border: "none", color: "var(--oh-ui-accent, #93c5fd)", cursor: "pointer", fontSize: SMALL, fontWeight: 600, padding: "0.2rem 0" }}>
                  {all ? "Show fewer" : "Show all"}
                </button>
              )}
            </div>
          )}
          {vote.space && !vote.won && <div style={quiet}><span>What you bring down from space:</span> <b data-no-translate>{vote.space.side} +{vote.space.now}</b> <span>so far,</span> <b data-no-translate>+{vote.space.then}</b> <span>by the vote</span></div>}
          {stepsIn && <VoteStepIn vote={vote} at={at} />}
          {numbers && (
            <div style={{ borderTop: "1px solid var(--oh-ui-line, rgba(255,255,255,0.12))", display: "flex", flexWrap: "wrap", gap: "0.15rem 0.9rem", paddingTop: "0.45rem", ...quiet }}>
              <span data-no-translate style={{ color: "#e4e4e7", fontWeight: 700 }}>{vote.country}</span>
              <span>Government support <b data-no-translate>{Math.round(vote.numbers.support)}</b></span>
              <span>Stability <b data-no-translate>{Math.round(vote.numbers.stability)}</b></span>
            </div>
          )}
          {electors > 0 && !mps && <div style={quiet}>{seats ? `Won by seats, region by region: ${Math.floor(electors / 2) + 1} of ${electors} is more than half.` : `Won by electors, state by state: ${Math.floor(electors / 2) + 1} of ${electors} win it.`}</div>}
          {!vote.won && vote.called && <div style={quiet}>{`Time stops on ${formatGameDateReadable(vote.date)}, when the votes are counted.`}</div>}
        </div>
      )}
    </section>
  );
};

// (Each country's numbers once, on its first card.)
const VoteCards = ({ votes = [], at = null }) => votes.map((vote, index) => <VoteCard key={vote.id} vote={vote} at={at} country={votes.findIndex((one) => one.country === vote.country) === index} />);

export default VoteCards;
