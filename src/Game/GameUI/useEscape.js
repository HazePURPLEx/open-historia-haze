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
export const opened = (close) => {
  if (!open.length && typeof window !== "undefined") window.addEventListener("keydown", pressed);
  open.push(close);
  return () => {
    const at = open.lastIndexOf(close);
    if (at >= 0) open.splice(at, 1);
    if (!open.length && typeof window !== "undefined") window.removeEventListener("keydown", pressed);
  };
};
export const useEscape = (onClose) => {
  const ref = useRef(onClose);
  ref.current = onClose;
  useEffect(() => opened(() => ref.current?.()), []);
};
// The same, inside a window whose own code returns early before it could call a hook.
export const EscapeCloses = ({ onClose }) => { useEscape(onClose); return null; };
