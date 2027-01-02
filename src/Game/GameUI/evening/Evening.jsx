/*! Open Historia — an evening with somebody © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// Whoever he is with, as he sees them, and over it what they say and do (WithThem.jsx). What he says or does goes to the AI as a text of his does, one request each.
// Sitting down, a dance, a hug and a kiss are the game's own (runtime/talk/evening.js says whether they want to); of those only a hug is answered as well.
// "Go to my place" opens the page for that as it is (sceneOpen.js).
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
import { MAP_SETTING_KEYS, reduceMotionEnabled, setMapSetting, useMapSettingDefaultOn } from "../../../runtime/mapSettings.js";
import { withRecordChange } from "../../../runtime/recordChanges.js";
import { withSaidAge } from "../../../runtime/saidAge.js";
import { withDrink } from "../../../runtime/townPlaces.js";
import { looksOf, ownLook } from "../../../runtime/sceneMoves.js";
import { askedFor, goesHome, hourOf, mayMeet, roomOf, spotOf, stepsFor, townOf, withDateDone } from "../../../runtime/talk/evening.js";
import { useRuntimeState } from "../../../runtime/useRuntimeState.js";
import { newcomer } from "../../../SceneMaker/js/people/newcomer.js";
import { goOn, holdTime, timeNow } from "../../Live/clock.js";
import { HeIsAway } from "../../Space/HeIsAway.jsx";
import { PhotoOr } from "../people/FacePhoto.jsx";
import { meeting } from "../../Space/talk/inGame.js";
import { SceneStage } from "../sceneStage.jsx";
import { askForScene } from "../sceneOpen.js";
import { initials } from "../rostraParts.jsx";
import { useEscape } from "../useEscape.js";
import { eveningMove, throughHisEyes } from "./eveningMoves.js";
import { WithThem } from "./WithThem.jsx";
import "./evening.css";

const LABEL = { sit: "Sit down together", dance: "Dance", hug: "Hug", kiss: "Kiss" };
// The name of a place where nobody gave one. What the picture shows of the two of them: for all else it is through his own eyes.
const PLACES = { home: "Your home", bar: "The bar", pub: "The pub", park: "The park", mess: "The mess", gym: "The gym", shop: "The shop", work: "Your work", street: "The street" }, BOTH = new Set(["dance", "hug", "kiss"]);
// How long their mouth moves with what they have said (ms): about as long as it takes to say it.
const SPEAKS = (text) => Math.min(7000, 900 + text.length * 55);
const same = (world) => world, NOTHING = {}, NOBODY = [];

function Age({ name, date, round, player }) {
  const [age, setAge] = useState(""), [problem, setProblem] = useState("");
  const keep = async () => { try { await mutateWorldState((world) => withRecordChange(world, withSaidAge(world, name, age, date), { source: `Evening with ${name}`, date, round, player })); } catch (error) { setProblem(String(error?.message || error)); } };
  return <form onSubmit={(event) => { event.preventDefault(); if (Number(age) > 0) void keep(); }}><label>How old are they? <input type="number" min="1" value={age} onChange={(event) => setAge(event.target.value)} /></label><button type="submit" disabled={!(Number(age) > 0)}>Keep it</button>{problem && <p role="alert">{problem}</p>}</form>;
}

export function Evening({ name, role = "", drawn: known = "her", at: from = "bar", place = "", label = "", along = NOBODY, plan = "", form = "", there = false, here = NOTHING, meets = same, onHome, onClose }) {
  const world = useRuntimeState("world", (value) => value), game = useRuntimeState("game", (value) => value), made = useMade("people"), date = String(game?.gameDate || "").slice(0, 10), player = game?.country || "", round = Number(game?.round) || 0;
  const [at, setAt] = useState(from), [doing, setDoing] = useState(from === "pub" ? "sit" : "stand"), [face, setFace] = useState(""), [talks, setTalks] = useState(0), [under, setUnder] = useState(0), [begun, setBegun] = useState(false), [problem, setProblem] = useState(""), [said, setSaid] = useState(""), [picture, setPicture] = useState("loading"), in3d = useMapSettingDefaultOn(MAP_SETTING_KEYS.talkPicture), drawn = known || said;
  const town = place || (world && date ? townOf(world, date) : ""), spot = spotOf(at, doing), real = Boolean(world) && Boolean(trulyLives(world, name)), room = roomOf(at);
  const may = useMemo(() => (world && date ? mayMeet(world, name, date, { there }) : null), [world, name, date, there]);
  const now = useRef(null); useEffect(() => { now.current = { ...here, at, place: town, spot: { at: spot } }; });
  useEffect(() => { if (!talks) return undefined; const quiet = setTimeout(() => setTalks(0), talks); return () => clearTimeout(quiet); }, [talks]);
  const talk = useMemo(() => meeting({ person: { author: name, role }, meets, here: () => ({ ...now.current, does: true, hour: hourOf(timeNow().hour, now.current.at) }) }), [name, role, meets]);
  useEffect(() => { holdTime(); document.body.dataset.talking = ""; return () => { delete document.body.dataset.talking; goOn(); }; }, []);
  const people = useMemo(() => {
    if (!world || real || !drawn) return null; const ages = looksHere(world, player, date), him = ownLook(made, player, ages);
    return { him, other: drawn === "her" ? looksOf(made, [name], null, ages)[0] : ages.born(made, "him", name) || newcomer("him", name, { age: ages(name), from: ages.from(name) }) };
  }, [world, made, player, date, name, drawn, real]);
  const looks = JSON.stringify(people), speaking = talks > 0, move = useMemo(() => (people && room ? (BOTH.has(doing) ? eveningMove({ doing, room, drawn, still: reduceMotionEnabled(), ...JSON.parse(looks) }) : throughHisEyes({ doing, room, drawn, face, talks: speaking, ...JSON.parse(looks) })) : null), [doing, room?.place, drawn, looks, face, speaking]); // eslint-disable-line react-hooks/exhaustive-deps -- the looks are compared by what is in them
  const leave = async () => {
    if (plan && begun) { try { await mutateWorldState((was) => { const next = withDateDone(was, plan); return next === was ? null : withRecordChange(was, next, { source: `Evening with ${name}`, date, round, player }); }); } catch (error) { setProblem(String(error?.message || error)); return; } }
    onClose();
  };
  if (!world || !may) return null;
  const step = (key) => {
    const back = askedFor(key, world, name); if (!back.yes) return back;
    setBegun(true); setDoing(key); if (at === "park") setAt("bar"); return back;
  };
  // (A hug is over with the next thing he says or does, and he sees them again.)
  const speak = async (text, done) => { if (["hug", "kiss"].includes(doing) && !(done && text === LABEL.hug)) setDoing("stand"); const back = await talk.speak(text, { done }); setBegun(true); setFace(back.face || ""); setTalks(back.reply ? SPEAKS(back.reply) : 0); return back; };
  const buyRound = () => talk.change((was, when) => { const paid = withDrink(was, when.player, town, { date: when.date, round: true }); return paid.problem ? paid : paid.world; });
  const asked = async (who) => { setSaid(who); try { await mutateWorldState((was) => { const next = withDrawn(was, name, who); return next === was ? null : withRecordChange(was, next, { source: `Evening with ${name}`, date, round, player }); }); } catch (error) { setProblem(String(error?.message || error)); } };
  const home = () => { (onHome || onClose)(); askForScene({ with: [name, ...along], place: "", plan, ...(form ? { form } : {}) }); };
  return createPortal(<section className="oh-evening" data-walk={room ? undefined : ""} role="dialog" aria-modal="true" aria-label={`With ${name}`}>
    {/* Their face, at once: he talks from the first moment. The picture comes over it when it is there, if he wants one (the button at the top, and Settings). */}
    {room && may.ok && drawn && <div className="oh-evening-face" style={{ bottom: under }}><span aria-hidden="true"><PhotoOr name={name}><i data-no-translate="">{initials(name)}</i></PhotoOr></span>{in3d && picture === "loading" && <p>The 3D picture is on its way. You can talk already.</p>}{in3d && picture === "none" && <p>The 3D picture can't be shown here.</p>}</div>}
    {room && may.ok && drawn && in3d && <SceneStage dark key={room.place} move={move} shown={!real} place={room.place} under={under} onState={setPicture} />}
    {!may.ok ? <div className="oh-evening-no"><h2 data-no-translate="">{name}</h2>
      {may.away ? <HeIsAway date={date} who={name} round={round} player={player} /> : may.needsAge.length ? <Age {...{ name, date, round, player }} /> : <p>{may.problem}</p>}
      <button type="button" onClick={onClose}>Close</button></div>
      : !drawn ? <div className="oh-evening-no"><h2 data-no-translate="">{name}</h2><p>{`Is ${name} a woman or a man?`}</p>
        <div className="oh-evening-do"><button type="button" onClick={() => void asked("her")}>A woman</button><button type="button" onClick={() => void asked("him")}>A man</button><button type="button" onClick={onClose}>Cancel</button></div></div>
      : <WithThem {...{ name, role, drawn, world, date, player, doing }} town={town} place={label && at === from ? label : ""} at={PLACES[at]} spot={at} steps={stepsFor(world, name, { date, at, drawn }).map((key) => ({ key, text: LABEL[key] }))} step={step} speak={speak} round={buyRound} picture={room ? { on: in3d, turn: () => setMapSetting(MAP_SETTING_KEYS.talkPicture, !in3d) } : null} onUnder={setUnder} problem={problem} onLeave={() => void leave()} home={drawn === "her" && goesHome(world, name) ? home : null} />}
  </section>, document.body);
}
