// Open Historia — reuse the on-foot status slot and key styling. AGPL-3.0-or-later.
import React, { useCallback, useState } from "react";
import "./keys.css";

export function useRoverKeys() {
  const [hint, setHint] = useState("");
  const update = useCallback(on => setHint(on?.rover?.hint(on.walker.me) ?? ""), []);
  const keys = !hint ? null : hint === "enter"
    ? <span className="oh-rover-enter"><kbd>E</kbd> Drive</span>
    : <span className="oh-rover-keys">
        <kbd>W</kbd> forward <kbd>S</kbd> back <kbd>A</kbd> <kbd>D</kbd> turn <span><kbd>Space</kbd> Stop</span>
        {hint === "blocked" ? <span> · <strong>Move</strong></span> : <span aria-disabled={hint !== "exit"}> <kbd>E</kbd> Get out</span>}
        {" "}<kbd>M</kbd> map <kbd>Tab</kbd> menus
      </span>;
  return { keys, update };
}

// E is also the ship's key on this same window. Consume only a rover action.
export function roverKey(event, on, own, latest) {
  const ride = on?.rover;
  if (event.code !== "KeyE" || !ride?.offers(on.walker.me)) return false;
  event.stopImmediatePropagation();
  event.preventDefault();
  if (!event.repeat) {
    own.rest();
    if (!ride.driving && latest.hand) own.take(latest.arms.findIndex(one => one.id === latest.hand));
    ride.use(on.walker.me);
  }
  return true;
}
