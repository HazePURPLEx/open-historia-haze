/*! Open Historia — his Things page while he walks, from the save and into it © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
import React, { useEffect, useMemo, useRef, useState } from "react";
import { normalizeCharacter } from "../../../../runtime/character.js";
import { mutateWorldState } from "../../../../runtime/gameState.js";
import { canEditOwnLook } from "../../../../runtime/lookAlone.js";
import { withOwnChange } from "../../../../runtime/ownChange.js";
import { withRecordChange } from "../../../../runtime/recordChanges.js";
import { useRuntimeState } from "../../../../runtime/useRuntimeState.js";
import { inSharedGame } from "../../../../multiplayer/client/sharedGameBridge.js";
import { assertNoTurnRunning } from "../../../AI/simulationStatus.js";
import { isTyping } from "../../../GameUI/useEscape.js";
import { goOn, holdTime } from "../../../Live/clock.js";
import { ThingsOver } from "./ThingsOver.jsx";

export const SavedThings = ({ onClose }) => {
  const character = useRuntimeState("world", (world) => world?.character || null), schedule = useRuntimeState("world", (world) => world?.schedule || null), game = useRuntimeState("game"), sheet = useMemo(() => normalizeCharacter(character), [character]);
  const [busy, setBusy] = useState(false), [error, setError] = useState(""), date = game?.gameDate || "";
  // (Time stands still while they are open, as with his menus and the map.)
  useEffect(() => { holdTime(); return goOn; }, []);
  // (The key that opens them shuts them again, wherever the focus is but in something he writes in.)
  const shut = useRef(onClose); useEffect(() => { shut.current = onClose; });
  useEffect(() => {
    const onKey = (event) => { if (event.code !== "KeyI" || event.repeat || event.ctrlKey || event.metaKey || event.altKey || isTyping(event.target)) return; event.preventDefault(); event.stopPropagation(); shut.current(); };
    window.addEventListener("keydown", onKey, true); return () => window.removeEventListener("keydown", onKey, true);
  }, []);
  // (As his page in the game does it, character.jsx.)
  const writeWorld = async (change) => {
    setBusy(true); setError("");
    try { assertNoTurnRunning({ kind: "space" }); await mutateWorldState((world) => withRecordChange(world, change(world), { source: "You (Your page)", date, round: Number(game?.round) || 0, player: game?.country || "" })); return true; } catch (caught) { setError(String(caught?.message || caught)); return false; } finally { setBusy(false); }
  };
  return <ThingsOver onClose={onClose} shuts="I" error={error} sheet={sheet} schedule={schedule} date={date} locked={inSharedGame()} busy={busy} write={(change) => writeWorld((world) => withOwnChange(world, change))} writeWorld={writeWorld} figure={canEditOwnLook(sheet.born, date).ready ? game?.country || "" : ""} />;
};
