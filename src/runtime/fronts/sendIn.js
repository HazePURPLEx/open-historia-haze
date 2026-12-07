/*! Open Historia — formations of the map sent onto a battlefield from the war room © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// "my custom units dont appear in warrooms, they appear as ordinary troops and
// you cant call them as formations" (a player, 2026-12-07).
//
// A formation of the player's on the map (one of the scenario's own unit types
// above all: a titan, a legion of war robots) is taken onto a battlefield only
// where it stands near the line (battle.js absorbUnit, NAMED_WITHIN_KM). One
// kept at home never fights there. So the war room can SEND one in: it is
// written onto the battlefield's record (the carry, as a deployment is), and
// when time next passes the engine takes it in as a named troop
// (engine.js sendInFormations), on its country's deployment line where one is
// drawn, else on its side's own ground along the line nearest where it stands.
// It fights there by its type's figures, as any named troop of a type does.
//
//   carry.send   [[{ country, unitId }...], [...]]   a list a side
//
// Pure, and runs in bare node.

import { HOLDER_SIDE_A, HOLDER_SIDE_B } from "./constants.js";

// The most formations a side may have waiting to be sent in.
export const SEND_MOST = 12;

// The kinds that fight on a battlefield's ground (battle.js KIND_OF_TYPE).
const LAND_KINDS = Object.freeze(["infantry", "armor", "artillery"]);
export const isLandKind = (type) => LAND_KINDS.includes(String(type ?? ""));

const clean = (value, most = 200) => String(value ?? "").replace(/\s+/g, " ").trim().slice(0, most).trim();
const isSide = (side) => side === HOLDER_SIDE_A || side === HOLDER_SIDE_B;
const carryOf = (record) => (record?.brief && typeof record.brief.carry === "object" && record.brief.carry ? record.brief.carry : {});

// The formations waiting to be sent in, a list a side, checked: a formation once.
export const readSend = (value) => {
  const seen = new Set();
  return [HOLDER_SIDE_A, HOLDER_SIDE_B].map((side) => {
    const kept = [];
    for (const raw of Array.isArray(value) && Array.isArray(value[side]) ? value[side] : []) {
      const country = clean(raw?.country, 120);
      const unitId = clean(raw?.unitId, 120);
      if (!country || !unitId || seen.has(unitId) || kept.length >= SEND_MOST) continue;
      seen.add(unitId);
      kept.push({ country, unitId });
    }
    return kept;
  });
};

export const hasSend = (send) => Array.isArray(send) && send.some((list) => Array.isArray(list) && list.length > 0);

// A side's formations waiting to be sent in on a record.
export const sentOf = (record, side) => (isSide(side) ? readSend(carryOf(record).send)[side] : []);

// A record with a formation of a country's put down to be sent in when time next passes, or (off) taken off again.
export const withSentFormation = (record, side, { country, unitId, off = false } = {}) => {
  const name = clean(country, 120);
  const id = clean(unitId, 120);
  if (!record || !isSide(side) || !name || !id) return record;
  const send = readSend(carryOf(record).send);
  const others = send[side].filter((entry) => entry.unitId !== id);
  send[side] = off ? others : [...others, { country: name, unitId: id }].slice(-SEND_MOST);
  const carry = { ...carryOf(record) };
  if (hasSend(send)) carry.send = send;
  else delete carry.send;
  return { ...record, brief: { ...record.brief, carry } };
};
