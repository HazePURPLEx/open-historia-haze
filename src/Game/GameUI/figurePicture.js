/*! Open Historia — the still picture of him on his Things page © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// Made only while the page is open, and only when how he looks or what he has on has changed (runtime/figureClothes.js): the last twenty pictures are
// kept in this browser, never in the save. The 3D is fetched when a picture has to be made, kept while the page is open so that the next change is
// quick, and given back whole when it shuts. Where it can't run there is none, and the page shows its outline (HisFigure.jsx).
import React from "react";
import { normalizeCharacter } from "../../runtime/character.js";
import { figureDressed, pictureKey } from "../../runtime/figureClothes.js";
import { madeLists } from "../../runtime/makerKeep.js";
import { himAsSaid } from "../../runtime/figureMatch.js";
import { madeFor } from "../../runtime/sceneMoves.js";

const KEPT = "oh-his-pictures", MOST = 20, WIDE = 280, HIGH = 640, DARK = "#14191e", WAIT = 250;
const read = () => { try { const all = JSON.parse(localStorage.getItem(KEPT) || "[]"); return Array.isArray(all) ? all.filter((one) => one?.key && one?.url) : []; } catch { return []; } };
const keep = (key, url) => { for (let most = MOST; most > 0; most = Math.floor(most / 2)) { try { localStorage.setItem(KEPT, JSON.stringify([{ key, url }, ...read().filter((one) => one.key !== key)].slice(0, most))); return; } catch { /* no room: fewer of them */ } } };

// Nothing but him, on the page's own dark: the walls and the floor of the maker's plain place aren't drawn.
const alone = ({ scene }) => {
  scene.background?.set?.(DARK);
  for (const part of scene.children) { let body = false; part.traverse((one) => { body ||= Boolean(one.isBone); }); if (!body) part.traverse((one) => { if (one.isMesh) one.visible = false; }); }
};
const openStudio = async () => {
  const box = document.createElement("div"); box.setAttribute("aria-hidden", "true"); box.style.cssText = `position:fixed;left:-9999px;top:0;width:${WIDE}px;height:${HIGH}px;pointer-events:none`; document.body.append(box);
  try {
    const { openPlayer } = await import("../../SceneMaker/js/player.js"), player = await openPlayer(box, { base: "/scene-maker/assets/", still: true });
    if (!player) { box.remove(); return null; }
    return {
      take: async (figure) => { await player.show({ place: "plain", people: { him: figure, her: { shape: {}, look: {}, away: true } } }); alone(player.stage); return player.stage.picture(WIDE, HIGH, { yaw: 90, pitch: 3 }); },
      shut: () => { player.dispose(); box.remove(); },
    };
  } catch (error) { box.remove(); throw error; }
};

// The address of the newest picture of him there is, "" for none: the last one stands till the next is ready. `you`: his name in the maker; "" for
// no picture (his age isn't known to be 18 or over).
export const useHisPicture = (sheet, { you = "", date = "" } = {}) => {
  const [url, setUrl] = React.useState(() => (you ? read()[0]?.url || "" : "")), [made, setMade] = React.useState(() => madeLists.now("people")), studio = React.useRef(null), queue = React.useRef(Promise.resolve()), wanted = React.useRef("");
  React.useEffect(() => { let gone = false; const stop = madeLists.listen("people", (all) => { if (!gone) setMade(all || []); }); madeLists.load("people").catch(() => { if (!gone) setMade((was) => was || []); }); return () => { gone = true; stop(); }; }, []);
  React.useEffect(() => () => { wanted.current = ""; const open = studio.current; studio.current = null; void queue.current.then(() => open).then((one) => one?.shut()).catch(() => {}); }, []);
  const figure = React.useMemo(() => {
    if (!made || !you) return null;
    // (The same man as in the editor and in a scene, where he has made nobody of himself.)
    const his = normalizeCharacter(sheet);
    return figureDressed(his, { kept: madeFor(made, you, "him") || himAsSaid(his, you, date) });
  }, [made, sheet, you, date]);
  const key = figure ? pictureKey(figure) : "";
  React.useEffect(() => {
    if (!key) return undefined;
    wanted.current = key; const had = read().find((one) => one.key === key);
    if (had) { setUrl(had.url); keep(key, had.url); return undefined; }
    // (A few changes at once are one picture.)
    const timer = setTimeout(() => {
      queue.current = queue.current.then(async () => {
        if (wanted.current !== key) return;
        studio.current ??= openStudio(); const open = await studio.current; if (!open || wanted.current !== key) return;
        const next = await open.take(figure); if (!next || next.length < 1000) return; keep(key, next); if (wanted.current === key) setUrl(next);
      }).catch((error) => { console.warn("His picture can't be made here.", error); });
    }, WAIT);
    return () => clearTimeout(timer);
    // eslint-disable-next-line react-hooks/exhaustive-deps -- `key` is the figure, in short
  }, [key]);
  return you ? url : "";
};
