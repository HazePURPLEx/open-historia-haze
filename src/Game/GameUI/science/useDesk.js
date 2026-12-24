/*! Open Historia — his own sheet, for the pages of Science that change it © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// His Workshop, his robots and his AIs are on his sheet (runtime/character.js), and are changed as You and Business change it
// (character.jsx): a change of his own, or a record line filed as the Advisor's are, each in the history of changes with its Undo.
import { useMemo, useState } from "react";
import { fileCharacterReply, fortuneOf, normalizeCharacter, withHomeFollowed } from "../../../runtime/character.js";
import { mutateWorldState } from "../../../runtime/gameState.js";
import { personStatRow } from "../../../runtime/person.js";
import { withRecordChange } from "../../../runtime/recordChanges.js";
import { assertNoTurnRunning } from "../../AI/simulationStatus.js";
import { moneyWith } from "../characterScreen.jsx";

export const useDesk = (world, game) => {
  const [busy, setBusy] = useState(false), [error, setError] = useState(""), stored = world?.character;
  const sheet = useMemo(() => normalizeCharacter(stored), [stored]);
  const found = fortuneOf(world || {}, game.country), row = personStatRow(world?.person, sheet.settings.fortuneStat);
  const fmt = useMemo(() => moneyWith({ prefix: row?.prefix || "", suffix: row?.suffix || "" }), [row?.prefix, row?.suffix]);
  const change = async (next) => {
    setBusy(true); setError("");
    try {
      assertNoTurnRunning();
      await mutateWorldState((now) => withRecordChange(now, next(now), { source: "You (Science)", date: game.date, round: game.round, player: game.country }));
      return true;
    } catch (caught) { setError(String(caught?.message || caught)); return false; } finally { setBusy(false); }
  };
  return { sheet, fortune: found === null ? undefined : found, fmt, busy, error, change,
    write: (edit) => change((now) => { const before = normalizeCharacter(now?.character), after = edit(before); return { ...withHomeFollowed(now, before, after), character: after }; }),
    fileLine: (line) => change((now) => fileCharacterReply(now, line, { player: game.country, date: game.date }).world) };
};
