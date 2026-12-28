/*! Open Historia — the faces of those who matter in space, drawn by the game itself © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// Everybody looks as their name, age and family's country make them in a scene (SceneMaker/js/people/newcomer.js), so it is the same face there and here. Drawn once each, one after another,
// out of sight, the way the suppliers' are (tools/scene-maker-cast/suppliers.mjs), and kept in this browser, never in the save. The 3D is fetched when a face has to be drawn, and
// given back whole as soon as none is waiting. Where it can't run there is none, and the round has their initials.
import React from "react";
import { MAKER_BASE } from "../../GameUI/makerReady.js";

const KEPT = "oh-space-faces", MOST = 40, SIZE = 480, SMALL = 256, DARKER = new Set(["dark", "deep"]);
const read = () => { try { const all = JSON.parse(localStorage.getItem(KEPT) || "[]"); return Array.isArray(all) ? all.filter((one) => one?.key && one?.url) : []; } catch { return []; } };
const drawn = new Map(), waiting = new Map(), listeners = new Set(); let begun = false, working = false;
const keep = (key, url) => { drawn.set(key, url); for (let most = MOST; most > 0; most = Math.floor(most / 2)) { try { localStorage.setItem(KEPT, JSON.stringify([{ key, url }, ...read().filter((one) => one.key !== key)].slice(0, most))); return; } catch { /* no room: fewer of them */ } } };
const tell = () => { for (const each of [...listeners]) each(); };

const openStudio = async () => {
  const canvas = document.createElement("canvas"); canvas.setAttribute("aria-hidden", "true"); canvas.style.cssText = `position:fixed;left:-9999px;top:0;width:${SIZE}px;height:${SIZE}px;pointer-events:none`; document.body.append(canvas);
  let stage = null, cast = null;
  try {
    const [{ createStage }, { loadPeople }, { newcomer }, { Vector3 }] = await Promise.all([import("../../../SceneMaker/js/stage/stage.js"), import("../../../SceneMaker/js/people/people.js"), import("../../../SceneMaker/js/people/newcomer.js"), import("three")]);
    stage = await createStage(canvas, { base: MAKER_BASE, quality: "high" }); cast = await loadPeople({ base: MAKER_BASE }); const both = {};
    for (const who of ["him", "her"]) stage.setPerson(who, both[who] = cast.create(who));
    stage.setPlace("cafe"); // (where the light is best on every skin)
    return {
      take: async ({ name, who, age, from }) => {
        const made = newcomer(who, name, { age, from }), one = both[who], alone = () => { for (const each in both) both[each].root.visible = each === who; };
        one.setShape(made.shape); await one.setLook(made.look); alone();
        for (const bone of Object.values(one.bones)) bone.quaternion.identity();
        one.setFace({ smile: 0.12 }); one.root.updateMatrixWorld(true); one.update(0);
        const head = one.bones.head.getWorldPosition(new Vector3()); stage.lookAt([head.x, head.y - 0.02, head.z + 0.03], 0.6, 16, 2);
        for (let n = 0; n < 2; n += 1) { stage.snap(); stage.render(n / 60); await new Promise((done) => setTimeout(done, 60)); alone(); }
        stage.snap(); stage.render(0.03);
        const small = document.createElement("canvas"), side = Math.min(canvas.width, canvas.height), pen = small.getContext("2d"); small.width = small.height = SMALL;
        pen.imageSmoothingQuality = "high"; if (DARKER.has(made.look.skin)) pen.filter = "brightness(1.3)"; // (a dark skin is lost in a small round otherwise)
        pen.drawImage(canvas, (canvas.width - side) / 2, (canvas.height - side) / 2, side, side, 0, 0, SMALL, SMALL);
        return small.toDataURL("image/webp", 0.86);
      },
      shut: () => { stage.dispose(); cast.dispose(); canvas.remove(); },
    };
  } catch (error) { stage?.dispose(); cast?.dispose(); canvas.remove(); throw error; }
};
const work = async () => {
  if (working) return; working = true; let studio = null;
  try {
    while (waiting.size) { studio ??= await openStudio(); const [key, one] = waiting.entries().next().value, url = await studio.take(one); waiting.delete(key); if (url.length > 1000) keep(key, url); tell(); }
  } catch (error) { console.warn("Their faces can't be drawn here.", error); for (const key of waiting.keys()) drawn.set(key, ""); waiting.clear(); }
  finally { studio?.shut(); working = false; }
};

const keyOf = ({ name, who, age, from }) => `${who} ${name} ${age} ${from}`;
/** The picture of somebody's face, "" till there is one. `who`: "her" or "him"; `from`: the three letters of their family's country. */
export const useDrawnFace = ({ name, who, age, from }, wanted = true) => {
  const one = { name, who, age, from }, key = keyOf(one), [, again] = React.useReducer((n) => n + 1, 0);
  if (!begun) { begun = true; for (const row of read()) drawn.set(row.key, row.url); }
  React.useEffect(() => {
    if (!wanted || drawn.has(key)) return undefined;
    listeners.add(again); waiting.set(key, one); void work();
    return () => { listeners.delete(again); };
    // eslint-disable-next-line react-hooks/exhaustive-deps -- `key` is all of them, in short
  }, [key, wanted]);
  return wanted ? drawn.get(key) || "" : "";
};
