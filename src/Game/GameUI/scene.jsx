/*! Open Historia — the scene screen © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// "A tab where sex is done with a person without having to do it via advisor" (HazePURPLEx, 2026-12-14; the mock-up
// "A night with her: the scene screen"): a scene played on its own screen, kept on the world while it lasts
// (runtime/scene.js), each beat its own task's answer (AI/gameplay.js playSceneBeat), written by the player's own
// Bedroom rules. Nothing goes to the Advisor's chat until End scene: then its summary, and the night's records filed
// as a reply's are (advisor.jsx finishScene). SceneStart: who with and where, before it begins.
// The game writes none of the scene's text: the labels here are the screen's, the story is the AI's.
//
// Rebuilt to the look he played on 24 December 2026 (docs/integration/the-night): its parts are in night/, every number of its bars from
// runtime/sceneNight.js, and what he sets (how close, how fast, which position) goes with each move as `how`.

import React from "react";
import { useRuntimeState } from "../../runtime/useRuntimeState.js";
import { asksTonight, bedroomForNight } from "../../runtime/sceneLedger.js";
import { normalizeForms } from "../../runtime/threeFormsRecords.js";
import { finishesOf, isThroat, normalizeBedroom } from "../../runtime/bedroom.js";
import { stageOf } from "../../runtime/household.js";
import { OPENERS, giftsTonight } from "../../runtime/sceneOpeners.js";
import { spotState } from "../../runtime/herSpot.js";
import { mirrorMoves } from "../../runtime/mirrorMoves.js";
import { closingParticipant } from "../../runtime/privateContinuity.js";
import { comfortChoice } from "../../runtime/sizeImpact.js";
import { PLAY_THE_REST } from "../../runtime/restOfNight.js";
import { ageSeen } from "../../runtime/marks.js";
import { discretionOf, herLikes, herMoments, herOnRecord, holdBacksIn, positionMark, pregnancyChance, sceneWomen, throatTonight } from "../../runtime/scene.js";
import { reduceMotionEnabled } from "../../runtime/mapSettings.js";
import { mutateWorldState } from "../../runtime/gameState.js";
import { useAiOff } from "../../runtime/aiSwitch.js";
import { AiOffNote } from "./aiOffNote.jsx";
import { useMade } from "../../runtime/makerKeep.js";
import { trulyLives } from "../../runtime/inPower/leaders.js";
import { drawable, hereNow, looksOf, moveFor, movesFrom, ownLook, ownPicture, playedBy, saidFor } from "../../runtime/sceneMoves.js";
import { looksHere } from "../../runtime/figureMatch.js";
import { paceOf } from "../../runtime/nightSums.js";
import { askedNow, withFinishAt } from "../../runtime/nightCounts.js";
import { lastForm, lifeOn } from "../../runtime/lust.js";
import { hasYourStats } from "../../runtime/yourStats.js";
import { FormPick } from "./night/FormPick.jsx";
import { nightOf } from "../../runtime/sceneNight.js";
import { pictureFor } from "../../runtime/smallScenes.js";
import { HIM, contextChoices, driveOfScene, lastTimeOf, tiredWord, wantWord, youWantWord } from "../../runtime/sceneDrive.js";
import { endedBy } from "./sceneOpen.js";
import { SceneMakerWindow, SceneStage, SmallPicture } from "./sceneStage.jsx";
import { useEscape } from "./useEscape.js";
import { Bar } from "./night/Bar.jsx";
import { tabsOf } from "./night/Board.jsx";
import { Controls } from "./night/Controls.jsx";
import { Hero } from "./night/Hero.jsx";
import { Story } from "./night/Story.jsx";
import { NIGHT_CSS } from "./night/nightStyles.js";
import { CLOSENESS, PACES, asYou, moveSaid, notesOf, partOf, restSaid, voicesOf, whySaid, wholeNight } from "./night/nightView.js";

const selectWorld = (world) => world ?? null;
// Each woman's colour in a group scene: rose first, as with one; never purple.
const WOMAN_COLOURS = ["#e8447f", "#fb923c", "#34d399", "#f7a8c4", "#facc15", "#38bdf8"];
const andList = (names) => (names.length < 2 ? names.join("") : `${names.slice(0, -1).join(", ")} and ${names.at(-1)}`);
// What the header's buttons send, in words a scenario's own scene rules understand ("type end", Fate's) and with the
// Bedroom's commands (AUTO >, REPORT) for the rest (runtime/scene.js reads either as the scene's end).
// i18n-ignore: how the scene ended, for its summary (AI/gameplay.js endScene).
const END_SCENE = "He ends the scene here.";

// The picker's look (the screen's own is night/nightStyles.js).
const CSS = `
.oh-scene{position:fixed;inset:0;z-index:10045;background:rgba(18,7,11,0.94);display:flex;justify-content:center;overflow:auto;color:#fdf0f2;font-family:Figtree,Inter,system-ui,sans-serif}
.oh-scene-card{background:#2a121b;border:1px solid #5c2a3c;border-radius:16px}
.oh-scene-btn{min-height:44px;padding:0 16px;border-radius:12px;border:1px solid #5c2a3c;background:#401c2a;color:#fdf0f2;font-size:15px;cursor:pointer;font-family:inherit}
.oh-scene-btn:disabled{opacity:.5;cursor:default}
.oh-scene-btn.her{border:0;background:#d42f6b;color:#fff;font-weight:700}
.oh-scene-h{margin:0;font-size:15px;color:#d9aebb;font-weight:400}
.oh-scene-chips{display:flex;flex-wrap:wrap;gap:8px}
.oh-scene-chip{min-height:38px;padding:6px 15px;border-radius:99px;border:1px solid transparent;background:#401c2a;color:#fdf0f2;font-size:15px;cursor:pointer;font-family:inherit;text-align:left}
.oh-scene-chip:disabled{opacity:.5;cursor:default}.oh-scene-chip:not(:disabled):hover{border-color:#d9aebb}.oh-scene-chip.liked{background:#d42f6b;color:#fff;font-weight:600}
.oh-scene-input{flex:1;min-height:46px;box-sizing:border-box;padding:0 14px;border-radius:12px;border:1px solid #5c2a3c;background:#12070b;color:#fdf0f2;font-size:16px;font-family:inherit;min-width:0}.oh-scene-input::placeholder{color:#c396a5}
.oh-scene :focus-visible{outline:2px solid #f4e1d8;outline-offset:2px}
@media (max-width: 760px){.oh-scene-chip{min-height:44px}}
`;

// How the last meeting left her, before anything has happened tonight (runtime/sceneDrive.js).
const lastSaid = (last) => {
  const ago = last.days === null || last.days === undefined ? "Last time" : last.days === 0 ? "Earlier today" : last.days === 1 ? "Yesterday" : `${last.days} days ago`;
  return last.stopped ? `${ago} you stopped early, and she'll take tonight as it comes.` : last.highlight ? `${ago}: she still remembers "${last.highlight}".` : `${ago}: ${last.satisfaction >= 70 ? "she's been wanting more since." : "a quiet one."}`;
};

// An answer of the AI's that wasn't as it was asked for: its own words are one press away.
const NOT_WHOLE = /^AI task "\w+" failed: \$/;
// Any other way the asking itself came to nothing (gameplay.js runAiTask's own words): said plainly, with those words under a press.
const NO_ANSWER = /^AI task "\w+" failed: /;

// `run`: the scene (runtime/scene.js runOfScene); `onSend(move, settings)`: a beat asked for, its settings { how, protection,
// bet }; `busy`: a turn under way; `onClose`: back to the chat.
// `draft`: the next beat as it streams in, and the move it answers ({ move, text }).
// `onAddLike(name, act)`: "Add to what she likes" (her profile, at once).
// `onRetry`: the move that could not be answered, sent again; `onStop`: the beat being written, stopped; `onAgain`: the
// last beat written over from the same move; `onTakeBack`: the last beat taken back, with no request.
export const SceneScreen = ({ run, onSend, onEnd, onCancel = null, busy = "", error = "", draft = null, onAddLike = null, onClose, player = "", onRetry = null, onStop = null, onAgain = null, onTakeBack = null, onPutRight = null }) => {
  // (Nor does it shut what is under the night while he is in it.)
  useEscape(() => {});
  const world = useRuntimeState("world", selectWorld), date = useRuntimeState("game", (game) => String(game?.gameDate ?? ""));
  const scene = world?.scene ?? null, household = world?.household ?? null;
  const participant = React.useMemo(() => (world?.scene ? closingParticipant(world, world.scene) : ""), [world]);
  const cue = participant && comfortChoice(run, household, world?.circle);
  const night = React.useMemo(() => wholeNight(run ? nightOf(world, scene, { date }) : null, run?.with), [world, scene, date, run]);
  // How close and how fast: as the last beat had them, but for what he has changed since (`touched`), which goes with his next move.
  const [touched, setTouched] = React.useState({}), how = { closeness: night.closeness, pace: night.pace, position: night.position, ...touched };
  const [protection, setProtection] = React.useState(run?.protection || "");
  // Kept on the scene as soon as he sets it, not only with his next move: the rest of the night goes by it. (Never while a beat is being written: that one is
  // held to the scene as it was asked for.) His next move waits for it.
  const keeping = React.useRef(null);
  React.useEffect(() => {
    if (busy || !protection || !scene?.id || scene.protection === protection) return;
    keeping.current = mutateWorldState((latest) => (latest?.scene?.id === scene.id ? { ...latest, scene: { ...latest.scene, protection } } : null)).catch((failure) => console.warn("[scene] that could not be set:", failure?.message || failure));
  }, [busy, protection, scene?.id, scene?.protection]);
  const [asking, setAsking] = React.useState(false), [tab, setTab] = React.useState("now");
  const [input, setInput] = React.useState(""), [picked, setPicked] = React.useState(""), [likedAdded, setLikedAdded] = React.useState("");
  const inputRef = React.useRef(null);
  // His own moves and the people he has made (the scene maker, runtime/sceneMoves.js), and which of them is being shown.
  const scenes = useMade("scenes"), made = useMade("people"), moves = React.useMemo(() => movesFrom(scenes, (name) => trulyLives(world, name)), [scenes, world]);
  const [showing, setShowing] = React.useState(""), [making, setMaking] = React.useState(false);
  React.useEffect(() => { setAsking(false); setTouched({}); }, [run?.beats]);
  const alone = scene?.with?.length === 1 ? scene.with[0] : "";
  const drive = React.useMemo(() => (alone ? driveOfScene(world, scene, { date }) : null), [world, scene, alone, date]);
  const last = React.useMemo(() => (alone ? lastTimeOf(world, alone, { date: scene.started || date, except: scene.id }) : null), [world, scene, alone, date]);
  const rest = React.useMemo(() => (busy || !scene?.beats?.length ? "" : restSaid(world, protection ? { ...scene, protection } : scene, { date })), [world, scene, protection, date, busy]);
  const asked = React.useMemo(() => askedNow(scene), [scene]);
  if (!run) return null;
  // With the positions for as many women as are there (runtime/sceneLedger.js).
  const bedroom = bedroomForNight(normalizeBedroom(household?.bedroom), (run.with || []).length || sceneWomen(run).length || 1);
  const beat = run.beats.at(-1) || {}, waiting = Boolean(run.waiting), part = partOf(night, run.agreed), edge = part === "edge", step = part === "after" || (part === "together" && night.step === "close") ? part : night.step, first = (name) => name.split(" ")[0];
  // The women of the scene (one, or several in a group scene); the one her side shows: his pick, else the one he is with.
  const women = night.women.map((woman) => ({ ...woman, name: herOnRecord(household, woman.name) })), group = women.length > 1;
  const herName = (group && [picked, herOnRecord(household, night.whom)].find((name) => women.some((woman) => woman.name === name))) || women[0]?.name || "", herNight = women.find((woman) => woman.name === herName);
  const colourOf = (name) => WOMAN_COLOURS[Math.max(0, women.findIndex((woman) => woman.name === name)) % WOMAN_COLOURS.length];
  const names = andList(women.map((woman) => first(woman.name))), title = group ? `A night with ${names}` : herName ? `A night with ${herName}` : "The scene";
  const moveBy = beat.herMoveBy ? herOnRecord(household, beat.herMoveBy) : group ? "" : herName;
  const profileLikes = herLikes(household, herName), personal = !group && participant && household?.personal?.find((row) => row.id === participant);
  const likes = [...new Set([profileLikes.likes, personal?.preference].filter(Boolean))].join("; "), limits = [...new Set([profileLikes.limits, personal?.limit].filter(Boolean))].join("; ");
  // Her band and how attractive he finds her (her profile, household.js), as every beat is told them.
  const profile = (Array.isArray(household?.profiles) ? household.profiles : []).find((one) => herOnRecord(household, one?.name) === herName || String(one?.name || "").toLowerCase() === String(herName || "").toLowerCase()) || null;
  // (What is known of what she loves is hers whom he is with; for the others, what is on their page.)
  const spotNow = spotState(bedroom, profile), about = !group || herOnRecord(household, night.whom) === herName, word = (words, key) => words.find(([one]) => one === key)?.[1] || "";
  const spot = about ? { found: night.spot.position || spotNow.found, closeness: word(CLOSENESS, night.spot.closeness), loves: [word(PACES, night.spot.pace), word(CLOSENESS, night.spot.closeness)].filter(Boolean).join(", "), tried: Math.max(night.spot.tried, spotNow.tried), of: spotNow.of } : spotNow;
  const finishes = bedroom.practices.filter((practice) => practice.finish).map((practice) => ({ name: practice.name, move: `Finish: ${practice.name}` }));
  const positions = bedroom.practices.filter((practice) => !practice.finish), stage = stageOf(household);

  // His move, with what he has changed since the last (`change`: what this button sets). The words of a button say the rest (sceneNight.js).
  const send = (move, change = {}, bet = null) => {
    if (!String(move || "").trim() || busy) return;
    const next = { ...touched, ...change }; setTouched(next); setShowing(""); setAsking(false);
    const settings = { how: { ...next, ...(group && picked ? { whom: picked } : {}) }, ...(protection ? { protection } : {}), ...(bet ? { bet } : {}) };
    if (keeping.current) void keeping.current.finally(() => onSend(move, settings)); else onSend(move, settings);
  };
  const end = (by) => { endedBy(run.start, by === PLAY_THE_REST); if (keeping.current) void keeping.current.finally(() => onEnd(by)); else onEnd(by); };
  // One of his own: it is shown, and the story is told what it is. One request, as any move is.
  const play = (move) => { if (busy) return; send(saidFor(move)); setShowing(move.id); };
  const sendOwn = (event) => {
    event.preventDefault();
    if (!input.trim() || busy) return;
    const own = moveFor(input, moves);
    if (own) play(own); else send(input);
    setInput("");
  };
  // One picture at a time, and none while the scene maker is open or the night is being ended: a move of his own while it is shown, then his own
  // version of the picture for where the night is, or the ready one.
  const seen = group ? women.map((woman) => woman.name) : [herName].filter(Boolean), theirs = drawable(seen), ageOf = looksHere(world, player, date), him = ownLook(made, player, ageOf), looks = looksOf(made, theirs, null, ageOf), her = looks[0] || null, others = looks.slice(1), now = moves.find((move) => move.id === showing) || null;
  const picture = pictureFor({ step: part === "edge" ? "peak" : part, position: part === "together" || part === "after" ? how.position : "", asked: busy && draft?.move ? [draft.move] : [], practices: bedroom.practices, beats: run.beats.length }), herNow = looks[Math.max(0, theirs.indexOf(herName))] || null, own = ownPicture(scenes, picture, { made, you: player, name: drawable([herName])[0] || theirs[0] || "", ageOf });
  const shown = making || busy === "end" || (seen.length && !theirs.length) ? null : now ? <SceneStage move={{ key: now.id, name: now.name, shown: playedBy(now, { made, you: player, names: theirs, ageOf }) }} him={him} her={her} others={others} /> : own ? <SceneStage move={{ key: own.id, name: own.name, shown: own.shown }} /> : <SmallPicture picture={picture} him={him} her={herNow} />;
  // The two voices: at the peak his wants to let go and hers to wait, and pressing one does that; otherwise he follows what it says.
  const said = voicesOf(beat, bedroom), follow = (voice) => send(["Follow", `${voice.by}:`, voice.says].join(" "));
  const voices = [said.his ? { key: "his", ...said.his, does: edge ? "Let go" : `Follow ${said.his.name}`, go: () => (edge ? setAsking(true) : follow(said.his)) } : null,
    said.hers ? { key: "hers", ...said.hers, does: edge ? "Hold back" : "Follow her voice", go: () => (edge ? send("Hold back") : follow(said.hers)) } : null].filter(Boolean);
  // What she did with his last move and why, and how they both are, as the game decided it (runtime/sceneDrive.js).
  const turn = drive?.turns.at(-1), herNowIs = drive?.now?.[alone], himNow = drive?.now?.[HIM];
  const driveSaid = !group && drive ? <>
    {turn ? <p data-oh-her-turn>{asYou(`${turn.action.replace(/[.!]$/, "")}, because ${turn.reason}.`)}{turn.initiative ? <strong> Her move.</strong> : null}</p> : last ? <p>{lastSaid(last)}</p> : null}
    {herNowIs && himNow ? <p>{first(alone)} {asYou(wantWord(herNowIs.desire))}, {tiredWord(herNowIs.stamina)}. You {youWantWord(himNow.desire)}, {tiredWord(himNow.stamina)}.</p> : null}</> : null;
  const choices = group ? [...[["checkin", "Check in with her"], ["lead", "Let her lead"]].map(([key, move]) => ({ key, label: moveSaid(move, first(herName)), move })), { key: "stop", label: "Stop here", move: "Stop" }] : alone ? contextChoices(world, { ...scene, pace: how.pace }, { date }) : [];
  const quiet = !busy && !waiting && (onAgain || onTakeBack);
  const tabs = edge ? [] : tabsOf({
    bedroom, household, run, beat, busy, waiting, group, women, herName, pick: setPicked, colourOf, how, send, moves, showing, play, make: () => setMaking(true), gifts: giftsTonight(household, herName),
    asks: asksTonight(normalizeForms(household?.forms), herName, { beats: [{ kept: run.kept }] }), voices: bedroom.voices.filter((voice) => voice.when === "sex" || voice.when === "woman"),
    withMirrors: mirrorMoves({ household }, (run.with || []).length ? run.with : [herName]), spot, chance: pregnancyChance(household, herName, { protection, date }), protection, setProtection,
    discretion: discretionOf(household, herName), moments: herMoments(household, herName), likes, limits, profile, attraction: { his: herNight?.his || 0, hers: herNight?.hers || 0 },
    hers: { came: herNight?.finishes || 0, throat: finishesOf(bedroom).some(isThroat) ? throatTonight(scene, household, night.women.find((woman) => herOnRecord(household, woman.name) === herName)?.name || herName) : null }, stage, most: stage.most ?? null,
    finished: night.him.finishes, holds: holdBacksIn(run), load: night.load, world,
  });
  return (
    <div className={`oh-night oh-night-screen${reduceMotionEnabled() ? " still" : ""}`} role="dialog" aria-modal="true" aria-label={title}>
      <style>{NIGHT_CSS}</style>
      <Bar name={group ? names : first(herName) || "The scene"} step={step} rest={rest} busy={Boolean(busy)} waiting={waiting} onRest={() => end(PLAY_THE_REST)} onEnd={() => end(END_SCENE)} onCancel={onCancel} onClose={onClose}
        status={<><span>{run.beats.length} {run.beats.length === 1 ? "exchange" : "exchanges"}</span> · <span>{busy === "end" ? "Finishing scene…" : busy ? "Writing response…" : error ? "It didn't come back" : waiting ? "Ready to begin" : "Your next choice"}</span></>} />
      <Hero picture={shown} voices={busy ? [] : voices} busy={Boolean(busy)} />
      <main className="oh-night-two">
        <section className="oh-night-told" aria-label="The scene">
          <Story beats={run.beats.map((one) => one.text)} busy={busy} draft={draft?.text || ""} move={busy === "beat" ? moveSaid(draft?.move || "", group ? first(herName) : "") : ""} line={night.last.line} why={whySaid(night.last)} notes={notesOf(night)} waiting={busy === "end" ? "The night is being written up…" : busy ? (run.beats.length ? "The next beat is being written…" : "The scene is beginning…") : "…"} />
          {/* What has to be answered stands between the story and the line he writes in, so that it is never out of sight. */}
          {busy === "end" ? <p className="oh-night-small">The night is being written up and filed…</p> : null}
          {waiting && !busy && !error ? <div className="oh-night-note"><p>It hasn&apos;t begun yet.</p><button type="button" onClick={() => (onRetry ? onRetry() : send("Begin the scene"))}>Begin</button></div> : null}
          {error ? <div role="alert" className="oh-night-note bad">{NOT_WHOLE.test(error) ? <details><summary>The story didn&apos;t come back whole. Nothing is lost.</summary><small data-no-translate>{error}</small></details> : NO_ANSWER.test(error) ? <details><summary>The answer didn&apos;t come. Nothing is lost.</summary><small data-no-translate>{error}</small></details> : <p>{error}</p>}{!busy && (onRetry || waiting) ? <button type="button" onClick={() => (onRetry ? onRetry() : send("Begin the scene"))}>Try again</button> : null}</div> : null}
          {beat.herMove && !edge ? <div className="oh-night-hers" role="group" aria-label="Her move"><p>{`${group && moveBy ? `${first(moveBy)}'s move` : "Her move"}: ${beat.herMove}`}</p>
            <button type="button" disabled={Boolean(busy)} onClick={() => send("Go along with her")}>Go along</button>
            <button type="button" disabled={Boolean(busy)} onClick={() => { setInput("Steer it: "); inputRef.current?.focus(); }}>Steer it</button></div> : null}
          {run.liked && onAddLike && !busy && !edge && likedAdded !== `${herName}|${run.liked}` && positionMark(household, herName, run.liked) !== "liked" ? <div className="oh-night-note" role="group" aria-label="She loved that"><p>{`She loved that: ${run.liked}.`}</p>
            <button type="button" onClick={() => { onAddLike(herName, run.liked); setLikedAdded(`${herName}|${run.liked}`); }}>Add to what she likes</button></div> : null}
          <form className="oh-night-own" onSubmit={sendOwn}>
            <label htmlFor="oh-scene-own" className="hide">Your own move or words</label>
            <input id="oh-scene-own" ref={inputRef} value={input} onChange={(event) => setInput(event.target.value)} placeholder="Type your own move, or what you say" />
            <button type="submit" disabled={Boolean(busy) || !input.trim()}>Send</button>
          </form>
          {beat.choices?.length && !edge ? <><h4 id="oh-night-does">What you do</h4><div className="oh-night-chips" role="group" aria-labelledby="oh-night-does">
            {beat.choices.map((choice, index) => <button type="button" key={`${index}-${choice}`} disabled={Boolean(busy)} onClick={() => send(choice)}>{choice}</button>)}</div></> : null}
          {quiet || busy === "beat" && onStop || night.tags.length ? <div className="oh-night-under">
            {busy === "beat" && onStop ? <button type="button" onClick={onStop}>Stop</button> : null}
            {quiet && onAgain ? <button type="button" onClick={onAgain}>Write that again</button> : null}
            {quiet && onTakeBack && run.beats.length > 1 ? <button type="button" onClick={onTakeBack}>Take that back</button> : null}
            {night.tags.length ? <div className="oh-night-tags">{night.tags.map((tag) => <span key={tag}>{tag}</span>)}</div> : null}</div> : null}
        </section>
        <Controls night={night} part={part} how={how} set={(change) => setTouched((was) => ({ ...was, ...change }))} send={send} busy={busy} women={women} group={group} colourOf={colourOf} whom={herName} pickWhom={setPicked} finishes={finishes} asking={asking} setAsking={setAsking}
          positions={positions} spotFound={spot.found} choices={choices} cue={cue && !waiting && !group ? { move: cue.move, go: () => send(cue.move, cue.pace ? { pace: paceOf(cue.pace) } : {}) } : null} drive={driveSaid} onEndNight={() => end(END_SCENE)} beats={run.beats.length}
          askWhere={asked && onPutRight ? (name) => onPutRight((now, h) => withFinishAt(now, h, asked.at, name)) : null} tab={tab} setTab={setTab} tabs={tabs} />
      </main>
      {making ? <SceneMakerWindow you={player} here={hereNow({ made, you: player, names: seen, ageOf })} onClose={() => setMaking(false)} /> : null}
    </div>
  );
};

// Before a scene: who with (the women he knows, or anyone typed) and where. `initial`: { with: [names], place }.
// `check(names)`: whether a scene with them may be played (runtime/sceneGate.js): said before he presses Start, and an
// age on no record is asked for here.
export const SceneStart = ({ initial = {}, women = [], busy = false, player = "", check = null, onStart, onCancel }) => {
  // (Escape shuts this, and not the window it was asked for from, which is under it.)
  useEscape(onCancel);
  const off = useAiOff();
  const [chosen, setChosen] = React.useState(() => (Array.isArray(initial.with) ? initial.with : []));
  const [other, setOther] = React.useState("");
  const [place, setPlace] = React.useState(initial.place || "");
  const [opener, setOpener] = React.useState(initial.opener || ""), [form, setForm] = React.useState(initial.form || "");
  // How they look, changed in the scene maker before the scene begins ("a option to use the editor to edit people before a scene", HazePURPLEx, 2026-12-25).
  const made = useMade("people"), [looking, setLooking] = React.useState(false), inGame = useRuntimeState("world", selectWorld), dayNow = useRuntimeState("game", (game) => String(game?.gameDate ?? ""));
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
  // (Those who pass the check, as for the scene itself.)
  const everyone = [...new Set(names)];
  return (
    <div className="oh-scene" role="dialog" aria-modal="true" aria-label="Start a scene" style={{ alignItems: "flex-start" }}>
      <style>{CSS}</style>
      <form className="oh-scene-card" style={{ maxHeight: "84vh", overflow: "auto", width: "min(560px, 100%)", padding: 18, display: "flex", flexDirection: "column", gap: 14, marginTop: "8vh" }}
        onSubmit={(event) => { event.preventDefault(); if (ready && !off) onStart({ with: everyone, place: place.trim(), plan: initial.plan || "", opener, form, ages: Object.fromEntries(gate.needsAge.map((name) => [name, ages[name]])) }); }}>
        <h1 style={{ margin: 0, fontSize: 18, color: "#fff" }}>Start a scene</h1>
        <AiOffNote><span>You're playing without AI, and a scene needs it: every line of it is written as you play.</span></AiOffNote>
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
          <h2 className="oh-scene-h">How they look</h2>
          <div className="oh-scene-chips"><button type="button" className="oh-scene-chip" disabled={!ready} title={ready ? undefined : "Pick who with first"} onClick={() => setLooking(true)}>Edit in the scene maker</button></div>
        </section>
        <section style={{ display: "flex", flexDirection: "column", gap: 8 }}>
          <h2 className="oh-scene-h">Where</h2>
          <input className="oh-scene-input" value={place} onChange={(event) => setPlace(event.target.value)} placeholder="Where the story is now, or somewhere else" aria-label="Where" />
        </section>
        {hasYourStats(inGame) ? <section style={{ display: "flex", flexDirection: "column", gap: 8 }}><h2 className="oh-scene-h">Tonight you are</h2>
          <div className="oh-scene-chips"><FormPick className="oh-scene-chip" value={form || lastForm(inGame)} power={lifeOn(inGame)} set={setForm} /></div></section> : null}
        <section style={{ display: "flex", flexDirection: "column", gap: 8 }}>
          <h2 className="oh-scene-h">How it begins (or leave it to the story)</h2>
          <div className="oh-scene-chips">
            {OPENERS.map((entry) => <button type="button" key={entry.id} className={`oh-scene-chip${opener === entry.id ? " liked" : ""}`} aria-pressed={opener === entry.id} onClick={() => setOpener(opener === entry.id ? "" : entry.id)}>{entry.label}</button>)}
          </div>
        </section>
        {/* (In view however long the form is: it stays at the bottom of its box.) */}
        <div style={{ position: "sticky", bottom: -18, margin: "0 -18px -18px", padding: "10px 18px 18px", background: "#2a121b", display: "flex", gap: 8, justifyContent: "flex-end" }}>
          <button type="button" className="oh-scene-btn" onClick={onCancel}>Cancel</button>
          <button type="submit" className="oh-scene-btn her" disabled={!ready || off}>Start</button>
        </div>
      </form>
      {looking ? <SceneMakerWindow you={player} only="people" checked={everyone} here={hereNow({ made, you: player, names: everyone, ageOf: looksHere(inGame, player, dayNow) })} onClose={() => setLooking(false)} /> : null}
    </div>
  );
};

// A scene the chat has come to, offered under the reply: who, how old they are, where, and Start. Only what no record settles is asked, and Change opens the
// picker with all of it. `with`: [names]; `check(names)`: the gate, as the picker has it; nothing is offered with anybody it is not open to.
export const SceneOffer = ({ with: names = [], check, busy = false, onStart, onChange, onClose }) => {
  const world = useRuntimeState("world", selectWorld), date = useRuntimeState("game", (game) => String(game?.gameDate ?? "")), [gate, setGate] = React.useState(null), [ages, setAges] = React.useState({});
  const asked = names.join("\u0000"), checkRef = React.useRef(check); checkRef.current = check;
  React.useEffect(() => {
    let left = false; setGate(null); setAges({});
    if (asked) void Promise.resolve(checkRef.current(asked.split("\u0000"))).then((answer) => { if (!left) setGate(answer); });
    return () => { left = true; };
  }, [asked]);
  // (Nor while there is no AI to play it.)
  const off = useAiOff();
  if (off || !names.length || !gate || (!gate.ok && !gate.needsAge.length)) return null;
  const given = (name) => Number(ages[name]) || 0, tooYoung = gate.needsAge.find((name) => given(name) && given(name) < 18), ready = !busy && gate.needsAge.every((name) => given(name) >= 18 && given(name) <= 120);
  const who = andList(names.map((name) => name.split(" ")[0])), button = { border: "1px solid rgba(251,113,133,0.45)", borderRadius: 8, background: "transparent", color: "#fecdd3", cursor: "pointer", fontSize: "0.84rem", padding: "0.4rem 0.8rem" };
  return <form role="group" aria-label={`A scene with ${who}`} onSubmit={(event) => { event.preventDefault(); if (ready) onStart({ with: names, place: "", ages: Object.fromEntries(gate.needsAge.map((name) => [name, ages[name]])) }); }} style={{ alignItems: "center", background: "#2a1620", border: "1px solid rgba(251,113,133,0.55)", borderRadius: 12, display: "flex", flexWrap: "wrap", gap: "0.5rem 0.75rem", margin: "0 0.6rem 0.45rem", padding: "0.6rem 0.8rem" }}>
    <div style={{ flex: "1 1 14rem", minWidth: 0 }}>
      <div style={{ color: "#fff", fontSize: "0.92rem", fontWeight: 700 }}>{`A scene with ${who}`}</div>
      <div style={{ color: "#fecdd3", fontSize: "0.82rem" }}><span data-no-translate>{names.map((name) => [name, ageSeen(world, name, date)].filter(Boolean).join(", ")).join(" · ")}</span> · <span>Where the story is now</span></div>
      {gate.needsAge.map((name) => <label key={name} style={{ alignItems: "center", color: "#fecdd3", display: "flex", fontSize: "0.84rem", gap: 10, marginTop: 6 }}><span>{`How old is ${name}? It isn't on their page yet.`}</span>
        <input type="number" min={1} max={120} value={ages[name] || ""} aria-label={`How old is ${name}?`} onChange={(event) => { const age = event.target.value; setAges((now) => ({ ...now, [name]: age })); }} style={{ background: "#12070b", border: "1px solid #5c2a3c", borderRadius: 8, color: "#fdf0f2", font: "inherit", padding: "0.3rem 0.5rem", width: "4.5rem" }} /></label>)}
      {tooYoung ? <div role="alert" style={{ color: "#fca5a5", fontSize: "0.82rem", marginTop: 4 }}>{`Scenes are for adults, so there are none with ${tooYoung}.`}</div> : null}
    </div>
    <button type="submit" className="oh-tap" disabled={!ready} style={{ ...button, background: "#fb7185", borderColor: "transparent", color: "#1a0b10", fontWeight: 700, opacity: ready ? 1 : .5 }}>Start</button>
    <button type="button" className="oh-tap" onClick={onChange} style={button}>Change</button>
    <button type="button" className="oh-tap" onClick={onClose} style={{ ...button, borderColor: "transparent" }}>Not now</button>
  </form>;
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
