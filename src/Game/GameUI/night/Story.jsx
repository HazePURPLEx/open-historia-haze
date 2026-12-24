/*! Open Historia — the night so far, in one box © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// The whole night is kept in it, the newest brightest. A new reply is opened at its first line, however long it is; after that the box is his to scroll.
import React from "react";

const LONG = 60;
// `opened`: the newest is at the top of the box however short it is. `beats`: every reply so far, oldest first; `draft`: the next as it is being written; `move`: what it answers; `line`: what the last one did to the bars, with every reason
// (`why`) under it for a press, and `notes`: a moment worth keeping.
export const Story = ({ beats, draft = "", move = "", busy = "", line = "", why = [], notes = [], waiting = "", opened = false }) => {
  const box = React.useRef(null), top = React.useRef(null), writing = Boolean(busy), now = writing ? draft : beats.at(-1) || "", old = writing ? beats : beats.slice(0, -1), begun = Boolean(now);
  React.useLayoutEffect(() => { const chat = box.current, at = top.current; if (chat && at) chat.scrollTop = Math.max(0, at.offsetTop - 22); }, [beats.length, writing, begun]);
  return <div ref={box} className="oh-night-chat" role="log" aria-live="polite" aria-label="The story so far" tabIndex={0}>
    {old.map((text, at) => <p key={at} className="old">{text}</p>)}
    <div ref={top} className={opened ? "opened" : undefined}>{writing && move ? <p className="you">{`You: ${move}`}</p> : null}
      <p className={`new${now.split(/\s+/).length > LONG ? " long" : ""}${now ? "" : " wait"}`}>{now || waiting}</p>
      {line && !writing ? (why.length ? <details className="oh-night-why"><summary>{line}</summary>{why.map((one) => <p key={one}>{one}</p>)}</details> : <p className="oh-night-why">{line}</p>) : null}
      {writing ? null : notes.map((note) => <p key={note} className="oh-night-why">{note}</p>)}</div>
  </div>;
};
