/*! Open Historia — an evening with somebody © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// The two of them in a room, and under it what they say (Space/talk/TalkPanel.jsx) and what there is to do. Sitting down, a dance, a hug and a kiss are the
// game's own and cost nothing; only what he says goes to the AI, as in a talk on a walk. "Go to my place" opens the page for that as it is (sceneOpen.js).
//   <Evening name along role drawn at place label plan form there here meets onHome onClose />
// `drawn`: "her" or "him", "" where nothing says so: then it is asked first, once, and kept on their card; `here`: more of where it is for what they are told ({ colony, lives, aboard }); `meets(world, when)`: the world once he has spoken to them;
// `label`: the place as he reads it. At "park" there is no picture: he is on a walk, and they stand before him.
import React, { useEffect, useMemo, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { looksHere } from "../../../runtime/figureMatch.js";
import { mutateWorldState } from "../../../runtime/gameState.js";
import { trulyLives } from "../../../runtime/inPower/leaders.js";
import { withDrawn } from "../../../runtime/lookAlone.js";
import { useMade } from "../../../runtime/makerKeep.js";
import { withRecordChange } from "../../../runtime/recordChanges.js";
import { withSaidAge } from "../../../runtime/saidAge.js";
import { looksOf, ownLook } from "../../../runtime/sceneMoves.js";
import { askedFor, goesHome, hourOf, mayMeet, roomOf, spotOf, stepsFor, townOf, withDateDone } from "../../../runtime/talk/evening.js";
import { useRuntimeState } from "../../../runtime/useRuntimeState.js";
import { newcomer } from "../../../SceneMaker/js/people/newcomer.js";
import { goOn, holdTime, timeNow } from "../../Live/clock.js";
import { HeIsAway } from "../../Space/HeIsAway.jsx";
import { meeting } from "../../Space/talk/inGame.js";
import { TalkPanel } from "../../Space/talk/TalkPanel.jsx";
import { SceneStage } from "../sceneStage.jsx";
import { askForScene } from "../sceneOpen.js";
import { useEscape } from "../useEscape.js";
import { eveningMove } from "./eveningMoves.js";
import "./evening.css";

const LABEL = { sit: "Sit down together", dance: "Dance", hug: "Hug", kiss: "Kiss" };
const same = (world) => world, NOTHING = {}, NOBODY = [];

function Age({ name, date, round, player }) {
  const [age, setAge] = useState(""), [problem, setProblem] = useState("");
  const keep = async () => { try { await mutateWorldState((world) => withRecordChange(world, withSaidAge(world, name, age, date), { source: `Evening with ${name}`, date, round, player })); } catch (error) { setProblem(String(error?.message || error)); } };
  return <form onSubmit={(event) => { event.preventDefault(); if (Number(age) > 0) void keep(); }}><label>How old are they? <input type="number" min="1" value={age} onChange={(event) => setAge(event.target.value)} /></label><button type="submit" disabled={!(Number(age) > 0)}>Keep it</button>{problem && <p role="alert">{problem}</p>}</form>;
}

export function Evening({ name, role = "", drawn: known = "her", at: from = "bar", place = "", label = "", along = NOBODY, plan = "", form = "", there = false, here = NOTHING, meets = same, onHome, onClose }) {
  const world = useRuntimeState("world", (value) => value), game = useRuntimeState("game", (value) => value), made = useMade("people"), date = String(game?.gameDate || "").slice(0, 10), player = game?.country || "", round = Number(game?.round) || 0;
  const [at, setAt] = useState(from), [doing, setDoing] = useState("stand"), [news, setNews] = useState(null), [begun, setBegun] = useState(false), [problem, setProblem] = useState(""), [said, setSaid] = useState(""), drawn = known || said;
  const town = place || (world && date ? townOf(world, date) : ""), spot = spotOf(at, doing), real = Boolean(world) && Boolean(trulyLives(world, name)), room = roomOf(at);
  const may = useMemo(() => (world && date ? mayMeet(world, name, date, { there }) : null), [world, name, date, there]);
  const now = useRef(null); useEffect(() => { now.current = { ...here, place: town, spot: { at: spot } }; });
  const talk = useMemo(() => meeting({ person: { author: name, role }, meets, here: () => ({ ...now.current, hour: hourOf(timeNow().hour) }) }), [name, role, meets]);
  useEffect(() => { holdTime(); document.body.dataset.talking = ""; return () => { delete document.body.dataset.talking; goOn(); }; }, []);
  const people = useMemo(() => {
    if (!world || real || !drawn) return null; const ages = looksHere(world, player, date), him = ownLook(made, player, ages);
    return { him, other: drawn === "her" ? looksOf(made, [name], null, ages)[0] : ages.born(made, "him", name) || newcomer("him", name, { age: ages(name), from: ages.from(name) }) };
  }, [world, made, player, date, name, drawn, real]);
  const looks = JSON.stringify(people), move = useMemo(() => (people && room ? eveningMove({ doing, room, drawn, ...JSON.parse(looks) }) : null), [doing, room?.place, drawn, looks]); // eslint-disable-line react-hooks/exhaustive-deps -- the looks are compared by what is in them
  const leave = async () => {
    if (plan && begun) { try { await mutateWorldState((was) => { const next = withDateDone(was, plan); return next === was ? null : withRecordChange(was, next, { source: `Evening with ${name}`, date, round, player }); }); } catch (error) { setProblem(String(error?.message || error)); return; } }
    onClose();
  };
  useEscape(() => void leave());
  if (!world || !may) return null;
  const step = (key) => {
    if (doing === key) return;
    const back = askedFor(key, world, name); setNews({ text: back.says }); if (!back.yes) return;
    setBegun(true); setDoing(key); if (at === "park") setAt("bar");
  };
  const asked = async (who) => { setSaid(who); try { await mutateWorldState((was) => { const next = withDrawn(was, name, who); return next === was ? null : withRecordChange(was, next, { source: `Evening with ${name}`, date, round, player }); }); } catch (error) { setProblem(String(error?.message || error)); } };
  const home = () => { (onHome || onClose)(); askForScene({ with: [name, ...along], place: "", plan, ...(form ? { form } : {}) }); };
  const where = { home: "Your home", bar: "The bar", park: "The park", mess: "The mess" }[at];
  return createPortal(<section className="oh-evening" data-walk={room ? undefined : ""} role="dialog" aria-modal="true" aria-label={`Evening with ${name}`}>
    {room && may.ok && drawn && <SceneStage dark key={room.place} move={move} shown={!real} place={room.place} />}
    {!may.ok ? <div className="oh-evening-no"><h2 data-no-translate="">{name}</h2>
      {may.away ? <HeIsAway date={date} who={name} round={round} player={player} /> : may.needsAge.length ? <Age {...{ name, date, round, player }} /> : <p>{may.problem}</p>}
      <button type="button" onClick={onClose}>Close</button></div>
      : !drawn ? <div className="oh-evening-no"><h2 data-no-translate="">{name}</h2><p>{`Is ${name} a woman or a man?`}</p>
        <div className="oh-evening-do"><button type="button" onClick={() => void asked("her")}>A woman</button><button type="button" onClick={() => void asked("him")}>A man</button><button type="button" onClick={onClose}>Cancel</button></div></div>
      : <TalkPanel name={name} who={<>Evening · {label && at === from ? <span data-no-translate="">{label}</span> : where}</>} said={[]} news={news} speak={async (text) => { const back = await talk.speak(text); setBegun(true); return back; }} buy={null} leave="Say goodnight" onClose={() => void leave()}>
        {problem && <p role="alert">{problem}</p>}
        <div className="oh-evening-do">
          {stepsFor(world, name, { date, at, drawn }).map((key) => <button type="button" key={key} aria-pressed={doing === key} onClick={() => step(key)}>{LABEL[key]}</button>)}
          {drawn === "her" && goesHome(world, name) && <button type="button" data-home="" onClick={home}>Go to my place</button>}
        </div>
      </TalkPanel>}
  </section>, document.body);
}
