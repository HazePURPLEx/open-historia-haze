/*! Open Historia — the one window every screen opens in © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// "we need to redesign some of the other patches to match the same system" (HazePURPLEx, 2026-12-23; docs/integration/one-look/plan.md):
// everything opens in the same place, at the same size, in the look of Power. This is that window: its name, whatever stands beside it, a
// way back and a way out, the menu down the side (along the top on a phone), and the page. What is on the page is the screen's own.
import React, { useEffect, useLayoutEffect, useRef } from "react";
import { ensureScreenStyles } from "../characterScreen.jsx";
import { useEscape } from "../useEscape.js";
import { PageElsewhere } from "./Elsewhere.jsx";
import { useWindowPlace } from "./place.js";
import { useWayBack } from "./trail.js";
import "../politics/politics.css";
import "./window.css";

// i18n-ignore: what he writes in, of what can stand on a page by itself (not a search, a tick or a choice).
const WRITTEN = "textarea, input:not([type=search], [type=checkbox], [type=radio], [type=range], [type=file], [type=color])";

// `tabs`: [[key, name]], an empty list for a window of one page, none where the screen lays out the whole of it itself; `beside`: what stands beside its name (the countries, on Power). `page`: a new page
// has another, so that it begins at its top. `spot`: where he is in it, { screen, … }, for coming
// back (trail.js); `said`: what a Back to it says, its name where nothing else is given. `up`, { said, go }: from a
// page of one thing to the list it is on, where no link brought him to it. `onClose`: what its ✕ and Escape do; `hold`: something is being
// written in it, which Escape doesn't throw away.
export function OneWindow({ name, className = "", tabs = null, tab = "", onTab = null, beside = null, page = "", spot = null, place = spot?.screen || name, said = name, up = null, hold = false, onClose, children }) {
  // (Before it is first painted, or it is seen without its look for a moment.)
  useLayoutEffect(() => { ensureScreenStyles(); }, []);
  // (Nor what he has begun to fill in on any form in it, till it is sent or gone.)
  // A field that is on no form, an amount to pay himself, holds the first Escape alone: nothing tells the window when that one is done with.
  const writing = useRef(null), begun = useRef(null);
  useEscape(() => {
    const field = begun.current;
    begun.current = null;
    if (!hold && !writing.current?.isConnected && !(field?.isConnected && field.value)) onClose();
  });
  const came = useWayBack(spot && { ...spot, said }), back = came || (up && { go: up.go, said: up.said });
  // (Taken by its bar it goes where he likes, and each screen opens where it was left. `place`: the name its place is kept by.)
  const box = useRef(null); useWindowPlace(box, place);
  // (On a phone the menu is a strip: the page he is on is brought into it.)
  const strip = useRef(null);
  useEffect(() => { strip.current?.querySelector("[aria-pressed=true]")?.scrollIntoView({ block: "nearest", inline: "nearest" }); }, [tab]);
  // i18n-ignore: the window's classes.
  const look = `ohc-screen oh-win ${className}`.trim();
  const ends = spot ? <PageElsewhere screen={spot.screen} tab={tab} who={spot.name || spot.who} /> : null;
  return <section className={look} role="dialog" aria-label={name} ref={box}
    onInput={({ target }) => { const form = target.closest?.("form"); if (form) writing.current = form; else if (target.matches?.(WRITTEN)) begun.current = target; }}
    onClickCapture={({ target }) => { if (target.closest?.("button")) begun.current = null; }} onSubmit={() => { writing.current = null; }}>
    <header className="ohc-header">
      {back && <button type="button" className="oh-win-back" aria-label="Back" onClick={back.go}><span aria-hidden="true">‹ </span><span data-no-translate>{back.said}</span></button>}
      <h2>{name}</h2>
      {beside}
      <button type="button" className="ohc-close oh-win-close" aria-label="Close" onClick={onClose}>✕</button>
    </header>
    {tabs?.length ? <div className="oh-win-body">
      <nav className="oh-win-nav" aria-label={name} ref={strip}>{tabs.map(([key, label]) => <button type="button" key={key} aria-pressed={key === tab} onClick={() => onTab(key)}>{label}</button>)}</nav>
      <div className="ohc-main" key={page}>{children}{ends}</div>
    </div> : tabs ? <div className="ohc-main oh-win-only" key={page}>{children}{ends}</div> : children}
  </section>;
}
export default OneWindow;
