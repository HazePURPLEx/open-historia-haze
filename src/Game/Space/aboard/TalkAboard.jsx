/*! Open Historia — talking to somebody of his crew © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// The talking screen of a walk (talk/TalkPanel.jsx) with all there is to know of them beside it. Over the walk aboard, `spot` is the room they stand in; from the card of the
// crew it is "", and they are at their post. What the AI is told of them is runtime/space/age/crewed.js crewLine.
import React, { useEffect, useMemo, useState } from "react";
import { createPortal } from "react-dom";
import { JOBS } from "../../../runtime/space/age/crew.js";
import { crewBy, shipCalled, withCrewMet } from "../../../runtime/space/age/crewed.js";
import { OWN_DESIGN, ownShips } from "../../../runtime/space/age/pilot.js";
import { computerNamed, reportOf } from "../../../runtime/space/age/vesper.js";
import { useRuntimeState } from "../../../runtime/useRuntimeState.js";
import { Evening } from "../../GameUI/evening/Evening.jsx";
import { useEscape } from "../../GameUI/useEscape.js";
import { timeNow } from "../../Live/clock.js";
import { PersonFace } from "../people/PersonFace.jsx";
import { meeting } from "../talk/inGame.js";
import { TalkPanel } from "../talk/TalkPanel.jsx";
import { CrewFacts } from "./Crew.jsx";
import { postOf } from "./ofShip.js";
import "./crew.css";

// i18n-ignore: the model's own data, never shown.
const placeTold = (world, ship) => (ship === OWN_DESIGN ? "his own ship" : `the ${shipCalled(world, ship)}`);
const Closes = ({ onClose }) => { useEscape(onClose); return null; };
const ABOARD = Object.freeze({ aboard: true });
export function TalkAboard({ id, spot = "", onAnswer, onClose }) {
  const [evening, setEvening] = useState(false), [no, setNo] = useState("");
  const world = useRuntimeState("world", (value) => value), date = useRuntimeState("game", (value) => value?.gameDate || ""), one = world ? crewBy(world, id) : null, kind = one ? ownShips(world).find((ship) => ship.id === one.ship)?.kind : "";
  const name = one?.name || "", role = one ? JOBS[one.job].name : "", at = spot || (one ? postOf(world, kind, one) : "");
  const place = one ? placeTold(world, one.ship) : "";
  const meets = useMemo(() => (its, when) => { const met = withCrewMet(its, id, when.date); return met.problem ? met : met.world; }, [id]);
  const { speak, change } = useMemo(() => meeting({ person: { author: name, role }, meets, here: () => ({ aboard: true, place, spot: { at }, hour: timeNow().hour }) }), [name, role, at, place, meets]);
  useEffect(() => { document.body.dataset.talking = ""; return () => { delete document.body.dataset.talking; }; }, []);
  if (!one) return null;
  if (evening) return <Evening name={name} role={role} drawn={one.who} at="mess" place={place} there here={ABOARD} meets={meets} onHome={() => setEvening(false)} onClose={onClose} />;
  const both = <><section className="oh-crew-facts" aria-label={`About ${name}`}><CrewFacts one={one} world={world} /></section><TalkPanel key={id} name={name} who={role} speak={speak} buy={null} leave={spot ? "Walk on" : "Close"} onAnswer={onAnswer} onClose={onClose}><div className="oh-talk-more"><button type="button" onClick={() => void change(meets).then((problem) => setEvening(!problem)).catch((error) => setNo(String(error?.message || error)))}>Spend the evening</button>{no && <p role="alert">{no}</p>}</div></TalkPanel></>;
  return spot ? both : createPortal(<div className="oh-crew-talk"><Closes onClose={onClose} /><PersonFace one={one} date={date} big />{both}</div>, document.body);
}

/** The ship's computer, before him on the bridge: what she has to report is there already, and the AI answers for her once he says something. */
export function TalkToComputer({ ship, onClose }) {
  const world = useRuntimeState("world", (value) => value), date = useRuntimeState("game", (value) => String(value?.gameDate ?? "").slice(0, 10)), name = computerNamed(world), role = "Your ship's computer", place = placeTold(world, ship), [said] = useState(() => reportOf(world, ship, date).map((text) => ({ from: "them", text: `${text}.` })));
  const { speak } = useMemo(() => meeting({ person: { author: name, role }, meets: (its) => its, here: () => ({ aboard: true, place, spot: { at: "bridge" }, hour: timeNow().hour }) }), [name, place]);
  useEffect(() => { document.body.dataset.talking = ""; return () => { delete document.body.dataset.talking; }; }, []);
  return <TalkPanel name={name} who={role} said={said} speak={speak} buy={null} leave="Walk on" onClose={onClose} />;
}
