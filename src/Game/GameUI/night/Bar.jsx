/*! Open Historia — the bar along the top of the scene screen © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// Who he is with, how far the night has got, and what leaves it, so that nothing of it lies on the picture. What "Play the rest" would come to (`rest`) is said
// when the button is pointed at or reached by key, before it is pressed; on a narrow window it stands under the buttons.
import React from "react";
import { STEPS } from "./nightView.js";

// A name, and what pressing it does.
const Says = ({ name, what }) => <><span>{name}</span><small>{what}</small></>;

export const Bar = ({ name, step, status, rest = "", busy = false, waiting = false, onRest, onEnd, onCancel = null, onClose }) => {
  const [cancelling, setCancelling] = React.useState(false);
  return <header className="oh-night-bar">
    <h1 className={`oh-night-name${name.length > 14 ? " long" : ""}`} data-no-translate>{name}</h1>
    <div className="oh-night-line">
      <ol className="oh-night-steps" aria-label="How far the night has got">{STEPS.map(([key, label]) => <li key={key} className={key === step ? "on" : ""} aria-current={key === step ? "step" : undefined}>{label}</li>)}</ol>
      <div className="oh-night-status" role="status">{status}</div>
    </div>
    <div className="oh-night-top">
      {cancelling ? <div role="group" aria-label="Cancel scene">
        <span>Cancel it? Nothing is filed.</span>
        <button type="button" disabled={busy} onClick={() => { setCancelling(false); onCancel(); }}>Yes, cancel</button>
        <button type="button" autoFocus onClick={() => setCancelling(false)}>No</button></div> : <>
        <div className="oh-night-rest"><button type="button" disabled={busy || waiting} aria-describedby={rest ? "oh-night-rest" : undefined} onClick={onRest}><Says name="Play the rest" what="By itself, then written up" /></button>
          {rest ? <p id="oh-night-rest">{rest}</p> : null}</div>
        <button type="button" disabled={busy} onClick={onEnd}><Says name="End scene" what="Written up and filed" /></button>
        {/* "should be a cancel scene option" (HazePURPLEx, 2026-12-18): off the screen with nothing written or filed. */}
        {onCancel ? <button type="button" disabled={busy} onClick={() => setCancelling(true)}><Says name="Cancel scene" what="As if it never was" /></button> : null}
        <button type="button" onClick={onClose}><Says name="Back to chat" what="It waits for you" /></button></>}
    </div>
  </header>;
};
