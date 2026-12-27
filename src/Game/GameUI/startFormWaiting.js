/*! Open Historia — a new game's start form, waiting in the Advisor © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// A scenario's opening questions (runtime/startForm.js) are asked in the Advisor, and without their answers he has no money, no age and no powers.
// The game opened on the map with nothing to say so (BUGS.md B-541). Now it opens with the Advisor beside the map while the form waits and no
// time has passed, and the Advisor's button counts it until it is sent.
import { useCallback, useEffect, useRef, useState } from "react";
import { advisorMessagesFor } from "../../runtime/advisorThreads.js";
import { readAdvisorMessages, readWorldStateView } from "../../runtime/gameState.js";
import { normalizeStartForm, startFormSent } from "../../runtime/startForm.js";
import { useRuntimeState } from "../../runtime/useRuntimeState.js";

const hasForm = (world) => Boolean(world?.startForm);

// { waiting, sent }: whether the open game's form waits, and what to call once it is sent. `begun`: time has passed in it; `open`: opens the Advisor.
export const useStartFormWaiting = ({ game = "", begun = false, shared = false, open }) => {
  const asks = useRuntimeState("world", hasForm), [waiting, setWaiting] = useState(false), opened = useRef(""), now = useRef({});
  useEffect(() => { now.current = { begun, open }; }, [begun, open]);
  useEffect(() => {
    setWaiting(false);
    if (!game || !asks || shared) return undefined;
    let live = true;
    Promise.all([readWorldStateView(), readAdvisorMessages()]).then(([world, saved]) => {
      if (!live || startFormSent(normalizeStartForm(world?.startForm), advisorMessagesFor(saved)) || !normalizeStartForm(world?.startForm)) return;
      setWaiting(true);
      // Once a visit: shut, it stays shut.
      if (opened.current !== game && !now.current.begun) now.current.open?.();
      opened.current = game;
    }).catch(() => {});
    return () => { live = false; };
  }, [game, asks, shared]);
  return { waiting, sent: useCallback(() => setWaiting(false), []) };
};
