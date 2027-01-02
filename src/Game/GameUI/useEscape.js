/*! Open Historia — Escape closes the window on top © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// The big windows of one person's game (power/PowerScreen.jsx, power/UnitDesigner.jsx) close on Escape wherever the focus is, the one opened
// last first. Not while he is typing somewhere: there the key is that box's own.
import { useEffect, useRef } from "react";

const open = [];
export const isTyping = (target) => Boolean(target?.closest?.("input, textarea, select, [contenteditable=true]"));
// Whether `event` is one that closes the top window, and closes it.
export const pressed = (event) => {
  if (event.key !== "Escape" || event.isComposing || event.defaultPrevented || !open.length || isTyping(event.target)) return false;
  event.preventDefault();
  open.at(-1)();
  return true;
};
// Whether a window has Escape now: what is under it, such as the map (PoliticalMap.jsx), leaves the key to it.
export const escapeTaken = () => open.length > 0;
// `under`: what lies under everything else, such as the map of space (SpaceMap.jsx). It hears the key last, whenever it came.
export const opened = (close, under = false) => {
  if (!open.length && typeof window !== "undefined") window.addEventListener("keydown", pressed);
  if (under) open.unshift(close); else open.push(close);
  return () => {
    const at = open.lastIndexOf(close);
    if (at >= 0) open.splice(at, 1);
    if (!open.length && typeof window !== "undefined") window.removeEventListener("keydown", pressed);
  };
};
// `on`: whether it has the key just now.
export const useEscape = (onClose, on = true, under = false) => {
  const ref = useRef(onClose);
  ref.current = onClose;
  useEffect(() => (on ? opened(() => ref.current?.(), under) : undefined), [on, under]);
};
// The same, inside a window whose own code returns early before it could call a hook.
export const EscapeCloses = ({ onClose }) => { useEscape(onClose); return null; };

// Whether the game's menu, Settings or another page over everything was open as he pressed Escape. Those listen for the key themselves, and may be
// gone from the page before what is under them hears of it: it is looked up first.
let covered = false;
export const coverAtPress = () => covered;
if (typeof window !== "undefined") window.addEventListener?.("keydown", (event) => { if (event.key === "Escape") covered = Boolean(document.querySelector(".oh-menu-card, [aria-modal=true]")); }, true);

// Where the key is the map's and what stands beside it: on the map, and on the bars round it, where the focus is once a window opened from there has closed.
export const ROUND_THE_MAP = ".oh-flat, [data-oh-map-bar], .oh-menu, .oh-live-buttons, [data-oh-clear]";

// What stands beside the map and stays there while he goes on, such as Events: Escape closes it once nothing else is left to close, no window and
// nothing on the map (PoliticalMap.jsx, data-back).
const beside = [];
export const pressedBeside = (event, page = document) => {
  if (event.key !== "Escape" || event.isComposing || event.defaultPrevented || covered || open.length || !beside.length || isTyping(event.target)) return false;
  if (page.querySelector(".oh-flat[data-back]") || !(event.target === page.body || event.target?.closest?.(`${ROUND_THE_MAP}, [data-oh-beside]`))) return false;
  event.preventDefault();
  beside.at(-1)();
  return true;
};
const heard = (event) => pressedBeside(event);
export const openedBeside = (close) => {
  if (!beside.length && typeof window !== "undefined") window.addEventListener("keydown", heard);
  beside.push(close);
  return () => {
    const at = beside.lastIndexOf(close);
    if (at >= 0) beside.splice(at, 1);
    if (!beside.length && typeof window !== "undefined") window.removeEventListener("keydown", heard);
  };
};
// The same for a press that somebody else has already heard, and had nothing of its own to close: true if there was something.
export const closeBeside = () => { if (!beside.length) return false; beside.at(-1)(); return true; };
export const EscapeClosesBeside = ({ onClose }) => {
  const ref = useRef(onClose);
  ref.current = onClose;
  useEffect(() => openedBeside(() => ref.current?.()), []);
  return null;
};
