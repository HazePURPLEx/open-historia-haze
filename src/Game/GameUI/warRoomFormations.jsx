/*! Open Historia — the war room's formations © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// "my custom units dont appear in warrooms, they appear as ordinary troops and
// you cant call them as formations" (a player, 2026-12-07).
//
// In the drawer, the player's land formations: those fighting on this
// battlefield, each by its own name and, where it is one of the scenario's own
// unit types, that type's mark and name; and those on the map that are on no
// battlefield, each with Send in. A formation sent in is taken onto this
// battlefield when time next passes, wherever it stood (runtime/fronts/sendIn.js,
// engine.js sendInFormations), and fights there by its type's figures. Like the
// rail, this only shows and asks: the panel (warRoom.jsx) sends the order.

import React from "react";
import { isLandKind, sentOf } from "../../runtime/fronts/sendIn.js";
import { foldBattlefieldName } from "../../runtime/fronts/record.js";
import { getUnitTypeOf } from "../Map/unitsController.js";
import { unitKindGlyph, unitKindLabel } from "./forces.jsx";
import { BONE_SOFT, linkStyle, stencilStyle, trayStyle } from "./warRoomTheme.js";

const softText = { color: BONE_SOFT, fontSize: "0.72rem", lineHeight: 1.4 };
const fold = (value) => String(value ?? "").trim().toLowerCase();

const Heading = ({ children }) => (
  <div style={{ alignItems: "center", display: "flex", gap: "0.55rem", marginTop: "0.8rem" }}>
    <div style={stencilStyle}>{children}</div>
    <div aria-hidden="true" style={{ background: "rgba(201,165,76,0.3)", flex: 1, height: "1px" }} />
  </div>
);

const Row = ({ unit, children, action = null }) => (
  <div data-oh-war-room-formation={unit.id} style={{ ...trayStyle(false), alignItems: "center", display: "flex", gap: "0.55rem", marginTop: "0.3rem", padding: "0.4rem 0.5rem" }}>
    <span aria-hidden="true" style={{ flex: "0 0 auto", fontSize: "1.05rem", lineHeight: 1 }}>{unitKindGlyph(unit)}</span>
    <div style={{ flex: 1, minWidth: 0 }}>
      <div data-no-translate style={{ fontSize: "0.8rem", fontWeight: 700, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{unit.name}</div>
      <div data-no-translate style={softText}>{unitKindLabel(unit)} · {Math.round(Number(unit.strength) || 0)}%</div>
      {children && <div style={softText}>{children}</div>}
    </div>
    {action}
  </div>
);

//   world, country   the world and the player's country
//   record, side     the battlefield shown, and the player's side of it
//   locked           nothing can be ordered now
//   onSend(op)       sends a war room op ({ op: "send", battlefield, unit, off? })
export const FormationsList = ({ world, country, record, side, locked, onSend }) => {
  if (!record || (side !== 0 && side !== 1)) return null;
  const mine = (Array.isArray(world?.units) ? world.units : [])
    .filter((unit) => unit && fold(unit.ownerCode ?? unit.owner) === fold(country) && isLandKind(unit.type) && unit.covert !== true);
  // The scenario's own unit types first, then the rest, each by name.
  const ordered = mine.slice().sort((a, b) => Number(Boolean(getUnitTypeOf(b))) - Number(Boolean(getUnitTypeOf(a))) || String(a.name).localeCompare(String(b.name)));
  const here = ordered.filter((unit) => foldBattlefieldName(unit.committedTo) === foldBattlefieldName(record.name));
  const free = ordered.filter((unit) => !String(unit.committedTo ?? "").trim());
  const sent = new Set(sentOf(record, side).map((entry) => entry.unitId));
  if (here.length === 0 && free.length === 0) return null;
  return (
    <>
      <Heading>Formations</Heading>
      {here.map((unit) => <Row key={unit.id} unit={unit}>Fighting here.</Row>)}
      {free.length > 0 && <div style={{ ...softText, marginTop: "0.4rem" }}>On the map and on no battlefield. One sent in comes onto this battlefield when time next passes, on your deployment line where you drew one, and fights there as what it is.</div>}
      {free.map((unit) => {
        const going = sent.has(String(unit.id));
        return (
          <Row
            key={unit.id}
            unit={unit}
            action={(
              <button type="button" className="oh-tap" disabled={locked} onClick={() => onSend({ op: "send", battlefield: record.name, unit: unit.id, ...(going ? { off: true } : {}) })} style={{ ...linkStyle, alignSelf: "center", flex: "0 0 auto" }}>
                {going ? <>Cancel</> : <>Send in</>}
              </button>
            )}
          >
            {going ? <>Coming in when time next passes.</> : null}
          </Row>
        );
      })}
    </>
  );
};
