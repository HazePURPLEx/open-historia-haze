/*! Open Historia — the end of a night, under the microscope © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// He has ended the scene. What it changed is there at once, and the write-up comes into it when his AI has written it (night/Ending.jsx), until he presses Done.
// Over that first, where there is an egg to reach (runtime/reachedHer.js), the cells (cells.js): one line under them once one is there, and then they go by
// themselves, or by Skip.
import React from "react";
import { createPortal } from "react-dom";
import { reduceMotionEnabled } from "../../runtime/mapSettings.js";
import { reachedHer } from "../../runtime/reachedHer.js";
import { withRestPlayed } from "../../runtime/restOfNight.js";
import { nightEnds, nightOf } from "../../runtime/sceneNight.js";
import { useEscape } from "./useEscape.js";
import { useRuntimeState } from "../../runtime/useRuntimeState.js";
import { wasPlayedOut } from "./sceneOpen.js";
import { NightEnding } from "./night/Ending.jsx";
import { NightCounts } from "./night/NightCounts.jsx";
import { cardSaid, restSaid } from "./night/nightView.js";
import { lifeOn } from "../../runtime/lust.js";
import { closingParticipant } from "../../runtime/privateContinuity.js";
import { hasYourStats } from "../../runtime/yourStats.js";

const LINGER = 4600;
const CSS = `.oh-ending{position:fixed;inset:0;z-index:10050;background:#0b0908;color:#f0e6d6;font-family:Figtree,Inter,system-ui,sans-serif}
.oh-ending canvas{position:absolute;inset:0;width:100%;height:100%;display:block}
.oh-ending-foot{position:absolute;left:0;right:0;bottom:0;padding:18px 20px calc(24px + env(safe-area-inset-bottom));display:grid;justify-items:center;gap:6px;text-align:center}
.oh-ending-line{margin:0;max-width:34em;font-size:clamp(17px,2.2vw,22px);line-height:1.45;font-weight:600;text-shadow:0 1px 10px #000,0 0 3px #000;opacity:0;transition:opacity .9s}
.oh-ending-line[data-there]{opacity:1}.oh-ending.still .oh-ending-line{transition:none}
.oh-ending-skip{position:absolute;right:16px;top:calc(16px + env(safe-area-inset-top));min-height:44px;padding:0 18px;border-radius:999px;border:1px solid rgba(240,230,214,.28);background:rgba(20,16,14,.82);color:#f0e6d6;font:600 15px Figtree,Inter,system-ui,sans-serif;cursor:pointer}
.oh-ending-skip:focus-visible{outline:2px solid #ffbd4a;outline-offset:2px}`;
const Cells = ({ line, onClose }) => {
  const box = React.useRef(null), shut = React.useRef(onClose), [there, setThere] = React.useState(false), still = reduceMotionEnabled(); shut.current = onClose;
  React.useEffect(() => {
    let cells = null, gone = false;
    (async () => { const { openCells } = await import("./cells.js"); if (gone) return; cells = openCells(box.current, { still }); cells.play(); await cells.done; if (!gone) setThere(true); })().catch((error) => { console.warn("The cells can't be shown here.", error); if (!gone) shut.current(); });
    const key = (event) => { if (event.key === "Escape") { event.stopPropagation(); shut.current(); } }; window.addEventListener("keydown", key, true);
    return () => { gone = true; window.removeEventListener("keydown", key, true); cells?.dispose(); };
  }, [still]);
  // Its line has been up a few seconds.
  React.useEffect(() => { if (!there) return undefined; const timer = setTimeout(() => shut.current(), LINGER); return () => clearTimeout(timer); }, [there]);
  return <div className={`oh-ending${still ? " still" : ""}`} role="dialog" aria-modal="true" aria-label="Under the microscope"><style>{CSS}</style>
    <canvas ref={box} role="img" aria-label="Under the microscope: one of them reaches the egg" />
    <div className="oh-ending-foot"><p className="oh-ending-line" role="status" data-there={there || undefined}>{there ? line : ""}</p></div>
    <button type="button" className="oh-ending-skip" autoFocus onClick={() => shut.current()}>Skip</button></div>;
};
const selectWorld = (world) => world ?? null;
// Before anything of it is filed: the night's counts, for him to put one right (night/NightCounts.jsx). The scene is on his world till he presses Done, so leaving here loses nothing.
// `played`: he had the rest of it played out; `change(fn)`: the scene put right, a promise of it saved (AI/gameplay.js putNightRight), which Done waits for; `onKeep(world, agreed)`: file it as it stands,
// `agreed`: he has ticked that both agreed throughout. It is there to tick only where the two of them can close it on that, and is never filed by itself.
export const SceneLook = ({ played = false, player = "", busy = false, error = "", change, onKeep }) => {
  const world = useRuntimeState("world", selectWorld), date = useRuntimeState("game", (game) => String(game?.gameDate ?? "")), country = useRuntimeState("game", (game) => String(game?.country ?? "")), scene = world?.scene, keep = React.useRef(null);
  const [agreed, setAgreed] = React.useState(false), canAgree = React.useMemo(() => Boolean(!played && world?.scene && closingParticipant(world, world.scene)), [played, world]);
  // Done pressed while something he put right is still being saved: it is filed the moment that is in, with it, and never refused as a scene that changed.
  const [saving, setSaving] = React.useState(0), [pressed, setPressed] = React.useState(false), last = React.useRef(Promise.resolve());
  // (One at a time, each on what the one before it left: of two pressed quickly the second would find a scene that had changed, and be dropped.)
  const putRight = (fn) => { setSaving((n) => n + 1); last.current = last.current.then(() => change(fn)).catch(() => {}).finally(() => setSaving((n) => n - 1)); };
  keep.current = busy ? () => {} : saving ? () => setPressed(true) : () => onKeep(world, canAgree && agreed);
  React.useEffect(() => { if (pressed && !saving) { setPressed(false); if (!error) keep.current(); } }, [pressed, saving, error]);
  useEscape(() => keep.current());
  if (!scene?.with?.length) return null;
  const names = { ...scene, with: scene.with.map((one) => one?.name || one) };
  return createPortal(<NightEnding scene={names} night={null} ends={null} before={world} player={player || country} onClose={() => keep.current()}
    counts={<><NightCounts scene={names} household={world.household} change={putRight} off={busy || pressed} forms={hasYourStats(world)} power={lifeOn(world)} rest={played ? restSaid(world, scene, { date }) : ""}>
      {canAgree ? <label className="oh-night-tick"><input type="checkbox" checked={agreed} disabled={busy || pressed} onChange={(event) => setAgreed(event.target.checked)} /><span>Both agreed throughout<small>It adds to how the two of you stand</small></span></label> : null}</NightCounts>{error ? <p role="alert" className="oh-night-note bad">{error}</p> : null}</>} />, document.body);
};
// `scene`: the night as it stood when he ended it (world.scene); `writing`: it is still being saved or written up; `text`: the write-up so far.
export const SceneEnding = ({ scene, writing = false, text = "", player = "", onClose }) => {
  const world = useRuntimeState("world", selectWorld), date = useRuntimeState("game", (game) => String(game?.gameDate ?? "")), country = useRuntimeState("game", (game) => String(game?.country ?? "")), shut = React.useRef(onClose); shut.current = onClose;
  // (Escape is Done here, and not for the window under it.)
  useEscape(() => shut.current());
  // (With the rest of it, where he had it played out: the same beats the game settles it by.)
  const [was] = React.useState(() => { const whole = wasPlayedOut(scene.id) ? withRestPlayed(world, scene, { date }).scene : scene; return { world, night: nightOf(world, whole, { date }), ends: nightEnds(world, whole, { date }), reached: reachedHer(world?.household, whole) }; }), [cells, setCells] = React.useState(Boolean(was.reached));
  // Saved once the scene is off his world; its card is there then, plain at first, and the written one in its place (AI/gameplay.js endScene).
  const saved = Boolean(world) && world.scene?.id !== scene.id, card = world?.pendingSceneCompletion, mine = card?.id === `scene-${scene.id}` ? card : null, plain = React.useRef(null), [written, setWritten] = React.useState("");
  React.useEffect(() => { if (!mine) return; if (!plain.current) plain.current = mine; else if (mine.at !== plain.current.at) setWritten(cardSaid(mine.text)); }, [mine]);
  const nothing = !scene.beats?.length;
  React.useEffect(() => { if (nothing) shut.current(); }, [nothing]);
  if (nothing) return null;
  return createPortal(<><NightEnding scene={scene} night={was.night} ends={was.ends} before={was.world} after={saved ? world : null} text={written || text || (writing ? "" : cardSaid(plain.current?.text))} writing={writing} quiet={cells} player={player || country} onClose={() => shut.current()} />
    {cells ? <Cells line={was.reached.line} onClose={() => setCells(false)} /> : null}</>, document.body);
};
