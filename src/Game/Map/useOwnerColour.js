/*! Open Historia — an owner's own colour, as the maps have it © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
import { useEffect, useMemo, useState } from "react";
import { getNationColors } from "../../runtime/assets.js";
import { createOwnerRgbResolver, ownerDisplayCss } from "./ownerColors.js";

// (owner) => a CSS colour; `unowned` for nobody's. Read again when the colours change, as MarkersLayer.jsx does.
export const useOwnerColour = (polityOverrides, unowned) => {
  const [colorMap, setColorMap] = useState({});
  useEffect(() => {
    let cancelled = false, generation = 0;
    const refresh = () => { const current = ++generation; getNationColors().then((next) => { if (!cancelled && current === generation) setColorMap(next); }).catch(() => {}); };
    refresh(); window.addEventListener("oh:colors-updated", refresh); window.addEventListener("oh:active-game-changed", refresh);
    return () => { cancelled = true; window.removeEventListener("oh:colors-updated", refresh); window.removeEventListener("oh:active-game-changed", refresh); };
  }, []);
  return useMemo(() => { const resolve = createOwnerRgbResolver(colorMap, polityOverrides); return (owner) => ownerDisplayCss(resolve, owner, unowned); }, [colorMap, polityOverrides, unowned]);
};
