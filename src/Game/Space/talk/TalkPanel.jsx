/*! Open Historia — talking to somebody in a city he walks through © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// What is on the screen while he talks: who it is, what was said, his own words, and beside a dealer what they sell. It knows nothing of the city or the AI:
// whoever shows it gives it the two things it can do. `children`: what there is to do besides talking (evening/Evening.jsx).
//   speak(text)  -> { reply, ended, off }  what they answer; `ended`: they have said goodbye; `off`: they have come down. It throws where there is no answer.
//   buy(id)      -> { problem }            the game's own sums; what it costs is on the button
import React, { useEffect, useRef, useState } from "react";
import { isComposerSendKey } from "../../../runtime/composerKeys.js";
import "./talk.css";

/** Under the middle of the picture while somebody he can talk to is near. */
export const TalkHint = ({ name }) => <p className="oh-talk-hint"><kbd>E</kbd> Talk to <b data-no-translate="">{name}</b></p>;

// `money`: how a price is written. `goods`: what they sell him, [{ id, name, unit, price, was }]; `cash`: what he has on him, or in the bank where the black market takes that (`inCash` false).
const Goods = ({ goods, cash, inCash, money, busy, onBuy }) => <section className="oh-talk-goods" aria-label="What they sell">
  <p><span>{inCash ? "Your cash" : "Your money"}</span><b>{money(cash)}</b></p>
  <ul>{goods.map((one) => <li key={one.id}>
    <span><b>{one.name}</b>{one.unit && <small>{one.unit}</small>}</span>
    <button type="button" disabled={busy || one.price > cash} onClick={() => onBuy(one)} aria-label={`Buy ${one.name} for ${money(one.price)}`}>{one.was > one.price && <s>{money(one.was)}</s>}{money(one.price)}</button>
  </li>)}</ul>
</section>;

export function TalkPanel({ name, who = "", said = [], goods = null, cash = 0, inCash = true, money = String, speak, buy, leave = "Walk on", news = null, children = null, onAnswer, onClose }) {
  const [lines, setLines] = useState(said), [text, setText] = useState(""), [busy, setBusy] = useState(false), [problem, setProblem] = useState(""), [ended, setEnded] = useState(false), [buying, setBuying] = useState(false), pays = useRef(false), box = useRef(null), list = useRef(null), here = useRef(true);
  const add = (...more) => setLines((was) => [...was, ...more]);
  useEffect(() => { here.current = true; box.current?.focus(); return () => { here.current = false; }; }, []);
  useEffect(() => { list.current?.scrollTo?.(0, list.current.scrollHeight); }, [lines, busy]);
  // (What the game has to say in between, such as that they dance: each `news` is a new one.)
  useEffect(() => { if (news) setLines((was) => [...was, { from: "game", text: news.text }]); }, [news]);
  const say = async () => {
    const own = text.trim(); if (!own || busy || ended) return; setBusy(true); setProblem(""); setText(""); add({ from: "him", text: own });
    try { const back = await speak(own); if (!here.current) return; if (back.reply) { add({ from: "them", text: back.reply }); onAnswer?.(back.reply); } if (back.off) add({ from: "game", text: "They have come down in price for you." }); if (back.ended) setEnded(true); }
    // (What he said goes back into the box, so that he can say it again.)
    catch (error) { if (!here.current) return; setLines((was) => was.slice(0, -1)); setText(own); setProblem(error?.message || "They didn't answer. Say it again."); }
    finally { if (here.current) { setBusy(false); requestAnimationFrame(() => box.current?.focus()); } }
  };
  // (One purchase at a time, however quickly the button is pressed.)
  const take = async (one) => { if (pays.current) return; pays.current = true; setBuying(true); setProblem(""); let done; try { done = await buy(one.id); } finally { pays.current = false; if (here.current) setBuying(false); } if (!here.current) return; if (done?.problem) setProblem(done.problem); else add({ from: "game", text: `${one.name} bought for ${money(one.price)}.` }); };
  return <section className="oh-talk" data-goods={goods ? "" : undefined} aria-label={`Talking to ${name}`} onKeyDown={(event) => { if (event.key === "Escape") { event.stopPropagation(); onClose(); } }}>
    <header><h2 data-no-translate="">{name}</h2>{who && <p>{who}</p>}<button type="button" onClick={onClose}>{leave} <kbd>Esc</kbd></button></header>
    <div className="oh-talk-both">
      <div className="oh-talk-words">
        <ol ref={list} aria-live="polite">{lines.map((one, n) => <li key={n} data-from={one.from} data-no-translate={one.from === "game" ? undefined : ""}>{one.text}</li>)}{busy && <li data-from="them" data-waits="" aria-label="They are thinking"><i /><i /><i /></li>}</ol>
        {problem && <p role="alert">{problem}</p>}
        {ended ? <p className="oh-talk-over">They have said goodbye.</p> : <form onSubmit={(event) => { event.preventDefault(); void say(); }}><textarea ref={box} rows={1} value={text} maxLength={600} placeholder="Say something" aria-label="What you say" onChange={(event) => setText(event.target.value)} onKeyDown={(event) => { if (isComposerSendKey(event)) { event.preventDefault(); void say(); } }} /><button type="submit" disabled={busy || !text.trim()}>Say it</button></form>}
        {children}
      </div>
      {goods && <Goods {...{ goods, cash, money, inCash }} busy={busy || buying} onBuy={(one) => void take(one)} />}
    </div>
  </section>;
}
