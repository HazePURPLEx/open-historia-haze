/*! Open Historia — the scene maker, for how one person looks © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// Fetched when it is pressed (editLook.jsx), and not before: it brings the maker's own words with it.
import React from "react";
import { looksHere } from "../../runtime/figureMatch.js";
import { firstLook } from "../../runtime/firstLook.js";
import { trulyLives } from "../../runtime/inPower/leaders.js";
import { aloneIn } from "../../runtime/lookAlone.js";
import { madeLists } from "../../runtime/makerKeep.js";
import { portraitIn } from "../../runtime/personPhotos.js";
import { resolveStockCountryCode } from "../../runtime/polityIdentity.js";
import { agesIn, hereNow, madeFor } from "../../runtime/sceneMoves.js";
import { freshPortrait, portraitPerson } from "../../SceneMaker/js/page/portrait.js";
import { newcomer } from "../../SceneMaker/js/people/newcomer.js";
import { SceneMakerWindow } from "./sceneStage.jsx";

// A real politician's portrait begins as he drew it last, else as he made them before there were portraits, else with a face of their own.
const YEARS = 52;
const portraitOf = ({ real, portraits, made, world, date }) => {
  const { name, who, country } = real, was = portraitIn(portraits, name) || madeFor(made, name, who), ageOf = agesIn(world, date), age = ageOf(name);
  const one = was ? portraitPerson({ ...was, who, npc: name }) : freshPortrait(who, firstLook(newcomer(who, name, { age: Number(age) >= 18 ? age : YEARS, from: resolveStockCountryCode(country) || "" }), ageOf.figure(name), who));
  return aloneIn({ [who]: who === "him" ? { name, npc: name, ...one } : [{ name, npc: name, ...one }] }, who);
};
function PortraitWindow({ real, you, made, world, date, onClose }) {
  const [portraits, setPortraits] = React.useState(null);
  React.useEffect(() => { let on = true; madeLists.load("portraits").catch(() => []).then((list) => { if (on) setPortraits(list); }); return () => { on = false; }; }, []);
  // eslint-disable-next-line react-hooks/exhaustive-deps -- as it was when he pressed: a save in there must not begin it again
  const here = React.useMemo(() => portraits && portraitOf({ real, portraits, made, world, date }), [portraits]);
  return here ? <SceneMakerWindow you={you} only="portrait" here={here} onClose={onClose} /> : null;
}

// `you`: his own name; `name`: whose look; `who`: "him" or "her", which of the maker's two they are; `made`: his people as he has made them.
// `sheet`: his own (runtime/character.js), where it is himself. `born`, `origin`: of somebody with no card yet, so that they begin as old as they are and as somebody of that country.
export default function LookWindow({ real = null, ...rest }) { return real ? <PortraitWindow real={real} {...rest} /> : <LooksWindow {...rest} />; }
function LooksWindow({ name, who, you, made, world, date, born = "", origin = "", sheet = null, onClose }) {
  const here = React.useMemo(() => {
    const all = world?.circle?.people || [], cards = !born ? all : all.map((card) => (String(card?.name || "").trim().toLowerCase() === name.trim().toLowerCase() && !card.born ? { ...card, born, origin: card.origin || origin } : card)), carded = !born || cards.some((card) => String(card?.name || "").trim().toLowerCase() === name.trim().toLowerCase());
    const ageOf = agesIn(carded ? { ...world, circle: { ...world?.circle, people: cards } } : { ...world, circle: { ...world.circle, people: [...cards, { name, born, origin }] } }, date), one = hereNow({ made, you: who === "him" ? name : "", names: who === "him" ? [] : [name], ageOf: sheet ? looksHere({ ...world, character: sheet }, name, date) : ageOf, lives: (one) => (sheet ? null : trulyLives(world, one)) });
    // A man nobody has made yet looks as his name gives him, as a woman does (people/newcomer.js), and not like the man of the ready scenes.
    // (Himself as "Body and looks" says, in what he has on, and his name gives only the rest: figureMatch.js looksHere.)
    if (who === "him" && !Object.keys(one.him.look).length && !Object.keys(one.him.shape).length) Object.assign(one.him, newcomer("him", name, { age: ageOf(name), from: ageOf.from(name) }));
    // (With what he chose on his card, where he has saved no look for him. Hers is on her already: sceneMoves.js looksOf.)
    if (who === "him" && !sheet && !madeFor(made, name, "him")) Object.assign(one.him, firstLook({ shape: one.him.shape, look: one.him.look }, ageOf.figure(name), "him"));
    return aloneIn(one, who);
    // eslint-disable-next-line react-hooks/exhaustive-deps -- as it was when he pressed: a save in there must not begin it again
  }, []);
  return <SceneMakerWindow you={you} only="people" here={here} checked={[name]} onClose={onClose} />;
}
