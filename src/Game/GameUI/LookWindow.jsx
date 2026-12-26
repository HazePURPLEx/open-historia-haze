/*! Open Historia — the scene maker, for how one person looks © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// Fetched when it is pressed (editLook.jsx), and not before: it brings the maker's own words with it.
import React from "react";
import { aloneIn } from "../../runtime/lookAlone.js";
import { agesIn, hereNow } from "../../runtime/sceneMoves.js";
import { anybody } from "../../SceneMaker/js/people/anybody.js";
import { SceneMakerWindow } from "./sceneStage.jsx";

// `you`: his own name; `name`: whose look; `who`: "him" or "her", which of the maker's two they are; `made`: his people as he has made them.
// `born`, `origin`: of somebody with no card yet, so that they begin as old as they are and as somebody of that country.
export default function LookWindow({ name, who, you, made, world, date, born = "", origin = "", onClose }) {
  const here = React.useMemo(() => {
    const cards = world?.circle?.people || [], carded = !born || cards.some((card) => String(card?.name || "").trim().toLowerCase() === name.trim().toLowerCase());
    const ageOf = agesIn(carded ? world : { ...world, circle: { ...world.circle, people: [...cards, { name, born, origin }] } }, date), one = hereNow({ made, you: who === "him" ? name : "", names: who === "him" ? [] : [name], ageOf });
    // A man nobody has made yet looks as his name gives him, as a woman does (people/anybody.js), and not like the man of the ready scenes.
    if (who === "him" && !Object.keys(one.him.look).length && !Object.keys(one.him.shape).length) Object.assign(one.him, anybody("him", name, { age: ageOf(name), from: ageOf.from(name) }));
    return aloneIn(one, who);
    // eslint-disable-next-line react-hooks/exhaustive-deps -- as it was when he pressed: a save in there must not begin it again
  }, []);
  return <SceneMakerWindow you={you} only="people" here={here} onClose={onClose} />;
}
