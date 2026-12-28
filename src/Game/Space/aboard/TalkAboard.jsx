/*! Open Historia — talking to somebody of his crew © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// The talking screen of a walk (talk/TalkPanel.jsx) with all there is to know of them beside it. Over the walk aboard, `spot` is the room they stand in; from the card of the
// crew it is "", and they are at their post. What the AI is told of them is runtime/space/age/crewed.js crewLine.
import React, { useEffect, useMemo } from "react";
import { createPortal } from "react-dom";
import { JOBS } from "../../../runtime/space/age/crew.js";
import { crewBy, shipCalled, withCrewMet } from "../../../runtime/space/age/crewed.js";
import { OWN_DESIGN, ownShips } from "../../../runtime/space/age/pilot.js";
import { useRuntimeState } from "../../../runtime/useRuntimeState.js";
import { useEscape } from "../../GameUI/useEscape.js";
import { PersonFace } from "../people/PersonFace.jsx";
import { meeting } from "../talk/inGame.js";
import { TalkPanel } from "../talk/TalkPanel.jsx";
import { CrewFacts } from "./Crew.jsx";
import { postOf } from "./ofShip.js";
import "./crew.css";

// (Until the game has an hour of its own: as on a walk, walk/Walk.jsx.)
const HOUR = 11;
const Closes = ({ onClose }) => { useEscape(onClose); return null; };
export function TalkAboard({ id, spot = "", onAnswer, onClose }) {
  const world = useRuntimeState("world", (value) => value), date = useRuntimeState("game", (value) => value?.gameDate || ""), one = world ? crewBy(world, id) : null, kind = one ? ownShips(world).find((ship) => ship.id === one.ship)?.kind : "";
  const name = one?.name || "", role = one ? JOBS[one.job].name : "", at = spot || (one ? postOf(world, kind, one) : "");
  // i18n-ignore: the model's own data, never shown.
  const place = one ? (one.ship === OWN_DESIGN ? "his own ship" : `the ${shipCalled(world, one.ship)}`) : "";
  const { speak } = useMemo(() => meeting({ person: { author: name, role }, meets: (its, when) => { const met = withCrewMet(its, id, when.date); return met.problem ? met : met.world; }, here: () => ({ aboard: true, place, spot: { at }, hour: HOUR }) }), [id, name, role, at, place]);
  useEffect(() => { document.body.dataset.talking = ""; return () => { delete document.body.dataset.talking; }; }, []);
  if (!one) return null;
  const both = <><section className="oh-crew-facts" aria-label={`About ${name}`}><CrewFacts one={one} world={world} /></section><TalkPanel key={id} name={name} who={role} speak={speak} buy={null} leave={spot ? "Walk on" : "Close"} onAnswer={onAnswer} onClose={onClose} /></>;
  return spot ? both : createPortal(<div className="oh-crew-talk"><Closes onClose={onClose} /><PersonFace one={one} date={date} big />{both}</div>, document.body);
}
