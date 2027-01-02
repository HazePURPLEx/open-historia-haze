/*! Open Historia — what is written over the picture where there is something to find © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// What to do there now, what he has just read or what has just happened, and how long his suit still holds. `hears(told)`: what inGame.js `told` gave, with every picture; `suit`: the bar stands at the left, over those of useFoot's.
import React, { useCallback, useRef, useState } from "react";
import "./finds.css";

// How long a line and a card stay, in seconds.
const LINE = 6, CARD = (body) => Math.max(8, body.length * 0.07);
export const useFinds = () => {
  const [said, setSaid] = useState(null), it = useRef({ key: "", was: null, line: "", lineTill: 0, card: null, cardTill: 0 });
  const hears = useCallback((told, dt) => {
    const now = it.current; now.lineTill -= dt; now.cardTill -= dt;
    // (The same picture's words may come twice, while time stands still.)
    if (told && told.cards !== now.was) { now.was = told.cards; for (const one of told.cards) if (typeof one === "string") { now.line = one; now.lineTill = LINE; } else { now.card = one; now.cardTill = CARD(one.body); } }
    if (now.lineTill <= 0) now.line = ""; if (now.cardTill <= 0) now.card = null; const next = { aim: told?.aim || "", line: now.line, card: now.card, suit: told?.suit ? Math.round(told.suit.part * 50) * 2 : null, says: told?.suit?.says || "" }, key = JSON.stringify(next); if (key === now.key) return; now.key = key; setSaid(next.aim || next.line || next.card || next.suit !== null ? next : null);
  }, []);
  return { said, hears };
};
export const FindsHere = ({ said, foot = false }) => said && <div className="oh-finds">
  {foot && said.aim && <p className="oh-finds-aim">{said.aim}</p>}
  {said.line && <p className="oh-finds-line" role="status">{said.line}</p>}
  {said.card && <div className="oh-finds-card" role="status"><b>{said.card.head}</b><p>{said.card.body}</p></div>}
  {foot && said.suit !== null && <div className="oh-finds-suit" data-low={said.suit < 45 ? "" : undefined}><span>Your suit <b>{said.says}</b></span><div><i style={{ width: `${said.suit}%` }} /></div></div>}
</div>;
