/*! Open Historia — the picture on the scene screen © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// The scene across the whole width (`picture`, one of sceneStage.jsx's), and nothing on it but the two voices when they speak, as speech bubbles: pressing one
// does what it says (`voices`: [{ key, name, says, does, go }]). `name`: whose night it was, on the night's last page.
import React from "react";

export const Hero = ({ name = "", picture, voices = [], busy = false }) => (
  <div className="oh-night-hero">
    <div className="oh-night-pic">{picture}</div>
    {name ? <h1 className={`oh-night-name${name.length > 14 ? " long" : ""}`} data-no-translate>{name}</h1> : null}
    {voices.length ? <div className="oh-night-voices">{voices.map((voice) => <button type="button" key={voice.key} className={`oh-night-voice ${voice.key}`} disabled={busy} title={voice.does} onClick={voice.go}><small data-no-translate={voice.key === "his" || undefined}>{voice.name}</small><span data-no-translate>{`“${voice.says}”`}</span></button>)}</div> : null}
  </div>
);
