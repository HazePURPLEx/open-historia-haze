/*! Open Historia — the Fate Engine's battles: a kind of ship as one of the engine's own looks © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// How strong, how quick and how well armed it is stays as battleKinds.js has the kind; its size and where its guns stand are the ship's own (made/ships).
import { KINDS } from "../../../../runtime/space/battleKinds.js";
import { METRES } from "../../../../runtime/space/shipSizes.js";
import { SHIPS } from "../ships/index.js";

/** The gun such a ship has at the places of a kind of gun. */
export const armOf = (key, gun) => SHIPS[key]?.arms?.[gun];

const kept = new Map();
/** The kind `kind` as the ship `key` (made/ships/index.js), in the lengths of a battle. (A gun it has no place for, it doesn't have.) */
export const shipKind = (kind, key) => {
  const name = `${kind}:${key}`; if (!kept.has(name)) {
    const k = KINDS[kind], { long, half, guns } = SHIPS[key], put = ([x, y, z, face]) => [x / METRES, y / METRES, z / METRES, face];
    kept.set(name, Object.freeze({ ...k, look: key, size: 1, turrets: 1, long: long / METRES, half: half.map((v) => v / METRES), guns: k.guns.filter((g) => guns[g.kind]).map((g) => ({ ...g, at: guns[g.kind].map(put) })) }));
  } return kept.get(name);
};
