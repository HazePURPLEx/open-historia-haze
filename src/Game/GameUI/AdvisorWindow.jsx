/*! Open Historia — moving the Advisor's panel, and reading long messages in it © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
import React, { useEffect, useRef, useState } from "react";
import { uiString } from "../../runtime/translator.js";
import { sized } from "../../runtime/interfaceSize.js";
import { DRAG_FROM, SIDE_NEAR, advisorPlace, pulled, putAdvisor, screenNow, turnAdvisor, useAdvisorPlace, withinScreen } from "./advisorPlace.js";
import "./advisorWindow.css";

const HEADS = [".oh-ga-tabs", ".oh-advisor-header", ".oh-advisor-recipient-top", ".oh-ga-head"].join(), EDGES = ["n", "s", "e", "w", "ne", "nw", "se", "sw"];
const draw = (box, at) => { box.style.left = `${at.x}px`; box.style.top = `${at.y}px`; box.style.width = `${at.w}px`; box.style.height = `${at.h}px`; };

// Follows one pointer from its press to its release. `onEnd(event, taken)`: taken is false when it was called off (pointercancel).
const followPointer = (event, onMove, onEnd) => {
  const id = event.pointerId, mine = (act) => (one) => { if (one.pointerId === id) act(one); };
  const move = mine(onMove), up = mine((one) => { stop(); onEnd(one, true); }), off = mine((one) => { stop(); onEnd(one, false); });
  const stop = () => { window.removeEventListener("pointermove", move); window.removeEventListener("pointerup", up); window.removeEventListener("pointercancel", off); };
  window.addEventListener("pointermove", move); window.addEventListener("pointerup", up); window.addEventListener("pointercancel", off);
};

// Where the panel stands, for its outermost box: its style off the side, and the press that begins a drag by its heading.
export const useAdvisorWindow = ({ isMobile, open }) => {
  const kept = useAdvisorPlace(), off = kept.off && !isMobile, box = useRef(null), [, setScreen] = useState(0), [atSide, setAtSide] = useState(false), [moving, setMoving] = useState(false);
  // (A smaller window moves it in and keeps where he put it, for when there is room again.)
  useEffect(() => {
    if (!off) return undefined;
    const again = () => setScreen((n) => n + 1);
    window.addEventListener("resize", again); return () => window.removeEventListener("resize", again);
  }, [off]);
  const at = off ? withinScreen(kept, screenNow(), sized(1)) : null;

  const onPointerDown = (event) => {
    if (isMobile || event.button !== 0 || !(event.target instanceof Element) || !event.target.closest(HEADS) || event.target.closest("input, textarea, select")) return;
    const panel = box.current, was = panel.getBoundingClientRect(), from = { x: event.clientX, y: event.clientY };
    let now = null, side = false;
    followPointer(event, (one) => {
      if (!now && Math.hypot(one.clientX - from.x, one.clientY - from.y) < DRAG_FROM) return;
      const screen = screenNow(), size = sized(1);
      if (!now) {
        setMoving(true);
        // Off the side it is as wide as it was there, and not as high as the screen.
        if (!advisorPlace().off) putAdvisor({ off: true, x: was.x, y: was.y, w: was.width, h: screen.height - 264 * size });
      }
      const held = withinScreen({ ...advisorPlace(), x: was.x, y: was.y }, screen, size);
      now = withinScreen({ ...held, x: was.x + one.clientX - from.x, y: was.y + one.clientY - from.y }, screen, size);
      side = one.clientX > screen.width - SIDE_NEAR;
      setAtSide(side); draw(panel, now);
    }, (one, taken) => {
      if (!now) return;
      setMoving(false); setAtSide(false);
      // (The press ends on a button as often as not, and is no press of that button.)
      const swallow = (click) => { click.stopPropagation(); click.preventDefault(); };
      window.addEventListener("click", swallow, { capture: true, once: true }); setTimeout(() => window.removeEventListener("click", swallow, { capture: true }), 0);
      putAdvisor(taken && side ? { off: false } : { off: true, ...now });
    });
  };
  const onPull = (event, edge) => {
    if (event.button !== 0) return;
    event.preventDefault(); event.stopPropagation();
    const from = { ...at }, start = { x: event.clientX, y: event.clientY };
    let now = null;
    setMoving(true);
    followPointer(event, (one) => { now = pulled(from, edge, one.clientX - start.x, one.clientY - start.y, screenNow(), sized(1)); draw(box.current, now); },
      () => { setMoving(false); if (now) putAdvisor({ off: true, ...now }); });
  };

  return {
    off, box, onPointerDown, moving,
    // (Shut, it is out of sight where it stands: it has no edge to slide behind.)
    style: off ? { left: `${at.x}px`, top: `${at.y}px`, width: `${at.w}px`, height: `${at.h}px`, right: "auto", bottom: "auto", boxSizing: "border-box", transform: "none", transition: "none", visibility: open ? "visible" : "hidden" } : null,
    handles: off && open ? EDGES.map((edge) => <div key={edge} className="oh-advisor-pull" data-edge={edge} aria-hidden="true" onPointerDown={(event) => onPull(event, edge)} />) : null,
    target: atSide ? <div className="oh-advisor-side-target" aria-hidden="true" /> : null,
  };
};

// Beside Close: off the side into a window of its own, and back. (The heading can be dragged as well.)
export const AdvisorTurn = () => {
  const off = useAdvisorPlace().off, says = uiString(off ? "Put it back at the side" : "Make it a window you can move");
  return <button type="button" className="oh-tap oh-advisor-turn" title={says} aria-label={says} onClick={(event) => turnAdvisor(event.currentTarget.closest(".oh-advisor-drawer")?.getBoundingClientRect().width || sized(400))}>
    <svg aria-hidden="true" width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round">{off ? <path d="M4 5h16v14H4zM14 5v14" /> : <path d="M12 3v18M3 12h18M9.500 5.500 12 3l2.500 2.500M9.500 18.500 12 21l2.500-2.500M5.500 9.500 3 12l2.500 2.500M18.500 9.500 21 12l-2.500 2.500" />}</svg>
  </button>;
};

// His own long message: its first lines, and the rest when he asks for it.
export const LongWords = ({ text }) => {
  const said = String(text ?? ""), long = said.length > 600 || said.split("\n").length > 12, [all, setAll] = useState(false), box = useRef(null);
  if (!long) return said;
  const turn = () => { setAll(!all); if (all) requestAnimationFrame(() => box.current?.scrollIntoView({ block: "nearest" })); };
  return <div ref={box}><div className="oh-advisor-long" data-all={all ? "" : undefined}>{said}</div><button type="button" className="oh-tap-row oh-advisor-long-turn" aria-expanded={all} onClick={turn}>{uiString(all ? "Fold it" : "Show all of it")}</button></div>;
};

// The list keeps to its newest line until he scrolls up himself. Only his own way up counts: while an answer grows, the list is often far from its end for
// a moment, and taking that for his hand stopped it partway through every long answer.
export const readScroll = (box, last, following) => {
  const left = box.scrollHeight - box.scrollTop - box.clientHeight;
  return { top: box.scrollTop, following: left < 60 || (following && box.scrollTop >= last - 1), away: left > 240 };
};
export const toNewest = (box, smooth = false) => { if (box) box.scrollTo({ top: box.scrollHeight, behavior: smooth && !globalThis.matchMedia?.("(prefers-reduced-motion: reduce)").matches ? "smooth" : "auto" }); };
export const Newest = ({ shown, onPress }) => (shown ? <div className="oh-advisor-newest"><button type="button" onClick={onPress}><span aria-hidden="true">↓</span> {uiString("Newest")}</button></div> : null);
