/*! Open Historia — the pages with a button of their own, on a phone © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// The second bar of a computer (Menu.jsx Along), for a phone: over the bar along the bottom while You, People or one of these pages is open, and gone again with them, so that the map keeps its room.
// It goes sideways under a finger where its names don't all fit.
import React, { useEffect, useRef } from "react";
import { useRuntimeState } from "../../../runtime/useRuntimeState.js";
import { Icon } from "./icons.jsx";
import { OWN_PAGES, openOwnPage } from "./ownPages.js";
import "./menu.css";

export function OwnBar({ panel, own, onShut }) {
  const world = useRuntimeState("world", (value) => value), row = useRef(null);
  // (The one that is open is brought into sight, or the first of those that were in the window he looks at.)
  useEffect(() => { row.current?.querySelector(own ? "[aria-current]" : `[data-of=${panel}]`)?.scrollIntoView({ block: "nearest", inline: "center" }); }, [own, panel]);
  return <nav className="oh-own-bar" aria-label="Pages of your own" ref={row}>
    {OWN_PAGES.filter(({ there }) => !there || there(world)).map((one) => <button type="button" key={one.key} data-of={one.panel} aria-current={own === one ? "page" : undefined} onClick={() => (own === one ? onShut(one.panel) : openOwnPage(one))}><Icon name={one.icon} /><span>{one.name}</span></button>)}
  </nav>;
}
