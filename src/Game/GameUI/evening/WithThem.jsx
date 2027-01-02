/*! Open Historia — being with somebody: what is said and done © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// Over the picture of Evening.jsx: where he is, his money, who they are and how they are with him, what was said and done, and his own words: Say or Do.
// Every one of them, typed or a button under "Do here", is one request to the AI. Leaving shows what stays of it. Nothing here is told to the AI that isn't in their conversation.
//   step(key)         -> { yes, says }                    sitting down, a dance, a hug, a kiss: the game's own word on it
//   speak(text, done) -> { reply, does, face, ended }     throws where no answer came
//   picture           -> { on, turn() }                   the picture in 3D, null where there is none
//   round()           -> a problem, or ""                 two drinks, paid by the game's own price
import React, { useEffect, useLayoutEffect, useMemo, useRef, useState } from "react";
import { purseOf } from "../../../runtime/character.js";
import { ageOn } from "../../../runtime/ages.js";
import { findPerson } from "../../../runtime/circle.js";
import { formatGameDateReadable } from "../../../runtime/gameDates.js";
import { textThreadWith } from "../../../runtime/phoneTexts.js";
import { doHere } from "../../../runtime/talk/doHere.js";
import { roundCosts } from "../../../runtime/townPlaces.js";
import { STANDING_LABEL } from "../circleKit.jsx";
import { useMoney } from "../power/AreaPart.jsx";
import { useEscape } from "../useEscape.js";

const STAYS_MOST = 4, WORDS_MOST = 600;
// Something of his, as it stands on the screen.
const His = ({ text, done }) => (done ? <><span>You did:</span> <span data-no-translate="">{text}</span></> : <><span>You said:</span> <span data-no-translate="">“{text}”</span></>);

export function WithThem({ name, role, world, date, player, doing, town, place, at, spot, steps, step, speak, round, home, picture, problem: wrong, onUnder, onLeave }) {
  const [lines, setLines] = useState([]), [all, setAll] = useState(false), [mode, setMode] = useState("say"), [text, setText] = useState(""), [busy, setBusy] = useState(false), [problem, setProblem] = useState(""), [over, setOver] = useState(false), [ended, setEnded] = useState(false), [spent, setSpent] = useState(0);
  const here = useRef(true), going = useRef(false), box = useRef(null), list = useRef(null), panel = useRef(null), fmt = useMoney(world), money = (value) => fmt(value, { pence: value % 1 !== 0 });
  const card = findPerson(world.circle, name, { loose: false }), age = card?.born ? ageOn(card.born, date) : null, feels = card ? card.standing || "neutral" : "", first = useRef(feels);
  // (What they remember of him from before: what has been put away of their older texts, else the last thing he said to them. It is what they are told as well.)
  const before = useRef(undefined); if (before.current === undefined) { const thread = textThreadWith(world.phone, name); before.current = { memory: thread?.memory || "", last: thread?.messages.filter((one) => one.from === "player" && !one.gift).at(-1) || null }; }
  const mine = lines.filter((one) => one.him && one.answered).map((one) => one.him), newest = mine.at(-1), purse = purseOf(world, player), cost = roundCosts(world), has = Math.max(Number(purse.bank) || 0, Number(purse.cash) || 0);
  const acts = useMemo(() => doHere(spot), [spot]), words = text.trim(), shown = all ? lines : lines.slice(-1);
  useEffect(() => { here.current = true; box.current?.focus(); return () => { here.current = false; }; }, []);
  useEffect(() => { list.current?.scrollTo?.(0, list.current.scrollHeight); }, [lines, busy, all]);
  // (Whoever is in the picture is kept above the panel, however high it stands.)
  useLayoutEffect(() => { if (!panel.current || !globalThis.ResizeObserver) return undefined; const told = () => { const at = panel.current?.getBoundingClientRect(); if (at) onUnder(Math.round(Math.max(0, globalThis.innerHeight - at.top))); }, watch = new ResizeObserver(told); watch.observe(panel.current); globalThis.addEventListener("resize", told); return () => { watch.disconnect(); globalThis.removeEventListener("resize", told); }; }, [onUnder]);
  const last = (change) => setLines((was) => [...was.slice(0, -1), { ...was.at(-1), ...change }]);
  const act = async (own, done, { pays = false, typed = false } = {}) => {
    if (going.current || ended) return; going.current = true; setBusy(true); setProblem(""); if (typed) setText(""); setLines((was) => [...was, { him: { text: own, done } }]);
    try {
      const back = await speak(own, done);
      // (A round is paid once they have answered it, so that one without an answer costs nothing.)
      const unpaid = pays ? await round() : ""; if (!here.current) return;
      last({ answered: true, does: back.does, says: back.reply, ...(pays && !unpaid ? { paid: cost } : {}) }); if (unpaid) setProblem(unpaid); else if (pays) setSpent((was) => was + cost); if (back.ended) setEnded(true);
    } catch (error) { if (!here.current) return; setLines((was) => was.slice(0, -1)); if (typed) setText(own); setProblem(error?.message || "They didn't answer. Try it again."); }
    finally { going.current = false; if (here.current) { setBusy(false); requestAnimationFrame(() => box.current?.focus()); } }
  };
  const press = ({ key, text: own }) => { if (going.current) return; const back = step(key); if (back.yes && key === "hug") void act(own, true); else setLines((was) => [...was, { game: back.says }]); };
  const leave = () => { if (!over && lines.some((one) => one.answered)) setOver(true); else onLeave(); };
  useEscape(leave);
  const goodbye = lines.findLast((one) => one.says)?.says;
  return <>
    <div className="oh-with-where"><b data-no-translate={place || undefined ? "" : undefined}>{place || at}</b><span>{!place && town && town !== "town" && <><span data-no-translate="">{town}</span> · </>}{formatGameDateReadable(date, "D MMMM YYYY")}</span></div>
    <div className="oh-with-top"><p data-no-translate="" aria-label="Your money">{money((Number(purse.bank) || 0) + (Number(purse.cash) || 0))}</p>{picture && <button type="button" onClick={picture.turn}>{picture.on ? "Turn 3D off" : "Turn 3D on"}</button>}<button type="button" onClick={leave}>Leave</button></div>
    <aside className="oh-with-who"><h2 data-no-translate="">{name}</h2>{(role || age !== null) && <p data-no-translate="">{[role, age].filter((one) => one !== null && one !== "").join(", ")}</p>}
      <dl>{feels && <div><dt>How they are with you</dt><dd data-new={feels !== first.current ? "" : undefined}>{STANDING_LABEL[feels]}</dd></div>}
        {(newest || before.current.memory || before.current.last) && <div><dt>What they remember</dt><dd data-new={newest ? "" : undefined} data-memory="">{newest ? <His {...newest} /> : before.current.memory ? <span data-no-translate="">{before.current.memory}</span> : <His {...before.current.last} />}</dd></div>}</dl></aside>
    <section className="oh-with" ref={panel} aria-label="What is said and done">
      <button type="button" className="oh-with-all" disabled={lines.length < 2} aria-expanded={all} onClick={() => setAll(!all)}>{all ? "Show only the last answer" : "Show everything said"}</button>
      <ol ref={list} aria-live="polite" data-all={all || undefined}>{!lines.length && <li data-game="">Say something, or do something.</li>}
        {shown.map((one, n) => <li key={all ? n : lines.length}>{one.game && <p data-game="">{one.game}</p>}{one.him && <p data-him=""><His {...one.him} /></p>}{one.does && <p data-does="" data-no-translate="">{one.does}</p>}{one.says && <p data-says="" data-no-translate="">{one.says}</p>}{one.paid > 0 && <p data-paid=""><span data-no-translate="">{money(one.paid)}</span> <span>paid</span></p>}</li>)}
        {busy && <li data-waits="" aria-label="They are thinking"><i /><i /><i /></li>}</ol>
      {(problem || wrong) && <p role="alert">{problem || wrong}</p>}
      {ended ? <p data-game="">They have said goodbye.</p> : <>
        <form onSubmit={(event) => { event.preventDefault(); if (words) void act(words, mode === "do", { typed: true }); }}>
          <div className="oh-with-mode" role="group" aria-label="Say or do"><button type="button" aria-pressed={mode === "say"} onClick={() => { setMode("say"); box.current?.focus(); }}>Say</button><button type="button" aria-pressed={mode === "do"} onClick={() => { setMode("do"); box.current?.focus(); }}>Do</button></div>
          <input ref={box} value={text} maxLength={WORDS_MOST} autoComplete="off" aria-label={mode === "say" ? "What you say" : "What you do"} placeholder={mode === "say" ? "Say something" : "Do something, in your own words"} onChange={(event) => setText(event.target.value)} />
          <button type="submit" data-go="" disabled={busy || !words}>{mode === "say" ? "Say it" : "Do it"}</button>
        </form>
        <div className="oh-with-do"><span>Do here</span>
          {acts.map((one) => <button type="button" key={one.key} disabled={busy || (one.round && has < cost)} onClick={() => void act(one.text, true, { pays: one.round })}>{one.text}{one.round && <i data-no-translate="">{money(cost)}</i>}</button>)}
          {steps.map((one) => <button type="button" key={one.key} disabled={busy} aria-pressed={doing === one.key} onClick={() => press(one)}>{one.text}</button>)}
          {home && <button type="button" data-home="" onClick={home}>Go to my place</button>}
        </div></>}
    </section>
    {over && <div className="oh-with-end"><section role="dialog" aria-modal="true" aria-labelledby="oh-with-end"><h2 id="oh-with-end" data-no-translate={goodbye ? "" : undefined}>{goodbye ? `“${goodbye}”` : name}</h2>
      <h3>What they will remember</h3><ul>{mine.slice(-STAYS_MOST).map((one, n) => <li key={n}><His {...one} /></li>)}{feels !== first.current && <li><span>How they are with you:</span> <b>{STANDING_LABEL[feels]}</b></li>}{spent > 0 && <li><span data-no-translate="">{money(spent)}</span> <span>spent</span></li>}</ul>
      {wrong && <p role="alert">{wrong}</p>}<div><button type="button" data-go="" autoFocus onClick={onLeave}>Leave</button><button type="button" onClick={() => setOver(false)}>Stay</button></div></section></div>}
  </>;
}
