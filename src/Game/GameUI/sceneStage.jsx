/*! Open Historia — the two of them on the scene screen, and the scene maker © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// The picture above the story: his own moves (runtime/sceneMoves.js), played by the maker's player. The 3D is only fetched when there is a
// move of his to show, draws nothing while nothing moves, and is given back whole when the screen shuts. Where it can't run (an old phone, no
// 3D), the screen is as it was without it. When the night goes further than dancing, kissing and holding, the picture goes to the window.
import React from "react";
import { useDoing } from "../../runtime/useDoing.js";
import { createPortal } from "react-dom";
import { useEscape } from "./useEscape.js";
import { roomsReady } from "./sceneRooms.js";
import { MAKER_BASE as BASE, makerOpened, sceneOpened } from "./makerReady.js";
import { describeSomebody } from "../AI/gameplayLazy.js";
import { describedOnCard, notInScenes } from "../../runtime/lookAlone.js";
import { generationBlock } from "../../runtime/generationLimits.js";
import { normalizeCharacter } from "../../runtime/character.js";
import { wornInScenes } from "../../runtime/figureClothes.js";
import { readWorldState } from "../../runtime/gameState.js";
import { peopleOfHisLife } from "../../runtime/phoneTexts.js";
import { makerReach } from "../../runtime/makerKeep.js";
import { racesForMaker } from "../../runtime/raceTags.js";
import { trulyLives } from "../../runtime/inPower/leaders.js";
import { keepPortrait, photosForMaker, portraitsDrawn } from "../../runtime/personPhotos.js";
import { getRuntimeValue } from "../../runtime/runtimeStore.js";
import { reduceMotionEnabled } from "../../runtime/mapSettings.js";
import { PAST_THE_ROOM, wearIn, wideView } from "../../runtime/smallScenes.js";

const VEIL = 320;
export const SceneStage = ({ move = null, shown = true, him = null, her = null, others = [], place = "living", dark = false, under = 0, onState = null }) => {
  const box = React.useRef(null), player = React.useRef(null), last = React.useRef(""), begins = React.useRef(shown ? move?.shown?.people || null : null);
  const [state, setState] = React.useState("loading"), [there, setThere] = React.useState(false);
  useDoing("a scene of two"); useDoing(there ? "" : "opening it");
  React.useEffect(() => {
    let gone = false; const shut = sceneOpened();
    (async () => {
      try {
        const [{ openPlayer }] = await Promise.all([import("../../SceneMaker/js/player.js"), roomsReady(null, { dark })]); if (gone) return;
        const made = await openPlayer(box.current, { base: BASE, still: reduceMotionEnabled(), first: begins.current }); if (gone) { made?.dispose(); return; }
        player.current = made; setState("ready");
      } catch (error) { console.warn("The scene's picture can't be shown here.", error); if (!gone) setState("none"); }
    })();
    return () => { gone = true; player.current?.dispose(); player.current = null; shut(); };
    // eslint-disable-next-line react-hooks/exhaustive-deps -- `dark` is as it was when the picture was opened
  }, []);
  // (`under`: how much of its foot something else covers, in pixels. Whoever is in it is kept above that, and drawn once more, as nothing else may move.)
  React.useEffect(() => {
    if (state !== "ready" || !under) return undefined;
    const draw = () => { const stage = player.current?.stage; if (stage) { stage.setInsets({ bottom: under }); stage.render(0); } }; draw(); window.addEventListener("resize", draw); return () => window.removeEventListener("resize", draw);
  }, [state, under]);
  // (`onState`: "loading", "ready" or "none". Whoever asks for it shows something of their own till the picture is there, and it has no words over it.)
  const now = state === "none" ? "none" : there ? "ready" : "loading"; React.useEffect(() => { onState?.(now); }, [onState, now]);
  const people = JSON.stringify([him, her, others]);
  React.useEffect(() => {
    const stage = player.current; if (state !== "ready" || !stage) return;
    stage.away(!shown); if (!shown) { setThere(true); return; }
    const key = `${move?.key || ""}|${people}`; if (last.current === key) return; last.current = key;
    void (move ? stage.play(move.shown) : stage.show({ place, people: { him, her }, others })).catch((error) => console.warn("That move can't be shown.", error)).finally(() => setThere(true));
  }, [state, move, shown, people, him, her, others, place]);
  if (state === "none") return null;
  return <div className="oh-scene-stage" role="img" aria-label={!shown ? "The window" : move?.alone ? move.name : move ? `${others.length ? "All of them" : "The two of them"}: ${move.name}` : others.length ? "All of them" : "The two of them"} data-loading={!there || undefined}><div ref={box} />{!there && !onState ? <span>Getting the room ready…</span> : null}</div>;
};

// The small moving picture (runtime/smallScenes.js says which), across the top of the scene screen: fetched once the screen is open, drawn thirty times a
// second at the size it is shown, given back when it shuts. Where 3D can't run there is none, and the screen has a plain top.
export const SmallPicture = ({ picture, him = null, her = null }) => {
  const box = React.useRef(null), small = React.useRef(null), [state, setState] = React.useState("loading"), [there, setThere] = React.useState(false);
  const people = JSON.stringify([him, her]), first = React.useRef(people), shown = React.useRef(picture); shown.current = picture;
  const dressed = (key, both) => { const [one, two] = JSON.parse(both); return { him: wearIn(key, "him", one), her: wearIn(key, "her", two) }; };
  React.useEffect(() => {
    let gone = false, wide = null; const shut = sceneOpened(), canvas = document.createElement("canvas"); canvas.style.cssText = "width:100%;height:100%;display:block"; box.current.append(canvas); const still = reduceMotionEnabled();
    (async () => {
      const [{ openSmall }] = await Promise.all([import("../../SceneMaker/js/small/index.js"), roomsReady()]); if (gone) return; const made = await openSmall(canvas, { base: BASE, still, people: dressed(shown.current, first.current) }); if (gone) { made.dispose(); return; }
      // Seen from where it suits a picture of this shape, whenever the window changes too.
      made.stage.scene.background?.set?.(PAST_THE_ROOM); made.look = () => { const at = made.list.find((one) => one.key === made.key); if (!at) return; made.stage.lookAt(...wideView(at.key, at.view, canvas.clientWidth / Math.max(1, canvas.clientHeight), made.heads())); made.stage.snap(); if (still) made.step(0); };
      wide = globalThis.ResizeObserver ? new ResizeObserver(() => made.look()) : null; wide?.observe(canvas); small.current = made; setState("ready");
    })().catch((error) => { console.warn("The scene's small picture can't be shown here.", error); if (!gone) setState("none"); });
    return () => { gone = true; wide?.disconnect(); small.current?.dispose(); small.current = null; canvas.remove(); shut(); };
  }, []);
  // From one picture to the next behind a plain veil that comes and goes softly: they change what they wear on the way.
  React.useEffect(() => {
    const made = small.current; if (state !== "ready" || !made) return undefined; first.current = people; let left = false; const soft = there && !reduceMotionEnabled(); setThere(false);
    const timer = setTimeout(() => {
      if (left) return; made.people(dressed(picture, people));
      void made.show(picture).then((done) => { if (done) made.look(); }).catch((error) => console.warn("That picture can't be shown.", error)).finally(() => { if (!left) setThere(true); });
    }, soft ? VEIL : 0);
    return () => { left = true; clearTimeout(timer); };
    // eslint-disable-next-line react-hooks/exhaustive-deps -- `there` is what the veil was as the picture changed, never a reason to change it
  }, [state, picture, people]);
  if (state === "none") return null;
  return <div className="oh-scene-stage" role="img" aria-label="A small moving picture of the scene" data-picture={picture} data-loading={!there || undefined}><div ref={box} /><span className="veil" data-gone={there || undefined}>{state === "loading" ? "Getting the room ready…" : ""}</span></div>;
};

// Asked for out here and not in the window: the page keeps whoever asks for a stylesheet for good, and with the window it would keep the first maker he opened, about 160 MB.
const makerFiles = () => Promise.all([import("../../SceneMaker/js/main.js"), import("../../SceneMaker/js/page/describe.js"), import("../../SceneMaker/style.css")]);

// The maker itself, over everything. `here`: who is in the scene (runtime/sceneMoves.js hereNow), whom it begins with; `only`: "people" to change how they
// look and nothing else, before a scene; "portrait" for a real politician of Power, who is in no scene.
// `life`: { world, date } of a game that hasn't begun (choose/ChooseYou.jsx): asked instead of the game that is open.
export const SceneMakerWindow = ({ you = "", here = null, only = "", checked = [], scene = "", life = null, onClose }) => {
  // (Escape is the maker's own: it shuts what is open in there. The window he opened it from stays, or it would close with all he has changed in here.)
  useDoing(only ? "the Editor of people" : "Make a scene");
  useEscape(() => {});
  const box = React.useRef(null), close = React.useRef(onClose), begins = React.useRef({ here, only }), before = React.useRef(life), first = React.useRef(scene), asked = React.useRef(checked), [failed, setFailed] = React.useState(false); close.current = onClose;
  React.useEffect(() => {
    let made = null, gone = false; const root = box.current, closed = makerOpened();
    (async () => { const [[{ openMaker }, { askFor, readPerson, soundRules }], world] = await Promise.all([makerFiles(), before.current ? before.current.world : readWorldState().catch(() => null), roomsReady()]), date = String(before.current?.date ?? getRuntimeValue("game")?.gameDate ?? ""), barred = (name) => notInScenes(world, name, date, { ageOnly: Boolean(only), checked: asked.current });
      // Whoever truly lived, and his own family, are in ordinary scenes: dressed, and nothing intimate (SceneMaker/js/page/ordinary.js).
      const kin = (name) => (barred(name) && !notInScenes(world, name, date, { ageOnly: true }) ? { name, his: true } : null), ordinary = (name) => trulyLives(world, name) || kin(name);
      const portraits = only ? [] : await portraitsDrawn();
      if (gone) return; made = await openMaker(root, { base: BASE, reach: makerReach, photos: photosForMaker, portraits, races: racesForMaker(), real: (name) => (only === "portrait" ? trulyLives(world, name) : ordinary(name)), barred, portrait: only === "portrait" ? { keep: keepPortrait } : null, you, ...begins.current, wearing: only === "portrait" ? null : wornInScenes(normalizeCharacter(world?.character)), known: peopleOfHisLife(world).map((person) => person.name).filter((name) => ordinary(name) || !barred(name)), ask: { described: (name) => describedOnCard(world, name), send: describeSomebody, askFor, readPerson, rules: () => [soundRules(world?.makerRules), generationBlock(world)].filter(Boolean).join("\n\n") }, back: { label: "Back to the game", go: () => close.current() } }); if (gone) made?.dispose(); else if (first.current) void made?.page?.app.open(first.current); else if (begins.current.here?.her?.[0]?.away) made?.page?.app.openTool("people", { who: "him" }); })().catch((error) => { console.warn("The scene maker can't open here.", error); if (!gone) setFailed(true); });
    return () => { gone = true; made?.dispose(); closed(); };
  }, []);
  return createPortal(<div className="oh-maker" role="dialog" aria-modal="true" aria-label="Scene maker"><style>{".oh-maker{position:fixed;inset:0;z-index:10060;background:#1a1714}.oh-maker>.maker{position:absolute;inset:0}.oh-maker-none{position:absolute;inset:0;display:grid;place-content:center;justify-items:center;gap:14px;padding:20px;text-align:center;background:#1a1714;color:#f4f1ea;font:16px/1.5 Inter,system-ui,sans-serif}.oh-maker-none p{margin:0;max-width:34ch}"}</style>
    <div className="maker" ref={box} />{failed ? <div className="oh-maker-none" role="alert"><p>The scene maker needs 3D, and this device or browser can't show it.</p><button type="button" className="oh-scene-btn" onClick={() => close.current()}>Back to the game</button></div> : null}</div>, document.body);
};
