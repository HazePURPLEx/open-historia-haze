/*! Open Historia — keys that must not end the game © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// A player flying to a world saw the window vanish, with nothing in the log
// (2026-12-30). Electron's own menu, which this app never shows, still has its
// keys: Ctrl+W closes the window, and with it the game. W is what a ship flies
// forward with, on foot too, and Ctrl lies beside the Shift that makes it
// faster. Ctrl+Q (guns in a battle; it quits on Linux), Ctrl+R (engines; it
// loads the page again) and Ctrl+M (the map; it puts the window away) are the
// same slip.
//
// Alt+F4, the window's own cross, F11 and Ctrl+Shift+R stay as they were. So
// does a Mac, where Cmd+W and Cmd+Q are how everybody closes things, and Ctrl
// does none of this.

const STRAY = new Set(["w", "q", "r", "m"]);

// The letter the menu goes by: the one the layout gives, or, where that is no
// Latin letter (Cyrillic, Greek), the one of the key's place.
const letterOf = ({ key = "", code = "" }) =>
  /^[a-z]$/i.test(key) ? key.toLowerCase() : /^Key([A-Z])$/.exec(code)?.[1].toLowerCase() ?? "";

const isStrayKey = (input, platform = process.platform) =>
  Boolean(input) && platform !== "darwin" && input.type === "keyDown"
  && Boolean(input.control) && !input.alt && !input.meta && !input.shift
  && STRAY.has(letterOf(input));

// Neither the menu nor the page hears such a press. The page does nothing with
// it anyway: its own keys leave out whatever is pressed with Ctrl.
const attachStrayKeys = (webContents, platform = process.platform) => {
  webContents.on("before-input-event", (event, input) => {
    if (isStrayKey(input, platform)) event.preventDefault();
  });
};

module.exports = { attachStrayKeys, isStrayKey };
