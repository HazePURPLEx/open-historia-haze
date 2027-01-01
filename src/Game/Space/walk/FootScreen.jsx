/*! Open Historia — on foot: what is written over the picture © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// `onCall`: calls his ship to him, where it is far off, else null. `foot` is useFoot's. `shown`: he is out and nothing else is before him. The talk and his things come from here too; the frame round it needs the class `oh-walk`.
import React from "react";
import { ARMS } from "../../../runtime/carriedArms.js";
import { timeNow } from "../../Live/clock.js";
import { TimeHere } from "../../Live/LiveTime.jsx";
import { setMode } from "../seat/seat.js";
import { TalkHere } from "../talk/TalkHere.jsx";
import { TalkHint } from "../talk/TalkPanel.jsx";
import { SavedThings } from "./things/SavedThings.jsx";
import "./walk.css";

export const FootScreen = ({ foot, plays, shown, colony, onCall = null }) => {
  const { near, doors, talk, things, arms, hand, free, said, over, digs } = foot, set = (key) => (box) => { over.current[key] = box; };
  return <>
    <div className="oh-walk-over" hidden={!shown}>
      <i className="oh-walk-red" ref={set("red")} /><div className="oh-walk-scope" ref={set("scope")} hidden>{SCOPE}</div>
      <div className="oh-walk-cross" ref={set("cross")} hidden><i /><i /><i /><i /></div>
      <p className="oh-talk-passing" ref={set("passes")} hidden />
      {near && plays && <TalkHint name={near.name} />}
      {doors && !near && plays && <p className="oh-talk-hint">These doors stay shut. You can only look in.</p>}
      {said && <p className="oh-walk-said" role="status">{said}</p>}
      {free && plays && <p className="oh-walk-how">Hold the left mouse button and move to look round</p>}
      <div className="oh-walk-bar" data-of="health" ref={set("health")} hidden><span>Health</span><div><i /></div></div>
      <div className="oh-walk-bar" data-of="air" ref={set("air")} hidden><span>Air here <b /></span><div><i /></div></div>
      {arms.length > 0 && !talk && <ul className="oh-walk-arms">{arms.slice(0, 9).map((one, n) => <li key={one.id} data-on={one.id === hand ? "" : undefined}><kbd>{n + 1}</kbd> <span data-no-translate={ARMS[one.arm].name === one.name ? undefined : ""}>{one.name}</span></li>)}</ul>}
    </div>
    {shown && <div className="oh-walk-time"><TimeHere /></div>}
    <nav className="oh-walk-ways" hidden={!shown || foot.busy}>{onCall && <button type="button" onClick={onCall}>Call your ship <kbd>C</kbd></button>}<button type="button" onClick={foot.open}>Your equipment <kbd>I</kbd></button><button type="button" onClick={() => setMode("pause")}>Pause <kbd>Esc</kbd></button></nav>
    {shown && plays && <p className="oh-walk-keys"><kbd>W</kbd> <kbd>A</kbd> <kbd>S</kbd> <kbd>D</kbd> walk <kbd>Shift</kbd> run <kbd>Space</kbd> jump {digs && <><kbd>G</kbd> cutter </>}<kbd>M</kbd> map <kbd>Tab</kbd> menus</p>}
    {talk && <TalkHere one={talk} colony={colony} hour={timeNow().hour} onClose={foot.hush} />}
    {things && <SavedThings onClose={foot.shut} />}
  </>;
};
const SCOPE = <svg viewBox="-160 -90 320 180" preserveAspectRatio="xMidYMid slice" aria-hidden="true"><path fill="#050505" fillRule="evenodd" d="M-900-900H900V900H-900ZM0-82A82 82 0 1 0 0 82A82 82 0 1 0 0-82Z" /><circle r="82" fill="none" stroke="#000" strokeWidth="1.6" /><g stroke="#000"><path strokeWidth="1.1" d="M-82 0H-34M34 0H82M0 34V82" /><path strokeWidth=".28" d="M-34 0H-1.4M1.4 0H34M0 1.4V34M0-1.4V-82M-8-1.4V1.4M-16-1.4V1.4M-24-1.4V1.4M8-1.4V1.4M16-1.4V1.4M24-1.4V1.4M-1.4 8H1.4M-2.2 16H2.2M-1.4 24H1.4" /></g><circle r=".45" fill="#c4200f" /></svg>;
