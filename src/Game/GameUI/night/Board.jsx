/*! Open Historia — what is under the tabs of the scene screen © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// Everything a night has beside Now (Controls.jsx): the positions, his size and the other moves; his powers and voices; what is known of her, what he gave her and
// can ask her for; and himself, with what is counted tonight. A part shows only where it applies.
import React from "react";
import { SIZE_MOVES, inchesOf, takesOf, takesWord } from "../../../runtime/sizeImpact.js";
import { easeOf } from "../../../runtime/sceneEase.js";
import { positionMark } from "../../../runtime/scene.js";
import { beginsOf } from "../../../runtime/expectingRecords.js";
import { HIM } from "../../../runtime/sceneDrive.js";
import { Meter } from "./Bars.jsx";
import { DriveRow, Protection, ScenePowers } from "./Settings.jsx";
import { SizeBet } from "./SizeBet.jsx";

const CHANCE_WORDS = { none: "No chance", unlikely: "Unlikely", possible: "Possible" };
const KNOWS_WORDS = { nothing: "Low risk", suspects: "Some risk", knows: "Found out" };
const countOf = (n) => (n ? `${n} ${n === 1 ? "time" : "times"}` : "Not yet");
const short = (text) => (text.length > 160 ? `${text.slice(0, 157)}…` : text);
const Part = ({ title, label = title, children }) => <section aria-label={label}>{title ? <h2>{title}</h2> : null}{children}</section>;
const Chips = ({ children, ...more }) => <div className="oh-night-chips" {...more}>{children}</div>;
const Fact = ({ name, wide = false, children }) => <div className={wide ? "wide" : undefined}><dt>{name}</dt><dd>{children}</dd></div>;

// `tabsOf(...)`: [[key, label, panel]], in the order they stand in.
export const tabsOf = ({ bedroom, household, run, beat, busy, waiting, group, women, herName, pick, colourOf, how, send, moves, showing, play, make, gifts, asks, voices, withMirrors, spot, chance, protection, setProtection, discretion, moments, likes, limits, profile, attraction, hers, stage, most, finished, holds, load, world }) => {
  const off = Boolean(busy), first = herName.split(" ")[0], two = bedroom.practices.filter((one) => !one.finish && !(one.women > 1)), many = bedroom.practices.filter((one) => one.women > 1 && !one.finish);
  const positions = <>
    {two.length ? <Part title="Change position">
      <p>● she likes it, ○ not known yet, ★ fits her best</p>
      <Chips>{two.map((practice) => {
        const mark = positionMark(household, herName, practice.name), locked = mark === "locked";
        return <button type="button" key={practice.id} aria-pressed={how.position === practice.name} disabled={off || locked} title={locked ? "One of her limits" : mark === "liked" ? "She likes this" : "Not known yet"} onClick={() => send(practice.name, { position: practice.name })}>{spot.found === practice.name ? "★ " : mark === "liked" ? "● " : locked ? "" : "○ "}{practice.name}</button>;
      })}</Chips></Part> : null}
    {/* For more than two (a practice that takes several women), where there are. */}
    {many.length ? <Part title="All together"><Chips>{many.map((practice) => <button type="button" key={practice.id} disabled={off} aria-pressed={how.position === practice.name} title={practice.does} onClick={() => send(`${practice.name}${practice.does ? `: ${practice.does}` : ""}`, { position: practice.name })}>{practice.name}</button>)}</Chips></Part> : null}
    {/* What he can do with his size, where the Bedroom says what it is (runtime/sizeImpact.js). */}
    {bedroom.body && !waiting ? <Part title="Use your size" label="Your size"><Chips>{SIZE_MOVES.map((entry) => <button type="button" key={entry.label} disabled={off} onClick={() => send(entry.move)}>{entry.label}</button>)}</Chips></Part> : null}
    {/* What he can do with one of the Mirrors and nobody else (runtime/mirrorMoves.js). */}
    {withMirrors.length && !waiting ? <Part title="The life before"><Chips>{withMirrors.map((entry) => <button data-no-translate type="button" key={entry.label} disabled={off} onClick={() => send(entry.move)}>{entry.label}</button>)}</Chips></Part> : null}
    {/* His own moves, made in the scene maker (runtime/sceneMoves.js): a press, or its words typed above. */}
    <Part title="Your own moves"><Chips>
      {moves.map((move) => <button type="button" key={move.id} aria-pressed={showing === move.id} disabled={off} title={move.words.length ? `Or type: ${move.words.join(", ")}` : undefined} onClick={() => play(move)} data-no-translate>{move.name}</button>)}
      <button type="button" onClick={make}>{moves.length ? "Make another" : "Make a move of your own"}</button></Chips></Part>
  </>;
  const powers = <>
    <ScenePowers busy={busy} />
    {voices.length ? <Part title="Voices"><p>Tap one to follow it.</p><Chips>{voices.map((voice) => <button type="button" key={voice.id} disabled={off} onClick={() => send(`Follow ${voice.name}`)} data-no-translate>{voice.name}</button>)}</Chips></Part> : null}
  </>;
  const herTab = <>
    <Part title="" label="Her">
      {group ? <Chips role="group" aria-label="Who her side shows">{women.map((woman) => <button type="button" key={woman.name} aria-pressed={woman.name === herName} onClick={() => pick(woman.name)} data-no-translate><span className="oh-night-dot" style={{ background: colourOf(woman.name), border: 0, padding: 0 }} aria-hidden="true" />{woman.name.split(" ")[0]}</button>)}</Chips> : null}
      {group ? <div className="oh-night-quiet" style={{ marginBottom: 14 }}><button type="button" disabled={off} onClick={() => send(`Focus on ${herName}`)}>{`Focus on ${first}`}</button></div> : null}
      <dl className="oh-night-facts">
        {herName ? <Fact name="Name"><span data-no-translate>{herName}</span></Fact> : null}
        <Fact name="Pregnancy">{chance !== "none" && beginsOf(household?.settings) === "never" ? "Never, as you've set it" : CHANCE_WORDS[chance]}</Fact>
        {discretion ? <Fact name="Discretion">{`${KNOWS_WORDS[discretion.knows]}. ${discretion.knows === "nothing" ? `${discretion.partner} knows nothing.` : discretion.knows === "suspects" ? `${discretion.partner} suspects.` : `${discretion.partner} knows.`}`}</Fact> : null}
        <Fact name="What she likes">{likes || "Not known yet."}</Fact>
        <Fact name="What she won't do">{limits || "Not known yet."}</Fact>
        {/* The one position where he fits her best, and how close she loves it, found by trying (runtime/herSpot.js). */}
        {spot.of > 1 && herName ? <Fact name="Her spot">{spot.found ? `★ ${spot.found}${spot.closeness ? `, ${spot.closeness}` : ""}` : `Not found yet. ${spot.tried} of ${spot.of} positions tried.`}</Fact> : null}
        {spot.loves ? <Fact name="What she loves">{spot.loves}</Fact> : null}
        {profile?.band ? <Fact name="Her band">{profile.band}</Fact> : null}
        {attraction.his || attraction.hers ? <Fact name="Attraction">{[attraction.his ? `Yours for her ${attraction.his}/10` : "", attraction.hers ? `${attraction.his ? "hers" : "Hers"} for you ${attraction.hers}/10` : ""].filter(Boolean).join(", ")}</Fact> : null}
        {/* What the night is counted as for her so far (NightCounts.jsx has the same, to put right). */}
        {herName ? <Fact name="She finished tonight">{countOf(hers.came)}</Fact> : null}
        {herName && hers.throat !== null ? <Fact name="Down her throat tonight">{countOf(hers.throat)}</Fact> : null}
        {/* How much of him she takes, the night she first took it all, and how used to him she is, where the Bedroom says what his body is. */}
        {bedroom.body && herName ? <>
          <Fact name="Tonight she can take">{takesOf(profile) >= 100 ? "All of you" : inchesOf(profile, bedroom.inches) ? `${inchesOf(profile, bedroom.inches)} of your ${bedroom.inches} inches` : takesWord(takesOf(profile)).replace("him", "you")}</Fact>
          {profile?.allOf ? <Fact name="All of you">{profile.allOf === "yes" ? "She has taken all of you" : `First took all of you on ${profile.allOf}`}</Fact> : null}
          <Fact name="How used to you she is">{`${easeOf(profile)} of 100`}</Fact></> : null}
        {moments.length ? <Fact name="Moments she remembers" wide>{moments.map((moment) => <p key={`${moment.date}-${moment.text.slice(0, 20)}`} style={{ marginBottom: 6 }}>{short(moment.text)}</p>)}</Fact> : null}
      </dl>
      {chance !== "none" ? <Protection household={household} name={herName} value={protection} set={setProtection} /> : null}
      {!group && herName ? <DriveRow label="Her drive" person={herName} world={world} busy={busy} /> : null}
    </Part>
    {/* What he has given her, at hand tonight (runtime/sceneOpeners.js). */}
    {gifts.length && !waiting ? <Part title={group ? `Things you gave ${first}` : "Things you gave her"} label="Things you gave her"><Chips>{gifts.map((gift) => <button type="button" key={gift.item} disabled={off} onClick={() => send(gift.move)} data-no-translate>{gift.item}</button>)}</Chips></Part> : null}
    {/* For his ledgers: a photo, a video, training, asked here and kept with the night (runtime/sceneLedger.js). */}
    {asks.length && !waiting ? <Part title={group ? `Ask ${first} for` : "Ask her for"} label="Ask her for"><Chips>{asks.map((ask) => <button type="button" key={ask.key} disabled={off} onClick={() => send(ask.move)}>{ask.label}</button>)}</Chips></Part> : null}
  </>;
  const yours = <>
    <Part title="" label="You">
      <dl className="oh-night-facts">
        <Fact name="Stage">{`${stage.tier || "No stage yet"}, ${stage.count}${stage.next ? ` of ${stage.next.from}` : ""}`}</Fact>
        {stage.next ? <Fact name="Next stage">{`${stage.next.name} at ${stage.next.from}`}</Fact> : null}
        {/* How many times he has finished tonight, and his stage's rounds (household.js tiersOf): what one of them takes from his load. */}
        <Fact name="Tonight">{most !== null ? `${finished} of ${most}` : `Finished ${finished} ${finished === 1 ? "time" : "times"}`}</Fact>
        <Fact name="Held back">{holds ? `${holds} ${holds === 1 ? "time" : "times"} tonight` : "Not yet tonight"}</Fact>
        {/* Each night he empties it he holds a little more for good (sceneNight.js). */}
        {load.most > 100 ? <Fact name="The most you hold">{`${load.most}% of what you began with`}</Fact> : null}
      </dl>
      {stage.next ? <Meter small label="To the next stage" at={(stage.count / Math.max(1, stage.next.from)) * 100} colour="#f0b46a" said={`${stage.count} of ${stage.next.from}`} /> : null}
      {!group && herName ? <DriveRow label="Your drive" person={HIM} world={world} busy={busy} /> : null}
    </Part>
    {/* His own bar, by the Bedroom's name for it, and how deep he is right now (runtime/sceneBars.js): "the how deep barline doesn't work". */}
    {bedroom.bar.name || bedroom.body ? <Part title="How far they've got">
      {bedroom.bar.name ? <Meter small label={bedroom.bar.name} at={beat.own} said={beat.own == null ? "–" : ""} colour="#f0b46a" /> : null}
      {bedroom.body ? <Meter small label="How deep" at={beat.depth} colour="#e8937f" said={beat.depth == null ? "–" : bedroom.inches ? `${Math.round((beat.depth / 100) * bedroom.inches * 2) / 2} in` : ""} /> : null}</Part> : null}
    {beat.tally?.length ? <Part title="Tonight">
      <Chips>{beat.tally.map((entry) => <span key={entry.name}>{entry.name === "Him" ? "You" : entry.name} <strong>{entry.count}</strong></span>)}{(run.acts || []).map((act) => <span key={`act-${act.name}`}>{act.name} <strong>{act.count}</strong></span>)}</Chips>
      <p style={{ marginTop: 10 }}>Counted as you play. End scene writes the night up in the Advisor's chat and files it under Lust in People, her page and your sheet.</p></Part> : null}
    {/* A bet on how much of him she takes, a prize for each of them (runtime/sizeBets.js). */}
    {bedroom.body && herName && !waiting ? <SizeBet key={herName} household={household} name={herName} profile={profile} inches={bedroom.inches} run={run} busy={busy} send={send} /> : null}
  </>;
  return [["positions", "Positions", positions], ["powers", "Powers", powers], ["her", group ? "Them" : "Her", herTab], ["you", "You", yours]];
};
