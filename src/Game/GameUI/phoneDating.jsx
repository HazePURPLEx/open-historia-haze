/*! Open Historia — his phone's dating app © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// People he does not know, all 18 or over, one at a time (runtime/phoneGroups.js): he likes or passes, and a match is
// theirs to make as much as his. One he matches with joins his cards, with their first message waiting. Four new people
// are one request (phoneText.js findDates), asked for only when he presses for them.
import React, { useState } from "react";
import { DATING_LOOKING, datesToSee, normalizeDating, withDateSeen, withLooking } from "../../runtime/phoneGroups.js";
import { withMatch } from "../../runtime/phoneLife.js";
import { normalizePhone } from "../../runtime/phoneTexts.js";
import { findDates } from "./phoneText.js";
import { usePhoneWrite } from "./phoneWrite.js";
import { Act, AppBar, Avatar, Empty, INK, INK_FAINT, INK_SOFT, LINE, Problem, Scroll, Tabs } from "./phoneKit.jsx";

const LOOKING_LABEL = { women: "Women", men: "Men", everyone: "Everyone" };
export const DatingApp = ({ phone, adult, onMatch, onHome }) => {
  const dating = normalizeDating(phone?.dating);
  const [entry] = datesToSee(phone);
  const [finding, setFinding] = useState(false);
  const [problem, setProblem] = useState("");
  const [said, setSaid] = useState("");
  const { busy, error, write } = usePhoneWrite();
  const find = async () => {
    setFinding(true);
    setProblem("");
    setSaid("");
    try { if (!(await findDates())) setProblem("Nobody new this time. Try again."); } catch (failure) { setProblem(String(failure?.message || failure)); } finally { setFinding(false); }
  };
  const choose = async (seen) => {
    const match = seen === "liked" && entry.likes;
    if (!(await write((world, at) => (match ? withMatch(world, entry, at) : { ...world, phone: withDateSeen(normalizePhone(world.phone), entry.id, seen) })))) return;
    if (match) onMatch(entry);
    else setSaid(seen === "liked" ? `${entry.name.split(" ")[0]} didn't like you back.` : "");
  };
  return (
    <>
      <AppBar title="Dating" onHome={onHome} />
      {!adult ? <Empty>This app is for adults. Your date of birth, on the You screen, has to say you're 18 or over.</Empty> : <>
        <Tabs at={dating.looking} onPick={(looking) => void write((world) => ({ ...world, phone: withLooking(normalizePhone(world.phone), looking) }))} tabs={DATING_LOOKING.map((key) => [key, LOOKING_LABEL[key]])} />
        <Scroll>
          {said && <div role="status" data-no-translate style={{ color: INK_FAINT, fontSize: "0.74rem", padding: "0.5rem 0.95rem 0", textAlign: "center" }}>{said}</div>}
          {entry ? (
            <section style={{ background: "#14171d", border: `1px solid ${LINE}`, borderRadius: "1.1rem", margin: "0.7rem 0.8rem", padding: "1rem" }}>
              <div style={{ alignItems: "center", display: "flex", gap: "0.7rem" }}>
                <Avatar name={entry.name} size={3.4} />
                <span><span data-no-translate style={{ color: INK, display: "block", fontSize: "1.05rem", fontWeight: 800 }}>{entry.name.split(" ")[0]}, {entry.age}</span><span data-no-translate style={{ color: INK_SOFT, fontSize: "0.74rem" }}>{entry.job}</span></span>
              </div>
              <p data-no-translate style={{ color: INK, fontSize: "0.84rem", lineHeight: 1.5, margin: "0.8rem 0 0.5rem", whiteSpace: "pre-wrap" }}>{entry.bio}</p>
              <div style={{ color: INK_FAINT, fontSize: "0.66rem" }}>Their photos</div>
              <p data-no-translate style={{ color: INK_SOFT, fontSize: "0.78rem", lineHeight: 1.45, margin: "0.1rem 0 0.9rem" }}>{entry.looks}</p>
              <Problem>{error}</Problem>
              <div style={{ display: "grid", gap: "0.5rem", gridTemplateColumns: "1fr 1fr" }}>
                <Act quiet disabled={busy} onClick={() => void choose("passed")}>Pass</Act>
                <Act tone="#db2777" disabled={busy} onClick={() => void choose("liked")}>Like</Act>
              </div>
            </section>
          ) : (
            <div style={{ padding: "1.4rem 1.2rem", textAlign: "center" }}>
              <p style={{ color: INK_SOFT, fontSize: "0.8rem", lineHeight: 1.5 }}>Nobody to see right now. Each search finds about four people and is one request to your AI.</p>
              <Problem>{problem}</Problem>
              <div style={{ marginTop: "0.7rem" }}><Act tone="#db2777" disabled={finding} onClick={() => void find()}>{finding ? "Looking…" : "Find people"}</Act></div>
            </div>
          )}
        </Scroll>
      </>}
    </>
  );
};
