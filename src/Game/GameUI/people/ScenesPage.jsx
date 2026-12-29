/*! Open Historia — "Make a scene", a page of People © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// The whole scene maker, from outside a scene: till 2026-12-27 the only way in was to be in one, and to look under Positions. It opens with him in it, and
// whoever he picks in there; one he has kept opens as he kept it. Asked of his own age first, as his own look is (runtime/lookAlone.js); the maker asks the same of whoever he names.
import React from "react";
import { looksHere } from "../../../runtime/figureMatch.js";
import { livesHere } from "../../../runtime/inPower/leaders.js";
import { canEditOwnLook } from "../../../runtime/lookAlone.js";
import { useMade } from "../../../runtime/makerKeep.js";
import { hereNow } from "../../../runtime/sceneMoves.js";

const SceneMakerWindow = React.lazy(() => import("../sceneStage.jsx").then(({ SceneMakerWindow: Maker }) => ({ default: Maker })));
const SHOWN = 24;
export function ScenesPage({ world, you, date }) {
  const made = useMade("people"), scenes = useMade("scenes"), [here, setHere] = React.useState(null), [again, setAgain] = React.useState(""), may = canEditOwnLook(world?.character?.born, date);
  const mine = [...scenes].sort((a, b) => (Number(b.at) || 0) - (Number(a.at) || 0));
  return <>
    <article className="ohc-card"><h3>Make a scene</h3>
      <p>Pick a place and who is in it, pose them, and put poses together into moves of your own. A move you save can be played in any scene you&apos;re in, by the words you give it.</p>
      <div className="oh-person-press"><button type="button" data-strong="" disabled={!may.ready || !you} title={may.why || undefined} onClick={() => setHere(hereNow({ made, you, lives: livesHere(world), ageOf: looksHere(world, you, date) }))}>Open the scene maker</button></div>
      {may.why && <p>{may.why}</p>}
    </article>
    {mine.length > 0 && <article className="ohc-card"><small>Yours so far</small>{mine.slice(0, SHOWN).map((one) => <div className="pol-line" key={one.id}><span id={`scene-${one.id}`} data-no-translate>{one.name}</span><button type="button" className="oh-win-quiet" disabled={!may.ready || !you} id={`open-${one.id}`} aria-labelledby={`open-${one.id} scene-${one.id}`} onClick={() => setAgain(one.id)}>Open</button></div>)}</article>}
    {here && <React.Suspense fallback={null}><SceneMakerWindow you={you} here={here} onClose={() => setHere(null)} /></React.Suspense>}
    {again && <React.Suspense fallback={null}><SceneMakerWindow you={you} scene={again} onClose={() => setAgain("")} /></React.Suspense>}
  </>;
}
