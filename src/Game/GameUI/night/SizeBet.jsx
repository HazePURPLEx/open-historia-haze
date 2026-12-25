/*! Open Historia — a bet on his size, on the scene screen © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// "Bet she can't take 5.5 of your 8 inches": his prize and hers, her try, and what is owed after (runtime/sizeBets.js).
import React from "react";
import { HER_PRIZES, HIS_PRIZES, betTonight, betWords, nextTarget, offerMove, owedWith, prizeMove, tryMove } from "../../../runtime/sizeBets.js";

const Prize = ({ label, value, set, options }) => (
  <label className="ask"><span>{label}</span>
    <input list={`oh-prizes-${label.length}`} value={value} maxLength={120} onFocus={(event) => event.target.select()} onChange={(event) => set(event.target.value)} />
    <datalist id={`oh-prizes-${label.length}`}>{options.map((option) => <option key={option} value={option} />)}</datalist></label>
);
export const SizeBet = ({ household, name, profile, inches, run, busy, send }) => {
  const [his, setHis] = React.useState(HIS_PRIZES[0]), [hers, setHers] = React.useState(HER_PRIZES[0]);
  const tonight = { id: run.start, with: run.with || [name], beats: (run.bets || []).map((bet) => ({ bet })) }, bet = betTonight(tonight, name), owed = owedWith(household, tonight, name), first = name.split(" ")[0], off = Boolean(busy);
  const go = (next) => send(next.move, {}, next.bet);
  return (
    <section aria-label="Size bet"><h2>Size bet</h2>
      {bet?.state === "on" ? <>
        <p>{`${first} has bet she can take ${betWords(profile, bet.target, inches)}.`}</p>
        <div className="oh-night-chips"><button type="button" disabled={off} onClick={() => go(tryMove(name))}>Let her try</button></div>
      </> : bet?.state === "done" ? (
        <p>{bet.won ? `${first} did it: ${betWords(profile, bet.target, inches)}. She wins.` : `So close. ${first} owes you.`}</p>
      ) : <>
        <p>{bet ? `${first} laughed that one off.` : `Bet ${first} she can't take ${betWords(profile, nextTarget(profile, inches), inches)}.`}</p>
        <Prize label="If you win" value={his} set={setHis} options={HIS_PRIZES} /><Prize label="If she wins instead" value={hers} set={setHers} options={HER_PRIZES} />
        <div className="oh-night-chips"><button type="button" disabled={off || !his.trim() || !hers.trim()} onClick={() => go(offerMove(household, name, { his, hers }))}>{bet ? "Try another bet" : "Make the bet"}</button></div>
      </>}
      {owed.length ? <div className="oh-night-chips" style={{ marginTop: 8 }}>{owed.map((entry) => <button data-no-translate type="button" key={entry.id} disabled={off} onClick={() => go(prizeMove(name, entry))}>{`${entry.whose === "hers" ? "Pay up" : "Collect"}: ${entry.prize}`}</button>)}</div> : null}
    </section>
  );
};
