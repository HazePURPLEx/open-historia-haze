/*! Open Historia — the top of the scene screen © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// The scene across the whole top (`picture`, one of sceneStage.jsx's), her name on it, what ends the night, and the two voices as speech bubbles: pressing
// one does what it says (`voices`: [{ key, name, says, does, go }]).
import React from "react";

export const Hero = ({ name, picture, children = null, voices = [], busy = false }) => (
  <header className="oh-night-hero">
    <div className="oh-night-pic">{picture}</div>
    <h1 className={`oh-night-name${name.length > 14 ? " long" : ""}`} data-no-translate>{name}</h1>
    {children ? <div className="oh-night-top">{children}</div> : null}
    {voices.length ? <div className="oh-night-voices">{voices.map((voice) => <button type="button" key={voice.key} className={`oh-night-voice ${voice.key}`} disabled={busy} title={voice.does} onClick={voice.go}><small data-no-translate={voice.key === "his" || undefined}>{voice.name}</small><span data-no-translate>{`“${voice.says}”`}</span></button>)}</div> : null}
  </header>
);
