/*! Open Historia — made worlds in the game: the surfaces and the grain, once for the whole game © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
import { paintLeaves } from "../leaves.js";
import { grainOf } from "../look.js";
import { loadScans } from "../../walk/scans.js";
import { evenSkins, loadSkins } from "../skins.js";

let grain = null, skins = null, leaves = null, coming = null;
const from = (import.meta.env?.BASE_URL || "/").replace(/\/*$/, "/");
export const madeGrain = () => (grain ||= grainOf());
/** The leaves and blades of all plants, painted the first time a world has any. */
export const madeLeaves = () => (leaves ||= paintLeaves());
/** { value: the picture of all surfaces }, even everywhere until it has come. It stays: whatever world he flies to next has the same. */
export const madeSkins = () => (skins ||= { value: evenSkins() });
/** Settles once they are there, or can't be had. */
export const skinsReady = () => (coming ||= Promise.all([loadScans(), loadSkins(`${from}space-age/made/skins.webp`).then((made) => { const its = madeSkins(), was = its.value; its.value = made; was.dispose(); }, (error) => console.warn("[made] the surfaces didn't come", error))]));
