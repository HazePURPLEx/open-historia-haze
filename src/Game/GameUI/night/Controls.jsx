/*! Open Historia — the two of them, and what he does next © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// The right-hand side of the scene screen, from the top: how far each of them is and his load; the tension and her fill bar; the tabs (`tabs`, all but Now, from
// Board.jsx); and at the foot, always in the same place, what he can press at any time. What is there fits where the night is: before they are together, the
// first moves; together, Carry on; at the peak no tabs, and nothing but Hold back or Let go; after it, again, a shower, or the end.
// `send(move, how)`: his move, with what it sets; `set(how)`: a setting changed, told with the next move.
import React from "react";
import { favoursOf } from "../../../runtime/bedroom.js";
import { SHOWER_MOVE } from "../../../runtime/sceneNight.js";
import { BED_MOVE, CLOSENESS, FAVOURS, PACES, fillWhy, moveSaid, pastHer } from "./nightView.js";
import { Fill, Meter, Tension } from "./Bars.jsx";
import { WhereAsk } from "./NightCounts.jsx";
import { Tabs } from "./Tabs.jsx";

const Pick = ({ label, name, options, value, set, row }) => <div>
  <div className="oh-night-lab">{label}</div>
  <div className={`oh-night-row ${row}`} role="group" aria-label={name}>{options.map(([key, word]) => <button type="button" key={key} aria-pressed={value === key} onClick={() => set(key)}>{word}</button>)}</div></div>;

export const Controls = ({ night, part, how, set, send, busy, women, group, colourOf, whom, pickWhom, finishes, asking, setAsking, positions, spotFound, choices, cue = null, drive, onEndNight, beats, askWhere = null, tab, setTab, tabs }) => {
  const off = Boolean(busy), edge = part === "edge", together = part === "together", first = (name) => name.split(" ")[0], mine = women.find((woman) => woman.name === whom) || women[0];
  const position = positions.find((one) => one.name === how.position), fill = mine ? night.fill[mine.name] : null, swallowed = mine ? night.swallowed[mine.name] : 0, anal = mine ? night.anal[mine.name] : 0;
  const go = (move, label = move, main = false) => <button type="button" className={main ? "oh-night-go" : undefined} disabled={off} onClick={() => send(move)}>{moveSaid(move, group && mine ? first(mine.name) : "", label)}</button>;
  const names = (label) => <div className="oh-night-names" role="group" aria-label={label}>{women.map((woman) => <button type="button" key={woman.name} aria-pressed={woman.name === mine?.name} onClick={() => pickWhom(woman.name)} data-no-translate><span className="oh-night-dot" style={{ background: colourOf(woman.name) }} aria-hidden="true" />{first(woman.name)}</button>)}</div>;
  // (Never is on her own tab, and is no news on every beat.)
  // What fits now, as her side has it (sceneDrive.js contextChoices); with several women there, the two that go for whoever is shown. (Stop is at the foot.)
  const fits = choices.filter((choice) => choice.key !== "stop"), why = [night.tension.why.length ? `Tension: ${night.tension.why.join(". ")}.` : "", fill?.why === "never" ? "" : fillWhy(fill)].filter(Boolean);
  const now = <>
    {part === "after" ? null : <div className="oh-night-set">
      {together ? <Pick label={pastHer(how.closeness, night.comfort) ? "Closeness, past her comfort" : "Closeness, she's comfortable"} name="Closeness" row="three" options={CLOSENESS} value={how.closeness} set={(key) => set({ closeness: key })} /> : null}
      <Pick label="Pace" name="Pace" row="four" options={PACES} value={how.pace} set={(key) => set({ pace: key })} /></div>}
    <div className="oh-night-lab" id="oh-night-fits">What fits now</div>
    <div className="oh-night-quiet" role="group" aria-labelledby="oh-night-fits">
      {together ? <button type="button" className={how.position ? undefined : "on"} onClick={() => setTab("positions")}>{how.position ? <><span>Position: </span><span data-no-translate>{`${spotFound === how.position ? "★ " : ""}${how.position}`}</span>{position ? <span>{`, ${FAVOURS[favoursOf(position)]}`}</span> : null}</> : "Choose a position"}</button> : null}
      {fits.map((choice) => <button type="button" key={choice.key} data-oh-choice={choice.key} disabled={off} onClick={() => send(choice.move)}>{choice.label}</button>)}
      {cue ? <button type="button" disabled={off} onClick={cue.go}>{cue.move}</button> : null}</div>
    {drive || why.length ? <div className="oh-night-small">{drive}{why.map((one) => <p key={one}>{one}</p>)}</div> : null}
  </>;
  return <section className="oh-night-side" aria-label="The two of them">
    <div className="oh-night-pair"><Meter label="You" at={night.him.at} colour="#4a9ae6" />
      {women.map((woman) => <Meter key={woman.name} label={first(woman.name)} at={woman.at} colour={group ? colourOf(woman.name) : "#e8447f"} />)}
      <Meter label="Your load" at={night.load.at} colour="#f0dfcf" said={night.load.empty ? "Empty" : `${Math.round(night.load.at)}%`} /></div>
    <div className="oh-night-tall">
      <Tension tension={night.tension} creamer={night.creamer} pace={how.pace} on={together} beats={beats} />
      <div>
        <Fill key={mine?.name} label={group && mine ? `${first(mine.name)}'s fill bar` : "Her fill bar"} fill={fill} pick={group ? names("Whose fill bar") : null} />
        {swallowed || anal ? <div className="oh-night-pair">{swallowed ? <Meter small label="Swallowed" at={swallowed} colour="#d9bfb2" /> : null}{anal ? <Meter small label="Anal" at={anal} colour="#b98c7c" /> : null}</div> : null}</div></div>
    {/* He finished in the last beat and nothing says where: asked once, here, with no request; it is on the night's last page too. */}
    {askWhere && !off ? <WhereAsk finishes={finishes} onPick={askWhere} /> : null}
    {/* He is on the edge: hold on, or let go and say where, by the Bedroom's finishes. (Nobody is held to it: Stop here is there too.) */}
    {edge ? <div className="oh-night-panel oh-night-edge">
      {asking ? <>
        {group ? <><div className="oh-night-lab">Who with</div>{names("Who with")}</> : null}
        <div className="oh-night-lab">Where you finish</div>
        <div className="oh-night-big three" role="group" aria-label="Where you finish">{finishes.map((finish) => <button type="button" key={finish.name} disabled={off} onClick={() => send(finish.move)} data-no-translate>{finish.name}</button>)}</div>
        <div className="oh-night-quiet"><button type="button" disabled={off} onClick={() => setAsking(false)}>Not yet</button></div></>
        : <div className="oh-night-big">{go("Hold back")}<button type="button" className="on" disabled={off} onClick={() => setAsking(true)}>Let go</button></div>}</div>
      : <Tabs label="The night" at={tab} set={setTab} tabs={[["now", "Now", now], ...tabs]} />}
    <div className={`oh-night-foot${group ? " named" : ""}`} role="group" aria-label="Your next move">
      {go("Stop", "Stop here")}
      {edge || part === "after" ? null : go("Hold back")}
      {part === "mood" ? <>{go("Make her laugh")}{go("Compliment her")}{go("Kiss her", "Kiss her", true)}</> : null}
      {part === "close" ? <>{go("Keep kissing her")}{go(BED_MOVE, "Take her to bed", true)}</> : null}
      {together ? <>{go("Fuck harder")}{go("Fuck rough")}{go("Carry on", "Carry on", true)}</> : null}
      {part === "after" ? <>{go(SHOWER_MOVE, "A shower together")}<button type="button" disabled={off} onClick={onEndNight}>End the night</button>{go("Go again", "Go again", true)}</> : null}
    </div>
  </section>;
};
