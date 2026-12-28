/*! Open Historia — whether the picture has the screen to itself © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// "A: Clear view" (Menu.jsx): on a computer, in a game played as one person. `oh-clear` on the page says so to the stylesheets.
import { useLayoutEffect } from "react";
import { useIsMobile } from "../../../runtime/useIsMobile.js";
import { useDockGeometry } from "../hudDock.js";

// Where what stands beside the Menu button begins.
export const BESIDE_MENU = "11rem";
export const useClear = () => { const mobile = useIsMobile(), { bar } = useDockGeometry(); return bar && !mobile; };
export const useClearPage = (clear) => { useLayoutEffect(() => { document.documentElement.classList.toggle("oh-clear", clear); return () => document.documentElement.classList.remove("oh-clear"); }, [clear]); };
