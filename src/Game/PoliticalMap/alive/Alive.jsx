/*! Open Historia — his people, his things and what happens, over the flat map © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// "Right how do we make the flat map fun?", "need some additons like being able to see your businesses and other stuff too" (HazePURPLEx, 2027-01-02; docs/integration/living-map). The faces and what moves are on a canvas
// (layer.js); here are the boxes a press on one opens, and "On the map", where each kind is hidden or looked up. It changes nothing in the world but where he goes ("Go there"), and tells the AI nothing.
import React, { useCallback, useEffect, useImperativeHandle, useLayoutEffect, useMemo, useRef, useState, useSyncExternalStore } from "react";
import { MAP_SETTING_KEYS, reduceMotionEnabled, setMapSettingValue, useMapSettingValue } from "../../../runtime/mapSettings.js";
import { formatGameDateReadable } from "../../../runtime/gameDates.js";
import { ownFaceOf, photoOf, watchPhotos } from "../../../runtime/personPhotos.js";
import { polityDisplayName } from "../../../runtime/polityNames.js";
import { GetOnEarth } from "../../Getting/GetOnEarth.jsx";
import { OwnFaceOr, PhotoOr } from "../../GameUI/people/FacePhoto.jsx";
import { openPeople, openPersonPage, openTextsWith } from "../../GameUI/personOpen.js";
import { draftAction } from "../../GameUI/plan/plan.js";
import { openPower } from "../../GameUI/power/openPower.js";
import { goTo } from "../../GameUI/window/trail.js";
import { goOn, holdTime } from "../../Live/clock.js";
import { heldNow, liveSpeed, onLive } from "../../Live/liveClock.js";
import { LIFE_ICONS } from "../../Map/lifeIcons.js";
import { HereBox } from "../LifeHere.jsx";
import { lookOf } from "../lifeMarks.js";
import { KINDS, WORLD_KINDS, groupOf, hiddenFrom, withHidden } from "./kinds.js";
import { createAlive } from "./layer.js";
import { FACE_COLOURS } from "./people.js";

const first = (name) => String(name).trim().split(/\s+/)[0], letters = (name) => String(name).trim().split(/\s+/).map((word) => [...word][0]).filter((_, at, all) => !at || at === all.length - 1).join("").toUpperCase();
// Whether the days go by on the screen, in Play or in Fast.
const goesNow = () => ["play", "fast"].includes(liveSpeed()) && !heldNow();
export const useDaysGo = () => useSyncExternalStore(onLive, goesNow, goesNow);
export const useHidden = () => { const kept = useMapSettingValue(MAP_SETTING_KEYS.hiddenOnMap, ""); return useMemo(() => hiddenFrom(kept), [kept]); };
const faceFor = (name, kind) => (kind === "you" ? ownFaceOf(name) : photoOf(name));

const Face = ({ one }) => <i style={{ borderColor: FACE_COLOURS[one.kind] }}>{one.kind === "you" ? <OwnFaceOr name={one.name}>{letters(one.name)}</OwnFaceOr> : <PhotoOr name={one.name}>{letters(one.name)}</PhotoOr>}</i>;
const Thing = ({ one }) => { const look = lookOf(one); return <i style={{ borderColor: LIFE_ICONS[look].colour }}><svg aria-hidden="true" viewBox="0 0 24 24" width="17" height="17" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">{LIFE_ICONS[look].paths.map((path) => <path key={path} d={path} />)}</svg></i>; };
const Row = ({ one, says = "", face = false, onPress }) => <button type="button" onClick={onPress}>{face ? <Face one={one} /> : <Thing one={one} />}<span>{one.kind === "you" ? <b>You</b> : <b data-no-translate>{one.name}{one.count > 1 && ` ×${one.count.toLocaleString("en-GB")}`}</b>}{says && <small data-no-translate>{says}</small>}</span></button>;
const saysOf = (one) => [one.tie || one.detail, one.where].filter((said, at, all) => said && all.indexOf(said) === at).join(", ");

// Somebody, where they are. `get`: what GetOnEarth is given to say when he would be there.
function Person({ one, texting, shared, onClose }) {
  const text = (call) => { onClose(); openTextsWith({ name: one.name, role: one.tie, call }); }, here = one.kind === "you";
  return <div className="oh-area oh-alive-card">
    <div className="oh-alive-who"><Face one={one} /><div>{here ? <b>You</b> : <b data-no-translate>{one.name}</b>}{one.tie && <p data-no-translate>{one.tie}</p>}{one.where && <p data-no-translate>{one.where}</p>}</div></div>
    {!here && <div className="oh-person-press">
      {texting && !shared.locked && <><button type="button" data-strong="" onClick={() => text(true)}>Ring</button><button type="button" onClick={() => text(false)}>Text</button></>}
      {one.kind === "enemy" && <button type="button" onClick={() => { onClose(); draftAction(`I cause trouble for ${one.name}: `); }}>Cause trouble</button>}
      <button type="button" onClick={() => { onClose(); openPersonPage(one.name); }}>Open their page</button>
    </div>}
    {!here && one.where && !shared.locked && <GetOnEarth towns={[{ name: one.where, far: 0 }]} {...shared} />}
  </div>;
}
// Why he is shown it.
const Why = ({ tag: { about, in: country } }) => <p className="oh-alive-why">{about.kind === "you" ? (country ? <><span>You are in</span> <span data-no-translate>{polityDisplayName(country)}</span></> : <span>You are here</span>)
  : <><span data-no-translate>{about.name}</span> {country ? <><span>is in</span> <span data-no-translate>{polityDisplayName(country)}</span></> : <span>is here</span>}</>}</p>;
function Happening({ tag, texting, shared, onWar, onLeave, onClose }) {
  const { event, war, about } = tag, who = !about || groupOf(about.kind) || about.kind === "robot" ? null : about, close = (then) => () => { onClose(); then(); };
  return <div className="oh-area oh-alive-card">
    <b data-no-translate>{tag.title}</b>
    <p>{event && <span data-no-translate>{formatGameDateReadable(event.date, "D MMMM YYYY")}{tag.place && `, ${tag.place}`}</span>}{war && <span data-no-translate>{war.leads.map(polityDisplayName).join(" – ")}</span>}</p>
    {tag.text && <p className="oh-alive-text" data-no-translate>{tag.text}</p>}
    {about && <Why tag={tag} />}
    <div className="oh-person-press">
      <button type="button" data-strong="" onClick={close(() => draftAction(war ? `I get involved in the war, ${tag.title}: ` : `I get involved in "${tag.title}"${tag.place ? ` in ${tag.place}` : ""}: `))}>Get involved</button>
      {who && who.kind !== "you" && texting && !shared.locked && <button type="button" onClick={close(() => openTextsWith({ name: who.name, role: who.tie, call: true }))}><span>Ring</span> <span data-no-translate>{first(who.name)}</span></button>}
      {event && !event.unsaved && <button type="button" onClick={close(() => goTo({ screen: "events", event: event.id }))}>Read it in Events</button>}
      {war && <><button type="button" onClick={close(() => onWar(war))}>Show the war</button><button type="button" onClick={close(() => openPower({ tab: "wars" }))}>Your part in it</button></>}
      <button type="button" onClick={close(() => onLeave(tag.id))}>Leave it</button>
    </div>
    {tag.town && !shared.locked && <GetOnEarth towns={[{ name: tag.place, far: 0 }]} {...shared} />}
  </div>;
}

// "On the map": each kind with a tick to show or hide it, and the list of it, to be taken to one.
function OnTheMap({ at, hidden, faces, lost, things, kept, onShow, onClose }) {
  const [open, setOpen] = useState(""), toggle = (key) => setMapSettingValue(MAP_SETTING_KEYS.hiddenOnMap, withHidden(kept, key));
  const groups = KINDS.map((kind) => ({ ...kind, rows: kind.key === "people" ? [...faces, ...things.filter((one) => groupOf(one.kind) === "people")] : things.filter((one) => groupOf(one.kind) === kind.key) })).filter(({ key, rows }) => rows.length || (key === "people" && lost.length));
  const Tick = ({ name, of }) => <label className="oh-alive-tick"><input type="checkbox" checked={!hidden.has(of)} onChange={() => toggle(of)} /><span>{name}</span></label>;
  return <HereBox at={at} label="What the map shows" className="oh-flat-life oh-alive-list" onClose={onClose}>
    {groups.map(({ key, name, rows }) => <section key={key}>
      <div className="oh-alive-kind"><Tick name={name} of={key} /><button type="button" className="oh-alive-open" aria-expanded={open === key} aria-label={open === key ? "Close the list" : "Open the list"} onClick={() => setOpen(open === key ? "" : key)}><b data-no-translate>{rows.length}</b><span aria-hidden="true">{open === key ? "▴" : "▾"}</span></button></div>
      {open === key && rows.map((one, n) => <Row key={`${one.kind}:${one.id}:${n}`} one={one} face={Boolean(FACE_COLOURS[one.kind]) && one.look !== "supplier"} says={saysOf(one)} onPress={() => { onClose(); onShow(one); }} />)}
      {open === key && key === "people" && lost.length > 0 && <><h4>Not on the map</h4>{lost.map((one) => <Row key={`lost:${one.id || one.name}`} one={one} face says={one.tie} onPress={() => { onClose(); if (one.id) openPersonPage(one.name); else openPeople({ add: true, name: one.name }); }} />)}<p>Say where somebody is on their page, and their face is on the map.</p></>}
    </section>)}
    <section>{WORLD_KINDS.map(({ key, name }) => <div className="oh-alive-kind" key={key}><Tick name={name} of={key} /></div>)}</section>
  </HereBox>;
}

// `hand`: what the map asks of it: { draw, moved, under, point, press }. `shown`: whether the faces and the rest are on the map now; `things`: what the map draws of his itself (lifeMarks.js); `tags`: happens.js tagsOf; `list`: where "On the map" was pressed, or null.
export function Alive({ hand, view, shown, date, faces, lost, things, tags, texting, list, onList, onShow, onWar, onLeave, shared }) {
  const canvas = useRef(null), layer = useRef(null), now = useRef(null), [asked, setBox] = useState(null), box = shown ? asked : null, hidden = useHidden(), kept = useMapSettingValue(MAP_SETTING_KEYS.hiddenOnMap, ""), goes = useDaysGo();
  const showFaces = shown && !hidden.has("people"), showTags = shown && !hidden.has("happens");
  useLayoutEffect(() => { layer.current = createAlive(canvas.current, { view, photo: faceFor, still: reduceMotionEnabled }); const off = watchPhotos(() => layer.current?.draw()); return () => { off(); layer.current.destroy(); layer.current = null; }; }, [view]);
  const lit = box?.tag || (box?.rows?.length === 1 ? box.rows[0].id : "");
  useLayoutEffect(() => { layer.current.show({ on: shown, faces: showFaces ? faces : [], things: things.filter((one) => !hidden.has(groupOf(one.kind))), tags: showTags ? tags : [], moves: !hidden.has("moves"), lit, date }); }, [shown, showFaces, showTags, faces, things, tags, hidden, lit, date, view]);
  useLayoutEffect(() => { layer.current.run(goes); }, [goes, view]);
  useLayoutEffect(() => { now.current = { shown }; });
  useImperativeHandle(hand, () => ({
    draw: () => layer.current?.draw(),
    moved: () => { layer.current?.draw(); setBox(null); },
    under: (at, finger) => (now.current.shown ? layer.current?.under(at, finger) || null : null),
    point: (at) => (now.current.shown ? Boolean(layer.current?.point(at)) : false),
    press: (what) => setBox(what),
  }), []);
  // (Time waits while he reads and decides.)
  const waits = Boolean(box);
  useEffect(() => { if (!waits) return undefined; holdTime(); return goOn; }, [waits]);
  const close = useCallback(() => setBox(null), []), tag = box?.tag ? tags.find(({ id }) => id === box.tag) : null;
  return <>
    <canvas ref={canvas} className="oh-flat-sky" aria-hidden="true" />
    {list && <OnTheMap at={list} hidden={hidden} kept={kept} faces={faces} lost={lost} things={things} onShow={onShow} onClose={onList} />}
    {box?.rows && <HereBox key={box.rows.map(({ id }) => id).join()} at={box.at} label={box.rows.length > 1 ? "Who is here" : box.rows[0].name} className={box.rows.length > 1 ? "oh-flat-life" : ""} onClose={close}>
      {box.rows.length > 1 ? box.rows.map((one) => <Row key={one.id} one={one} face says={saysOf(one)} onPress={() => setBox({ rows: [one], at: box.at })} />) : <Person one={box.rows[0]} texting={texting} shared={shared} onClose={close} />}
    </HereBox>}
    {tag && <HereBox key={tag.id} at={box.at} label={tag.title} onClose={close}><Happening tag={tag} texting={texting} shared={shared} onWar={onWar} onLeave={onLeave} onClose={close} /></HereBox>}
  </>;
}
