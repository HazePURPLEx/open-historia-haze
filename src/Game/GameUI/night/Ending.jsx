/*! Open Historia — what the night changed © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// The night is over, and what it changed is there at once: the numbers as they stood when he ended it, and then what was filed of it (how it left her, how
// used to him she is, his stage) the moment it is saved. The write-up comes into the box when his AI has written it.
import React from "react";
import { reduceMotionEnabled } from "../../../runtime/mapSettings.js";
import { useMade } from "../../../runtime/makerKeep.js";
import { normalizeBedroom } from "../../../runtime/bedroom.js";
import { livesHere } from "../../../runtime/inPower/leaders.js";
import { agesIn, looksOf, ownLook } from "../../../runtime/sceneMoves.js";
import { looksHere } from "../../../runtime/figureMatch.js";
import { pictureFor } from "../../../runtime/smallScenes.js";
import { SmallPicture } from "../sceneStage.jsx";
import { Hero } from "./Hero.jsx";
import { Story } from "./Story.jsx";
import { NIGHT_CSS } from "./nightStyles.js";
import { STEPS, nightChanged } from "./nightView.js";

// `scene`, `night`, `ends`, `before`: the night, how it left them, and his world, as they were when he ended it; `after`: his world now, or null until it is saved; `text`: the write-up;
// `counts`: the night's counts to look over (NightCounts.jsx), before anything is filed: Done files it as it stands, and the page goes on from there;
// `quiet`: something else is on top of it (the cells), so no picture is drawn (nor of whoever is kept out of one: inPower/leaders.js).
export const NightEnding = ({ scene, night, ends, before, player = "", after = null, text = "", writing = false, quiet = false, counts = null, onClose }) => {
  const names = scene.with, first = names.map((name) => name.split(" ")[0]), title = first.length < 2 ? first.join("") : `${first.slice(0, -1).join(", ")} and ${first.at(-1)}`;
  const rows = counts ? [] : nightChanged(night, ends, { before, after, inches: normalizeBedroom(before?.household?.bedroom).inches }), made = useMade("people"), done = React.useRef(null);
  React.useEffect(() => { done.current?.focus({ preventScroll: true }); }, []);
  return <div className={`oh-night${reduceMotionEnabled() ? " still" : ""}`} role="dialog" aria-modal="true" aria-label="The end of the night"><style>{NIGHT_CSS}</style>
    <main className="oh-night-page">
      <Hero name={title} picture={quiet || [player, ...names].some(livesHere(before)) ? null : <SmallPicture picture={pictureFor({ step: "end", reached: night?.step, beats: scene.beats.length })} him={ownLook(made, player, looksHere(before, player, scene.started))} her={looksOf(made, names, null, agesIn(before, scene.started))[0] || null} />} />
      <div className="oh-night-line"><ol className="oh-night-steps" aria-label="How far the night has got">{STEPS.map(([key, label]) => <li key={key} className={key === "after" ? "on" : ""} aria-current={key === "after" ? "step" : undefined}>{label}</li>)}</ol>
        <div className="oh-night-status" role="status">{counts ? "Look over tonight's counts, then press Done" : writing ? "The night is being written up…" : "The night is written up"}</div></div>
      <section aria-label="The scene"><Story beats={[...(scene.beats || []).map((beat) => beat.text), ...(text ? [text] : [])]} busy={writing && !text ? "end" : ""} waiting="The night is being written up…" opened /></section>
      {counts ? <div>{counts}<div className="oh-night-big oh-night-done" style={{ gridTemplateColumns: "1fr" }}><button type="button" ref={done} className="on" onClick={onClose}>Done</button></div></div> : <section aria-label="What tonight changed"><h2 className="oh-night-lab" style={{ marginTop: 0 }}>What tonight changed</h2>
        <table><tbody>{rows.map(([what, said], at) => <tr key={at}>{what ? <><td>{what}</td><td>{said}</td></> : <td colSpan={2}>{said}</td>}</tr>)}</tbody></table>
        <div className="oh-night-big oh-night-done" style={{ gridTemplateColumns: "1fr" }}><button type="button" ref={done} className="on" onClick={onClose}>Done</button></div>
        {writing ? <p className="oh-night-small">You can leave now: the write-up goes to the Advisor's chat when it's ready.</p> : null}</section>}
    </main></div>;
};
