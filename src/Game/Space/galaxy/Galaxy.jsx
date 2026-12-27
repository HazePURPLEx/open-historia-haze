/*! Open Historia — the galaxy as a map mode: what is his in it, and the region he has open © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// A mode beside Political, not a window over it, so that the Advisor and the rest can be open next to it (docs/integration/space-age/fits.md). There from
// his first colony round another star (PoliticalMap/store.js). All of it is galaxy.js's own sums, and each press has its Undo in the history of changes.
// Closer in, a region shows its stars; one pressed opens on the Space screen, with its worlds (stars/). Once A Thousand Doors is found there is a second
// galaxy to look at, and to go to by a long door: the same map with another shape (`of`, runtime/space/age/galaxies.js). `drawer`: how wide the one open on the right is.
import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { formatGameDateReadable } from "../../../runtime/gameDates.js";
import { reduceMotionEnabled } from "../../../runtime/mapSettings.js";
import { useRuntimeState } from "../../../runtime/useRuntimeState.js";
import { useBackToClose } from "../../../runtime/backToClose.js";
import { setDiplomaticMapState } from "../../../runtime/diplomaticMapSettings.js";
import { ANDROMEDA_DIALS, GALAXY_DIALS } from "../../../runtime/space/age/dials.js";
import { starsIn } from "../../../runtime/space/age/farStars.js";
import { fleetAt, fleetsOf } from "../../../runtime/space/age/fleets.js";
import { ANDROMEDA, daysToFull, doorPrice, GALAXIES, galaxyOfRegion, galaxySum, greatIn, greatSaid, LONG_NEEDS, longDoorOn, PRIZES, regionBrings, regionName, regionOf, regionsOf, sendsOn, settledIn, withDoor, withLongDoor, withRegionName, withRegionRun, withTowards } from "../../../runtime/space/age/galaxy.js";
import { partOfAge, reachedGalaxy } from "../../../runtime/space/age/galaxies.js";
import { REGION_WORLDS, SUN } from "../../../runtime/space/age/galaxyShape.js";
import { giftsSaid, wondersFound, wondersOf } from "../../../runtime/space/age/gifts.js";
import { knows } from "../../../runtime/space/age/knows.js";
import { whoCanRun } from "../../../runtime/space/age/people.js";
import { ageOf } from "../../../runtime/space/age/record.js";
import { hisStars, mapNeeds } from "../../../runtime/space/age/starMap.js";
import { isFar, starNamed, starOf } from "../../../runtime/space/age/stars.js";
import { useUnseenEventIds } from "../../GameUI/useUnseenEvents.js";
import { useDiplomaticMapState } from "../../Map/useDiplomaticView.js";
import { openSpace } from "../openSpace.js";
import { fleetLine, moneySaid, spanSaid } from "../spaceView.js";
import { spaceTrial } from "../trial.js";
import { useSpaceSaid } from "../useSpaceSaid.js";
import { createGalaxyView } from "./view.js";
import { galaxyShown, showGalaxy } from "./which.js";
import { Wonder } from "./Wonder.jsx";
import "../../PoliticalMap/politicalMap.css";
import "./galaxy.css";

const dateOf = (game) => String(game?.gameDate ?? ""), playerOf = (game) => String(game?.country ?? ""), roundOf = (game) => Number(game?.round) || 0;
const short = (value) => (value < 10 ? String(Math.round(value * 10) / 10) : String(Math.round(value))), many = (value) => (value >= 1e9 ? `${short(value / 1e9)} billion` : value >= 1e6 ? `${short(value / 1e6)} million` : Math.round(value).toLocaleString("en-GB"));
const lightYears = (value) => `${(Math.round(value / 100) * 100).toLocaleString("en-GB")} light years`, shareSaid = (share) => (share >= 1 ? "Full" : share < 0.01 ? "Just begun" : `${Math.min(99, Math.floor(share * 100))}% full`);
// Closer than the second a region's stars have their names, faint at first, and from the first on they are as clear as they get.
const NAMES_CLEAR = 10500, NAMES_FROM = 14500;
// Where he left each, for as long as the page is open: he comes back from the Earth to the place he was looking at.
const left = new Map();
// His fleets out among the regions, or on their way there or back: { id, name, says, x, y }. (Those nearer are on the map of the near stars.)
const fleetsOut = (world, date, of) => fleetsOf(world).flatMap((one) => {
  const now = fleetAt(world, one.id, date), from = starOf(now.from), to = starOf(now.to), flying = now.state === "flying"; if (!isFar(from) && !(flying && isFar(to))) return [];
  if ([from, to].filter(isFar).some((star) => galaxyOfRegion(starNamed(star).region) !== of)) return [];
  const spot = (star) => starNamed(isFar(star) ? star : "")?.spot || SUN, a = spot(from), b = flying ? spot(to) : a, part = flying ? now.part : 0;
  return [{ id: one.id, name: one.name, says: fleetLine(world, one, date), x: a.x + (b.x - a.x) * part, y: a.y + (b.y - a.y) * part }];
});

// How smoothly it moves, for the trial: only while something does, as it isn't drawn otherwise.
const usePace = () => {
  const said = useRef(null), kept = useRef({ sum: 0, count: 0, worst: 0, on: 0 });
  const pace = useCallback((gap) => {
    const one = kept.current; if (gap > 500) return; one.sum += gap; one.count += 1; one.worst = Math.max(one.worst, gap);
    if (one.sum < 400) return; if (said.current) said.current.textContent = `${Math.round(1000 * one.count / one.sum)} frames a second, the slowest ${Math.round(one.worst)} ms`; Object.assign(one, { sum: 0, count: 0, worst: 0 });
  }, []);
  return [said, pace];
};

export default function Galaxy({ drawer = 0, events = false }) {
  const [which, setWhich] = useState(galaxyShown), canvas = useRef(null), marks = useRef(null), dots = useRef(null), ships = useRef(null), view = useRef(null), [open, setOpen] = useState(null), [over, setOver] = useState(null), [{ close, before }, setClose] = useState({ close: 0, before: 0 }), [none, setNone] = useState(false), [paceSaid, pace] = usePace();
  const date = useRuntimeState("game", dateOf) || "", player = useRuntimeState("game", playerOf) || "", round = useRuntimeState("game", roundOf) || 0, live = useRuntimeState("world", (value) => value), unread = useUnseenEventIds().size > 0, canGo = Boolean(live) && (knows(live, LONG_NEEDS, date) || Boolean(longDoorOn(live, ANDROMEDA))), of = GALAXIES[canGo ? which : 0];
  // (What a turn has brought is on the map once he has read of it.)
  const [kept, setKept] = useState(live); useEffect(() => { if (!unread) setKept(live); }, [live, unread]);
  const world = unread ? kept : live, rows = regionsOf(world, of), sum = galaxySum(world, of), fleets = world && date ? fleetsOut(world, date, of) : [], his = new Map(rows.map((one) => [one.n, one]));
  const near = useRef(null), placed = useRef([]), needs = mapNeeds(world, date), said = useSpaceSaid({ player, date, round }), when = useMemo(() => ({ date, round }), [date, round]);
  const seen = world && close ? hisStars(world, date) : {}, wonders = new Set(world && close ? wondersOf(world, close).filter((one) => one.found).map((one) => one.key) : []);
  // (The near stars are one map, the Space screen's: from here it opens as he goes closer to the Sun than this one does.)
  useEffect(() => { near.current = () => { if (!of.index && !needs) openSpace({ place: "stars" }); }; });
  const spots = JSON.stringify(fleets.map(({ x, y }) => [Math.round(x), Math.round(y)]));
  useEffect(() => { placed.current = JSON.parse(spots).map(([x, y]) => ({ x, y })); view.current?.again(); }, [close, spots]);
  useEffect(() => {
    const labels = [...marks.current.children], root = document.documentElement;
    // The names stay on their places as it moves: put there by hand, once a picture, and not by React.
    const look = ({ screenOf, x: midX, y: midY, far, width, height }) => {
      const put = (mark, spot) => { if (!mark || !spot) return; const { x, y, on } = screenOf(spot.x, spot.y), shown = on && x > -160 && y > -40 && x < width + 40 && y < height + 40; mark.style.visibility = shown ? "visible" : "hidden"; if (shown) mark.style.transform = `translate(${x.toFixed(1)}px, ${y.toFixed(1)}px)`; };
      of.places.forEach((one, n) => put(labels[n], one)); [...(ships.current?.children || [])].forEach((mark, n) => put(mark, placed.current[n]));
      const clear = Math.min(1, Math.max(0, (NAMES_FROM - far) / (NAMES_FROM - NAMES_CLEAR))), next = clear ? of.regionAt(midX, midY)?.n || 0 : 0;
      for (const each of dots.current?.children || []) { const all = starsIn(Number(each.dataset.region)); [...each.children].forEach((mark, n) => put(mark, all[n]?.spot)); }
      if (dots.current) { dots.current.style.opacity = clear.toFixed(3); dots.current.toggleAttribute("data-faint", clear < .4); }
      // (Those of the region he leaves go out as the next one's come up.)
      setClose((was) => (was.close === next ? was : { close: next, before: was.close }));
    };
    let own = null;
    try { own = createGalaxyView(canvas.current, { of, onLook: look, onHover: setOver, onPick: setOpen, onPace: pace, onSun: () => near.current?.(), still: reduceMotionEnabled }); } catch (error) { console.warn("[galaxy]", error); setNone(true); return undefined; }
    // (The names lie over the map, and the wheel goes through them.)
    const over = [dots.current, ships.current], wheel = (event) => own.wheel(event); over.forEach((one) => one.addEventListener("wheel", wheel, { passive: false }));
    view.current = own; root.classList.add("oh-flat-map"); if (left.has(of)) own.goTo(left.get(of));
    return () => { over.forEach((one) => one.removeEventListener("wheel", wheel)); left.set(of, own.where()); own.dispose(); view.current = null; root.classList.remove("oh-flat-map"); };
  }, [pace, of]);
  useEffect(() => { view.current?.show(regionsOf(world, of)); }, [world, of]);
  useEffect(() => { view.current?.choose(open); }, [open, of]);
  useEffect(() => { const rem = parseFloat(getComputedStyle(document.documentElement).fontSize) || 16; view.current?.room({ left: events ? Math.min(37.5 * rem, Math.max(27 * rem, window.innerWidth * .34)) : 0, right: drawer }); }, [drawer, events, of]);
  const shut = useCallback(() => setOpen(null), []);
  useBackToClose(Boolean(open), shut);
  useEffect(() => {
    const onKey = (event) => { if (event.key === "Escape" && !event.defaultPrevented && (event.target === document.body || event.target.closest?.("[data-oh-map-bar], .oh-galaxy"))) shut(); };
    window.addEventListener("keydown", onKey); return () => window.removeEventListener("keydown", onKey);
  }, [shut]);
  const keys = (event) => {
    const way = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, 1], ArrowDown: [0, -1] }[event.key];
    if (way) view.current?.nudge(...way); else if (event.key === "+" || event.key === "=") view.current?.zoom(1 / 1.5); else if (event.key === "-") view.current?.zoom(1.5); else return;
    event.preventDefault();
  };
  // (Beside its card, and not half under it.)
  const closer = (one) => view.current?.toRegion(one, window.innerWidth > 760 ? 460 : 0);
  const pick = (one) => { said.clear(); setOpen(one); }, overHis = over && his.get(over.n), look = (index) => { if (index === of.index) return; said.clear(); setOpen(null); setOver(null); setClose({ close: 0, before: 0 }); showGalaxy(index); setWhich(index); };
  return <div className="oh-flat oh-galaxy" data-card={open ? "" : undefined} data-events={events ? "" : undefined}>
    <canvas key={of.key} ref={canvas} tabIndex={0} onKeyDown={keys} aria-label="The galaxy, from above. Arrow keys move it, plus and minus zoom." />
    <div className="oh-galaxy-marks" ref={marks} aria-hidden="true">{of.places.map((one) => <span key={one.key} data-at={one.key} data-his={his.has(of.regionAt(one.x, one.y)?.n) ? "" : undefined}><i /><b>{one.name}</b><small>{one.says}</small></span>)}</div>
    <div className="oh-galaxy-marks oh-galaxy-stars" ref={dots}>{[before, close].filter(Boolean).map((region) => <div key={region} data-region={region} data-going={region === before ? "" : undefined} onAnimationEnd={() => { if (region === before) setClose((was) => (was.before === region ? { ...was, before: 0 } : was)); }}>{starsIn(region).map((one) => <button type="button" key={one.key} data-look={one.look} data-his={seen[one.key]?.colonies.length ? "" : undefined} data-wonder={wonders.has(one.key) ? "" : undefined} onClick={() => openSpace({ place: "stars", craft: one.key })}><i /><b>{one.name}</b></button>)}</div>)}</div>
    <div className="oh-galaxy-marks oh-galaxy-ships" ref={ships}>{fleets.map((one) => <button type="button" key={one.id} title={one.says} onClick={() => openSpace({ place: "fleets", craft: one.id })}><i /><b data-no-translate="">{one.name}</b></button>)}</div>
    <div className="oh-galaxy-top">
      <h1>{of.name}</h1>
      {canGo && <p className="oh-galaxy-line oh-galaxy-which" role="group" aria-label="Which galaxy">{GALAXIES.map((one) => <button type="button" key={one.key} aria-pressed={one === of} onClick={() => look(one.index)}>{one.index ? one.name : "Ours"}</button>)}</p>}
      <p><span data-no-translate="">{date && formatGameDateReadable(date)}</span> · <span>{!sum.begun ? `None of its ${of.count} regions is yours yet` : sum.begun === of.count ? (sum.full === of.count ? "All of it is yours, and full" : `Your people are in every region, ${sum.full} of them full`) : `${sum.begun} of ${of.count} regions yours`}</span></p>
      {sum.begun > 0 && <p>{many(sum.worlds)} {sum.worlds === 1 ? "world" : "worlds"} with your people on them{sum.brings > 0 && <>, <b>{moneySaid(sum.brings)}</b> a month</>}</p>}
      {unread && <p>Finish reading the latest events to see what came of them here.</p>}
      {none && <p role="alert">The galaxy can't be drawn: this browser gives the game no 3D.</p>}
      {sum.begun > 0 && sum.begun < of.count && (sendsOn(world, date) ? <Towards key={of.key} {...{ world, when, said, unread, of }} />
        : <p>Your people fill the regions you open. <button type="button" className="oh-galaxy-link" onClick={() => openSpace({ tree: true, craft: "Seed Ships" })}>Seed Ships</button> will take them on by themselves.</p>)}
      {(!of.index || sum.begun > 0) && <Wonders world={world} />}
      {world && !sum.begun && of.index > 0 && <LongDoor {...{ world, player, when, said, unread, of }} />}
      {!of.index && !canGo && knows(world, "The Far Door", date) && <p><button type="button" className="oh-galaxy-link" onClick={() => openSpace({ tree: true, craft: LONG_NEEDS })}>{LONG_NEEDS}</button> would show the way to another galaxy.</p>}
      <Opens />
      {over && over !== open && <p className="oh-galaxy-over">{regionName(world, over.n)}{overHis && <em>{shareSaid(overHis.share)}</em>}</p>}
    </div>
    {spaceTrial("galaxy") && <p className="oh-galaxy-pace">Trial: <span ref={paceSaid}>move it to see how smoothly it runs</span></p>}
    <div className="oh-flat-zoom">
      <button type="button" aria-label="Zoom in" onClick={() => view.current?.zoom(1 / 1.5)}>+</button>
      <button type="button" aria-label="Zoom out" onClick={() => view.current?.zoom(1.5)}>−</button>
      <button type="button" onClick={() => { shut(); view.current?.whole(); }}>{of.index ? `All of ${of.name}` : "Whole galaxy"}</button>
      <button type="button" onClick={() => view.current?.toSun()}>{of.index ? "The Landing" : "The Sun"}</button>
    </div>
    {open && <Region key={open.n} region={open} onClose={shut} onCloser={() => closer(open)} onPick={(one) => { pick(one); closer(one); }} {...{ world, player, when, said, needs, unread }} />}
  </div>;
}

// Which way his people spread: a select, with the region he has sent them to by its own card among them.
function Towards({ world, when, said, unread, of }) {
  const { towards } = partOfAge(ageOf(world), of), other = /^r\d+$/.test(towards);
  return <><label className="oh-galaxy-line"><span>They spread</span><select value={towards} disabled={said.busy || unread} onChange={(event) => { const to = event.target.value; void said.write((was) => withTowards(was, to, when, of)); }}>
    <option value="">Everywhere</option>{of.places.filter(({ key }) => PRIZES[key]).map((one) => <option key={one.key} value={one.key}>{`Towards ${greatSaid(one)}`}</option>)}{other && <option value={towards}>{`Towards ${regionName(world, towards.slice(1))}`}</option>}<option value="stop">Nowhere: they stay</option>
  </select></label>{said.error && <p role="alert">{said.error}</p>}</>;
}
// The wonders he has found in both, and what they come to: opened, a line for each kind.
function Wonders({ world }) {
  const many = world ? wondersFound(world) : 0; if (!many) return null;
  return <details className="oh-galaxy-gifts"><summary>{many === 1 ? "1 wonder found" : `${many.toLocaleString("en-GB")} wonders found`}</summary>{giftsSaid(world, moneySaid).map((one) => <p key={one.gives}>{one.says}</p>)}</details>;
}
// The way to another galaxy: what it takes, or how long until it opens.
function LongDoor({ world, player, when, said, unread, of }) {
  const { date } = when, on = longDoorOn(world, of), tried = on ? null : withLongDoor(world, player, of, when), { opens, years } = ANDROMEDA_DIALS;
  return on ? <p>The long door opens on <b data-no-translate="">{formatGameDateReadable(on)}</b>. Your people will be the first who ever left their own galaxy.</p>
    : <><p>It is {of.away / 1e6} million light years away. A door that long takes {years} years to build. Your people begin on the regions there the day it opens.</p>
      <p className="oh-galaxy-line"><button type="button" disabled={said.busy || unread || Boolean(tried.problem)} onClick={() => void said.write((was) => withLongDoor(was, player, of, { ...when, date }))}>Begin the long door, {moneySaid(opens)}</button></p>{(said.error || tried.problem) && <p role="alert">{said.error || tried.problem}</p>}</>;
}
// Which map this game opens on. (Kept for each game, on this device: runtime/diplomaticMapSettings.js.)
function Opens() {
  const { opens } = useDiplomaticMapState();
  return <p className="oh-galaxy-line" role="group" aria-label="Which map the game opens on"><span>The game opens on</span>{[["", "The Earth"], ["galaxy", "The galaxy"]].map(([key, name]) => <button type="button" key={name} aria-pressed={(opens || "") === key} onClick={() => setDiplomaticMapState({ opens: key })}>{name}</button>)}</p>;
}

function Region({ region, world, player, when, said, needs, unread, onClose, onCloser, onPick }) {
  const { date } = when, { n } = region, of = galaxyOfRegion(n), ours = !of.index, part = partOfAge(ageOf(world), of), open = reachedGalaxy(ageOf(world), of), own = regionOf(world, n), great = greatIn(n), days = own && !own.full ? daysToFull(world, n) : null, home = region.fromSun < 1, towards = part.towards === `r${n}`, settled = !own && settledIn(world, n, date), can = open && (settled || knows(world, "The Far Door", date)), tried = !own && can ? withDoor(world, player, n, when) : null, busy = said.busy || unread, act = (change) => void said.write(change), begun = Object.keys(part.regions).length > 0, spreads = begun && sendsOn(world, date);
  const stars = starsIn(n), wonders = wondersOf(world, n), at = hisStars(world, date), who = whoCanRun(world, date), row = ({ key, name, ly, kind }) => { const { colonies = [], seen = "" } = at[key] || {}; return <button type="button" className="oh-galaxy-star" key={key} data-his={colonies.length ? "" : undefined} onClick={() => openSpace({ place: "stars", craft: key })}><span>{name}</span><em>{colonies.length ? <span data-no-translate="">{colonies[0].name}</span> : seen ? "Your ships have been here" : ours ? lightYears(ly) : `${kind.slice(0, 1).toUpperCase()}${kind.slice(1)}`}</em></button>; };
  return <aside className="oh-flat-card" aria-live="polite">
    <button type="button" className="oh-flat-close" aria-label="Close" onClick={onClose}>✕</button>
    {own?.name && own.name !== region.name ? <><h2 data-no-translate="">{own.name}</h2><p>{region.name}</p></> : <h2>{region.name}</h2>}
    {own ? <><p>{home && ours ? "The Earth is in it, and every star near it. " : ""}{own.by === "long" ? "Your people came through the long door here on " : own.by === "door" ? "You opened a door here on " : own.by === "ark" ? "Your people went out from their colony here on " : "Your people came on from another region on "}<span data-no-translate="">{formatGameDateReadable(own.begun)}</span>.</p>
      <div className="oh-galaxy-share"><i style={{ width: `${Math.max(1, own.share * 100)}%` }} /></div></> : <p>{home ? (ours ? "The Earth is in it, and every star near it. It begins to fill with your first colony round another star." : "The long door will come out here.") : settled ? "You have a colony here. The rest of it is empty." : "Nobody has been here."}</p>}
    {great.map((one) => <p key={one.key} className="oh-galaxy-prize"><b>{one.name}.</b> {PRIZES[one.key]}{own ? " It is yours." : ""}</p>)}
    <dl>
      {own ? <>
        <div><dt>How full</dt><dd>{shareSaid(own.share)}</dd></div>
        <div><dt>Worlds with your people on them</dt><dd>{many(own.worlds)}</dd></div>
        {days !== null && <div><dt>Full in</dt><dd>{spanSaid(days)}</dd></div>}
        <div><dt>Brings you</dt><dd>{own.share > 0.0001 ? <>{moneySaid(regionBrings(world, own))} a month</> : "Nothing yet"}</dd></div>
        <div><dt><label htmlFor="oh-galaxy-name">Called</label></dt><dd><input id="oh-galaxy-name" key={own.name} defaultValue={own.name} maxLength={40} disabled={busy} onKeyDown={(event) => { if (event.key === "Enter") event.currentTarget.blur(); }} onBlur={(event) => { const name = event.target.value; if (name.trim() !== own.name) act((was) => withRegionName(was, n, name, when)); }} /></dd></div>
        <div><dt><label htmlFor="oh-galaxy-run">Run by</label></dt><dd><select id="oh-galaxy-run" value={own.run} disabled={busy} onChange={(event) => { const run = event.target.value; act((was) => withRegionRun(was, n, run, when)); }}><option value="">Nobody</option><option value="robots">Your robots</option>{who.map((one) => <option key={one.id} value={one.id} data-no-translate="">{one.name}</option>)}</select></dd><p>{own.run ? "It brings in a quarter more for that." : "With somebody in charge it brings in a quarter more."}</p></div>
      </> : <>
        <div><dt>{ours ? "From the Sun" : "From the Landing"}</dt><dd>{home ? "Around it" : lightYears(region.fromSun)}</dd></div>
        <div><dt>Worlds worth living on</dt><dd>{`About ${many(REGION_WORLDS)}`}</dd></div>
      </>}
    </dl>
    {!own && (!open ? !home && <p>Nobody can come here before the long door to {of.said} is open.</p> : can ? <><button type="button" className="oh-flat-more" disabled={busy || Boolean(tried.problem)} onClick={() => act((was) => withDoor(was, player, n, when))}>{settled ? "Fill it from your colony" : "Open a door here"}, {moneySaid(doorPrice(world, n, date))}</button><p style={{ marginTop: ".45rem" }}>{tried.problem || (settled ? "People go out from there the same day. It costs half of what a door does." : "People go through the same day, and it begins to fill.")} The next region costs more.</p></>
      : !begun ? !home && <p>Your first colony round another star begins to fill the region it stands in, for nothing.</p>
      : <p>Send an Ark to one of its stars, and you can fill the region from your colony there, for {moneySaid(doorPrice(world, n, date) * GALAXY_DIALS.fromColony)}. <button type="button" className="oh-galaxy-link" onClick={() => openSpace({ tree: true, craft: "The Far Door" })}>The Far Door</button> would open the way in a day.</p>)}
    {!own && spreads && <button type="button" className="oh-flat-more" disabled={busy} aria-pressed={towards} onClick={() => act((was) => withTowards(was, towards ? "" : `r${n}`, when, of))}>{towards ? "They are spreading this way" : "Spread this way"}</button>}
    {said.error && <p role="alert">{said.error}</p>}
    <button type="button" className="oh-flat-more" onClick={onCloser}>Look closer</button>
    <WondersHere wonders={wonders} filling={Boolean(own)} />
    {home && ours && (needs ? <p>{needs} opens the map of the stars near the Sun.</p> : <button type="button" className="oh-flat-more" onClick={() => openSpace({ place: "stars" })}>The near stars</button>)}
    <h3>Stars to settle yourself</h3>
    <div className="oh-galaxy-list">{stars.map(row)}</div>
    {own?.sent > 0 && <p>{own.sent === 1 ? "It has sent people on to one more region." : `It has sent people on to ${own.sent} more.`}</p>}
    {great.length === 0 && <nav aria-label="Great places"><small>Great places</small>{of.places.filter(({ key }) => PRIZES[key]).map((one) => <button type="button" key={one.key} className="oh-galaxy-link" onClick={() => onPick(of.regionAt(one.x, one.y))}>{one.name}</button>)}</nav>}
  </aside>;
}

// Its wonders: those found, one open at a time, and where the others are.
function WondersHere({ wonders, filling }) {
  const found = wonders.filter((one) => one.found), rest = wonders.filter((one) => !one.found), [open, setOpen] = useState("");
  return <><h3>Wonders</h3><div className="oh-galaxy-list">
    {found.map((one) => <div key={one.key}><button type="button" className="oh-galaxy-star" data-his="" aria-expanded={open === one.key} onClick={() => setOpen(open === one.key ? "" : one.key)}><span>{one.name}</span><em>{open === one.key ? "Close" : "Look"}</em></button>{open === one.key && <><Wonder one={one} /><button type="button" className="oh-galaxy-link" onClick={() => openSpace({ place: "stars", craft: one.key })}>Go to {one.star}</button></>}</div>)}
    {rest.map((one) => <button type="button" className="oh-galaxy-star" key={one.key} onClick={() => openSpace({ place: "stars", craft: one.key })}><span>Something at {one.star}</span><em>Not seen yet</em></button>)}
  </div>{rest.length > 0 && <p>{filling ? "Your people come upon the rest as the region fills. A ship of yours finds one at once." : "A ship of yours finds one at once, and your people come upon them all as they fill the region."}</p>}</>;
}
