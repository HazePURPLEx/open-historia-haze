/*! Open Historia — one native event card © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// Shows one card from cardsFor (src/runtime/nativeEvents/cards.js) in the Advisor or on the timeline. A choice is a
// click only: onChoose({ occurrenceId, optionId }), nothing the player types. The host (Agent 4) knows the viewer and
// the campaign and answers by handing over the next card. Every word comes from the pack and the shipped language
// packs through uiString, so the card never asks the AI to translate.
import React, { useEffect, useId, useRef, useState } from "react";
import { uiString } from "../../../runtime/translator.js";
import { NATIVE_EVENT_CARD_TEXTS as T, partText } from "../../../runtime/nativeEvents/cards.js";
import "./nativeEvents.css";

const say = (value) => partText(value, uiString);

export default function EventCard({ card, onChoose, onDismiss }) {
  const id = useId();
  const sendingRef = useRef(null);
  const [sending, setSending] = useState(null);
  // A new state of the card is the host's answer: let the options go again.
  useEffect(() => {
    sendingRef.current = null;
    setSending(null);
  }, [card?.occurrenceId, card?.status]);
  if (!card) return null;
  const pending = card.status === "pending";
  const choose = (optionId) => {
    if (!pending || sendingRef.current || typeof onChoose !== "function") return;
    sendingRef.current = optionId;
    setSending(optionId);
    // One click, one choice: the options stay shut until the host answers (or fails, so the player can try again).
    Promise.resolve()
      .then(() => onChoose({ occurrenceId: card.occurrenceId, optionId }))
      .catch(() => {})
      .finally(() => {
        if (sendingRef.current !== optionId) return;
        sendingRef.current = null;
        setSending(null);
      });
  };
  const privateCard = card.audience !== "public";
  const titleId = `${id}-title`;
  const bodyId = `${id}-body`;
  return (
    <article className={`oh-ne-card oh-ne-${card.status}`} aria-labelledby={titleId} aria-describedby={bodyId} aria-busy={sending ? "true" : undefined} data-occurrence={card.occurrenceId}>
      <header className="oh-ne-head">
        <span className="oh-ne-date">{card.dateText}</span>
        <span className="oh-ne-head-end">
          <span className={`oh-ne-tag ${privateCard ? "oh-ne-private" : "oh-ne-public"}`} title={uiString(privateCard ? T.privateTagHint : T.publicTagHint)}>
            {uiString(privateCard ? T.privateTag : T.publicTag)}
          </span>
          {/* Answered or passed: the player can put it away (host/dismissed.js). Never on one still waiting. */}
          {!pending && typeof onDismiss === "function" ? (
            <button type="button" className="oh-ne-dismiss" aria-label={uiString(T.dismiss)} title={uiString(T.dismissHint)}
              onClick={() => onDismiss({ occurrenceId: card.occurrenceId })}>
              <svg width="12" height="12" viewBox="0 0 12 12" aria-hidden="true" focusable="false"><path d="M2.5 2.5l7 7M9.5 2.5l-7 7" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" /></svg>
            </button>
          ) : null}
        </span>
      </header>
      <div data-no-translate="">
        <h3 className="oh-ne-title" id={titleId}>{say(card.title)}</h3>
        <p className="oh-ne-body" id={bodyId}>{say(card.body)}</p>
      </div>
      {pending ? (
        <div className="oh-ne-options" role="group" aria-label={uiString(T.pending)} data-no-translate="">
          {card.options.map((option) => {
            const hintId = `${id}-${option.id}-hint`;
            const reasonId = `${id}-${option.id}-reason`;
            const disabled = !option.enabled || Boolean(sending);
            return (
              <div key={option.id} className={`oh-ne-option${option.enabled ? "" : " oh-ne-off"}`}>
                <button
                  type="button"
                  className="oh-ne-choice"
                  disabled={disabled}
                  aria-describedby={[option.hint ? hintId : "", option.enabled ? "" : reasonId].filter(Boolean).join(" ") || undefined}
                  onClick={() => choose(option.id)}
                >
                  {say(option.label)}
                  {sending === option.id ? <span className="oh-ne-spinner" aria-hidden="true" /> : null}
                </button>
                {option.hint ? <span className="oh-ne-hint" id={hintId}>{say(option.hint)}</span> : null}
                {!option.enabled ? (
                  <span className="oh-ne-reason" id={reasonId}>
                    <b>{uiString(T.unavailable)}</b> {say(option.reasonText)}
                  </span>
                ) : null}
              </div>
            );
          })}
          {sending ? <p className="oh-ne-status" role="status">{uiString(T.waiting)}</p> : null}
        </div>
      ) : (
        <footer className="oh-ne-settled" data-no-translate="">
          {card.chosen ? (
            <>
              <p className="oh-ne-chose">{uiString(T.chosen, { choice: say(card.chosen.label) })}</p>
              {card.chosen.outcome ? <p className="oh-ne-outcome">{say(card.chosen.outcome)}</p> : null}
              {card.chosen.gains?.length ? <p className="oh-ne-gains">{card.chosen.gains.map(say).join(" · ")}</p> : null}
            </>
          ) : (
            <p className="oh-ne-chose">{uiString(T.expired)}</p>
          )}
        </footer>
      )}
    </article>
  );
}
