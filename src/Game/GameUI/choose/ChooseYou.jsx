/*! Open Historia — "Who are you?", before a life begins © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// The last step of New Game for one person (libraryBar.jsx): he stands there as he will look, and the player picks his face, his hair and its colour, and
// writes his name. The faces are a first choice of some; the full Editor has all of them, and everything else about him. Begin keeps him among the Editor's
// people under his name (runtime/chooseYou.js), and then the game is made.
// `life`: { sheet, date } of the scenario (lifeOf). `drafts`: what was picked so far, kept by New Game while an earlier step is open again.
import React from "react";
import { createPortal } from "react-dom";
import { useBackToClose } from "../../../runtime/backToClose.js";
import { COLOURS, dressedAs, FACES, figureChosen, FIRST, HAIRS, hisCards, keptFor, withFace } from "../../../runtime/chooseYou.js";
import { formatGameDateReadable } from "../../../runtime/gameDates.js";
import { madeLists, whileChoosing } from "../../../runtime/makerKeep.js";
import { reduceMotionEnabled } from "../../../runtime/mapSettings.js";
import { MAKER_BASE, sceneOpened } from "../makerReady.js";
import { roomsReady } from "../sceneRooms.js";
import { useEscape } from "../useEscape.js";
import "./choose.css";

const Editor = React.lazy(() => import("../sceneStage.jsx").then((all) => ({ default: all.SceneMakerWindow })));
const PICTURES = "/choose-you/", STREET = `${PICTURES}street.webp`;
const now = () => Date.now();
const TABS = [["face", "Face"], ["hair", "Hair"], ["name", "Name"]];
// Picture n of a sheet of small ones, four beside each other.
const tile = (sheet, n, rows) => ({ backgroundImage: `url("${PICTURES}${sheet}.webp")`, backgroundPosition: `${((n % 4) / 3) * 100}% ${(Math.floor(n / 4) / (rows - 1)) * 100}%`, backgroundSize: `400% ${rows * 100}%` });

// He himself, in 3D, before the street the page has behind it. Where 3D can't run the page is as it is without him, and its small pictures still show the choice.
function Him({ figure, behind }) {
  const box = React.useRef(null), stand = React.useRef(null), [state, setState] = React.useState("loading"), [there, setThere] = React.useState(false);
  React.useEffect(() => {
    let gone = false, watch = null, street = null; const shut = sceneOpened();
    (async () => {
      const { behindHim, layBehind, openStand } = await import("./stand.js"); [street] = await Promise.all([behindHim(STREET), roomsReady()]); if (gone) { street.dispose(); return; }
      const lay = () => layBehind(street, box.current.getBoundingClientRect(), behind.current.getBoundingClientRect()); lay();
      const made = await openStand(box.current, { base: MAKER_BASE, behind: street }); if (gone || !made) { made?.shut(); return; }
      stand.current = made; watch = new ResizeObserver(() => { lay(); if (made.shown) made.again(); }); watch.observe(box.current); setState("ready");
    })().catch((error) => { console.warn("He can't be shown in 3D here.", error); if (!gone) setState("none"); });
    return () => { gone = true; watch?.disconnect(); stand.current?.shut(); stand.current = null; street?.dispose(); shut(); };
  }, [behind]);
  const wanted = JSON.stringify(figure);
  React.useEffect(() => {
    const made = stand.current; if (state !== "ready" || !made) return undefined; let left = false;
    made.show(JSON.parse(wanted)).then((done) => { if (done) { made.shown = true; if (!left) setThere(true); } }).catch((error) => console.warn("That look can't be shown.", error));
    return () => { left = true; };
  }, [state, wanted]);
  return <div className="him" role="img" aria-label="You, as you look now" data-there={there || undefined}><div ref={box} />{state === "loading" || (state === "ready" && !there) ? <span role="status">Loading…</span> : null}</div>;
}

export default function ChooseYou({ life, drafts, onBack, onBegin }) {
  const [was] = React.useState(() => drafts.get("you") || { pick: FIRST, his: false, face: FACES.indexOf(FIRST), name: "", made: null, ids: [] });
  // `his`: he has chosen hair or a colour himself, which another face then leaves alone. `made`, `ids`: himself out of the full Editor, and his card there.
  const [pick, setPick] = React.useState(was.pick), [his, setHis] = React.useState(was.his), [face, setFace] = React.useState(was.face), [name, setName] = React.useState(was.name), [made, setMade] = React.useState(was.made), [ids, setIds] = React.useState(was.ids);
  const [tab, setTab] = React.useState("face"), [editing, setEditing] = React.useState(null), [busy, setBusy] = React.useState(false), [problem, setProblem] = React.useState("");
  const street = React.useRef(null), field = React.useRef(null), called = name.replace(/\s+/g, " ").trim(), still = reduceMotionEnabled();
  React.useEffect(() => { drafts.set("you", { pick, his, face, name, made, ids }); }, [drafts, pick, his, face, name, made, ids]);
  React.useEffect(() => whileChoosing(), []);
  const back = () => { if (!busy) onBack(); };
  useEscape(back); useBackToClose(true, () => { if (busy) return false; onBack(); return undefined; });
  const figure = figureChosen(pick, { sheet: life.sheet, made }), dressed = dressedAs(figure, life.sheet, made?.worn);

  const needsName = () => { if (called) return false; setTab("name"); setProblem("Write your name first."); setTimeout(() => field.current?.focus(), 0); return true; };
  const begin = async (event) => {
    event.preventDefault(); if (busy || needsName()) return; setBusy(true); setProblem("");
    try {
      const people = await madeLists.load("people");
      for (const { id, value } of keptFor({ made: people, name: called, figure, ids, at: now() })) await madeLists.keep("people", id, value);
    } catch (error) { console.warn("His look couldn't be kept.", error); setBusy(false); setProblem("Your look couldn't be saved, so the game hasn't started. Try again."); return; }
    onBegin(called);
  };
  // The full Editor opens on him as he is here. What he saves there under this name is him from then on.
  const openEditor = () => { if (busy || needsName()) return; setProblem(""); setEditing({ at: now(), here: { him: { name: called, npc: called, ...(ids[0] ? { id: ids[0] } : {}), ...dressed }, her: [{ away: true }] }, life: { world: { character: { ...life.sheet, name: called } }, date: life.date } }); };
  const closeEditor = () => {
    const own = hisCards(madeLists.now("people") || [], called).find((one) => ids.includes(one.id) || one.at >= editing.at); setEditing(null); if (!own) return;
    const { shape = {}, look = {}, worn = "" } = own.what; setMade({ shape, look, worn }); setIds([own.id]); setHis(true); setPick({ head: look.head, hair: look.hair, hairColour: look.hairColour });
    const at = FACES.findIndex((one) => one.head === look.head); if (at >= 0) setFace(at);
  };

  return createPortal(<div className="oh-choose" role="dialog" aria-modal="true" aria-label="Who are you?" data-tab={tab} data-still={still || undefined}>
    <img className="street" ref={street} src={STREET} alt="" />
    {editing ? null : <Him figure={dressed} behind={street} />}
    <form onSubmit={begin}>
      <div className="side one">
        <header><h1>Who are you?</h1><p>You can change how you look later, too.</p></header>
        <div className="tabs" role="group" aria-label="What to choose">{TABS.map(([key, label]) => <button key={key} type="button" aria-pressed={tab === key} onClick={() => setTab(key)}>{label}</button>)}</div>
        <section className="face"><h2>Face</h2>
          <div className="tiles">{FACES.map((one, n) => <button key={one.head} type="button" aria-label={`Face ${n + 1}`} aria-pressed={pick.head === one.head} style={tile("faces", n, 4)} onClick={() => { setPick(withFace(pick, one, his)); setFace(n); }} />)}</div>
        </section>
        <div className="editor"><button type="button" onClick={openEditor}>Open the full Editor</button><p>For eyes, skin, beard, body and clothes.</p></div>
      </div>
      <div className="side two">
        <section className="hair"><h2>Hair</h2>
          <div className="tiles">{HAIRS.map((one, n) => <button key={one.key} type="button" aria-label={one.label} title={one.label} aria-pressed={pick.hair === one.key} style={tile(`hair-${face}`, n, 3)} onClick={() => { setPick({ ...pick, hair: one.key }); setHis(true); }} />)}</div>
          <h2>Hair colour</h2>
          <div className="colours">{COLOURS.map((one) => <button key={one.key} type="button" aria-label={one.label} title={one.label} aria-pressed={pick.hairColour === one.key} style={{ background: one.hex }} onClick={() => { setPick({ ...pick, hairColour: one.key }); setHis(true); }} />)}</div>
        </section>
        <section className="name"><h2><label htmlFor="oh-choose-name">Name</label></h2>
          <input id="oh-choose-name" ref={field} value={name} autoComplete="off" placeholder="Your name, e.g. Alex Carter" onChange={(event) => { setName(event.target.value); setProblem(""); }} />
        </section>
        <div className="begin">{problem ? <p role="alert">{problem}</p> : null}<button type="submit" disabled={busy}>{busy ? "Creating…" : "Begin"}</button><p className="when">{formatGameDateReadable(life.date)}</p></div>
      </div>
    </form>
    <button type="button" className="back" onClick={back} disabled={busy}>Back</button>
    {editing ? <React.Suspense fallback={null}><Editor you={called} only="people" here={editing.here} life={editing.life} checked={[called]} onClose={closeEditor} /></React.Suspense> : null}
  </div>, document.body);
}
