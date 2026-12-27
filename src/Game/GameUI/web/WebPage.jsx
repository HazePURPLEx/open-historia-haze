/*! Open Historia — the Architect's web, drawn © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// A country at a time: the classes he uses across, the levels up, his women where he has put them, and a line from each to whoever she
// introduced (runtime/webShape.js). Beside it, whoever he pressed (WebWoman.jsx). Empty until he puts somebody on it, and no empty place is shown.
import React, { useEffect, useLayoutEffect, useMemo, useRef, useState } from "react";
import { EUROPE, inEurope } from "../../../runtime/theUnion.js";
import { knownWomen } from "../../../runtime/household.js";
import { DOORS, LEVELS, classOf, normalizeWeb, putOnWeb, webGate, womanOf, womenOf } from "../../../runtime/theWeb.js";
import { SORTS, couldJoin, countriesOf, listOf, placeSaid, shapeOf, standingOf } from "../../../runtime/webShape.js";
import { introducedAs, introductionWords, introductionsOf, notNow, withIntroduced } from "../../../runtime/webWorks.js";
import { lookForSomebody, sayOfFinding, useFinding } from "../people/finding.js";
import { AskAge, usePutOn } from "./AskAge.jsx";
import { AtHome } from "./AtHome.jsx";
import { onWantedWeb, takeWantedWeb } from "./openWeb.js";
import { TheHouse, houseLands } from "./TheHouse.jsx";
import { useWeb } from "./useWeb.js";
import { STEP_SAID, WebWoman } from "./WebWoman.jsx";
import { WinHer } from "./WinHer.jsx";
import "./web.css";

const SORT_SAID = { step: "How far", door: "Class", place: "Place", name: "Name" };
const Her = ({ her, on, onPick }) => <button type="button" className="oh-web-one" data-her={her.id} data-stands={standingOf(her)} aria-pressed={on} title={STEP_SAID[her.step]} onClick={() => onPick(her.id)}><b data-no-translate>{her.name}</b><span data-no-translate>{her.card.role || her.card.title || placeSaid(her.place)}</span></button>;

function Drawing({ world, country, picked, onPick }) {
  const box = useRef(null), shape = useMemo(() => shapeOf(world, country), [world, country]), [drawn, setDrawn] = useState([]);
  // The lines, behind the women: from the middle of one to the middle of the other, as they stand on the screen.
  useLayoutEffect(() => {
    const root = box.current;
    const draw = () => {
      const at = root.getBoundingClientRect(), of = (id) => { const one = root.querySelector(`[data-her="${CSS.escape(id)}"]`)?.getBoundingClientRect(); return one ? [Math.round(one.left - at.left + root.scrollLeft + one.width / 2), Math.round(one.top - at.top + one.height / 2)] : null; };
      setDrawn(shape.lines.map((one) => ({ ...one, a: of(one.from), b: of(one.to) })).filter((one) => one.a && one.b));
    };
    draw();
    const watch = typeof ResizeObserver === "function" ? new ResizeObserver(draw) : null;
    watch?.observe(root);
    return () => watch?.disconnect();
  }, [shape]);
  return <div className="oh-web-map" ref={box} style={{ "--classes": Math.max(1, shape.classes.length) }}>
    <svg className="oh-web-lines" aria-hidden="true">{drawn.map((one) => <line key={`${one.from}:${one.to}`} x1={one.a[0]} y1={one.a[1]} x2={one.b[0]} y2={one.b[1]} data-on={one.on ? "" : undefined} />)}</svg>
    {shape.classes.length > 0 && <div className="oh-web-row" data-head=""><span />{shape.classes.map((one) => <b key={one.id} data-own={one.own ? "" : undefined}>{one.own ? <span data-no-translate>{one.name}</span> : one.name}</b>)}</div>}
    {shape.rows.map((row) => <div className="oh-web-row" key={row.level} data-plain={row.cells ? undefined : ""}><span className="oh-web-level">{row.name}</span>
      {row.cells ? shape.classes.map((one) => <div key={one.id} data-empty={row.cells[one.id].length ? undefined : ""}><small>{one.own ? <span data-no-translate>{one.name}</span> : one.name}</small>{row.cells[one.id].map((her) => <Her key={her.id} her={her} on={picked === her.id} onPick={onPick} />)}</div>)
        : <div>{row.all.map((her) => <Her key={her.id} her={her} on={picked === her.id} onPick={onPick} />)}</div>}
    </div>)}
  </div>;
}
function Listed({ world, picked, onPick }) {
  const [by, setBy] = useState("step"), all = useMemo(() => listOf(world, by), [world, by]);
  return <div className="oh-web-list"><label>{"Sorted by"} <select value={by} onChange={(event) => setBy(event.target.value)}>{SORTS.map((key) => <option key={key} value={key}>{SORT_SAID[key]}</option>)}</select></label>
    {all.map((her) => <button type="button" key={her.id} aria-pressed={picked === her.id} data-stands={standingOf(her)} onClick={() => onPick(her.id)}><b data-no-translate>{her.name}</b><span data-no-translate>{[classOf(world, her.class)?.name, placeSaid(her.place)].filter(Boolean).join(", ")}</span><em>{STEP_SAID[her.step]}</em></button>)}
  </div>;
}
// Whoever he knows, by name, onto it: anybody the game knows may be typed, and the gate says why not, or asks her age.
function PutOn({ web, onDone }) {
  const { world, date, busy } = web, [name, setName] = useState(""), who = name.trim(), { asked, age, setAge, put } = usePutOn(web), asks = Boolean(who) && asked.name === who;
  const known = useMemo(() => { const on = new Set(womenOf(world).map((her) => her.name.toLowerCase())); return knownWomen(world?.household).filter((one) => !on.has(one.toLowerCase()) && webGate(world, one, { date }).ok); }, [world, date]);
  const send = async (event) => { event.preventDefault(); if (who && await put(who)) { setName(""); onDone(who); } };
  return <form className="oh-web-put" onSubmit={send}><input aria-label="Her name" list="oh-web-known" value={name} maxLength={60} onChange={(event) => setName(event.target.value)} placeholder="Somebody you know, by name" /><datalist id="oh-web-known">{known.map((one) => <option key={one} value={one} />)}</datalist>{asks && <AskAge name={asked.known} age={age} onAge={setAge} />}<button type="submit" disabled={busy || !who || (asks && !age)}>Put her on the web</button></form>;
}

// The houses a child of his was brought up in: the door each keeps for him, and what a grown one is.
function Houses({ world }) {
  const houses = normalizeWeb(world?.web).houses || [];
  if (!houses.length) return null;
  return <div className="oh-web-houses"><h4>Doors your children keep open</h4>{houses.map((one) => <p key={one.mother}><b data-no-translate>{one.mother}</b> <span data-no-translate>{[DOORS[one.door], LEVELS[one.level], placeSaid(one.place)].filter(Boolean).join(", ")}</span>
    {one.children.map((child) => <span key={child.id}>{" · "}{child.name ? <span data-no-translate>{child.name}</span> : "a child"}{child.grown > 0 && <>{", "}<span>{LEVELS[child.grown].toLowerCase()}</span></>}</span>)}</p>)}</div>;
}
// Whom one of them would introduce him to: made up by his AI when he presses it, one request, as "Somebody new, who fits this" is.
function ToMeet({ web, onMet }) {
  const { world, busy, setError, write } = web, { looking, said } = useFinding(), all = introductionsOf(world);
  const meet = async (one) => {
    setError("");
    const found = await lookForSomebody(introductionWords(world, one));
    if (found && await write((now, when) => withIntroduced(now, one.id, found.name, when))) onMet(found.name);
  };
  useEffect(() => () => sayOfFinding(""), []);
  return <>{all.length > 0 && said && <p role="alert" className="oh-web-no">{said}</p>}{all.map((one) => { const as = introducedAs(world, one); return <div className="oh-web-meet" key={one.id}><p><b data-no-translate>{one.her.name}</b> <span>knows somebody you should meet.</span> {as && <span data-no-translate>{[classOf(world, as.class)?.name, as.level ? LEVELS[as.level] : "", placeSaid(as.place)].filter(Boolean).join(", ")}</span>}</p>
    <span className="oh-web-press"><button type="button" className="oh-web-chip" disabled={busy || looking} onClick={() => meet(one)}>{looking ? "Looking for them…" : "Meet her"}</button><button type="button" className="oh-win-quiet" disabled={busy || looking} onClick={() => write((now) => ({ world: notNow(now, one.id) }))}>Not now</button></span></div>; })}</>;
}

export function WebPage() {
  const web = useWeb(), { world, date, busy, error, locked, write } = web, [picked, setPicked] = useState(""), [land, setLand] = useState(null), [asked] = useState(takeWantedWeb), [view, setView] = useState(asked?.view || "web");
  const lands = useMemo(() => countriesOf(world), [world]), join = useMemo(() => couldJoin(world, { date }), [world, date]), here = lands.find((one) => one.country === land) ? land : lands[0]?.country, all = lands.reduce((sum, one) => sum + one.count, 0), her = womanOf(world, picked);
  // (The House and Europe are there to look at before anybody of his is in them: his own country's, or the one he came to see.)
  const [state, setState] = useState(asked?.land || ""), home = String(world?.person?.home || "").trim(), states = useMemo(() => { const all = [...new Set([...houseLands(world, web.player), home, state].filter(Boolean))]; return all.some((one) => inEurope(world, one)) && !all.includes(EUROPE) ? [...all, EUROPE] : all; }, [world, web.player, home, state]);
  // (Come to from elsewhere, it is what he sees, and not the top of the Architect's page: once the window has put its page where it begins.)
  const box = useRef(null), [came, setCame] = useState(asked ? 1 : 0);
  useEffect(() => onWantedWeb(() => { const wanted = takeWantedWeb(); if (wanted) { setView(wanted.view); setState(wanted.land); setPicked(""); setCame((was) => was + 1); } }), []);
  useEffect(() => { if (!came) return undefined; const timer = setTimeout(() => box.current?.scrollIntoView({ block: "start" }), 60); return () => clearTimeout(timer); }, [came]);
  // (Whoever has just come onto it has no place yet: that is where she is shown.)
  const pickByName = (name) => { setPicked(name); setLand(""); };
  return <section className="oh-web" aria-label="Your web" ref={box}>
    <div className="ohc-card oh-web-main">
      <header><div><h3>Your web</h3><p>{view === "house" ? "Ringed in white: your women who sit there, and the friends each brings. They vote as you ask." : all ? "Solid: she works for you. Outlined: she's yours. Dashed: you're still after her. A line: who brought her." : "Nobody is on it until you put her there. Find her as you find anybody: meet her, or ask who is the best at something. Then say here what she is to you."}</p></div>
        <div className="oh-web-chips" role="group" aria-label="How to see it"><button type="button" className="oh-web-chip" aria-pressed={view === "web"} onClick={() => setView("web")}>The web</button><button type="button" className="oh-web-chip" aria-pressed={view === "house"} onClick={() => setView("house")}>The House</button>{all > 0 && <button type="button" className="oh-web-chip" aria-pressed={view === "list"} onClick={() => setView("list")}>A list</button>}</div></header>
      {!locked && <PutOn web={web} onDone={pickByName} />}
      {!locked && <ToMeet web={web} onMet={pickByName} />}
      {error && !her && <p role="alert" className="oh-web-no">{error}</p>}
      {!locked && join.length > 0 && <div className="oh-web-join"><span>Yours already, and not on it:</span>{join.slice(0, 12).map((name) => <button type="button" key={name} className="oh-web-chip" disabled={busy} onClick={async () => { if (await write((now, when) => putOnWeb(now, name, {}, when))) pickByName(name); }}><span data-no-translate>{name}</span></button>)}</div>}
      {view === "web" && lands.length > 0 && <>
        <div className="oh-web-chips" role="group" aria-label="Country">{lands.map((one) => <button type="button" key={one.country} className="oh-web-chip" aria-pressed={one.country === here} onClick={() => setLand(one.country)}>{one.country ? <span data-no-translate>{one.country}</span> : "No place said yet"} <span data-no-translate>{one.count}</span></button>)}</div>
        <Drawing world={world} country={here} picked={her?.id} onPick={setPicked} />
      </>}
      {view === "house" && (states.length ? <TheHouse web={web} lands={states} country={[state, here, home].find((one) => states.includes(one)) || states[0]} onLand={setState} onPick={setPicked} /> : <p>{"A woman of yours in politics votes as you ask, and brings friends. Say here that one of them is, and where, and she can have a seat."}</p>)}
      {view === "list" && all > 0 && <Listed world={world} picked={her?.id} onPick={setPicked} />}
      {all > 0 && view !== "house" && <AtHome web={web} />}
      {view !== "house" && <Houses world={world} />}
    </div>
    {her && <WebWoman key={her.id} id={her.id} web={web} win={<WinHer her={her} date={date} />} onGone={() => setPicked("")} />}
  </section>;
}
