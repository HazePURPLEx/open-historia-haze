/*! Open Historia — You: what he has on, what is on him, and his outfits © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// The top of the Possessions tab (characterScreen.jsx; "item equipping and inventory", HazePURPLEx, 2026-12-16): a place
// for each thing he can have on, pressed to change it; what is in his pockets; the outfits he has saved; and the
// clothes that have no place yet. All of it through runtime/belongings.js, one press a change.
import React, { useState } from "react";
import { normalizeCharacter } from "../../runtime/character.js";
import { SLOTS, canBeOnHim, dressedIn, isWearingOutfit, needsPlace, needsSlot, outfitNamed, seenOn, withItemState, withOutfitOn, withOutfitSaved, withSlot, withoutOutfit } from "../../runtime/belongings.js";
import { normalizeSchedule, whenInDay } from "../../runtime/schedule.js";
import { ACCENT, ACCENT_SOFT, FAINT, INK, LINE, RED, SOFT } from "./characterColors.js";

export const SLOT_LABEL = { coat: "Coat or layer", top: "Top", suit: "Suit or dress", legs: "Bottoms", feet: "Shoes", accessory: "Accessories", scent: "Scent",
  head: "Head", eyes: "Eyes", ears: "Ears", neck: "Neck", under: "Underneath", back: "Back", "right-hand": "Right hand", "left-hand": "Left hand", "right-wrist": "Right wrist", "left-wrist": "Left wrist", fingers: "Fingers", waist: "Waist", holster: "Holster", pockets: "Pockets" };
// The boxes of this screen, and the places each stands for.
const BOXES = [["coat", ["coat"]], ["top", ["top"]], ["suit", ["suit"]], ["legs", ["legs"]], ["feet", ["feet"]], ["accessory", ["accessory", "head", "eyes", "ears", "neck", "under", "back", "right-wrist", "left-wrist", "fingers", "waist", "holster"]], ["scent", ["scent"]]];
// Where a thing of his can be said to go: anywhere but the old pile.
const CHOICES = SLOTS.filter((slot) => slot !== "accessory");
const chip = (on = false) => ({ background: on ? ACCENT_SOFT : "transparent", border: `1px solid ${on ? "rgba(214,165,75,0.5)" : LINE}`, borderRadius: "999px", color: on ? INK : SOFT, cursor: "pointer", font: "inherit", fontSize: "0.88rem", fontWeight: 600, padding: "0.28rem 0.7rem" });
const box = { background: "rgba(0,0,0,0.3)", border: `1px solid ${LINE}`, borderRadius: "8px", color: INK, font: "inherit", fontSize: "0.9rem", minWidth: 0, padding: "0.35rem 0.5rem" };
const Row = ({ label, children }) => (
  <div style={{ alignItems: "center", borderTop: `1px solid ${LINE}`, display: "flex", flexWrap: "wrap", gap: "0.35rem", marginTop: "0.7rem", paddingTop: "0.65rem" }}>
    <span style={{ color: FAINT, flex: "0 0 5.2rem", fontSize: "0.86rem", fontWeight: 700 }}>{label}</span>
    {children}
  </div>
);

export const WornPanel = ({ sheet, schedule, date, locked, busy, write }) => {
  const [open, setOpen] = useState("");
  const [naming, setNaming] = useState(null);
  const [sorting, setSorting] = useState(false);
  const items = sheet.possessions.filter(canBeOnHim);
  const change = (make) => write((c) => normalizeCharacter(make(normalizeCharacter(c))));
  const put = (item, state) => change((c) => withItemState(c, item.id, state, { date }));
  const inSlot = (box) => { const places = BOXES.find(([key]) => key === box)[1]; return items.filter((item) => places.includes(item.slot)); };
  const unsorted = items.filter(needsPlace);
  const wornUnsorted = items.filter((item) => needsSlot(item) && item.wearing);
  // On him and not on show: what is in his pockets, and what he wears that nobody is told of.
  const unseen = items.filter((item) => item.wearing && !seenOn(item, items) && !needsSlot(item));
  const carried = items.filter((item) => item.carried);
  const outfits = sheet.outfits || [];
  const today = normalizeSchedule(schedule).plans.find((plan) => plan.status === "planned" && plan.date === date && plan.outfit && outfitNamed(sheet, plan.outfit));
  const todays = today && outfitNamed(sheet, today.outfit);
  const off = locked || busy;
  return (
    <section aria-label="You" data-oh-worn="" className="ohc-card" style={{ marginBottom: "1rem" }}>
      <div style={{ alignItems: "baseline", display: "flex", gap: "0.6rem", marginBottom: "0.6rem" }}>
        <span style={{ color: INK, fontSize: "1.08rem", fontWeight: 800 }}>You</span>
        <span style={{ color: FAINT, fontSize: "0.86rem" }}>{locked ? "" : "Press a place to change what's in it"}</span>
      </div>
      {todays && !isWearingOutfit(sheet, todays) && (
        <div style={{ alignItems: "center", background: ACCENT_SOFT, borderRadius: "10px", display: "flex", flexWrap: "wrap", gap: "0.6rem", marginBottom: "0.7rem", padding: "0.5rem 0.75rem" }}>
          <span data-no-translate style={{ color: INK, flex: 1, fontSize: "0.92rem" }}>{`${today.what}${whenInDay(today) ? ` · ${whenInDay(today)}` : ""} · ${todays.name}`}</span>
          <button type="button" disabled={off} onClick={() => change((c) => withOutfitOn(c, todays.id, { date }))} style={{ ...chip(true), color: ACCENT }}>Get dressed</button>
        </div>
      )}
      <div style={{ display: "grid", gap: "0.5rem", gridTemplateColumns: "repeat(auto-fit, minmax(6rem, 1fr))" }}>
        {BOXES.map(([slot]) => {
          const on = inSlot(slot).filter((item) => item.wearing);
          return (
            <button key={slot} type="button" data-oh-slot={slot} disabled={locked} aria-expanded={open === slot} onClick={() => setOpen((was) => (was === slot ? "" : slot))}
              style={{ background: on.length ? "rgba(214,165,75,0.08)" : "rgba(0,0,0,0.18)", border: `1px ${on.length ? "solid" : "dashed"} ${open === slot ? ACCENT : on.length ? "rgba(214,165,75,0.35)" : LINE}`, borderRadius: "10px", color: INK, cursor: locked ? "default" : "pointer", font: "inherit", display: "flex", flexDirection: "column", minHeight: "4rem", minWidth: 0, overflowWrap: "anywhere", padding: "0.5rem 0.6rem", textAlign: "left" }}>
              <span style={{ color: FAINT, display: "block", fontSize: "0.8rem", fontWeight: 700, marginBottom: "0.2rem" }}>{SLOT_LABEL[slot]}</span>
              {on.length ? on.map((item) => (
                <span key={item.id} style={{ display: "block", fontSize: "0.92rem", fontWeight: 600, lineHeight: 1.3 }}><span data-no-translate>{item.name}</span>{item.secret ? <span style={{ color: RED, fontSize: "0.8rem" }}> Hidden</span> : null}</span>
              )) : <span style={{ color: FAINT, fontSize: "0.9rem" }}>Nothing</span>}
            </button>
          );
        })}
      </div>
      {open && !locked && (
        <div style={{ background: "rgba(0,0,0,0.2)", borderRadius: "10px", display: "flex", flexWrap: "wrap", gap: "0.35rem", marginTop: "0.5rem", padding: "0.6rem 0.7rem" }}>
          {inSlot(open).map((item) => <button key={item.id} type="button" disabled={busy} aria-pressed={item.wearing} onClick={() => put(item, item.wearing ? "away" : "worn")} style={chip(item.wearing)}><span data-no-translate>{item.name}</span></button>)}
          {!inSlot(open).length && <span style={{ color: FAINT, fontSize: "0.88rem" }}>You own nothing for this yet.</span>}
        </div>
      )}
      {/* Dressed, but not sorted into places yet: said, so the places above do not read as bare. */}
      {wornUnsorted.length > 0 && (
        <Row label="Also wearing">
          {wornUnsorted.map((item) => (locked ? <span key={item.id} data-no-translate style={{ ...chip(true), cursor: "default" }}>{item.name}</span>
            : <button key={item.id} type="button" disabled={busy} title="Take it off" aria-label={`Take off ${item.name}`} onClick={() => put(item, "away")} style={chip(true)}><span data-no-translate>{item.name}</span><span aria-hidden="true" style={{ color: FAINT, marginLeft: "0.4rem" }}>✕</span></button>))}
        </Row>
      )}
      <Row label="On you">
        {carried.map((item) => (locked ? <span key={item.id} data-no-translate style={{ ...chip(true), cursor: "default" }}>{item.name}</span>
          : <button key={item.id} type="button" disabled={busy} title="Leave it at home" aria-label={`Leave ${item.name} at home`} onClick={() => put(item, "away")} style={chip(true)}><span data-no-translate>{item.name}</span><span aria-hidden="true" style={{ color: FAINT, marginLeft: "0.4rem" }}>✕</span></button>))}
        {!carried.length && <span style={{ color: FAINT, fontSize: "0.88rem" }}>Nothing in your pockets</span>}
        {!locked && <select value="" disabled={busy} aria-label="Take something with you" onChange={(event) => { const item = items.find((entry) => entry.id === event.target.value); if (item) void put(item, "carried"); }} style={{ ...box, maxWidth: "12rem" }}>
          <option value="">Take with you…</option>
          {items.filter((item) => !item.carried && !item.wearing).map((item) => <option key={item.id} value={item.id}>{item.name}</option>)}
        </select>}
      </Row>
      {unseen.length > 0 && (
        <Row label="Not seen">
          {unseen.map((item) => <span key={item.id} data-no-translate title="You have this on, but nobody you meet is told" style={{ ...chip(false), cursor: "default" }}>{item.name}</span>)}
        </Row>
      )}
      <Row label="Outfits">
        {outfits.map((outfit) => {
          const on = isWearingOutfit(sheet, outfit);
          return (
            <span key={outfit.id} style={{ ...chip(on), alignItems: "center", display: "inline-flex", gap: "0.45rem", padding: 0 }}>
              <button type="button" disabled={off} aria-pressed={on} onClick={() => change((c) => withOutfitOn(c, outfit.id, { date }))} style={{ background: "none", border: "none", color: "inherit", cursor: "pointer", font: "inherit", padding: "0.28rem 0 0.28rem 0.7rem" }}><span data-no-translate>{outfit.name}</span></button>
              {!locked && <button type="button" disabled={busy} aria-label={`Forget the outfit ${outfit.name}`} title="Forget this outfit" onClick={() => change((c) => withoutOutfit(c, outfit.id))} style={{ background: "none", border: "none", color: FAINT, cursor: "pointer", font: "inherit", padding: "0.28rem 0.6rem 0.28rem 0" }}>✕</button>}
            </span>
          );
        })}
        {!locked && (naming === null
          ? <button type="button" disabled={busy || !dressedIn(sheet).length} onClick={() => setNaming("")} style={{ ...chip(false), borderStyle: "dashed" }}>Save what I'm wearing</button>
          : (
            <form onSubmit={async (event) => { event.preventDefault(); if (naming.trim() && await change((c) => withOutfitSaved(c, naming))) setNaming(null); }} style={{ display: "inline-flex", gap: "0.3rem" }}>
              <input autoFocus value={naming} maxLength={40} aria-label="Outfit name" placeholder="Date night, work, gym" onChange={(event) => setNaming(event.target.value)} style={box} />
              <button type="submit" disabled={busy || !naming.trim()} style={{ ...chip(true), color: ACCENT }}>Save</button>
              <button type="button" onClick={() => setNaming(null)} style={chip(false)}>Cancel</button>
            </form>
          ))}
      </Row>
      {!locked && unsorted.length > 0 && (
        <Row label="No place yet">
          <button type="button" aria-expanded={sorting} onClick={() => setSorting((was) => !was)} style={chip(sorting)}>{`Sort ${unsorted.length} thing${unsorted.length === 1 ? "" : "s"}`}</button>
          <span style={{ color: FAINT, flex: 1, fontSize: "0.86rem", minWidth: "12rem" }}>Say where each is worn, or leave it: your Advisor sorts them as you talk.</span>
          {sorting && (
            <div style={{ display: "grid", flexBasis: "100%", gap: "0.4rem 1rem", gridTemplateColumns: "repeat(auto-fill, minmax(17rem, 1fr))", marginTop: "0.3rem" }}>
              {unsorted.map((item) => (
                <label key={item.id} style={{ alignItems: "center", color: INK, display: "flex", fontSize: "0.9rem", gap: "0.5rem" }}>
                  <span data-no-translate style={{ flex: 1, minWidth: 0 }}>{item.name}</span>
                  <select value="" disabled={busy} onChange={(event) => { const slot = event.target.value; if (slot) void change((c) => withSlot(c, item.id, slot)); }} style={box}>
                    <option value="">Worn as…</option>
                    {CHOICES.map((slot) => <option key={slot} value={slot}>{SLOT_LABEL[slot]}</option>)}
                  </select>
                </label>
              ))}
            </div>
          )}
        </Row>
      )}
    </section>
  );
};
