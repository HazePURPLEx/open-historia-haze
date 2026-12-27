/*! Open Historia — tonight's counts, and a button to put one right © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// What the night will be filed as, before it is (docs/integration/lust/plan.md): each time he finished and where, what was done under the Bedroom's own labels, and
// how often each of them finished. It takes the scene and hands back the scene as he puts it right (runtime/nightCounts.js), and knows nothing of the page it is on.
import React from "react";
import { finishesOf, isThroat } from "../../../runtime/bedroom.js";
import { hisFinishes, throatTonight } from "../../../runtime/scene.js";
import { finishesTonight, nightTally, roomForHers, roomForOne, withActTonight, withFinishAt, withHersTonight, withOneMore } from "../../../runtime/nightCounts.js";
import { FormPick } from "./FormPick.jsx";

const STEP = { display: "inline-flex", alignItems: "center", gap: 12 }, PRESS = { minWidth: 44, minHeight: 44, padding: 0, fontSize: 20, borderRadius: 9 };
// Where he finished, asked with the finish buttons.
export const WhereAsk = ({ finishes, off = false, onPick, children = null }) => <div className="oh-night-ask" role="group" aria-label="Where did you finish?">
  <div className="oh-night-lab">Where did you finish?</div>
  <div className="oh-night-chips">{finishes.map((finish) => <button type="button" key={finish.name} disabled={off} onClick={() => onPick(finish.name)} data-no-translate>{finish.name}</button>)}{children}</div></div>;

// `change(fn)`: (scene, household) => the scene put right. `forms`: whether his lives are in this game. `rest`: what the rest of the night comes to, where he had it played out.
// `power`: the life his power has him in. `children`: what is asked under the counts, on this page alone.
export const NightCounts = ({ scene, household, change, off = false, forms = false, power = "", rest = "", children = null }) => {
  const [open, setOpen] = React.useState(-1), finishes = finishesOf(household?.bedroom), his = finishesTonight(scene, household), rows = nightTally(scene, household), several = scene.with.length > 1, first = (name) => name.split(" ")[0];
  const put = (fn) => { setOpen(-1); change(fn); };
  const theirs = scene.with.map((name) => [name, scene.beats.filter((beat) => beat.came?.includes(name)).length]);
  const acts = rows.filter((row) => row.act), others = rows.filter((row) => !row.act && row.count > 0);
  return <section aria-label="Counted tonight"><h2 className="oh-night-lab" style={{ marginTop: 0 }}>Counted tonight</h2>
    {acts.length ? <div className="oh-night-chips">{acts.map((row) => <button type="button" key={row.label} disabled={off} aria-pressed={row.count > 0} onClick={() => put((now, h) => withActTonight(now, h, row.label, !row.count))} data-no-translate>{row.label}</button>)}</div> : null}
    <table><tbody>
      {others.map((row) => <tr key={row.label}><td data-no-translate>{row.label}</td><td data-no-translate>{row.count}</td></tr>)}
      <tr><td>You finished</td><td data-no-translate>{hisFinishes(scene)}</td></tr>
      {finishes.some(isThroat) ? scene.with.map((name) => <tr key={name}><td>{several ? `Down ${first(name)}'s throat` : "Down her throat"}</td><td data-no-translate>{throatTonight(scene, household, name)}</td></tr>) : null}
      {theirs.map(([name, times]) => <tr key={name}><td>{several ? `${first(name)} finished` : "She finished"}</td><td><span style={STEP}><button type="button" style={PRESS} aria-label={several ? `${first(name)}: once fewer` : "She finished once fewer"} disabled={off || !times} onClick={() => put((now) => withHersTonight(now, name, false))}>−</button><span data-no-translate>{times}</span>
        <button type="button" style={PRESS} aria-label={several ? `${first(name)}: once more` : "She finished once more"} disabled={off || !roomForHers(scene, name)} onClick={() => put((now) => withHersTonight(now, name))}>+</button></span></td></tr>)}
    </tbody></table>
    {finishes.length ? his.map((one, n) => (open === one.at || open === -1 && one === his.find((each) => each.ask) // (One question at a time.)
      ? <WhereAsk key={one.at} finishes={finishes} off={off} onPick={(name) => put((now, h) => withFinishAt(now, h, one.at, name))}><button type="button" disabled={off} onClick={() => put((now, h) => withFinishAt(now, h, one.at, ""))}>You didn't</button></WhereAsk>
      : <div className="oh-night-seg" key={one.at}><span>{his.length > 1 ? `Time ${n + 1}` : "Where"}</span><strong data-no-translate>{one.name || "—"}</strong>{several && one.name ? <span className="oh-night-chips" role="group" aria-label="With whom?">{scene.with.map((name) => <button type="button" key={name} className={name === one.whom ? "on" : ""} aria-pressed={name === one.whom} disabled={off} onClick={() => put((now, h) => withFinishAt(now, h, one.at, one.name, name))} data-no-translate>{first(name)}</button>)}</span> : null}<button type="button" disabled={off} onClick={() => setOpen(one.at)}>Put right</button></div>)) : null}
    {finishes.length && roomForOne(scene) >= 0 ? (open === -2
      ? <WhereAsk finishes={finishes} off={off} onPick={(name) => put((now, h) => withOneMore(now, h, name))}><button type="button" onClick={() => setOpen(-1)}>Never mind</button></WhereAsk>
      : <div className="oh-night-quiet"><button type="button" disabled={off} onClick={() => setOpen(-2)}>You finished once more</button></div>) : null}
    {rest ? <p className="oh-night-small">{rest}</p> : null}
    {forms ? <><div className="oh-night-lab">Tonight you were</div><div className="oh-night-chips"><FormPick value={scene.form || ""} power={power} off={off} set={(form) => put((now) => ({ ...now, form }))} /></div></> : null}
    {children}
  </section>;
};
