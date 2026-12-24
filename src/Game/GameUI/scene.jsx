/*! Open Historia — the scene screen © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// "A tab where sex is done with a person without having to do it via advisor" (HazePURPLEx, 2026-12-14; the mock-up
// "A night with her: the scene screen"): a scene played on its own screen, kept on the world while it lasts
// (runtime/scene.js), each beat its own task's answer (AI/gameplay.js playSceneBeat), written by the player's own
// Bedroom rules. Nothing goes to the Advisor's chat until End scene: then its summary, and the night's records filed
// as a reply's are (advisor.jsx finishScene). SceneStart: who with and where, before it begins.
// The game writes none of the scene's text: the labels here are the screen's, the story is the AI's.

import React from "react";
import { useRuntimeState } from "../../runtime/useRuntimeState.js";
import { asksTonight, bedroomForNight } from "../../runtime/sceneLedger.js";
import { normalizeForms } from "../../runtime/threeFormsRecords.js";
import { normalizeBedroom } from "../../runtime/bedroom.js";
import { normalizeCharacter, powerReadiness, settingsOf, withPowerSetting } from "../../runtime/character.js";
import { mutateWorldState } from "../../runtime/gameState.js";
import { stageOf } from "../../runtime/household.js";
import { easeOf } from "../../runtime/sceneEase.js";
import { OPENERS, giftsTonight } from "../../runtime/sceneOpeners.js";
import { spotState } from "../../runtime/herSpot.js";
import { mirrorMoves } from "../../runtime/mirrorMoves.js";
import { HER_PRIZES, HIS_PRIZES, betTonight, betWords, nextTarget, offerMove, owedWith, prizeMove, tryMove } from "../../runtime/sizeBets.js";
import { closingParticipant } from "../../runtime/privateContinuity.js";
import { comfortChoice, SIZE_MOVES, inchesOf, takesOf, takesWord } from "../../runtime/sizeImpact.js";
import { barOf, discretionOf, herLikes, herMoments, herOnRecord, holdBacksIn, nightStep, positionMark, pregnancyChance, sceneWomen } from "../../runtime/scene.js";
import { reduceMotionEnabled } from "../../runtime/mapSettings.js";
import { useMade } from "../../runtime/makerKeep.js";
import { madeFor, moveFor, movesFrom, othersFor, ownPicture, saidFor, shownWith } from "../../runtime/sceneMoves.js";
import { pictureFor } from "../../runtime/smallScenes.js";
import { SceneMakerWindow, SceneStage, SmallPicture } from "./sceneStage.jsx";
import { HIM, LIBIDO_STEPS, contextChoices, driveOfScene, lastTimeOf, libidoOf, libidoStep, tiredWord, wantWord, withLibido, youWantWord, withoutLibido } from "../../runtime/sceneDrive.js";

const selectParticipant = world => world?.scene ? closingParticipant(world,world.scene) : "";
const selectCircleForScene = world => world?.circle;
const selectHousehold = (world) => world?.household ?? null;
const selectCharacter = (world) => world?.character ?? null;
const selectHasSettings = (world) => normalizeCharacter(world?.character).powers.some((power) => power.settings);

const STEPS = [
  ["mood", "Setting the mood"],
  ["close", "Getting close"],
  ["together", "Together"],
  ["peak", "The peak"],
  ["after", "Afterwards"],
];
const CHANCE_WORDS = { none: "No chance", unlikely: "Unlikely", possible: "Possible" };
const KNOWS_WORDS = { nothing: "Low risk", suspects: "Some risk", knows: "Found out" };
const PACE_WORDS = { slow: "Slow", steady: "Steady", intense: "Intense" };
// Each woman's colour in a group scene: rose first, as with one; never purple.
const WOMAN_COLOURS = ["#fb7185", "#fb923c", "#34d399", "#f472b6", "#facc15", "#38bdf8"];
const andList = (names) => (names.length < 2 ? names.join("") : `${names.slice(0, -1).join(", ")} and ${names.at(-1)}`);
// What the header's buttons send, in words a scenario's own scene rules understand ("type end", Fate's) and with the
// Bedroom's commands (AUTO >, REPORT) for the rest (runtime/scene.js reads either as the scene's end).
// i18n-ignore: how the scene ended, for its summary (AI/gameplay.js endScene).
const END_SCENE = "He ends the scene here.";
// i18n-ignore: how the scene ended, for its summary.
const PLAY_THE_REST = "The rest of the night plays out to its natural end, as the scene was going.";
// i18n-ignore: how the scene ended, for its summary: he reached the most times he can finish tonight.
const NIGHT_OVER = "He has finished as many times as he can tonight, and the night ends here.";
// His finishes tonight, from the last beat's tally (runtime/scene.js runOfScene).
const finishesIn = (run) => run?.beats?.at(-1)?.tally?.find((entry) => String(entry.name).toLowerCase() === "him")?.count || 0;

const CSS = `
.oh-scene{position:fixed;inset:0;z-index:10045;background:rgba(12,14,17,0.94);display:flex;justify-content:center;overflow:auto;color:#f4f1ea;font-family:Figtree,Inter,system-ui,sans-serif}
.oh-scene-card{width:min(1120px,100%);margin:clamp(0px,2vw,20px);background:#171b20;border:1px solid rgba(244,241,234,0.12);border-radius:16px;align-self:flex-start;overflow:clip}
.oh-scene-head{display:flex;align-items:center;gap:12px;padding:14px 18px;border-bottom:1px solid rgba(255,255,255,0.08);flex-wrap:wrap}
.oh-scene-btn{min-height:40px;padding:0 14px;border-radius:10px;border:1px solid rgba(255,255,255,0.14);background:rgba(244,241,234,.06);color:#f4f1ea;font-size:14px;cursor:pointer;font-family:inherit}
.oh-scene-btn:disabled{opacity:.5;cursor:default}
.oh-scene-btn.end{border-color:rgba(251,113,133,0.5);background:#2a1620;color:#fecdd3;font-weight:600}
.oh-scene-btn.her{border:0;background:#fb7185;color:#1a0b10;font-weight:700}
.oh-scene-btn.hold{border-color:#7dd3fc;background:#12324a;color:#e0f2fe;font-weight:600}
.oh-scene-btn.hard{border-color:#f87171;background:#3a1618;color:#fee2e2;font-weight:600}
.oh-scene-track{list-style:none;margin:0;padding:14px 18px 12px;display:grid;grid-template-columns:repeat(5,minmax(0,1fr));border-bottom:1px solid rgba(255,255,255,0.08);position:relative}
.oh-scene-track li{display:flex;flex-direction:column;align-items:center;gap:6px;font-size:12px;color:#9ca3af;text-align:center;position:relative}
.oh-scene-track li::before{content:"";position:absolute;top:10px;left:-50%;width:100%;height:3px;background:rgba(244,241,234,.14);z-index:0}
.oh-scene-track li:first-child::before{display:none}
.oh-scene-track li.done::before,.oh-scene-track li.now::before{background:#d6a54b}
.oh-scene-dot{width:20px;height:20px;border-radius:50%;background:#1b2230;border:2px solid #475569;box-sizing:border-box;position:relative;z-index:1}
.oh-scene-track li.done .oh-scene-dot{background:#d6a54b;border-color:#d6a54b}
.oh-scene-track li.now .oh-scene-dot{background:#3a2c14;border-color:#d6a54b;animation:ohSceneGlow 1.6s ease-in-out infinite}
.oh-scene-track li.now{color:#fff;font-weight:700}
.oh-scene-body{display:grid;grid-template-columns:minmax(0,1fr) 300px}
.oh-scene-main{padding:16px 18px;display:flex;flex-direction:column;gap:14px;border-right:1px solid rgba(255,255,255,0.08);min-width:0}
.oh-scene-aside{padding:16px 18px;display:flex;flex-direction:column;gap:14px;background:rgba(0,0,0,.16)}
.oh-scene-story{background:rgba(244,241,234,.04);border:1px solid rgba(214,165,75,0.25);border-radius:12px;padding:16px 18px;font-size:16px;line-height:1.7;white-space:pre-wrap;min-height:72px;animation:ohSceneCandle 3.2s ease-in-out infinite}
.oh-scene-h{margin:0;font-size:15px;color:#f4f1ea;font-weight:700}
.oh-scene-bars{display:grid;grid-template-columns:20px 54px 1fr 40px;gap:8px 10px;align-items:center;font-size:13px}
.oh-scene-bar{height:12px;border-radius:6px;background:#2a3342;overflow:hidden}
.oh-scene-bar>div{height:12px;border-radius:6px;transition:width .8s ease-out}
.oh-scene-heart{transform-origin:center;animation:ohSceneBeat var(--beat,1.1s) ease-in-out infinite}
.oh-scene-chips{display:flex;flex-wrap:wrap;gap:8px}
.oh-scene-chip{min-height:38px;padding:6px 12px;border-radius:999px;border:1px solid rgba(244,241,234,0.18);background:rgba(244,241,234,.05);color:#e7e3da;font-size:14px;cursor:pointer;font-family:inherit;text-align:left}
.oh-scene-chip.liked{border-color:#22c55e;background:#12301f;color:#bbf7d0}
.oh-scene-chip.locked{border-style:dashed;border-color:#374151;background:#111827;color:#6b7280;cursor:default}
.oh-scene-chip.voice{border-radius:12px}
.oh-scene-box{background:rgba(244,241,234,.04);border:1px solid rgba(244,241,234,0.1);border-radius:10px;padding:10px 12px;font-size:13px;line-height:1.5}
.oh-scene-seg{display:inline-flex;border-radius:8px;border:1px solid rgba(255,255,255,0.14);overflow:hidden}
.oh-scene-seg button{min-height:36px;padding:0 12px;border:0;background:rgba(244,241,234,.05);color:#e7e3da;font-size:13px;cursor:pointer;font-family:inherit}
.oh-scene-seg button+button{border-left:1px solid rgba(255,255,255,0.14)}
.oh-scene-seg button[aria-pressed="true"]{background:#3a2a0e;color:#fde68a;font-weight:600}
.oh-scene-side{flex:none;width:clamp(260px,22vw,380px);margin:clamp(0px,2vw,20px) 0 0 clamp(0px,2vw,20px);position:sticky;top:clamp(0px,2vw,20px);align-self:flex-start}.oh-scene-side:empty{display:none}
.oh-scene-stage{position:relative;aspect-ratio:4/5;max-height:80vh;width:100%;border-radius:16px;overflow:hidden;background:#15110e;border:1px solid rgba(244,241,234,.12);box-sizing:border-box}
.oh-scene-stage>div{position:absolute;inset:0}.oh-scene-stage>span{position:absolute;inset:0;background:#15110e;display:grid;place-content:center;color:#bfc5cb;font-size:14px}
.oh-scene-chip.own{border-color:rgba(214,165,75,.6);background:rgba(214,165,75,.10);color:#f0cd8b;font-weight:600}
.oh-scene-chip.own[aria-pressed="true"]{background:#d6a54b;border-color:#d6a54b;color:#1b140a}
.oh-scene-tabs{display:flex;gap:4px;overflow-x:auto;border-bottom:1px solid rgba(244,241,234,.12)}
.oh-scene-tabs button{flex:none;min-height:44px;padding:0 14px;border:0;border-bottom:2px solid transparent;background:none;color:#bfc5cb;font:600 14px inherit;font-family:inherit;cursor:pointer}
.oh-scene-tabs button[aria-selected="true"]{color:#f4f1ea;border-bottom-color:#d6a54b}
.oh-scene-part{display:flex;flex-direction:column;gap:14px}
.oh-scene-input{flex:1;min-height:44px;box-sizing:border-box;padding:0 14px;border-radius:10px;border:1px solid rgba(255,255,255,0.14);background:#0f141d;color:#e5e7eb;font-size:14px;font-family:inherit;min-width:0}
.oh-scene-move{display:flex;align-items:center;gap:12px;padding:12px 14px;border-radius:12px;background:#2a1620;border:1px solid #fb7185;flex-wrap:wrap;animation:ohSceneUp .5s ease-out}
@keyframes ohSceneGlow{0%,100%{box-shadow:0 0 0 0 rgba(251,113,133,0)}50%{box-shadow:0 0 12px 3px rgba(214,165,75,.55)}}
@keyframes ohSceneBeat{0%,100%{transform:scale(1)}15%{transform:scale(1.25)}30%{transform:scale(1)}45%{transform:scale(1.15)}}
@keyframes ohSceneCandle{0%,100%{box-shadow:inset 0 0 70px 0 rgba(251,191,36,.10)}40%{box-shadow:inset 0 0 90px 4px rgba(251,191,36,.16)}70%{box-shadow:inset 0 0 60px 0 rgba(251,191,36,.08)}}
@keyframes ohSceneUp{from{opacity:0;transform:translateY(12px)}to{opacity:1;transform:none}}
.oh-scene.still *{animation:none!important;transition:none!important}
@media (prefers-reduced-motion: reduce){.oh-scene *{animation:none!important;transition:none!important}}
@media (max-width: 1100px){.oh-scene:has(.oh-scene-side){flex-direction:column;align-items:center;justify-content:flex-start}.oh-scene-side{position:static;width:min(1120px,100%);margin:0;align-self:center}.oh-scene-stage{aspect-ratio:auto;height:38vh;border-radius:0}.oh-scene:has(.oh-scene-side) .oh-scene-card{margin:0;align-self:center;border-radius:0}}
@media (max-width: 760px){.oh-scene-body{grid-template-columns:minmax(0,1fr)}.oh-scene-main{border-right:0;padding:12px}.oh-scene-head{padding:10px 12px;gap:8px}.oh-scene-head .oh-scene-btn{min-height:44px;flex:1 1 auto}.oh-scene-chip{min-height:44px}.oh-scene-track{padding:10px 4px 8px}.oh-scene-track li span:last-child{font-size:11px}}
`;

const Heart = ({ color, heat }) => (
  <svg className="oh-scene-heart" style={{ "--beat": `${Math.max(0.45, 1.2 - (heat || 0) / 140)}s` }} width="18" height="18" viewBox="0 0 24 24" aria-hidden="true">
    <path d="M12 20s-7-4.4-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 10c0 5.6-7 10-7 10z" fill={color} />
  </svg>
);
const Bar = ({ label, value, color, heart, shown = "" }) => (
  <>
    {heart ? <Heart color={color} heat={value} /> : <span />}
    <span style={{ color: "#cbd5e1" }}>{label}</span>
    <div className="oh-scene-bar" role="img" aria-label={`${label}: ${value == null ? "not reported" : `${value}%`}`}><div style={{ width: `${value ?? 0}%`, background: color }} /></div>
    <span style={{ color: "#9ca3af", fontSize: 12, textAlign: "right" }}>{shown || (value === null || value === undefined ? "–" : `${value}%`)}</span>
  </>
);

// His powers with a setting (runtime/character.js settingsOf), changed here at any time: the next beat is told of it, and
// it stays set for the next night ("a toggle during sex", HazePURPLEx, 2026-12-16).
const ScenePowers = ({ busy }) => {
  const stored = useRuntimeState("world", selectCharacter);
  const date = useRuntimeState("game", (game) => String(game?.gameDate ?? ""));
  const powers = React.useMemo(() => normalizeCharacter(stored).powers.filter((power) => power.settings), [stored]);
  if (!powers.length) return null;
  const set = (id, setting) => mutateWorldState((world) => ({ ...world, character: withPowerSetting(world.character, id, setting) }))
    .catch((failure) => console.warn("[scene] the power could not be set:", failure?.message || failure));
  return (
    <section aria-label="His powers" style={{ display: "flex", flexDirection: "column", gap: 8 }}>
      <h2 className="oh-scene-h">His powers</h2>
      {powers.map((power) => {
        const ready = powerReadiness(power, date);
        return (
          <div key={power.id} data-oh-power={power.name} style={{ display: "flex", alignItems: "center", gap: 10, flexWrap: "wrap" }}>
            <span data-no-translate style={{ fontSize: 13, color: "#e5e7eb", minWidth: 96 }}>{power.name}</span>
            <span className="oh-scene-seg" role="group" aria-label={power.name} style={{ flexWrap: "wrap" }}>
              {settingsOf(power).map((word) => <button type="button" key={word} data-no-translate aria-pressed={power.setting === word} disabled={Boolean(busy)} onClick={() => void set(power.id, word)}>{word}</button>)}
            </span>
            {ready && !ready.ready ? <span style={{ fontSize: 12, color: "#fbbf24" }}>{`Not ready until ${ready.from || "later"}`}</span> : null}
          </div>
        );
      })}
    </section>
  );
};

// "Bet she can't take 5.5 of your 8 inches": his prize and hers, her try, and what is owed after.
const SizeBet = ({ household, name, profile, inches, run, busy, send }) => {
  const [his, setHis] = React.useState(HIS_PRIZES[0]);
  const [hers, setHers] = React.useState(HER_PRIZES[0]);
  const tonight = { id: run.start, with: run.with || [name], beats: (run.bets || []).map((bet) => ({ bet })) };
  const bet = betTonight(tonight, name);
  const owed = owedWith(household, tonight, name);
  const first = name.split(" ")[0];
  const go = (next) => send(next.move, next.bet);
  const gold = { borderColor: "rgba(251,191,36,0.55)" };
  const prize = (label, value, set, options) => (
    <label style={{ display: "flex", flex: "1 1 220px", flexDirection: "column", gap: 4, fontSize: 12, color: "#9ca3af" }}>
      <span>{label}</span>
      <input list={`oh-prizes-${label.length}`} value={value} maxLength={120} onFocus={(event) => event.target.select()} onChange={(event) => set(event.target.value)}
        style={{ background: "#0f141d", border: "1px solid rgba(255,255,255,0.16)", borderRadius: 8, color: "#e5e7eb", fontSize: 14, minHeight: 36, minWidth: 0, padding: "0 10px", width: "100%", boxSizing: "border-box" }} />
      <datalist id={`oh-prizes-${label.length}`}>{options.map((option) => <option key={option} value={option} />)}</datalist>
    </label>
  );
  return (
    <section aria-label="Size bet" style={{ display: "flex", flexDirection: "column", gap: 8 }}>
      <h2 className="oh-scene-h" style={{ color: "#fbbf24" }}>Size bet</h2>
      {bet?.state === "on" ? (
        <div style={{ display: "flex", alignItems: "center", gap: 10, flexWrap: "wrap" }}>
          <span style={{ flex: "1 1 200px", fontSize: 13, color: "#fde68a", fontWeight: 600 }}>{`${first} has bet she can take ${betWords(profile, bet.target, inches)}.`}</span>
          <button type="button" className="oh-scene-chip" style={gold} disabled={Boolean(busy)} onClick={() => go(tryMove(name))}>Let her try</button>
        </div>
      ) : bet?.state === "done" ? (
        <div style={{ fontSize: 13, color: "#fde68a", fontWeight: 600 }}>{bet.won ? `${first} did it: ${betWords(profile, bet.target, inches)}. She wins.` : `So close. ${first} owes you.`}</div>
      ) : (
        <>
          <div style={{ fontSize: 13, color: "#cbd5e1" }}>{bet ? `${first} laughed that one off.` : `Bet ${first} she can't take ${betWords(profile, nextTarget(profile, inches), inches)}.`}</div>
          <div style={{ display: "flex", gap: 10, flexWrap: "wrap" }}>
            {prize("If you win", his, setHis, HIS_PRIZES)}
            {prize("If she wins instead", hers, setHers, HER_PRIZES)}
          </div>
          <button type="button" className="oh-scene-chip" style={{ ...gold, alignSelf: "flex-start" }} disabled={Boolean(busy) || !his.trim() || !hers.trim()} onClick={() => go(offerMove(household, name, { his, hers }))}>{bet ? "Try another bet" : "Make the bet"}</button>
        </>
      )}
      {owed.length ? (
        <div className="oh-scene-chips">
          {owed.map((entry) => <button data-no-translate type="button" key={entry.id} className="oh-scene-chip" style={gold} disabled={Boolean(busy)} onClick={() => go(prizeMove(name, entry))}>{`${entry.whose === "hers" ? "Pay up" : "Collect"}: ${entry.prize}`}</button>)}
        </div>
      ) : null}
    </section>
  );
};

// Her side, as the game decided it (runtime/sceneDrive.js): what she did with his last move and why, how they both are,
// what the last meeting left, the moves that fit her now, and how strong each one's drive is (theirs to set).
const selectScene = (world) => world?.scene ?? null;
const selectDrive = (world) => world?.sceneDrive ?? null;
const DRIVE_WORDS = { low: "Low", medium: "Medium", high: "High", "very high": "Very high" };
const DriveRow = ({ label, person, world, busy }) => {
  const { libido, from } = libidoOf(world, person);
  const step = libidoStep(libido);
  const set = (next) => mutateWorldState((latest) => (next ? withLibido(latest, person, LIBIDO_STEPS.find(([key]) => key === next)[1]) : withoutLibido(latest, person)))
    .catch((failure) => console.warn("[scene] the drive could not be set:", failure?.message || failure));
  return (
    <div style={{ display: "flex", alignItems: "center", gap: 8, flexWrap: "wrap" }}>
      <span style={{ color: "#9ca3af", minWidth: 64 }}>{label}</span>
      <span className="oh-scene-seg" role="group" aria-label={`${label} drive`} style={{ flexWrap: "wrap" }}>
        {LIBIDO_STEPS.map(([key]) => <button type="button" key={key} aria-pressed={step === key} disabled={Boolean(busy)} onClick={() => void set(key)}>{DRIVE_WORDS[key]}</button>)}
        {from === "you" ? <button type="button" disabled={Boolean(busy)} onClick={() => void set("")}>As written</button> : null}
      </span>
    </div>
  );
};
const HerTurn = ({ busy, send }) => {
  const scene = useRuntimeState("world", selectScene);
  const drive = useRuntimeState("world", selectDrive);
  const household = useRuntimeState("world", selectHousehold);
  const character = useRuntimeState("world", selectCharacter);
  const date = useRuntimeState("game", (game) => String(game?.gameDate ?? ""));
  const circle = useRuntimeState("world", selectCircleForScene);
  const world = React.useMemo(() => ({ scene, sceneDrive: drive, household, character, circle }), [scene, drive, household, character, circle]);
  const name = scene?.with?.[0] || "";
  const state = React.useMemo(() => (scene && name ? driveOfScene(world, scene, { date }) : null), [world, scene, name, date]);
  const choices = React.useMemo(() => (scene && name ? contextChoices(world, scene, { date }) : []), [world, scene, name, date]);
  const last = React.useMemo(() => (name ? lastTimeOf(world, name, { date: scene?.started || date, except: scene?.id }) : null), [world, name, scene?.started, scene?.id, date]);
  if (!scene || !name || (scene.with || []).length > 1) return null;
  const first = name.split(" ")[0];
  const turn = state?.turns.at(-1);
  const her = state?.now?.[name];
  const him = state?.now?.[HIM];
  const ago = last?.days === null || last?.days === undefined ? "Last time" : last.days === 0 ? "Earlier today" : last.days === 1 ? "Yesterday" : `${last.days} days ago`;
  return (
    <section aria-label="Her turn" data-oh-her-turn style={{ display: "flex", flexDirection: "column", gap: 8 }}>
      {turn ? (
        <div className="oh-scene-box" style={{ borderColor: turn.initiative ? "rgba(244,114,182,0.6)" : turn.sexual ? "rgba(255,255,255,0.1)" : "rgba(125,211,252,0.5)" }}>
          <div style={{ color: "#fff" }}>{turn.action}{turn.initiative ? <strong style={{ color: "#f9a8d4" }}> · her move</strong> : null}</div>
          <div style={{ color: "#9ca3af", marginTop: 2 }}>Because {turn.reason}.</div>
        </div>
      ) : last ? (
        <div className="oh-scene-box" style={{ color: "#cbd5e1" }}>
          {last.stopped ? `${ago} you stopped early, and she'll take tonight as it comes.` : last.highlight ? `${ago}: she still remembers "${last.highlight}".` : `${ago}: ${last.satisfaction >= 70 ? "she's been wanting more since." : "a quiet one."}`}
        </div>
      ) : null}
      {her && him ? (
        <div style={{ color: "#9ca3af", fontSize: 12 }}>{first} {wantWord(her.desire)}, {tiredWord(her.stamina)}. You {youWantWord(him.desire)}, {tiredWord(him.stamina)}.</div>
      ) : null}
      <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }} role="group" aria-label="What fits now">
        {choices.map((choice) => (
          <button type="button" key={choice.key} data-oh-choice={choice.key} className="oh-scene-btn" style={{ minHeight: 36, fontSize: 12, ...(choice.key === "stop" ? { borderColor: "rgba(252,165,165,0.5)" } : {}) }} disabled={Boolean(busy)} onClick={() => send(choice.move)}>{choice.label}</button>
        ))}
      </div>
      <details className="oh-scene-box">
        <summary style={{ cursor: "pointer", color: "#cbd5e1" }}>Drive</summary>
        <div style={{ display: "flex", flexDirection: "column", gap: 6, marginTop: 6 }}>
          <DriveRow label="Yours" person={HIM} world={world} busy={busy} />
          <DriveRow label={first} person={name} world={world} busy={busy} />
        </div>
      </details>
    </section>
  );
};

// `run`: the scene (runtime/scene.js sceneRun); `onSend(text)`: the Advisor's turn; `busy`: a turn under way;
// `onClose`: back to the chat.
// `draft`: the next beat as it streams in, and the move it answers ({ move, text }).
// `onAddLike(name, act)`: "Add to what she likes" (her profile, at once).
// `onRetry`: the move that could not be answered, sent again; `onStop`: the beat being written, stopped; `onAgain`: the
// last beat written over from the same move; `onTakeBack`: the last beat taken back, with no request.
export const SceneScreen = ({ run, onSend, onEnd, onCancel = null, busy = "", error = "", draft = null, onAddLike = null, onClose, player = "", onRetry = null, onStop = null, onAgain = null, onTakeBack = null }) => {
  const household = useRuntimeState("world", selectHousehold);
  const participant = useRuntimeState("world",selectParticipant);
  const circle = useRuntimeState("world",selectCircleForScene);
  const today = useRuntimeState("game", (game) => String(game?.gameDate ?? ""));
  const cue = participant && comfortChoice(run,household,circle);
  // Every scene starts on Intense ("default scenes need faster", "Both", HazePURPLEx, 2026-12-18).
  const [pace, setPace] = React.useState(run?.pace || "intense");
  const [cancelling, setCancelling] = React.useState(false);
  const [protection, setProtection] = React.useState(run?.protection || "");
  const storyRef = React.useRef(null);
  const beatsSoFar = run?.beats?.length || 0;
  // Each new beat is read from its top.
  React.useEffect(() => { storyRef.current?.scrollIntoView?.({ block: "nearest" }); }, [beatsSoFar]);
  const [input, setInput] = React.useState("");
  const [picked, setPicked] = React.useState("");
  const [likedAdded, setLikedAdded] = React.useState("");
  const inputRef = React.useRef(null);
  const hasSettings = useRuntimeState("world", selectHasSettings);
  // His own moves and the people he has made (the scene maker, runtime/sceneMoves.js), and which of them is being shown.
  const scenes = useMade("scenes"), made = useMade("people"), moves = React.useMemo(() => movesFrom(scenes), [scenes]);
  const [showing, setShowing] = React.useState(""), [making, setMaking] = React.useState(false), [tab, setTab] = React.useState("positions");
  // At the most he can finish tonight (his stage's, household.js tiersOf), the night ends by itself, once.
  const most = stageOf(household).most ?? null;
  const over = Boolean(run) && most !== null && finishesIn(run) >= most;
  const endedRef = React.useRef("");
  React.useEffect(() => {
    if (!over || busy || !run || endedRef.current === run.start) return;
    endedRef.current = run.start;
    onEnd(NIGHT_OVER);
  }, [over, busy, run, onEnd]);
  if (!run) return null;
  // With the positions for as many women as are there (runtime/sceneLedger.js).
  const bedroom = bedroomForNight(normalizeBedroom(household?.bedroom), (run.with || []).length || sceneWomen(run).length || 1);
  const beat = run.beats.at(-1) || {};
  // The women of the scene (one, or several in a group scene); the one her side shows: his pick, else the hottest.
  const women = sceneWomen(run).map((woman) => ({ ...woman, name: herOnRecord(household, woman.name) }));
  const single = herOnRecord(household, beat.herName || run.beats.map((b) => b.herName).find(Boolean) || "");
  const group = women.length > 1;
  const hottest = [...women].sort((a, b) => (b.pct ?? -1) - (a.pct ?? -1))[0]?.name || "";
  const herName = group ? (women.some((woman) => woman.name === picked) ? picked : hottest) : (women[0]?.name && women[0].name.toLowerCase() !== "her" ? women[0].name : single);
  const colourOf = (name) => WOMAN_COLOURS[Math.max(0, women.findIndex((woman) => woman.name === name)) % WOMAN_COLOURS.length];
  const title = group ? `A night with ${andList(women.map((woman) => woman.name.split(" ")[0]))}` : herName ? `A night with ${herName}` : "The scene";
  const moveBy = beat.herMoveBy ? herOnRecord(household, beat.herMoveBy) : group ? "" : herName;
  const step = nightStep(run);
  const stepAt = STEPS.findIndex(([key]) => key === step);
  const profileLikes = herLikes(household, herName);
  const personal = !group && participant && household?.personal?.find(row => row.id === participant);
  const likes = [...new Set([profileLikes.likes, personal?.preference].filter(Boolean))].join("; ");
  const limits = [...new Set([profileLikes.limits, personal?.limit].filter(Boolean))].join("; ");
  const withMirrors = mirrorMoves({ household }, (run.with || []).length ? run.with : [herName]);
  const chance = pregnancyChance(household, herName, { protection, date: today });
  const discretion = discretionOf(household, herName);
  const moments = herMoments(household, herName);
  const stage = stageOf(household);
  // Her band and how attractive he finds her (her profile, household.js), as every beat is told them.
  const herProfile = (Array.isArray(household?.profiles) ? household.profiles : []).find((profile) => herOnRecord(household, profile?.name) === herName || String(profile?.name || "").toLowerCase() === String(herName || "").toLowerCase()) || null;
  const spot = spotState(bedroom, herProfile);
  const gifts = giftsTonight(household, herName);
  const asks = asksTonight(normalizeForms(household?.forms), herName, { beats: [{ kept: run.kept }] });
  const voices = bedroom.voices.filter((voice) => voice.when === "sex" || voice.when === "woman");
  const holds = holdBacksIn(run);
  const send = (move, bet = null) => {
    if (!String(move || "").trim() || busy) return;
    const selected = move === "Slow down" ? "slow" : move === "Speed up" ? "intense" : pace;
    if (selected !== pace) setPace(selected);
    onSend(move, { pace: selected, protection, ...(bet ? { bet } : {}) });
  };
  // The screen's own buttons for going further: the picture goes to the window with them, and comes back with his next move or afterwards.
  const further = (move) => { if (busy) return; setShowing("window"); send(move); };
  // One of his own: it is shown, and the story is told what it is. One request, as any move is.
  const play = (move) => { if (busy) return; setShowing(move.id); send(saidFor(move)); };
  const sendOwn = (event) => {
    event.preventDefault();
    if (!input.trim() || busy) return;
    const own = moveFor(input, moves);
    if (own) play(own); else send(input);
    setInput("");
  };
  const him = madeFor(made, player, "him"), her = madeFor(made, group ? women[0].name : herName, "her"), others = group ? othersFor(made, women.slice(1).map((woman) => woman.name)) : [], now = moves.find((move) => move.id === showing) || null;
  // The small picture for where the night is, and his own of it where he has changed it in the scene maker.
  const picture = pictureFor({ step, asked: busy && draft?.move ? [...run.asked, draft.move] : run.asked, practices: bedroom.practices, beats: run.beats.length }), herNow = group ? madeFor(made, herName, "her") : her, own = ownPicture(scenes, picture, { him, her: herNow });
  const still = reduceMotionEnabled();
  const waiting = Boolean(run.waiting);
  const parts = [["positions", "Change position", bedroom.practices.length > 0 || bedroom.body], ["powers", "Powers and voices", hasSettings || voices.length || withMirrors.length], ["her", "Ask, give and bet", !waiting && (gifts.length || asks.length || (bedroom.body && herName))]].filter(([, , there]) => there), part = parts.some(([key]) => key === tab) ? tab : parts[0]?.[0] || "";
  return (
    <div className={`oh-scene${still ? " still" : ""}`} role="dialog" aria-modal="true" aria-label={title}>
      <style>{CSS}</style>
      {/* Beside the story where there is room, above it where there isn't: a move of his own while it is shown, and otherwise the small picture for where the night is. */}
      <div className="oh-scene-side">{now ? <SceneStage move={{ key: now.id, name: now.name, shown: shownWith(now, { him, her, others }) }} him={him} her={her} others={others} /> : own ? <SceneStage move={{ key: own.id, name: own.name, shown: own.shown }} /> : <SmallPicture picture={picture} him={him} her={herNow} />}</div>
      <div className="oh-scene-card">
        <div className="oh-scene-head">
          <div style={{ flex: 1, minWidth: 200 }}>
            <h1 style={{ margin: 0, fontSize: 18, fontWeight: 700, color: "#fff" }}>{title}</h1>
            {player ? <p style={{ margin: "2px 0 0", fontSize: 13, color: "#9ca3af" }}>{player}</p> : null}
            <div role="status" style={{ display: "flex", alignItems: "center", flexWrap: "wrap", gap: 8, marginTop: 6, fontSize: 12, color: "#cbd5e1" }}>
              <span>{run.beats.length} {run.beats.length === 1 ? "exchange" : "exchanges"}</span>
              <span aria-hidden="true">·</span>
              <span>{busy === "end" ? "Finishing scene…" : busy ? "Writing response…" : error ? "Response needs attention" : waiting ? "Ready to begin" : "Awaiting your next choice"}</span>
            </div>
          </div>
          {step !== "after" ? (
            <>
              <button type="button" className="oh-scene-btn" disabled={Boolean(busy) || waiting} onClick={() => onEnd(PLAY_THE_REST)}>Play the rest of the night</button>
              {participant && run.happened && !group &&
                <button type="button" className="oh-scene-btn" disabled={Boolean(busy) || waiting}
                  onClick={() => onEnd({mutualRun:run, participant})}>End scene · both agreed throughout</button>}
              <button type="button" className="oh-scene-btn end" disabled={Boolean(busy)} onClick={() => onEnd(END_SCENE)}>End scene</button>
              {/* "should be a cancel scene option" (HazePURPLEx, 2026-12-18): off the screen with nothing written or filed. */}
              {onCancel ? (cancelling ? (
                <span role="group" aria-label="Cancel scene" style={{ display: "inline-flex", alignItems: "center", gap: 6 }}>
                  <span style={{ fontSize: 12, color: "#fecdd3" }}>Cancel it? Nothing is filed.</span>
                  <button type="button" className="oh-scene-btn end" disabled={Boolean(busy)} onClick={() => { setCancelling(false); onCancel(); }}>Yes, cancel</button>
                  <button type="button" className="oh-scene-btn" onClick={() => setCancelling(false)}>No</button>
                </span>
              ) : <button type="button" className="oh-scene-btn" disabled={Boolean(busy)} onClick={() => setCancelling(true)}>Cancel scene</button>) : null}
            </>
          ) : null}
          <button type="button" className="oh-scene-btn" onClick={onClose}>Back to chat</button>
        </div>

        <ol className="oh-scene-track" aria-label="How far the night has got">
          {STEPS.map(([key, label], index) => (
            <li key={key} className={index < stepAt ? "done" : index === stepAt ? "now" : ""} aria-current={index === stepAt ? "step" : undefined}>
              <span className="oh-scene-dot" />
              <span>{label}</span>
            </li>
          ))}
        </ol>

        <div className="oh-scene-body">
          <section className="oh-scene-main" aria-label="The scene">
            {run.beats.length > 1 ? (
              <details className="oh-scene-box" style={{ color: "#9ca3af" }}>
                <summary style={{ cursor: "pointer" }}>Earlier in the scene</summary>
                <div style={{ whiteSpace: "pre-wrap", marginTop: 8, maxHeight: 260, overflow: "auto" }}>{run.beats.slice(0, -1).map((b) => b.text).join("\n\n")}</div>
              </details>
            ) : null}
            {busy && beat.text ? <div className="oh-scene-box" style={{ color: "#9ca3af", whiteSpace: "pre-wrap", maxHeight: 120, overflow: "auto" }}>{beat.text}</div> : null}
            {busy === "beat" && draft?.move ? <div style={{ fontSize: 13, color: "#7dd3fc", fontWeight: 600 }}>{`You: ${draft.move}`}</div> : null}
            <div ref={storyRef} className="oh-scene-story" aria-live="polite">{busy ? (draft?.text || (busy === "end" ? "The night is being written up…" : beat.text ? "The next beat is being written…" : "The scene is beginning…")) : (beat.text || "…")}</div>
            {busy === "beat" && onStop ? <button type="button" className="oh-scene-btn" style={{ alignSelf: "flex-start", minHeight: 32 }} onClick={onStop}>Stop</button> : null}
            {!busy && !waiting && step !== "after" && (onAgain || onTakeBack) ? (
              <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
                {onAgain ? <button type="button" className="oh-scene-btn" style={{ minHeight: 32, fontSize: 12 }} onClick={onAgain}>Write that again</button> : null}
                {onTakeBack && run.beats.length > 1 ? <button type="button" className="oh-scene-btn" style={{ minHeight: 32, fontSize: 12 }} onClick={onTakeBack}>Take that back</button> : null}
              </div>
            ) : null}
            {busy === "end" ? <div style={{ fontSize: 13, color: "#fde68a" }}>The night is being written up and filed…</div> : null}
            {error ? (
              <div role="alert" style={{ fontSize: 13, color: "#fca5a5", display: "flex", gap: 10, alignItems: "center", flexWrap: "wrap" }}>
                <span>{error}</span>
                {!busy && (onRetry || waiting) ? <button type="button" className="oh-scene-btn" style={{ minHeight: 32 }} onClick={() => (onRetry ? onRetry() : onSend("Begin the scene", { pace, protection }))}>Try again</button> : null}
              </div>
            ) : null}

            {step !== "after" && beat.herMove ? (
              <div className="oh-scene-move" role="group" aria-label="Her move">
                <Heart color={moveBy ? colourOf(moveBy) : "#fb7185"} heat={barOf(beat, "her")} />
                <div style={{ flex: 1, minWidth: 160 }}>
                  <div className="oh-scene-h" style={{ color: "#fda4af" }}>{group && moveBy ? `${moveBy.split(" ")[0]}'s move` : "Her move"}</div>
                  <div style={{ fontSize: 14, fontWeight: 600, color: "#fff" }}>{beat.herMove}</div>
                </div>
                <button type="button" className="oh-scene-btn her" disabled={Boolean(busy)} onClick={() => send("Go along with her")}>Go along</button>
                <button type="button" className="oh-scene-btn" disabled={Boolean(busy)} onClick={() => { setInput("Steer it: "); inputRef.current?.focus(); }}>Steer it</button>
              </div>
            ) : null}

            {step !== "after" ? (
              <>
                {run.liked && onAddLike && !busy && likedAdded !== `${herName}|${run.liked}` && positionMark(household, herName, run.liked) !== "liked" ? (
                  <div role="group" aria-label="She loved that" style={{ display: "flex", alignItems: "center", gap: 10, padding: "10px 12px", borderRadius: 10, background: "#12241a", border: "1px solid rgba(34,197,94,0.35)", flexWrap: "wrap" }}>
                    <span style={{ fontSize: 13, color: "#dcfce7", flex: 1 }}>{`She loved that: ${run.liked}.`}</span>
                    <button type="button" className="oh-scene-btn" style={{ minHeight: 34, borderColor: "#22c55e", background: "#14532d", color: "#dcfce7", fontWeight: 600, fontSize: 12 }}
                      onClick={() => { onAddLike(herName, run.liked); setLikedAdded(`${herName}|${run.liked}`); }}>Add to what she likes</button>
                  </div>
                ) : null}
                {/* Where he finishes (the Bedroom's practices ticked as finishes), once his bar is near the top. */}
                {bedroom.practices.some((practice) => practice.finish) && (barOf(beat, "him") ?? 0) >= 85 ? (
                  <section aria-label="Where he finishes" style={{ display: "flex", flexDirection: "column", gap: 8 }}>
                    <h2 className="oh-scene-h" style={{ color: "#7dd3fc" }}>He's close: where he finishes</h2>
                    <div className="oh-scene-chips">
                      {bedroom.practices.filter((practice) => practice.finish).map((practice) => (
                        <button type="button" key={practice.id} className="oh-scene-chip" disabled={Boolean(busy)} style={{ borderColor: "#7dd3fc" }} onClick={() => further(`Finish: ${practice.name}`)}>{practice.name}</button>
                      ))}
                    </div>
                  </section>
                ) : null}
                {beat.choices?.length ? (
                  <section aria-label="His choices" style={{ display: "flex", flexDirection: "column", gap: 8 }}>
                    <h2 className="oh-scene-h">What he does</h2>
                    <div className="oh-scene-chips">
                      {beat.choices.map((choice, index) => <button type="button" key={`${index}-${choice}`} className="oh-scene-chip" disabled={Boolean(busy)} onClick={() => send(choice)}>{choice}</button>)}
                    </div>
                  </section>
                ) : null}
                {/* His own moves, made in the scene maker (runtime/sceneMoves.js): a press, or its words typed below. */}
                <section aria-label="Your own moves" style={{ display: "flex", flexDirection: "column", gap: 8 }}>
                  <h2 className="oh-scene-h">Your own moves</h2>
                  <div className="oh-scene-chips">
                    {moves.map((move) => <button type="button" key={move.id} className="oh-scene-chip own" aria-pressed={showing === move.id} disabled={Boolean(busy)} title={move.words.length ? `Or type: ${move.words.join(", ")}` : undefined} onClick={() => play(move)} data-no-translate>{move.name}</button>)}
                    <button type="button" className="oh-scene-chip" onClick={() => setMaking(true)}>{moves.length ? "Make another" : "Make a move of your own"}</button>
                  </div>
                </section>

                {cue && !waiting && !group &&
                  <button type="button" className="oh-scene-btn" disabled={Boolean(busy)}
                    onClick={() => {
                      if (cue.pace) setPace(cue.pace);
                      onSend(cue.move, {pace:cue.pace || pace, protection});
                    }}>{cue.move}</button>}
                <form onSubmit={sendOwn} style={{ display: "flex", gap: 8 }}>
                  <label htmlFor="oh-scene-own" style={{ position: "absolute", width: 1, height: 1, overflow: "hidden", clip: "rect(0 0 0 0)" }}>Your own move or words</label>
                  <input id="oh-scene-own" ref={inputRef} className="oh-scene-input" value={input} onChange={(event) => setInput(event.target.value)} placeholder="Or type your own move, or what he says" />
                  <button type="submit" className="oh-scene-btn" disabled={Boolean(busy) || !input.trim()} style={{ background: "#e8b45a", color: "#1c1509", border: 0, fontWeight: 700 }}>Send</button>
                </form>

                <section aria-label="How far they've got" style={{ display: "flex", flexDirection: "column", gap: 8 }}>
                  <h2 className="oh-scene-h">How far they've got</h2>
                  <div className="oh-scene-bars">
                    <Bar label="Him" value={barOf(beat, "him")} color="#7dd3fc" heart />
                    {group
                      ? women.map((woman) => <Bar key={woman.name} label={woman.name.split(" ")[0]} value={woman.pct} color={colourOf(woman.name)} heart />)
                      : <Bar label="Her" value={barOf(beat, "her")} color="#fb7185" heart />}
                    {bedroom.bar.name ? <Bar label={bedroom.bar.name} value={beat.own} color="#fbbf24" /> : null}
                    {/* How deep he is right now (runtime/sceneBars.js), each beat: "the how deep barline doesn't work". */}
                    {bedroom.body ? <Bar label="How deep" value={beat.depth} color="#fbbf24" shown={bedroom.inches && beat.depth != null ? `${Math.round((beat.depth / 100) * bedroom.inches * 2) / 2} in` : ""} /> : null}
                  </div>
                  <div style={{ display: "flex", alignItems: "center", gap: 10, flexWrap: "wrap" }}>
                    <button type="button" className="oh-scene-btn hold" disabled={Boolean(busy)} onClick={() => further("Hold back")}>Hold back</button>
                    {/* "there needs to be a option that says fuck harder / fuck rough during a scene the intensity doesnt really do it" (HazePURPLEx, 2026-12-18): one tap sends it as his move. */}
                    <button type="button" className="oh-scene-btn hard" disabled={Boolean(busy)} onClick={() => further("Fuck harder")}>Fuck harder</button>
                    <button type="button" className="oh-scene-btn hard" disabled={Boolean(busy)} onClick={() => further("Fuck rough")}>Fuck rough</button>
                    <span style={{ fontSize: 12, color: "#9ca3af" }}>{holds ? `Held back ${holds} ${holds === 1 ? "time" : "times"} tonight` : "Not held back yet tonight"}</span>
                    <span style={{ flex: 1 }} />
                    <span style={{ display: "inline-flex", alignItems: "center", gap: 8 }}>
                      <span style={{ fontSize: 12, color: "#9ca3af" }}>Pace</span>
                      <span className="oh-scene-seg" role="group" aria-label="Pace">
                        {Object.entries(PACE_WORDS).map(([key, word]) => <button type="button" key={key} aria-pressed={pace === key} onClick={() => setPace(key)}>{word}</button>)}
                      </span>
                    </span>
                  </div>
                </section>

                {/* The rest of what he can do, a part at a time, so that the story stays in sight. */}
                {parts.length ? <div className="oh-scene-tabs" role="tablist" aria-label="More">
                  {parts.map(([key, label]) => <button type="button" key={key} role="tab" aria-selected={part === key} onClick={() => setTab(key)}>{label}</button>)}
                </div> : null}
                {part === "positions" ? <div role="tabpanel" className="oh-scene-part">
                {bedroom.practices.some((practice) => !practice.finish) ? (
                  <section aria-label="Change position" style={{ display: "flex", flexDirection: "column", gap: 8 }}>
                    <h2 className="oh-scene-h">Change position</h2>
                    <div className="oh-scene-chips">
                      {bedroom.practices.filter((practice) => !practice.finish && !(practice.women > 1)).map((practice) => {
                        const mark = positionMark(household, herName, practice.name);
                        return (
                          <button type="button" key={practice.id} className={`oh-scene-chip ${mark}`} disabled={Boolean(busy) || mark === "locked"} title={mark === "locked" ? "One of her limits" : mark === "liked" ? "She likes this" : "Not known yet"}
                            onClick={() => further(practice.name)}>{spot.found === practice.name ? "★ " : mark === "liked" ? "● " : mark === "locked" ? "" : "○ "}{practice.name}</button>
                        );
                      })}
                    </div>
                  </section>
                ) : null}
                {/* For more than two (a practice that takes several women), first where there are. */}
                {bedroom.practices.some((practice) => practice.women > 1) ? (
                  <section aria-label="All together" style={{ display: "flex", flexDirection: "column", gap: 8 }}>
                    <h2 className="oh-scene-h" style={{ color: "#fda4af" }}>All together</h2>
                    <div className="oh-scene-chips">
                      {bedroom.practices.filter((practice) => practice.women > 1 && !practice.finish).map((practice) => <button type="button" key={practice.id} className="oh-scene-chip" disabled={Boolean(busy)} title={practice.does} onClick={() => further(`${practice.name}${practice.does ? `: ${practice.does}` : ""}`)}>{practice.name}</button>)}
                    </div>
                  </section>
                ) : null}
                {/* What he can do with his size, where the Bedroom says what it is (runtime/sizeImpact.js). */}
                {bedroom.body && !waiting ? (
                  <section aria-label="His size" style={{ display: "flex", flexDirection: "column", gap: 8 }}>
                    <h2 className="oh-scene-h" style={{ color: "#fbbf24" }}>Use your size</h2>
                    <div className="oh-scene-chips">
                      {SIZE_MOVES.map((entry) => <button type="button" key={entry.label} className="oh-scene-chip" disabled={Boolean(busy)} style={{ borderColor: "rgba(251,191,36,0.55)" }} onClick={() => further(entry.move)}>{entry.label}</button>)}
                    </div>
                  </section>
                ) : null}
                </div> : null}
                {part === "powers" ? <div role="tabpanel" className="oh-scene-part">
                <ScenePowers busy={busy} />
                {voices.length ? (
                  <section aria-label="His voices" style={{ display: "flex", flexDirection: "column", gap: 8 }}>
                    <h2 className="oh-scene-h">His voices: tap one to follow it</h2>
                    <div className="oh-scene-chips">
                      {voices.map((voice) => <button type="button" key={voice.id} className="oh-scene-chip voice" disabled={Boolean(busy)} onClick={() => further(`Follow ${voice.name}`)}>{voice.name}</button>)}
                    </div>
                  </section>
                ) : null}
                {/* What he can do with one of the Mirrors and nobody else (runtime/mirrorMoves.js). */}
                {withMirrors.length && !waiting ? (
                  <section aria-label="The life before" style={{ display: "flex", flexDirection: "column", gap: 8 }}>
                    <h2 className="oh-scene-h" style={{ color: "#fbbf24" }}>The life before</h2>
                    <div className="oh-scene-chips">
                      {withMirrors.map((entry) => <button data-no-translate type="button" key={entry.label} className="oh-scene-chip" disabled={Boolean(busy)} style={{ borderColor: "rgba(251,191,36,0.55)" }} onClick={() => further(entry.move)}>{entry.label}</button>)}
                    </div>
                  </section>
                ) : null}
                </div> : null}
                {part === "her" ? <div role="tabpanel" className="oh-scene-part">
                {/* What he has given her, at hand tonight (runtime/sceneOpeners.js). */}
                {gifts.length && !waiting ? (
                  <section aria-label="Things you gave her" style={{ display: "flex", flexDirection: "column", gap: 8 }}>
                    <h2 className="oh-scene-h">{group ? `Things you gave ${herName.split(" ")[0]}` : "Things you gave her"}</h2>
                    <div className="oh-scene-chips">
                      {gifts.map((gift) => <button type="button" key={gift.item} className="oh-scene-chip" disabled={Boolean(busy)} onClick={() => send(gift.move)} data-no-translate>{gift.item}</button>)}
                    </div>
                  </section>
                ) : null}
                {/* For his ledgers: a photo, a video, training, asked here and kept with the night (runtime/sceneLedger.js). */}
                {asks.length && !waiting ? (
                  <section aria-label="Ask her for" style={{ display: "flex", flexDirection: "column", gap: 8 }}>
                    <h2 className="oh-scene-h">{group ? `Ask ${herName.split(" ")[0]} for` : "Ask her for"}</h2>
                    <div className="oh-scene-chips">
                      {asks.map((ask) => <button type="button" key={ask.key} className="oh-scene-chip" disabled={Boolean(busy)} onClick={() => further(ask.move)}>{ask.label}</button>)}
                    </div>
                  </section>
                ) : null}
                {/* A bet on how much of him she takes, a prize for each of them (runtime/sizeBets.js). */}
                {bedroom.body && herName && !waiting ? <SizeBet key={herName} household={household} name={herName} profile={herProfile} inches={bedroom.inches} run={run} busy={busy} send={send} /> : null}
                </div> : null}
              </>
            ) : null}
          </section>

          <aside className="oh-scene-aside" aria-label="Her and him">
            <section style={{ display: "flex", flexDirection: "column", gap: 8 }}>
              <h2 className="oh-scene-h">{group ? "Them" : "Her"}</h2>
              {group ? (
                <div className="oh-scene-chips" role="group" aria-label="Who her side shows">
                  {women.map((woman) => (
                    <button type="button" key={woman.name} className="oh-scene-chip" aria-pressed={woman.name === herName} onClick={() => setPicked(woman.name)}
                      style={woman.name === herName ? { borderColor: colourOf(woman.name), background: "#2a1620", color: "#fff", fontWeight: 700 } : { borderColor: colourOf(woman.name) }}>
                      <span aria-hidden="true" style={{ display: "inline-block", width: 8, height: 8, borderRadius: "50%", background: colourOf(woman.name), marginRight: 6 }} />{woman.name.split(" ")[0]}
                    </button>
                  ))}
                </div>
              ) : null}
              <div style={{ fontSize: 14, fontWeight: 700, color: "#fff" }}>{herName || "–"}</div>
              {group && step !== "after" ? <button type="button" className="oh-scene-btn" style={{ alignSelf: "flex-start", minHeight: 36, fontSize: 12, borderColor: colourOf(herName) }} disabled={Boolean(busy)} onClick={() => send(`Focus on ${herName}`)}>{`Focus on ${herName.split(" ")[0]}`}</button> : null}
              {step !== "after" ? (group ? (
                <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
                  <button type="button" className="oh-scene-btn" style={{ minHeight: 36, fontSize: 12 }} disabled={Boolean(busy)} onClick={() => send("Check in with her")}>Check in with her</button>
                  <button type="button" className="oh-scene-btn" style={{ minHeight: 36, fontSize: 12 }} disabled={Boolean(busy)} onClick={() => send("Let her lead")}>Let her lead</button>
                </div>
              ) : <HerTurn busy={busy} send={send} />) : null}
              <div className="oh-scene-box" style={{ borderColor: "rgba(251,191,36,0.4)" }}>
                <div style={{ display: "flex", justifyContent: "space-between" }}><strong style={{ color: "#fde68a" }}>Pregnancy</strong><strong style={{ color: "#fbbf24" }}>{CHANCE_WORDS[chance]}</strong></div>
                {chance !== "none" ? (
                  <div style={{ display: "flex", alignItems: "center", gap: 8, marginTop: 6 }}>
                    <span style={{ color: "#9ca3af" }}>Protection</span>
                    <span className="oh-scene-seg" role="group" aria-label="Protection">
                      <button type="button" aria-pressed={protection === "none"} onClick={() => setProtection("none")}>None</button>
                      <button type="button" aria-pressed={protection === "used"} onClick={() => setProtection("used")}>Used</button>
                    </span>
                  </div>
                ) : null}
              </div>
              {discretion ? (
                <div className="oh-scene-box">
                  <div style={{ display: "flex", justifyContent: "space-between" }}><strong>Discretion</strong><span style={{ color: discretion.knows === "knows" ? "#fca5a5" : "#fbbf24" }}>{KNOWS_WORDS[discretion.knows]}</span></div>
                  <div style={{ color: "#9ca3af", marginTop: 4 }}>{discretion.knows === "nothing" ? `${discretion.partner} knows nothing.` : discretion.knows === "suspects" ? `${discretion.partner} suspects.` : `${discretion.partner} knows.`}</div>
                </div>
              ) : null}
              {moments.length ? (
                <div style={{ display: "flex", flexDirection: "column", gap: 6 }}>
                  <strong style={{ fontSize: 12, color: "#fde68a" }}>Moments she remembers</strong>
                  {moments.map((moment) => <div key={`${moment.date}-${moment.text.slice(0, 20)}`} className="oh-scene-box" style={{ borderLeft: "3px solid #fbbf24", color: "#d1d5db" }}>{moment.text.length > 160 ? `${moment.text.slice(0, 157)}…` : moment.text}</div>)}
                </div>
              ) : null}
              {/* The one position where he fits her best, found by trying (runtime/herSpot.js). */}
              {spot.of > 1 && herName ? (
                <div className="oh-scene-box" style={{ borderColor: spot.found ? "#fbbf24" : "rgba(251,191,36,0.3)" }}>
                  <strong style={{ color: "#fde68a" }}>Her spot</strong>
                  <div style={{ color: spot.found ? "#fff" : "#cbd5e1", fontWeight: spot.found ? 700 : 400, marginTop: 4 }}>{spot.found ? `★ ${spot.found}` : `Not found yet. ${spot.tried} of ${spot.of} positions tried.`}</div>
                </div>
              ) : null}
              <div className="oh-scene-box" style={{ borderColor: "rgba(34,197,94,0.35)" }}><strong style={{ color: "#86efac" }}>What she likes</strong><div style={{ color: "#cbd5e1", marginTop: 4 }}>{likes || "Not known yet."}</div></div>
              <div className="oh-scene-box" style={{ borderColor: "rgba(251,113,133,0.4)" }}><strong style={{ color: "#fda4af" }}>What she won't do</strong><div style={{ color: "#cbd5e1", marginTop: 4 }}>{limits || "Not known yet."}</div></div>
            </section>
            <section style={{ display: "flex", flexDirection: "column", gap: 8 }}>
              <h2 className="oh-scene-h">Him</h2>
              <div style={{ display: "flex", justifyContent: "space-between", fontSize: 13 }}>
                <strong style={{ color: "#fbbf24" }}>{stage.tier || "No stage yet"}</strong>
                <span style={{ color: "#cbd5e1", fontSize: 12 }}>{stage.count}{stage.next ? ` of ${stage.next.from}` : ""}</span>
              </div>
              {stage.next ? (
                <>
                  <div className="oh-scene-bar" role="img" aria-label={`${stage.count} of ${stage.next.from}`}><div style={{ width: `${Math.min(100, Math.round((stage.count / Math.max(1, stage.next.from)) * 100))}%`, background: "#fbbf24" }} /></div>
                  <div style={{ fontSize: 12, color: "#9ca3af" }}>{`${stage.next.name} at ${stage.next.from}`}</div>
                </>
              ) : null}
              {/* How many times he has finished tonight, of the most his stage allows (household.js tiersOf). */}
              {most !== null ? <div style={{ fontSize: 12, color: "#cbd5e1" }}>{`Tonight: ${finishesIn(run)} of ${most}`}</div> : null}
              {herProfile?.band || herProfile?.attraction ? (
                <div style={{ fontSize: 12, color: "#9ca3af" }}>{[herProfile.band ? `Her band: ${herProfile.band}` : "", herProfile.attraction ? `Attraction: ${herProfile.attraction}/10` : ""].filter(Boolean).join(" · ")}</div>
              ) : null}
              {/* How used to him she is (runtime/sceneEase.js), where the Bedroom says what his body is. */}
              {bedroom.body && herName ? (
                <>
                  {/* How much of him she takes (runtime/sizeImpact.js), and the night she first took it all. */}
                  <div style={{ fontSize: 13, color: "#fde68a", fontWeight: 700 }}>{inchesOf(herProfile, bedroom.inches) ? `Tonight she can take ${inchesOf(herProfile, bedroom.inches)} of your ${bedroom.inches} inches` : `Tonight she can take ${takesWord(takesOf(herProfile)).replace("him", "you")}`}</div>
                  <div className="oh-scene-bar" aria-hidden="true"><div style={{ width: `${takesOf(herProfile)}%`, background: "#fbbf24" }} /></div>
                  {herProfile?.allOf ? <div style={{ fontSize: 12, color: "#86efac" }}>{herProfile.allOf === "yes" ? "She has taken all of you" : `First took all of you on ${herProfile.allOf}`}</div> : takesOf(herProfile) >= 100 ? <div style={{ fontSize: 12, color: "#86efac" }}>Tonight she can take all of you</div> : null}
                  <div style={{ fontSize: 12, color: "#9ca3af" }}>{`How used to you she is: ${easeOf(herProfile)} of 100`}</div>
                  <div className="oh-scene-bar" aria-hidden="true"><div style={{ width: `${easeOf(herProfile)}%`, background: "#fb7185" }} /></div>
                </>
              ) : null}
            </section>
            {beat.tally?.length ? (
              <section style={{ display: "flex", flexDirection: "column", gap: 8 }}>
                <h2 className="oh-scene-h">Tonight</h2>
                <div className="oh-scene-chips">
                  {beat.tally.map((entry) => <span key={entry.name} className="oh-scene-chip" style={{ cursor: "default", minHeight: 28 }}>{entry.name} <strong style={{ color: "#7dd3fc" }}>{entry.count}</strong></span>)}
                </div>
                {run.acts?.length ? (
                  <div className="oh-scene-chips">
                    {run.acts.map((act) => <span key={act.name} className="oh-scene-chip" style={{ cursor: "default", minHeight: 28 }}>{act.name} <strong style={{ color: "#fbbf24" }}>{act.count}</strong></span>)}
                  </div>
                ) : null}
                <p style={{ margin: 0, fontSize: 12, color: "#9ca3af", lineHeight: 1.5 }}>Counted as you play. End scene writes the night up in the Advisor's chat and files it on the log in People, her page and your sheet.</p>
              </section>
            ) : null}
          </aside>
        </div>
      </div>
      {making ? <SceneMakerWindow you={player} onClose={() => setMaking(false)} /> : null}
    </div>
  );
};

// Before a scene: who with (the women he knows, or anyone typed) and where. `initial`: { with: [names], place }.
// `check(names)`: whether a scene with them may be played (runtime/sceneGate.js): said before he presses Start, and an
// age on no record is asked for here.
export const SceneStart = ({ initial = {}, women = [], busy = false, check = null, onStart, onCancel }) => {
  const [chosen, setChosen] = React.useState(() => (Array.isArray(initial.with) ? initial.with : []));
  const [other, setOther] = React.useState("");
  const [place, setPlace] = React.useState(initial.place || "");
  const [opener, setOpener] = React.useState("");
  const known = [...new Set([...women, ...chosen])];
  const toggle = (name) => setChosen((now) => (now.includes(name) ? now.filter((n) => n !== name) : [...now, name]));
  const names = [...chosen, ...other.split(/\s*(?:,|&|\band\b)\s*/i).map((n) => n.trim()).filter(Boolean)];
  const [ages, setAges] = React.useState({});
  const [gate, setGate] = React.useState({ ok: false, problem: "", needsAge: [] });
  const checkRef = React.useRef(check);
  checkRef.current = check;
  const asked = names.join("\u0000");
  React.useEffect(() => {
    let left = false;
    if (!asked || !checkRef.current) { setGate({ ok: !checkRef.current, problem: "", needsAge: [] }); return undefined; }
    const timer = setTimeout(() => { void Promise.resolve(checkRef.current(asked.split("\u0000"))).then((answer) => { if (!left) setGate(answer); }); }, 250);
    return () => { left = true; clearTimeout(timer); };
  }, [asked]);
  const tooYoung = gate.needsAge.find((name) => ages[name] && Number(ages[name]) < 18);
  const ready = names.length > 0 && !busy && (gate.ok || (gate.needsAge.length > 0 && gate.needsAge.every((name) => Number(ages[name]) >= 18 && Number(ages[name]) <= 120)));
  return (
    <div className="oh-scene" role="dialog" aria-modal="true" aria-label="Start a scene" style={{ alignItems: "flex-start" }}>
      <style>{CSS}</style>
      <form className="oh-scene-card" style={{ maxHeight: "84vh", overflow: "auto", width: "min(560px, 100%)", padding: 18, display: "flex", flexDirection: "column", gap: 14, marginTop: "8vh" }}
        onSubmit={(event) => { event.preventDefault(); if (ready) onStart({ with: [...new Set(names)], place: place.trim(), plan: initial.plan || "", opener, ages: Object.fromEntries(gate.needsAge.map((name) => [name, ages[name]])) }); }}>
        <h1 style={{ margin: 0, fontSize: 18, color: "#fff" }}>Start a scene</h1>
        <section style={{ display: "flex", flexDirection: "column", gap: 8 }}>
          <h2 className="oh-scene-h">Who with</h2>
          {known.length ? (
            <div className="oh-scene-chips">
              {known.map((name) => <button type="button" key={name} className={`oh-scene-chip${chosen.includes(name) ? " liked" : ""}`} aria-pressed={chosen.includes(name)} onClick={() => toggle(name)} data-no-translate>{name}</button>)}
            </div>
          ) : null}
          <input className="oh-scene-input" value={other} onChange={(event) => setOther(event.target.value)} placeholder={known.length ? "Or someone else (names, separated by commas)" : "Her name (or several, separated by commas)"} aria-label="Someone else" />
        </section>
        {gate.needsAge.map((name) => (
          <label key={name} style={{ alignItems: "center", display: "flex", fontSize: 13, gap: 10 }}>
            <span style={{ flex: 1 }}>{`How old is ${name}? It isn't on their page yet.`}</span>
            <input className="oh-scene-input" type="number" min={1} max={120} value={ages[name] || ""} onChange={(event) => { const age = event.target.value; setAges((now) => ({ ...now, [name]: age })); }} style={{ flex: "0 0 5rem" }} aria-label={`How old is ${name}?`} />
          </label>
        ))}
        {tooYoung || (gate.problem && !gate.needsAge.length) ? <div role="alert" style={{ color: "#fca5a5", fontSize: 13 }}>{tooYoung ? `Scenes are for adults, so there are none with ${tooYoung}.` : gate.problem}</div> : null}
        <section style={{ display: "flex", flexDirection: "column", gap: 8 }}>
          <h2 className="oh-scene-h">Where</h2>
          <input className="oh-scene-input" value={place} onChange={(event) => setPlace(event.target.value)} placeholder="Where the story is now, or somewhere else" aria-label="Where" />
        </section>
        <section style={{ display: "flex", flexDirection: "column", gap: 8 }}>
          <h2 className="oh-scene-h">How it begins (or leave it to the story)</h2>
          <div className="oh-scene-chips">
            {OPENERS.map((entry) => <button type="button" key={entry.id} className={`oh-scene-chip${opener === entry.id ? " liked" : ""}`} aria-pressed={opener === entry.id} onClick={() => setOpener(opener === entry.id ? "" : entry.id)}>{entry.label}</button>)}
          </div>
        </section>
        <div style={{ display: "flex", gap: 8, justifyContent: "flex-end" }}>
          <button type="button" className="oh-scene-btn" onClick={onCancel}>Cancel</button>
          <button type="submit" className="oh-scene-btn her" disabled={!ready}>Start</button>
        </div>
      </form>
    </div>
  );
};

// The scene's card in the Advisor's chat (advisor.jsx): while it lasts, who with and Open; once it ends, a heading over
// the night's result, with who peaked and what was done.
export const SceneChatCard = ({ scene, onOpen = null }) => {
  const who = (Array.isArray(scene?.with) ? scene.with : []).map((name) => String(name).split(" ")[0]);
  const names = who.length < 2 ? who.join("") : `${who.slice(0, -1).join(", ")} and ${who.at(-1)}`;
  const live = scene?.status === "live";
  // Under the Bedroom's labels where the night was counted by them ("Sex 3 · Cum inside (vaginal) 1"), then who peaked;
  // else who peaked and each act, as before (HazePURPLEx, 2026-12-15: "I thought night summaries were gonna give sex /
  // anal etc").
  const women = (Array.isArray(scene?.tally) ? scene.tally : []).filter((entry) => entry.count > 0 && String(entry.name).toLowerCase() !== "him");
  const labelled = Array.isArray(scene?.labels) && scene.labels.length
    ? [...scene.labels.map((entry) => `${entry.label} ${entry.count}`), ...women.map((entry) => `${women.length > 1 ? `${String(entry.name).split(" ")[0]}'s orgasms` : "Her orgasms"} ${entry.count}`)]
    : null;
  const counts = labelled || [...(Array.isArray(scene?.tally) ? scene.tally : []).filter((entry) => entry.count > 0).map((entry) => `${String(entry.name).split(" ")[0]} ${entry.count}`), ...(Array.isArray(scene?.acts) ? scene.acts : []).map((act) => `${act.name} ${act.count}`)];
  return (
    <div role="group" aria-label={`A night with ${names}`} style={{ alignItems: "center", background: "#2a1620", border: "1px solid rgba(251,113,133,0.45)", borderRadius: 12, display: "flex", flexWrap: "wrap", gap: 10, margin: "0.4rem 0", padding: "0.6rem 0.8rem", fontFamily: "Inter, system-ui, sans-serif" }}>
      <svg width="16" height="16" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 20s-7-4.4-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 10c0 5.6-7 10-7 10z" fill="#fb7185" /></svg>
      <div style={{ flex: 1, minWidth: 140 }}>
        <div style={{ color: "#fff", fontSize: "0.85rem", fontWeight: 700 }}>{`A night with ${names}`}</div>
        <div style={{ color: "#fda4af", fontSize: "0.74rem" }}>{live ? "On the scene screen" : scene?.nothing ? "Nothing happened" : counts.length ? counts.join(" · ") : "Over"}</div>
      </div>
      {live && onOpen ? <button type="button" className="oh-tap" onClick={onOpen} style={{ background: "#fb7185", border: 0, borderRadius: 8, color: "#1a0b10", cursor: "pointer", fontSize: "0.78rem", fontWeight: 700, padding: "0.35rem 0.8rem" }}>Open</button> : null}
    </div>
  );
};
