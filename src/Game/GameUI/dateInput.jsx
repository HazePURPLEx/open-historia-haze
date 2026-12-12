import React, { useEffect, useRef, useState } from "react";
import { useRuntimeState } from "../../runtime/useRuntimeState.js";
import { normalizeGameDate } from "../../runtime/gameDates.js";

// A date field that opens on the game's date, not the real one.
//
// A browser's date picker opens on today's real date when its field is empty,
// so in a game set in 2016 the player had to page back ten years for every
// date. This field shows the game's date (or `start`, when the form knows a
// better one, such as the latest birth date the start form allows) the moment
// it is focused, so the picker opens there; left without a choice, it is empty
// again. `fill` puts the game's date in for good when a new record's form
// opens, for the dates that are usually today (together since, started).
//
// onChange is handed the value, not the event.

const selectDate = (game) => String(game?.gameDate || game?.startDate || "");

// A date a browser's date field can hold: four-digit year, AD.
export const pickerDate = (value) => {
  const date = normalizeGameDate(value);
  return /^\d{4}-\d{2}-\d{2}$/.test(date) ? date : "";
};

export const DateInput = ({ value = "", onChange, start = "", fill = false, onFocus, onBlur, ...rest }) => {
  const gameDate = useRuntimeState("game", selectDate);
  const opening = pickerDate(start) || pickerDate(gameDate);
  const [hint, setHint] = useState("");
  const filled = useRef(false);
  useEffect(() => {
    if (!fill || filled.current || value || !opening) return;
    filled.current = true;
    onChange(opening);
  }, [fill, value, opening]); // eslint-disable-line react-hooks/exhaustive-deps
  return (
    <input
      {...rest}
      type="date"
      value={value || hint}
      onFocus={(event) => { if (!value && opening) setHint(opening); onFocus?.(event); }}
      onChange={(event) => { setHint(""); onChange(event.target.value); }}
      onBlur={(event) => { setHint(""); onBlur?.(event); }}
    />
  );
};
