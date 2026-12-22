/*! Open Historia — a list of native event cards © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// The same list in the Advisor and on the timeline: the host passes cardsFor(snapshot, viewer, asOf, { packs }) and
// one onChoose. Nothing shows when there are no cards.
import React from "react";
import EventCard from "./EventCard.jsx";
import { uiString } from "../../../runtime/translator.js";
import { NATIVE_EVENT_CARD_TEXTS as T } from "../../../runtime/nativeEvents/cards.js";
import "./nativeEvents.css";

export default function NativeEventCards({ cards, onChoose, onDismiss, compact = false, label }) {
  if (!Array.isArray(cards) || !cards.length) return null;
  return (
    <section className={`oh-ne-list${compact ? " oh-ne-compact" : ""}`} aria-label={label ?? uiString(T.cardsLabel)}>
      {cards.map((card) => <EventCard key={card.occurrenceId} card={card} onChoose={onChoose} onDismiss={onDismiss} />)}
    </section>
  );
}
