/*! Open Historia — the Character screen's Mirrors tab © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// The women from his past lives (runtime/mirrors.js), where the scenario has them: who each is now, what she has been
// doing, whether she knows he is here, and what wins her back. With all three his again he is the Sovereign, and this
// page sums his three ledgers as one (HazePURPLEx, 2026-12-17). It reads the records; the story changes them.
//
// Flat colours: each form's own, and gold for the Sovereign. No gradient, nothing purple.

import { formatGameDateReadable } from "../../runtime/gameDates.js";
import React, { useMemo } from "react";
import { findPerson } from "../../runtime/circle.js";
import { FORM_LABEL, mirrorsOf } from "../../runtime/mirrors.js";
import { isSovereign } from "../../runtime/mirrorsRecords.js";
import { askAdvisor } from "../../runtime/quickCommands.js";
import { conquestsOf, rosterOf } from "../../runtime/threeForms.js";
import { useRuntimeState } from "../../runtime/useRuntimeState.js";
import { HerSentence } from "./herSentence.jsx";
import { card as kitCard, soft } from "./window/kit.js";
const dayWords = (date) => formatGameDateReadable(date, "D MMM YYYY") || date;

const INK = "#f4f1ea";
const GOLD = "#eab308";
const TONES = { warlord: "#ef4444", architect: "#2dd4bf", paragon: "#93c5fd" };
const card = { ...kitCard, marginBottom: 0 };
const pill = (tone) => ({ background: "transparent", border: `1px solid ${tone}`, borderRadius: "999px", color: INK, cursor: "pointer", fontFamily: "inherit", fontSize: "0.86rem", fontWeight: 700, padding: "0.3rem 0.8rem" });
const KNOWS = { no: "Has no idea you are here", suspects: "Starting to suspect", yes: "Knows it is you" };

const selectHousehold = (world) => world?.household ?? null;
const selectCircle = (world) => world?.circle ?? null;

// Three arcs of one ring, each lit as its Mirror comes back.
const Ring = ({ mirrors, sovereign }) => (
  <svg viewBox="0 0 120 120" width="112" height="112" role="img" aria-label={`${mirrors.filter((mirror) => mirror.back).length} of 3`}>
    {mirrors.map((mirror, at) => (
      <circle key={mirror.name} cx="60" cy="60" r="46" fill="none" stroke={mirror.back ? (sovereign ? GOLD : TONES[mirror.form]) : mirror.knows === "yes" ? `${TONES[mirror.form]}77` : "rgba(244,241,234,0.14)"} strokeWidth="9" strokeDasharray="84 205" strokeDashoffset={-at * 96.3 - 6} transform="rotate(-90 60 60)" />
    ))}
    {sovereign
      ? <path d="M40 74 L36 46 L49 58 L60 40 L71 58 L84 46 L80 74 Z" fill={GOLD} />
      : <text x="60" y="66" textAnchor="middle" fill={INK} fontSize="20" fontWeight="800">{mirrors.filter((mirror) => mirror.back).length}/3</text>}
  </svg>
);

export const MirrorsTab = ({ sheet, fmt }) => {
  const household = useRuntimeState("world", selectHousehold);
  const circle = useRuntimeState("world", selectCircle);
  const world = useMemo(() => ({ household, circle }), [household, circle]);
  const mirrors = useMemo(() => mirrorsOf(world), [world]);
  const sovereign = isSovereign(mirrors);
  const all = useMemo(() => (sovereign ? [["Conquests", conquestsOf(world).length], ["On the Roster", rosterOf(world).length], ["Cults", (household?.cults || []).length], ["Enemies", sheet.rivals.length], ["Turf", sheet.turf.filter((piece) => piece.status !== "lost").length], ["Gifts to the world", sheet.gifts.length], ["Movements", sheet.movements.length]] : []), [sovereign, world, household, sheet]);
  return (
    <div data-oh-mirrors="">
      <div style={{ ...card, alignItems: "center", background: sovereign ? "rgba(234,179,8,0.09)" : card.background, border: `1px solid ${sovereign ? GOLD : "rgba(244,241,234,0.12)"}`, display: "flex", flexWrap: "wrap", gap: "0.6rem 1.2rem", marginBottom: "0.9rem" }}>
        <Ring mirrors={mirrors} sovereign={sovereign} />
        <div style={{ flex: "1 1 15rem" }}>
          <div style={{ color: sovereign ? GOLD : INK, fontSize: "1.1rem", fontWeight: 800 }}>{sovereign ? "Sovereign" : "The three Mirrors"}</div>
          <div style={soft}>{sovereign ? "All three are yours again. Warlord, Architect and Paragon are one man, and their ledgers are one book." : "One for each life you have lived. They woke long before you, they think you are gone, and they want you back. Win all three and you are the Sovereign again."}</div>
          {sovereign && <div style={{ display: "flex", flexWrap: "wrap", gap: "0.5rem 1.1rem", marginTop: "0.6rem" }}>{all.map(([label, value]) => <div key={label}><div style={soft}>{label}</div><div data-no-translate style={{ color: INK, fontSize: "1.05rem", fontWeight: 800 }}>{value}</div></div>)}</div>}
        </div>
      </div>
      <div className="ohc-cards">
        {mirrors.map((mirror) => {
          const person = findPerson(circle, mirror.name, { loose: false });
          const deeds = (person?.deeds || []).slice(-3).reverse();
          const tone = TONES[mirror.form];
          return (
            <section key={mirror.name} aria-label={mirror.name} style={{ ...card, borderTop: `3px solid ${mirror.back ? tone : "rgba(244,241,234,0.16)"}`, display: "flex", flexDirection: "column", gap: "0.35rem" }} data-oh-mirror={mirror.form}>
              <div style={{ color: tone, fontSize: "0.84rem", fontWeight: 800 }}>{`The ${FORM_LABEL[mirror.form]}'s`}</div>
              <div data-no-translate style={{ color: INK, fontSize: "1rem", fontWeight: 800 }}>{mirror.name}</div>
              <div data-no-translate style={soft}>{mirror.job}</div>
              <div style={{ color: mirror.back ? "#86efac" : mirror.knows === "no" ? "rgba(244,241,234,0.62)" : "#fde68a", fontSize: "0.92rem", fontWeight: 700 }}>{mirror.back ? <>Yours again{mirror.since ? <> since <span data-no-translate>{dayWords(mirror.since)}</span></> : null}</> : KNOWS[mirror.knows]}</div>
              {mirror.husband && <div style={soft}>{mirror.husband.left ? "Has left " : "Married to "}<span data-no-translate style={{ color: INK }}>{mirror.husband.name}</span>{!mirror.husband.left && mirror.husband.about ? <span data-no-translate>{`, ${mirror.husband.about}`}</span> : null}</div>}
              {mirror.key && <div style={soft}><span style={{ color: tone, fontWeight: 700 }}>What wins her: </span><span data-no-translate>{mirror.key}</span></div>}
              {mirror.knows !== "yes" && <HerSentence name={mirror.name} sentence={mirror.recognise} look={{ ...soft, color: INK }} button={pill(tone)} />}
              {mirror.hidden > 0 && <div style={soft}>Put away for the two of you: <span data-no-translate style={{ color: INK, fontWeight: 700 }}>{fmt(mirror.hidden)}</span></div>}
              <div style={{ borderTop: "1px solid rgba(244,241,234,0.09)", marginTop: "0.2rem", paddingTop: "0.45rem" }}>
                <div style={{ ...soft, color: INK, fontWeight: 700 }}>What she has been doing</div>
                {deeds.length ? deeds.map((deed, at) => <div key={`${deed.date}${at}`} data-no-translate style={soft}>{deed.date ? <span style={{ color: "rgba(244,241,234,0.42)" }}>{dayWords(deed.date)} </span> : null}{deed.text}</div>) : <div style={soft}>Nothing has reached you yet. Each time skip brings word of her.</div>}
              </div>
              <div style={{ display: "flex", flexWrap: "wrap", gap: "0.4rem", marginTop: "auto", paddingTop: "0.5rem" }}>
                <button type="button" style={pill(tone)} onClick={() => askAdvisor(`JAX, where is ${mirror.name} now, and what is she doing?`)}>Where is she?</button>
                <button type="button" style={pill(tone)} onClick={() => askAdvisor(mirror.knows === "no" ? `I go to where ${mirror.name} will be, so that we meet.` : `I go to see ${mirror.name}.`)}>{mirror.knows === "no" ? "Cross her path" : "Go to her"}</button>
              </div>
            </section>
          );
        })}
      </div>
    </div>
  );
};
