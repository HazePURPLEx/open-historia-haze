/*! Open Historia — the two of them, and what he does next © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// The right-hand side of the scene screen: how far each of them is, and only what fits where the night is. Before they are together, the first moves;
// together, how close, how fast, which position, Carry on; at the peak nothing but Hold back or Let go; after it, again, a shower, or the end. His load
// and her fill bar are always there. `send(move, how)`: his move, with what it sets; `set(how)`: a setting changed, told with the next move.
import React from "react";
import { favoursOf } from "../../../runtime/bedroom.js";
import { SHOWER_MOVE } from "../../../runtime/sceneNight.js";
import { BED_MOVE, CLOSENESS, FAVOURS, PACES, pastHer } from "./nightView.js";
import { Fill, Meter, Tension } from "./Bars.jsx";
import { WhereAsk } from "./NightCounts.jsx";

const Pick = ({ label, name, options, value, set, row }) => <>
  <div className="oh-night-lab">{label}</div>
  <div className={`oh-night-row ${row}`} role="group" aria-label={name}>{options.map(([key, word]) => <button type="button" key={key} aria-pressed={value === key} onClick={() => set(key)}>{word}</button>)}</div></>;

export const Controls = ({ night, part, how, set, send, busy, women, group, colourOf, whom, pickWhom, finishes, asking, setAsking, positions, spotFound, toPositions, choices, drive, onEndNight, beats, askWhere = null }) => {
  const off = Boolean(busy), early = part === "mood" || part === "close", edge = part === "edge", first = (name) => name.split(" ")[0];
  const position = positions.find((one) => one.name === how.position);
  const hard = <div className="oh-night-row three" style={{ marginTop: 8 }}>
    <button type="button" disabled={off} onClick={() => send("Hold back")}>Hold back</button>
    <button type="button" disabled={off} onClick={() => send("Fuck harder")}>Fuck harder</button>
    <button type="button" disabled={off} onClick={() => send("Fuck rough")}>Fuck rough</button></div>;
  const pace = <Pick label="Pace" name="Pace" row="four" options={PACES} value={how.pace} set={(key) => set({ pace: key })} />;
  // What fits now, as her side has it (sceneDrive.js contextChoices); with several women there, the two that go for whoever is shown.
  const turn = <div className="oh-night-quiet" role="group" aria-label="What fits now">
    {choices.map((choice) => <button type="button" key={choice.key} data-oh-choice={choice.key} disabled={Boolean(busy)} onClick={() => send(choice.move)}>{choice.label}</button>)}</div>;
  return <section aria-label="The two of them">
    <div className="oh-night-pair"><Meter label="Him" at={night.him.at} colour="#4a9ae6" />
      {women.map((woman) => <Meter key={woman.name} label={group ? first(woman.name) : "Her"} at={woman.at} colour={group ? colourOf(woman.name) : "#e8447f"} />)}</div>
    {/* He finished in the last beat and nothing says where: asked once, here, with no request; it is on the night's last page too. */}
    {askWhere && !off ? <WhereAsk finishes={finishes} onPick={askWhere} /> : null}
    {early ? <>
      {part === "mood"
        ? <div className="oh-night-row three"><button type="button" disabled={off} onClick={() => send("Make her laugh")}>Make her laugh</button><button type="button" disabled={off} onClick={() => send("Compliment her")}>Compliment her</button><button type="button" className="on" disabled={off} onClick={() => send("Kiss her")}>Kiss her</button></div>
        : <div className="oh-night-big"><button type="button" disabled={off} onClick={() => send("Keep kissing her")}>Keep kissing her</button><button type="button" className="on" disabled={off} onClick={() => send(BED_MOVE)}>Take her to bed</button></div>}
      {pace}{hard}{turn}</> : null}
    {part === "together" ? <>
      <Tension tension={night.tension} creamer={night.creamer} pace={how.pace} on beats={beats} />
      <Pick label={pastHer(how.closeness, night.comfort) ? "Closeness, past her comfort" : "Closeness, she's comfortable"} name="Closeness" row="three" options={CLOSENESS} value={how.closeness} set={(key) => set({ closeness: key })} />
      {pace}
      <div className="oh-night-lab">Position</div>
      <button type="button" className={how.position ? undefined : "on"} style={{ width: "100%", textAlign: "left" }} onClick={toPositions}>{how.position ? <><span data-no-translate>{`${spotFound === how.position ? "★ " : ""}${how.position}`}</span>{position ? <span>{`, ${FAVOURS[favoursOf(position)]}`}</span> : null}<span>. Change</span></> : "Choose a position"}</button>
      <button type="button" className="oh-night-go" disabled={off} onClick={() => send("Carry on")}>Carry on</button>
      {hard}{turn}</> : null}
    {/* He is on the edge: hold on, or let go and say where, by the Bedroom's finishes. (Nobody is held to it: Stop here is there too.) */}
    {edge ? <>
      {asking ? <>
        {group ? <><div className="oh-night-lab">Who with</div><div className="oh-night-chips" role="group" aria-label="Who with">{women.map((woman) => <button type="button" key={woman.name} aria-pressed={woman.name === whom} onClick={() => pickWhom(woman.name)} data-no-translate>{first(woman.name)}</button>)}</div></> : null}
        <div className="oh-night-lab">Where he finishes</div>
        <div className="oh-night-big three" role="group" aria-label="Where he finishes">{finishes.map((finish) => <button type="button" key={finish.name} disabled={off} onClick={() => send(finish.move)} data-no-translate>{finish.name}</button>)}</div>
        <div className="oh-night-quiet"><button type="button" disabled={off} onClick={() => setAsking(false)}>Not yet</button></div></>
        : <div className="oh-night-big"><button type="button" disabled={off} onClick={() => send("Hold back")}>Hold back</button><button type="button" className="on" disabled={off} onClick={() => setAsking(true)}>Let go</button></div>}
      <div className="oh-night-quiet"><button type="button" disabled={off} onClick={() => send("Stop")}>Stop here</button></div></> : null}
    {part === "after" ? <>
      <div className="oh-night-big three"><button type="button" className="on" disabled={off} onClick={() => send("Go again")}>Go again</button><button type="button" disabled={off} onClick={() => send(SHOWER_MOVE)}>A shower together</button><button type="button" disabled={Boolean(busy)} onClick={onEndNight}>End the night</button></div>{turn}</> : null}
    {drive && !edge ? <div className="oh-night-small">{drive}</div> : null}
    <div className="oh-night-body">
      <Meter label="His load" at={night.load.at} colour="#f0dfcf" said={night.load.empty ? "Empty" : `${Math.round(night.load.at)}%`} />
      {women.map((woman) => {
        const mine = group ? `${first(woman.name)}'s fill bar` : "Her fill bar", swallowed = night.swallowed[woman.name], anal = night.anal[woman.name];
        return <React.Fragment key={woman.name}><Fill label={mine} fill={night.fill[woman.name]} />
          {swallowed || anal ? <div className="oh-night-pair" style={{ marginTop: 10 }}>{swallowed ? <Meter small label={group ? `${first(woman.name)}, swallowed` : "Swallowed"} at={swallowed} colour="#d9bfb2" /> : null}{anal ? <Meter small label={group ? `${first(woman.name)}, anal` : "Anal"} at={anal} colour="#b98c7c" /> : null}</div> : null}</React.Fragment>;
      })}
    </div>
  </section>;
};
