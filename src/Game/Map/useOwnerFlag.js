/*! Open Historia — an owner's own flag © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
import { useEffect, useMemo, useState } from "react";
import { getNationFlags } from "../../runtime/assets.js";
import { bundledFlagUrl } from "../../runtime/countryFlags.js";
import { buildPolityIdentityIndex } from "../../runtime/polityIdentity.js";
import { resolvePolityFlag } from "../../runtime/polityFlags.js";

// (owner) => the address of its flag as a picture a canvas can take, or "" for one that has none. Read again when a flag is changed.
export const useOwnerFlag = (world) => {
  const [flags, setFlags] = useState({}), overrides = world?.polityOverrides;
  useEffect(() => {
    let cancelled = false, generation = 0;
    const refresh = () => { const current = ++generation; getNationFlags().then((next) => { if (!cancelled && current === generation) setFlags(next || {}); }).catch(() => {}); };
    refresh(); window.addEventListener("oh:flags-updated", refresh); window.addEventListener("oh:active-game-changed", refresh);
    return () => { cancelled = true; window.removeEventListener("oh:flags-updated", refresh); window.removeEventListener("oh:active-game-changed", refresh); };
  }, []);
  return useMemo(() => {
    const own = { polityOverrides: overrides }, identityIndex = buildPolityIdentityIndex(own), known = new Map();
    return (owner) => { if (!owner) return ""; if (!known.has(owner)) known.set(owner, bundledFlagUrl(resolvePolityFlag({ polity: { name: owner, code: owner }, world: own, flags, identityIndex }).imageUrl, { raster: true }) || ""); return known.get(owner); };
  }, [overrides, flags]);
};
