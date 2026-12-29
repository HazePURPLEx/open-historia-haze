/*! Open Historia — what is said to a press, read beside what was pressed © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
import React, { useId } from "react";

let pressed = "";
/** Of what one card's `said` (useSpaceSaid.js) says, that which was said to a press in this part of it: a refusal stands under the button that was pressed, and under no other of the card. */
export const useOwn = (said) => {
  // (`every`: the card's own, for a part within a part.)
  const id = useId(), every = said.every || said, mine = (press) => (...all) => { pressed = id; return press(...all); };
  return { ...every, every, error: pressed === id ? every.error : "", write: mine(every.write), back: mine(every.back) };
};
/** The same for a part that says its refusals itself: `<Own of={YourShip} {...} said={said} />`. */
export const Own = ({ of: Part, said, ...rest }) => <Part {...rest} said={useOwn(said)} />;
export const Refused = ({ said }) => (said.error ? <p role="alert" className="oh-space-no">{said.error}</p> : null);
