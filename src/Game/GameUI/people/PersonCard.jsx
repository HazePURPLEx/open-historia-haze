/*! Open Historia — somebody's card, their face and how they look © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// (docs/integration/one-look/plan.md, his pictures of 2026-12-23.) A colour of their own by what they are to him, their party's for whoever is
// in power; who they are; and what they want, or what he has heard of them.
import React from "react";
import { inPowerNamed } from "../../../runtime/inPower/index.js";
import { mix } from "../../PoliticalMap/paint.js";
import { LOOKS_LABEL } from "../circleKit.jsx";
import "./people.css";

const HEX = /^#[0-9a-f]{6}$/i;
const STAGE_COLOUR = { wife: "#c9545f", girlfriend: "#c9545f", dating: "#c96f6a", talking: "#c98a6a", ex: "#8b8f94", friend: "#4a8dbd", family: "#8f969c" };
const PART_COLOUR = { close: "#c9545f", work: "#c2913c", against: "#b0573a", power: "#6a9a52", gone: "#7a7f84" };
// Somebody who is nothing to him yet has one of these, always the same one.
const OTHERS = ["#4a8dbd", "#6a9a52", "#c2913c", "#b0573a", "#5b8f8a"];
const oneOf = (name) => OTHERS[[...name].reduce((sum, letter) => (sum * 31 + letter.codePointAt(0)) >>> 0, 7) % OTHERS.length];
// (`partyOf`: a party's colour in the game's records, for somebody in power; none, a green.)
export const colourOf = (row, partyOf = null) => {
  if (HEX.test(row.colour || "")) return row.colour;
  if (row.part === "gone" || row.part === "against") return PART_COLOUR[row.part];
  const politician = inPowerNamed(row.name), party = politician && !STAGE_COLOUR[row.card?.stage] ? partyOf?.(politician.party) : "";
  return (HEX.test(party || "") && party) || STAGE_COLOUR[row.card?.stage] || PART_COLOUR[politician ? "power" : row.part] || oneOf(row.name);
};
export const tones = (colour) => ({ "--own": colour, "--light": mix(colour, "#ffffff", 0.45), "--deep": mix(colour, "#0f1318", 0.62) });
const initials = (name) => name.replace(/\b(Dame|Sir|Lord|Lady|Dr|Prince|Princess|King|Queen|Sheikh|General|Captain)\b\.?/g, "").trim().split(/\s+/).map((word) => word[0]).filter(Boolean).filter((_, at, all) => at === 0 || at === all.length - 1).join("");
export const Face = ({ name, big = false }) => <span className="oh-who-face" data-big={big ? "" : undefined} aria-hidden="true" data-no-translate>{initials(name)}</span>;

// "its important to keep appreance and attraciivness indicator please" (HazePURPLEx, 2026-12-24): the number he or the story gave them, and
// its word on their page. The best has gold to itself.
export const Looks = ({ rating, word = false }) => (rating ? <span className="oh-looks" data-looks={rating} title={word ? undefined : LOOKS_LABEL[rating]} aria-label={`Looks: ${rating} out of 10, ${LOOKS_LABEL[rating]}`}><b data-no-translate>{rating}</b>{word ? <span>{LOOKS_LABEL[rating]}</span> : null}</span> : null);

export const PersonCard = ({ row, colour, chosen = false, onOpen }) => {
  const card = row.card, note = card && card.status !== "active" && card.status !== "dead" ? card.status : "";
  return <button type="button" className="ohc-card oh-who" style={tones(colour)} data-oh-person={row.name} aria-pressed={chosen || undefined} onClick={onOpen}>
    <span className="oh-who-top"><Face name={row.name} /><span><b data-no-translate>{row.name}</b><em><span data-no-translate>{row.what}</span>{row.what && row.part !== "heard" ? " · " : ""}{row.part === "heard" ? null : <span>{row.tie}</span>}</em></span><Looks rating={row.looks} /></span>
    {row.part !== "heard" && row.wants ? <span className="oh-who-say"><span>Wants</span> <b data-no-translate>{row.wants}</b></span> : null}
    {row.part === "heard" && row.heard ? <span className="oh-who-say"><span>You've heard:</span> <b data-no-translate>{row.heard}</b></span> : null}
    {note ? <span className="oh-who-note" data-status={note}>{{ wounded: "Wounded", missing: "Missing", captured: "Captured", exposed: "Exposed", retired: "Retired" }[note]}</span> : null}
    {card?.quiet && row.part === "work" ? <span className="oh-who-note">No word from them in the last time skip</span> : null}
  </button>;
};
