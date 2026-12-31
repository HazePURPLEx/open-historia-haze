/*! Open Historia — on foot in a city: what is on the screen, and what he does at its places © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// Keys, the mouse, the map in the corner and the large one, and a panel for each kind of place. The city itself is cityWalk.js. What he buys goes into the save by the game's own rules
// (runtime/space/age/cityGoods.js, the market, the job board, crews); walking, riding and teleporting cost nothing and pass no time. Nothing here asks an AI.
import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { armsSoldBy, heardAt, menuOf, ownsArm, priceHere, withCityArm, withMeal } from "../../../../runtime/space/age/cityGoods.js";
import { spaceHolds } from "../../../../runtime/space/age/credits.js";
import { creditsWhole } from "../../../../runtime/space/coins.js";
import { ForHire } from "../../aboard/Crew.jsx";
import { armsWithHim } from "../../../../runtime/carriedArms.js";
import { withItemState } from "../../../../runtime/belongings.js";
import { normalizeCharacter, purseOf } from "../../../../runtime/character.js";
import { withOwnChange } from "../../../../runtime/ownChange.js";
import { cityRules, withCrime } from "../../../../runtime/space/age/crimes.js";
import { ThingsOver } from "../../walk/things/ThingsOver.jsx";
import { createLaw } from "../law/law.js";
import { drawLaw, inHand, LawEnd, lawNow, LawScreen } from "../law/LawScreen.jsx";
import { beam } from "../../beam/beam.js";
import { JobBoard } from "../../JobBoard.jsx";
import { Trade } from "../../stations/Trade.jsx";
import { createCityWalk } from "./cityWalk.js";
import { drawSign, KINDS } from "./kinds.js";
import { paintCity } from "./map.js";
import { hoursSaid } from "./places.js";
import "./cityWalk.css";

const KEYS = { KeyW: "ahead", ArrowUp: "ahead", KeyS: "back", ArrowDown: "back", KeyA: "left", ArrowLeft: "left", KeyD: "right", ArrowRight: "right", ShiftLeft: "fast", ShiftRight: "fast", Space: "jump" }, DARK = 240;
const wait = (ms) => new Promise((go) => { window.setTimeout(go, ms); }), price = (sum) => (sum ? creditsWhole(sum) : "Free"), far = (m) => (m >= 1000 ? `${(m / 1000).toFixed(1)} km` : `${Math.round(m / 5) * 5} m`), secs = (s) => `${Math.max(1, Math.ceil(s))} s`;
/** A place's sign, as on the map. */
function Sign({ kind, size = 30 }) { const ref = useRef(null); useEffect(() => { const c = ref.current.getContext("2d"), k = 3; ref.current.width = ref.current.height = size * k; c.setTransform(k, 0, 0, k, 0, 0); c.beginPath(); c.arc(size / 2, size / 2, size / 2 - 0.5, 0, 7); c.fillStyle = KINDS[kind].tint; c.fill(); drawSign(c, kind, size / 2, size / 2, size * 0.32, "#06222a"); }, [kind, size]); return <canvas ref={ref} className="oh-city-sign" style={{ width: size, height: size }} aria-hidden="true" />; }

function Panel({ title, keeper, line, onClose, wide, children }) {
  const box = useRef(null); useEffect(() => { box.current?.focus(); }, []);
  return <section className="oh-win oh-space oh-station-panel oh-city-panel" data-wide={wide || undefined} role="dialog" aria-modal="true" aria-label={title}><aside ref={box} tabIndex={-1}>
    <header><h2 data-no-translate="">{title}</h2><button type="button" className="oh-win-quiet" onClick={onClose}>Walk on <kbd>Esc</kbd></button></header>
    {keeper && <p className="oh-station-keeper"><b data-no-translate="">{keeper.name}</b> {line}</p>}{children}
  </aside></section>;
}
const Wrong = ({ said }) => (said.error ? <p role="alert" className="oh-space-no">{said.error}</p> : null);

/** The weapons of a people. The one he looks at hangs over the counter meanwhile. */
function Arms({ one, world, player, when, said, onShow, onHold }) {
  const all = armsSoldBy(one.who).map((row) => ({ ...row, price: priceHere(world, one.who, row, when.date) })), [on, setOn] = useState(all[0].id), row = all.find(({ id }) => id === on), has = ownsArm(world, player, row), money = (spaceHolds(world, player) ?? Infinity); useEffect(() => { onShow(row.look); }, [row.look, onShow]); useEffect(() => () => onShow(""), [onShow]);
  return <><div className="oh-city-rows" role="listbox" aria-label="Weapons">{all.map((each) => <button type="button" role="option" key={each.id} aria-selected={each.id === on} onClick={() => { said.clear(); setOn(each.id); }}><b>{each.name}</b><span>{creditsWhole(each.price)}</span></button>)}</div>
    <article className="oh-city-deal"><h3>{row.name}</h3><p>{row.says}</p>{has > 0 && <p><b>{has === 1 ? "You own one." : `You own ${has}.`}</b></p>}{has > 0 && onHold && <button type="button" className="oh-space-go oh-city-hold" disabled={said.busy} onClick={() => onHold(row)}>Take it in your hand</button>}
      <button type="button" className="oh-space-go" disabled={said.busy || money < row.price} onClick={() => void said.write((was) => withCityArm(was, player, { who: one.who, id: row.id }, when))}>Buy it, {creditsWhole(row.price)}</button>{money < row.price && <p>You have {creditsWhole(money)}.</p>}<Wrong said={said} /></article></>;
}
/** Something to eat or drink; with the first of it he hears what they say at the next table. */
function Menu({ one, world, player, when, said, station, crew = false }) {
  const all = menuOf(one.who, one.menu || null).map((row) => ({ ...row, price: priceHere(world, one.who, row, when.date) })), heard = useMemo(() => heardAt(world, station.id, when.date), [world, station.id, when.date]), [had, setHad] = useState([]), money = (spaceHolds(world, player) ?? Infinity), take = (row) => said.write((was) => { const got = withMeal(was, player, { who: one.who, id: row.id }, when); if (!got.problem) setHad((list) => [...list, row]); return got; });
  return <><ul className="oh-station-goods oh-city-menu">{all.map((row) => <li key={row.id}><b>{row.name}</b><span>{row.says}</span><em>{price(row.price)}</em><button type="button" disabled={said.busy || money < row.price} onClick={() => void take(row)}>{row.drink || !row.price ? "Drink it" : "Eat it"}</button></li>)}</ul><Wrong said={said} />
    {had.length > 0 && <article className="oh-city-heard" aria-live="polite"><p>{had.at(-1).drink ? "You drink" : had.at(-1).price ? "You eat" : "You drink"}: <b>{had.at(-1).name}</b>.</p>{heard.length > 0 && <p>Somebody beside you says: "{heard[(had.length - 1) % heard.length]}"</p>}</article>}
    {crew && <><h3 className="oh-city-under">Looking for work on a ship</h3><ForHire at={station.id} {...{ world, player, when, said }} /></>}</>;
}
function Beams({ walk, one, onGo }) { return <div className="oh-city-rows" role="list">{walk.places.nearest("beam", walk.me.x, walk.me.z).filter((row) => row.one.id !== one.id).sort((a, b) => a.one.n - b.one.n).map(({ one: to, far: off }) => <button type="button" key={to.id} onClick={() => onGo(to)}><Sign kind="beam" size={26} /><b>{to.name}</b><span>{far(off)}</span></button>)}</div>; }

/** The large map: the list of places, and the city itself to pick them on. */
function CityMap({ walk, hour, onPick, onClose }) {
  const canvas = useRef(null), box = useRef(null), [at, setAt] = useState([]), [on, setOn] = useState(walk.chosen?.id || ""), rows = walk.places.all, picked = rows.find(({ id }) => id === on);
  useEffect(() => { let frame = 0, last = 0; const turn = (now) => { frame = requestAnimationFrame(turn); if (now - last < 90) return; const wide = box.current?.clientWidth, high = box.current?.clientHeight; if (!wide) return; const first = !last; last = now; const got = walk.large(canvas.current, { wide, high, dpr: Math.min(2, window.devicePixelRatio || 1), chosen: on || undefined }); if (got && (first || canvas.current.dataset.w !== `${wide},${high}`)) { canvas.current.dataset.w = `${wide},${high}`; setAt(rows.map((one) => [one.id, ...got.at(one)])); } }; frame = requestAnimationFrame(turn); return () => cancelAnimationFrame(frame); }, [walk, rows, on]);
  const groups = [["What to do", ["arms", "food", "club", "market", "jobs", "port"]], ["To see", ["sight"]], ["Trains", ["train"]], ["Teleporters", ["beam"]]];
  return <section className="oh-win oh-space oh-city-map" role="dialog" aria-modal="true" aria-label="City map"><div className="oh-city-list"><header><h2>City map</h2><button type="button" className="oh-win-quiet" onClick={onClose}>Walk on <kbd>Esc</kbd></button></header>
    {groups.map(([word, kinds]) => <React.Fragment key={word}><small>{word}</small>{rows.filter(({ kind }) => kinds.includes(kind)).map((one) => <button type="button" key={one.id} className="oh-city-pick" aria-pressed={one.id === on} onClick={() => setOn(one.id)}><Sign kind={one.kind} size={26} /><b>{one.name}</b>{one.open && <span data-shut={!walk.isOpen(one) || undefined}>{hoursSaid(one, hour)}</span>}</button>)}</React.Fragment>)}</div>
    <div className="oh-city-plan" ref={box}><canvas ref={canvas} style={{ width: "100%", height: "100%" }} />{at.map(([id, x, y]) => { const one = walk.places.by(id); return <button type="button" key={id} className="oh-city-spot" style={{ left: x, top: y }} aria-label={one.name} title={one.name} aria-pressed={id === on} onClick={() => setOn(id)} />; })}
      {picked && <article className="oh-city-about"><h3>{picked.name}</h3><p>{picked.says}</p>{picked.open && <p>{hoursSaid(picked, hour)}</p>}{walk.chosen?.id === on ? <button type="button" className="oh-space-go" onClick={() => onPick("")}>Stop showing the way</button> : <button type="button" className="oh-space-go" onClick={() => onPick(on)}>Show me the way</button>}</article>}</div></section>;
}

const DOES = { city: "Building the city", rooms: "Opening the shops", people: "The people come out into the streets", ways: "Drawing the map", card: "Getting every picture ready", "": "Ready" };
/** While the city is made: its own map, lit from where he will stand as far as the work has come. */
function Making({ city, part, does }) {
  const dim = useRef(null), lit = useRef(null), { start = city.door } = city, [x0, x1, z0, z1] = city.part || city.box, long = z1 - z0, deep = x1 - x0; useEffect(() => { const { canvas: from, dots } = paintCity({ city: { ...city.say.city, pools: city.pools }, houses: city.houses, box: city.box, dots: 2, look: city.look }); for (const { current: to } of [dim, lit]) { to.width = long * 2; to.height = deep * 2; const c = to.getContext("2d"); c.scale(2, 2); /* (Laid on its side: the street runs from left to right.) */ c.translate(z1, -x0); c.rotate(Math.PI / 2); c.drawImage(from, city.box[0], city.box[2], from.width / dots, from.height / dots); } }, [city, long, deep, x0, z1]);
  return <div className="oh-city-making" role="progressbar" aria-label="The city is being made" aria-valuemin={0} aria-valuemax={100} aria-valuenow={Math.round(part * 100)}><div className="oh-city-making-plan" style={{ aspectRatio: `${long} / ${deep}`, "--wide": `${Math.ceil((100 * long) / deep)}vh` }}><canvas ref={dim} /><canvas ref={lit} style={{ clipPath: `circle(${(4 + part * 104).toFixed(1)}% at ${(((z1 - start[1]) / long) * 100).toFixed(1)}% ${(((start[0] - x0) / deep) * 100).toFixed(1)}%)` }} /></div><p><b>{DOES[does]}</b><span>{Math.round(part * 100)} %</span></p><i style={{ transform: `scaleX(${part})` }} /></div>;
}

/** `city`: as doings/liss/city.js has it; `options`: more for createCityWalk (hour, clock, start, worker, skins, base, folk, crowd, many); `world`, `player`, `when`, `said`: as at every counter; `station`: whose market and board it has; `onUp()`: back up to the station; `mode`: "in" while he plays, else his menus or the map of space lie over it and all of it stands still (seat/seat.js); `clock()`: what hour the game has now; `onBusy(yes)`: he is at a counter, reads the map or his things; `children`: more on the screen while he walks; `still`: he plays without the mouse held (for tests). */
export default function CityWalk({ city, options, world, player, when, said, station, onUp, onDays = () => {}, onReady = () => {}, mode = "in", clock = null, onBusy = null, children = null, still = false }) {
  const canvas = useRef(null), light = useRef(null), small = useRef(null), walkRef = useRef(null), held = useRef({}), latest = useRef({}), [stage, setStage] = useState("wait"), [near, setNear] = useState(null), [open, setOpen] = useState(null), [dark, setDark] = useState(false), [busy, setBusy] = useState(false), [status, setStatus] = useState({}), [where, setWhere] = useState(""), [map, setMap] = useState(false), [line, setLine] = useState(0), [loud, setLoud] = useState(0.6), [making, setMaking] = useState({ part: 0, does: "city" });
  const [things, setThings] = useState(false), [hand, setHand] = useState(""), [law, setLaw] = useState(null), [ended, setEnded] = useState(null), on = useRef({}), arms = useMemo(() => armsWithHim(normalizeCharacter(world?.character)), [world?.character]);
  const plays = stage === "walk" && mode === "in" && !open && !map && !busy && !dark && !things && !ended; useEffect(() => { latest.current = { ...latest.current, plays, near, open, map, busy, status, arms, hand, things, holds: things || Boolean(ended), world, player, when, said, onDays, mode, clock }; });
  const reads = Boolean(open || map || things || ended); useEffect(() => { onBusy?.(reads); }, [reads, onBusy]);
  const lock = useCallback(() => { if (still) return; Promise.resolve(canvas.current?.requestPointerLock?.()).catch(() => {}); }, [still]);
  // His weapons: what is in his hand here is one of those he has with him, and nothing he hasn't with him any more.
  const take = useCallback((item) => { const own = walkRef.current?.law; if (!own) return; const next = item && item.id !== latest.current.hand ? item : null; if (own.take(next ? inHand(next) : null) === false) return; latest.current.hand = next?.id || ""; setHand(next?.id || ""); }, []);
  useEffect(() => { if (hand && !arms.some(({ id }) => id === hand)) take(null); }, [arms, hand, take]);
  const hold = async (row) => { const { name } = purseOf(world, player), mine = (own) => normalizeCharacter(own.character).possessions.find((item) => item.arm === row.kind && item.name === row.name && (item.heldBy || "") === name && !item.secret); let id = ""; await said.write((was) => { const item = mine(was); if (!item) return { world: was, problem: "You don't own one." }; id = item.id; return { world: withOwnChange(was, (c) => withItemState(normalizeCharacter(c), item.id, "carried", { date: when.date, place: "right-hand" })) }; }); if (!id) return; await shut(); latest.current.hand = ""; take({ ...row, id, arm: row.kind, armLook: row.look }); };
  // What the law says while he walks, and how it ends: written into the save in one go.
  const heard = useCallback((what, more) => {
    if (what === "hurt" && on.current.red) on.current.red.style.opacity = "0.6"; if (what === "hands" && more.on) { latest.current.hand = ""; setHand(""); } if (what !== "over") return; const now = latest.current; let got = null; walkRef.current?.law.take(null); now.hand = ""; setHand("");
    void Promise.resolve(now.said.write((was) => { got = withCrime(was, now.player, city.law.people, more, now.when); return { world: got.world }; })).then(() => { if (!got) return; setEnded({ got, ended: more }); if (got.days) now.onDays(got.days); });
  }, [city]);
  const goesOn = () => { const walk = walkRef.current, caught = ended.ended.ended !== "away"; if (caught) walk.there(...city.law.free); walk.law.again(); setEnded(null); };
  useEffect(() => { if (!plays) { held.current = {}; if (document.pointerLockElement) document.exitPointerLock(); } }, [plays]);
  useEffect(() => {
    let gone = false, frame = 0, before = 0, told = 0, ratio = Math.min(window.devicePixelRatio || 1, 1.5); const walk = walkRef.current = createCityWalk({ canvas: canvas.current, city, calm: window.matchMedia?.("(prefers-reduced-motion: reduce)").matches, ...(city.law ? { law: (parts) => createLaw({ ...parts, rules: cityRules(latest.current.world), high: city.law.high, arms: [...armsWithHim(normalizeCharacter(latest.current.world?.character)).map(inHand), ...armsSoldBy(city.law.people).map(({ kind, look }) => ({ arm: kind, look }))], dress: city.law.dress, tell: heard }) } : {}), ...options }), size = () => walk.size(window.innerWidth, window.innerHeight, ratio); size(); window.addEventListener("resize", size);
    const turn = (now) => {
      if (gone) return; frame = requestAnimationFrame(turn); const real = Math.max(0, Math.min(0.1, (now - before) / 1000)); before = now; if (latest.current.mode !== "in") return; if (!latest.current.holds) walk.step(real, latest.current.plays ? held.current : {}); walk.draw(real); if (walk.law) drawLaw(on.current, walk.law, walk.me, real);
      if (now - told > 60) { told = now; const hour = latest.current.clock?.(); if (Number.isFinite(hour) && hour !== walk.hour) walk.hour = hour; const got = walk.near(), key = got && (got.ride ? "ride" : `${got.one.id},${got.open},${got.shut}`), laws = walk.law && lawNow(walk.law), said_ = JSON.stringify(laws); if (said_ !== latest.current.laws) { latest.current.laws = said_; setLaw(laws); } if (latest.current.key !== key) { latest.current.key = key; setNear(got); } if (small.current?.clientWidth) walk.small(small.current, { size: small.current.clientWidth, dpr: Math.min(2, window.devicePixelRatio || 1) }); const to = walk.next, inside = walk.inside(), next = { left: walk.way ? Math.round(walk.way.long / 5) * 5 : 0, chosen: walk.chosen?.name || "", waits: Boolean(walk.waits), stands: walk.line ? walk.line.now(walk.made.all.seconds.value).stays > 0 : false, comes: walk.line ? Math.ceil(walk.line.now(walk.made.all.seconds.value).left) : 0, stop: to ? to.one.name : "", in: to ? Math.max(0, Math.ceil(to.in)) : 0, off: Boolean(walk.ride?.off), last: Boolean(to?.last), rides: Boolean(walk.ride) }; const text = JSON.stringify(next); if (text !== latest.current.text) { latest.current.text = text; setStatus(next); } if (inside !== latest.current.inside) { latest.current.inside = inside; setWhere(inside ? walk.places.by(inside).name : ""); } }
    };
    // How sharp it can be drawn on this computer is tried once, before he sees it: changing it later is a stop, and one sees it.
    const picture = () => new Promise((go) => { const late = window.setTimeout(() => go(0), 1500); requestAnimationFrame((now) => { window.clearTimeout(late); go(now); }); }), fits = async () => { for (let round = 0; round < 3 && !gone; round += 1) { const began = performance.now(); let from = 0, last = 0, many = 0; for (let n = 0; n < 16 && !gone && (n < 6 || performance.now() - began < 1500); n += 1) { last = await picture(); if (!last || gone) return; if (n === 3) from = last; many = n - 3; walk.draw(0.016); } const each = (last - from) / many; if (each < 24 || ratio <= 0.7) return; ratio = Math.max(0.7, ratio * Math.max(0.75, Math.sqrt(18 / each))); size(); } };
    (async () => { await walk.ready((at) => { if (!gone) setMaking(at); }); if (!gone && !still) await fits(); if (gone) return; before = performance.now(); setStage("walk"); onReady(walk); frame = requestAnimationFrame(turn); })().catch((error) => { console.error("[city]", error); if (!gone) setStage("none"); });
    return () => { gone = true; cancelAnimationFrame(frame); window.removeEventListener("resize", size); walkRef.current = null; walk.dispose(); };
  }, []);

  const shut = useCallback(async () => { said.clear?.(); const walk = walkRef.current; if (latest.current.open?.sits) { setDark(true); await wait(DARK); walk.rise(); setDark(false); } setOpen(null); setMap(false); }, [said]);
  const show = useCallback((look) => walkRef.current?.rooms.by("arms")?.own?.show?.(look), []);
  const go = async (to) => { const walk = walkRef.current; setOpen(null); setMap(false); setBusy(true); await beam({ canvas: light.current, made: () => walk.to(to.id), look: { calm: window.matchMedia?.("(prefers-reduced-motion: reduce)").matches } }).over; setBusy(false); };
  const press = async () => {
    const walk = walkRef.current, at = walk?.near(); if (!at) return; walk.music.start(); if (at.ride) { walk.off(); return; } const { one } = at; if (!at.open) return; if (one.kind === "train") { walk.wait(at); return; } if (one.kind === "port") { walk.law?.leaves(); onUp?.(); return; }
    setLine((n) => n + 1); if (one.kind === "food") { setDark(true); await wait(DARK); walk.sit(); setDark(false); setOpen({ one, sits: true }); return; } setOpen({ one });
  };
  const does = useRef(press); useEffect(() => { does.current = press; });
  useEffect(() => {
    const typing = (e) => /^(INPUT|TEXTAREA|SELECT)$/.test(e.target?.tagName || "");
    const onKey = (e) => { const key = KEYS[e.code], now = latest.current; if (e.type === "keyup") { if (key) held.current[key] = false; return; } if (e.ctrlKey || e.metaKey || e.altKey || typing(e) || now.mode !== "in") return; if (e.code === "KeyI" && now.things && !e.repeat) { e.preventDefault(); setThings(false); return; } if (e.code === "Escape" && (now.open || now.map)) { e.preventDefault(); void shut(); return; } if (e.code === "KeyC" && !e.repeat && (now.map || now.plays)) { e.preventDefault(); if (now.map) void shut(); else setMap(true); return; } if (!now.plays) return; walkRef.current?.music.start(); const nth = /^Digit[1-9]$/.test(e.code) ? Number(e.code.at(-1)) - 1 : -1, own = walkRef.current?.law; own?.gun.wake(); if (key) held.current[key] = true; else if (own && nth >= 0 && now.arms[nth]) { if (!e.repeat) take(now.arms[nth]); } else if (own && e.code === "KeyR") held.current.load = true; else if (own && e.code === "KeyI" && !e.repeat) setThings(true); else if (own?.watch?.step && e.code === "KeyH" && !e.repeat) own.gives(!own.watch.hands); else if (e.code === "KeyE" && !e.repeat) void does.current(); else return; e.preventDefault(); };
    const onDown = (e) => { if (latest.current.plays && e.target === canvas.current && e.pointerType !== "touch") { walkRef.current?.music.start(); const own = walkRef.current?.law; own?.gun.wake(); const locked = still || document.pointerLockElement === canvas.current; if (!locked) lock(); if (own && latest.current.hand && locked) { held.current[e.button === 2 ? "aim" : "fire"] = true; e.preventDefault(); } } }, onLet = (e) => { if (e.button === 0) held.current.fire = false; else if (e.button === 2) held.current.aim = false; }, onMenu = (e) => { if (latest.current.plays && e.target === canvas.current) e.preventDefault(); }, onWheel = (e) => { const { plays: may, arms: all, hand: has } = latest.current; if (!may || !walkRef.current?.law || !e.deltaY || !has || all.length < 2 || e.timeStamp - (latest.current.wheeled || 0) < 140) return; latest.current.wheeled = e.timeStamp; const at = all.findIndex(({ id }) => id === has), to = (at + Math.sign(e.deltaY) + all.length) % all.length; take(all[to]); }, onMove = (e) => { if (!latest.current.plays || !(document.pointerLockElement === canvas.current || (e.buttons && e.target === canvas.current))) return; if (Math.abs(e.movementX) < 400 && Math.abs(e.movementY) < 400) { /* (Closer up the same hand turns him less.) */ const k = (Math.tan(((walkRef.current?.made.camera.fov || 65) * Math.PI) / 360) / Math.tan((65 * Math.PI) / 360)) * 0.0022; walkRef.current?.walker.look(e.movementX * k, -e.movementY * k); } }, rest = () => { held.current = {}; };
    for (const kind of ["keydown", "keyup"]) window.addEventListener(kind, onKey); window.addEventListener("pointerdown", onDown); window.addEventListener("pointerup", onLet); window.addEventListener("contextmenu", onMenu); window.addEventListener("wheel", onWheel, { passive: true }); window.addEventListener("pointermove", onMove); window.addEventListener("blur", rest); return () => { for (const kind of ["keydown", "keyup"]) window.removeEventListener(kind, onKey); window.removeEventListener("pointerdown", onDown); window.removeEventListener("pointerup", onLet); window.removeEventListener("contextmenu", onMenu); window.removeEventListener("wheel", onWheel); window.removeEventListener("pointermove", onMove); window.removeEventListener("blur", rest); };
  }, [lock, shut, take, still]);
  useEffect(() => { if (walkRef.current) walkRef.current.volume = loud; }, [loud, stage]);

  const walk = walkRef.current, one = open?.one, keeper = one?.keeper, shared = { world, player, when, said, station }, hour = walk?.hour ?? 12, money = (spaceHolds(world, player) ?? Infinity);
  const hint = near?.ride ? (status.stop ? [status.last ? null : status.off ? "Stay on the train" : "Get off there", `Next: ${status.stop}, in ${secs(status.in)}${status.last ? ". It is the last stop, and everybody gets off." : status.off ? ". You get off there." : ""}`] : null) : near?.ends ? [null, "The trains end here. A teleporter takes you back, press C to find it."] : near?.one?.kind === "train" && !near.shut ? [status.waits ? "Don't wait" : status.stands ? "Get on" : "Get on the next train", status.waits ? `You get on in ${secs(status.comes)}` : status.stands ? "The train stands here" : `It comes in ${secs(status.comes)}`] : near?.shut ? [null, `${near.one.name}. Shut for you while they look for you.`] : near ? [near.open ? KINDS[near.one.kind].does : null, near.open ? near.one.name : `${near.one.name}. ${hoursSaid(near.one, hour)}`] : null;
  return <section className="oh-walk oh-seat oh-city" data-stage={stage} data-mode={mode}>
    <canvas ref={canvas} />{stage === "wait" && <Making city={city} {...making} />}{children}{stage === "none" && <p className="oh-walk-word">The city could not be opened.</p>}
    {stage === "walk" && !map && <div className="oh-city-over" data-open={open ? "" : undefined}>
      <div className="oh-city-money"><b>{creditsWhole(money)}</b><span>{`${String(Math.floor(hour)).padStart(2, "0")}:${String(Math.floor((hour % 1) * 60)).padStart(2, "0")}`}</span></div>
      <p className="oh-city-keys"><kbd>W</kbd><kbd>A</kbd><kbd>S</kbd><kbd>D</kbd> walk <kbd>Shift</kbd> run <kbd>C</kbd> city map{city.law && <> <kbd>I</kbd> your equipment</>}</p>
      {city.law && !open && <LawScreen {...{ on, now: law, arms, hand, plays }} />}
      {where && <p className="oh-city-where" key={where} data-no-translate="">{where}</p>}
      {hint && !open && <p className="oh-city-hint" role="status">{hint[0] && <><kbd>E</kbd> <b>{hint[0]}</b></>}<span>{hint[1]}</span></p>}
      <div className="oh-city-corner"><button type="button" aria-label="Open the city map" onClick={() => setMap(true)}><canvas ref={small} /></button>{status.chosen && <p><b data-no-translate="">{status.chosen}</b>{status.left > 0 && <span>{far(status.left)}</span>}</p>}</div>
    </div>}
    {one?.kind === "arms" && <Panel title={one.name} keeper={keeper} line={keeper.says[line % keeper.says.length]} onClose={shut}><Arms one={one} {...shared} onShow={show} onHold={city.law ? hold : null} /></Panel>}
    {one?.kind === "food" && <Panel title={one.name} keeper={keeper} line={keeper.says[line % keeper.says.length]} onClose={shut}><Menu one={one} {...shared} /></Panel>}
    {one?.kind === "club" && <Panel title={one.name} keeper={keeper} line={keeper.says[line % keeper.says.length]} onClose={shut}><Menu one={one} {...shared} crew /><label className="oh-city-loud"><span>How loud the music is</span><input type="range" min="0" max="1" step="0.05" value={loud} onChange={(e) => setLoud(Number(e.target.value))} /></label></Panel>}
    {one?.kind === "market" && <Panel title={one.name} onClose={shut} wide><Trade {...shared} /></Panel>}
    {one?.kind === "jobs" && <Panel title={one.name} onClose={shut}><JobBoard at={station.id} {...{ world, player, when, said }} /></Panel>}
    {one?.kind === "beam" && <Panel title="Where to?" onClose={shut}><Beams walk={walk} one={one} onGo={go} /></Panel>}
    {things && <ThingsOver onClose={() => setThings(false)} shuts="I" error={said.error || ""} sheet={normalizeCharacter(world?.character)} schedule={world?.schedule || null} date={when.date} locked={false} busy={Boolean(said.busy)} write={(change) => said.write((was) => ({ world: withOwnChange(was, change) }))} writeWorld={(change) => said.write((was) => ({ world: change(was) }))} />}
    {ended && <LawEnd {...ended} onClose={goesOn} />}
    {map && walk && <CityMap walk={walk} hour={hour} onClose={shut} onPick={(id) => { walk.choose(id); void shut(); }} />}
    <div className="oh-city-dark" data-on={dark || undefined} /><canvas ref={light} width="960" height="540" className="oh-city-light" hidden={!busy} />
  </section>;
}
