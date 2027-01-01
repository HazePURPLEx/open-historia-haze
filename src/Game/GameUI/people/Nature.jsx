/*! Open Historia — what somebody is like © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// The five things somebody is born with, each a number from 1 to 10 in one row, and what life made of them, in plain words ("just make those
// traits work in the same way?", as the mark for looks: HazePURPLEx, 2027-01-01). Only shown here: what somebody has is worked out elsewhere and
// handed in. `genes`: { mind, body, health, reflexes }, the numbers that show. `looks`: the mark of household.js, 0 where there is none (nobody under
// 18, nobody of his family). `life`: ["Greedy", "Loyal"]. With nothing of it known there is nothing here, and with only the mark, that alone.
import React from "react";
import { LOOKS_LABEL, looksBadge } from "../circleKit.jsx";

// A word only from 7 up, where it begins to help: no word for a low number runs anybody down.
const WORDS = Object.freeze({
  mind: { 7: "Quick", 8: "Brilliant", 9: "Genius", 10: "Genius" },
  body: { 7: "Athletic", 8: "Powerful", 9: "Titan", 10: "Titan" },
  health: { 7: "Hardy", 8: "Robust", 9: "Ironblood", 10: "Ironblood" },
  reflexes: { 7: "Nimble", 8: "Lightning", 9: "Born pilot", 10: "Born pilot" },
});
const ROW = Object.freeze([["mind", "Mind"], ["looks", "Looks"], ["body", "Body"], ["health", "Health"], ["reflexes", "Reflexes"]]);
const numberOf = (value) => { const n = Math.trunc(Number(value)); return n >= 1 && n <= 10 ? n : 0; };
const BADGE = Object.freeze({ fontSize: "0.95rem", fontWeight: 800, letterSpacing: 0, padding: "0.12rem 0.65rem", textTransform: "none" });

export function Nature({ genes = null, looks = 0, life = [] }) {
  const shown = ROW.map(([key, label]) => ({ key, label, n: numberOf(key === "looks" ? looks : genes?.[key]) })).filter(({ n }) => n);
  if (!shown.length && !life.length) return null;
  return <div className="oh-nature">
    {shown.length > 0 && <dl>{shown.map(({ key, label, n }) => <div key={key}><dt>{label}</dt><dd style={{ ...looksBadge(n), ...BADGE }}><span data-no-translate>{n}</span>{key === "looks" ? <> <span>{LOOKS_LABEL[n]}</span></> : WORDS[key][n] && <> <span>{WORDS[key][n]}</span></>}</dd></div>)}</dl>}
    {life.length > 0 && <p>{life.map((word) => <b key={word}>{word}</b>)}</p>}
  </div>;
}
