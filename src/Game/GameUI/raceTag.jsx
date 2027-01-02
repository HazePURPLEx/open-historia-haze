/*! Open Historia — somebody's race: the tag, and choosing it © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// What there is and who is what: runtime/raceTags.js. Those he has made himself: runtime/ownRaces.js, kept with what he makes in the Editor.
import React, { useMemo, useState } from "react";
import ColorPicker from "../../runtime/ColorPicker.jsx";
import { madeLists, useMade } from "../../runtime/makerKeep.js";
import { OWN_COLOUR, RACE_NAME_MOST, ownRacesIn, raceNameTaken, raceWord, sameRace, soundOwnRace } from "../../runtime/ownRaces.js";
import { otherSaid, racesOf, treeOf } from "../../runtime/family/bornLook.js";
import { HUMAN, allRaces, greatRaces, raceOf, youngRaces } from "../../runtime/raceTags.js";
import { mix } from "../PoliticalMap/paint.js";
import { field, pill, soft } from "./circleKit.jsx";

export const useOwnRaces = () => { const kept = useMade("races"); return useMemo(() => ownRacesIn(kept), [kept]); };
/** The race of a card, with `light`, its colour for words on a dark ground; null where nothing says. `world` and `date`: with them, somebody whose card says nothing is what their parents are ("Half Liss": runtime/family/bornLook.js). */
export const useRace = (card, { world = null, date = "" } = {}) => {
  const own = useOwnRaces(), species = card?.species, human = card?.human, name = card?.name;
  return useMemo(() => {
    let race = raceOf({ species, human }, own);
    if (world && name && !species && human !== false) { const tree = treeOf(world, date), born = racesOf(tree, tree.key(name), own), other = born.filter((one) => one.id !== HUMAN.id); if (other.length) race = { ...other[0], id: "", name: otherSaid(born) }; }
    return race && { ...race, light: mix(race.colour, "#ffffff", 0.6) };
  }, [species, human, name, own, world, date]);
};
/** After the name, beside Adult, Child or Ageless. */
export const RaceTag = ({ race }) => (race ? <em className="oh-race" style={{ "--race": race.colour, "--race-light": race.light }} data-no-translate={race.id === HUMAN.id ? undefined : ""}>{race.name}</em> : null);

const OTHER = "\u0000other", MAKE = "\u0000make";
/** On their form: one of the races, a new one of his own, or any other word. `box`: the form's own box with a name on it. */
export function RaceChoice({ value, box: Box, onChange }) {
  const own = useOwnRaces(), great = useMemo(() => greatRaces(), []), young = useMemo(() => youngRaces(), []), known = [...great, ...young, ...own].find(({ name }) => sameRace(name, value));
  const [mode, setMode] = useState(""), [name, setName] = useState(""), [colour, setColour] = useState(OWN_COLOUR), [problem, setProblem] = useState(""), [busy, setBusy] = useState(false);
  const shown = mode || known?.name || (value ? OTHER : "");
  const pick = (event) => { const next = event.target.value; setProblem(""); if (next === OTHER || next === MAKE) { setMode(next); return; } setMode(""); onChange(next); };
  const make = async () => {
    const why = raceNameTaken(name, allRaces(own).map((one) => one.name)); if (why) { setProblem(why); return; }
    setBusy(true); setProblem("");
    try { await madeLists.keep("races", `r${Date.now().toString(36)}${Math.random().toString(36).slice(2, 7)}`, { name: raceWord(name), at: Date.now(), picture: "", what: JSON.stringify(soundOwnRace({ colour })) }); onChange(raceWord(name)); setMode(""); setName(""); } catch { setProblem("It couldn't be kept. Try again."); }
    setBusy(false);
  };
  const options = (rows) => rows.map((one) => <option key={one.id} value={one.name} data-no-translate="">{one.name}</option>);
  return <>
    <Box label="Race"><select value={shown} onChange={pick} style={field}>
      <option value="">Not said</option>
      {own.length > 0 && <optgroup label="Your own">{options(own)}</optgroup>}
      <optgroup label="The great peoples">{options(great)}</optgroup>
      <optgroup label="The young peoples">{options(young)}</optgroup>
      <option value={OTHER}>Something else</option>
      <option value={MAKE}>Make a race of your own</option>
    </select></Box>
    {shown === OTHER && <Box label="What they are"><input value={value} maxLength={60} onChange={(event) => { setMode(OTHER); onChange(event.target.value); }} style={field} /></Box>}
    {shown === MAKE && <div style={{ alignItems: "end", display: "flex", flexWrap: "wrap", gap: "0.5rem", gridColumn: "1 / -1" }}>
      <Box label="The race's name"><input value={name} maxLength={RACE_NAME_MOST} onChange={(event) => setName(event.target.value)} onKeyDown={(event) => { if (event.key === "Enter") { event.preventDefault(); void make(); } }} style={field} /></Box>
      <div style={{ ...soft, display: "grid", gap: "0.15rem" }}><span>Its colour</span><ColorPicker value={colour} onChange={setColour} aria-label="Its colour" style={{ height: "2.4rem", width: "4rem" }} /></div>
      <button type="button" disabled={busy} onClick={() => void make()} style={pill(true)}>Make it</button>
      {problem && <span role="alert" style={{ ...soft, color: "#fcd34d", flexBasis: "100%" }}>{problem}</span>}
    </div>}
  </>;
}
