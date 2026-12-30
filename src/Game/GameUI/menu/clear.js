/*! Open Historia — whether the picture has the screen to itself © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// "A: Clear view" (Menu.jsx): on a computer, in a game played as one person. `oh-clear` on the page says so to the stylesheets.
import { useLayoutEffect } from "react";
import { useIsMobile } from "../../../runtime/useIsMobile.js";
import { useDockGeometry } from "../hudDock.js";

// "Have another action bar at the bottom" (the owner, 30 December 2026): there are two rows of buttons at the left, and what stands over them begins higher by the second (menu.css `--oh-bars-up`, nothing
// where there is one). How high what stands over the buttons along the bottom begins, in rem.
export const OVER_ALONG_REM = 4.4;
export const useClear = () => { const mobile = useIsMobile(), { bar } = useDockGeometry(); return bar && !mobile; };
export const useClearPage = (clear) => { useLayoutEffect(() => { document.documentElement.classList.toggle("oh-clear", clear); return () => document.documentElement.classList.remove("oh-clear"); }, [clear]); };
