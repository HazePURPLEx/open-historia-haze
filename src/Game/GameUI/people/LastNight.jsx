/*! Open Historia — how the two of them stand after their last night © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// What the night on the scene screen changed, on her own page (HazePURPLEx, 2026-12-24: "it works correctly with other scenes / updating stats
// etc."): how it left her, what each thinks of the other, how used to him she is, and what he has found out she loves. The same numbers the
// screen starts from the next time (runtime/sceneNight.js), and nothing he hasn't found is said here.
import React from "react";
import { leftWith } from "../../../runtime/afterHim.js";
import { CLOSENESS_LABEL, PACE_LABEL } from "../../../runtime/nightSums.js";
import { easeOf } from "../../../runtime/sceneEase.js";
import { herScoreOf, standsOn } from "../../../runtime/sceneNight.js";

const LEFT = Object.freeze({
  guilty: ["Guilty", "She'll want to talk about it before anything else happens between you."],
  glowing: ["Glowing", "She's lighter for it, and careful who sees it."],
  hooked: ["Hooked", "She can't stop thinking about you, and may be the one who writes first."],
});
const Line = ({ label, children }) => (children ? <div className="pol-line"><span>{label}</span><b data-no-translate>{children}</b></div> : null);
const half = (score) => Math.round(score * 2) / 2;

// `rating`: his own for her, 0 where there is none.
export function LastNight({ world, name, profile, rating = 0, date }) {
  const stands = standsOn(world, name, date), left = leftWith(world, name, date), [word, says] = LEFT[left?.after] || [];
  const loves = stands ? [stands.known.spot, stands.known.closeness && CLOSENESS_LABEL[stands.known.closeness], stands.known.pace && PACE_LABEL[stands.known.pace]].filter(Boolean) : [];
  return <>
    {word && <div className="pol-line"><span>The last night left her</span><b>{word}</b></div>}
    {word && <p>{says}</p>}
    <Line label="Your score for her">{rating ? `${rating} of 10` : ""}</Line>
    <Line label="Her score for you">{`${half(herScoreOf(world, name))} of 10`}</Line>
    <Line label="Used to you">{`${easeOf(profile)} of 100`}</Line>
    {loves.length > 0 && <div className="pol-line"><span>What you've found she loves</span><b data-no-translate>{loves.join(" · ")}</b></div>}
    <Line label="Still in her">{stands?.fill ? `${stands.fill} of 100` : ""}</Line>
  </>;
}
