// An answer that has run away into repeating itself: the same short piece, over and over, to the end of what was
// written. A player's time skip (HazePURPLEx's log, 2026-12-08) wrote one whole event, then a field of its own
// invention, then "_remove_me" some 6,000 times, for three minutes, until the provider's output limit cut it off at
// 32,925 tokens; the game read it to the end, could use none of it, and took the canned turn without asking again.
//
// Read by its shape alone, never by what it says: the end of the text is periodic, one piece of up to
// RUNAWAY_PIECE_MOST characters repeated back to back for at least RUNAWAY_RUN_LEAST characters and RUNAWAY_REPEATS_LEAST
// times. Nothing a turn is asked for repeats so: a description, a ledger line, a list of names all vary. A run of
// blank space as long counts as well: it is the same loop with nothing in it.
//
// Read while the answer streams (streamAssembly.js, which stops the stream there and marks the answer cut off, so a
// loop costs seconds, not minutes) and after it (gameplay.js runJsonTask, which asks once more for an answer that ran
// away, where an answer cut off at a limit too small for it is not asked for again).

export const RUNAWAY_PIECE_MOST = 64;
export const RUNAWAY_RUN_LEAST = 800;
export const RUNAWAY_REPEATS_LEAST = 24;
// How much of the end is read: enough for the longest run the test needs, and no more, so a long answer is cheap to
// test however often it is tested.
const WINDOW = RUNAWAY_PIECE_MOST * RUNAWAY_REPEATS_LEAST + RUNAWAY_RUN_LEAST;

// The repeated piece and how far back it runs, or null where the end of `text` is not a runaway.
export const runawayTail = (text) => {
  const tail = typeof text === "string" ? text.slice(-WINDOW) : "";
  if (tail.length < RUNAWAY_RUN_LEAST) return null;
  const end = tail.length;
  for (let period = 1; period <= RUNAWAY_PIECE_MOST; period += 1) {
    const least = Math.max(RUNAWAY_RUN_LEAST, period * RUNAWAY_REPEATS_LEAST);
    if (least > end) break;
    // How many characters at the end each equal the one a period before them.
    let run = 0;
    for (let index = end - 1; index >= period; index -= 1) {
      if (tail[index] !== tail[index - period]) break;
      run += 1;
    }
    // The run covers the piece's first copy too.
    if (run + period >= least) return { piece: tail.slice(end - period), chars: run + period };
  }
  return null;
};

// A watcher for an answer as it grows, tested again only once RUNAWAY_CHECK_EVERY more characters have come, so a
// stream is not read from its end on every token. `read()` gives the answer so far; the watcher answers true once.
export const RUNAWAY_CHECK_EVERY = 1500;
export const runawayWatcher = (read) => {
  let checkedAt = 0;
  let found = null;
  return () => {
    if (found) return true;
    const text = read();
    const length = typeof text === "string" ? text.length : 0;
    if (length - checkedAt < RUNAWAY_CHECK_EVERY) return false;
    checkedAt = length;
    found = runawayTail(text);
    return Boolean(found);
  };
};

// What the player reads, and what the model is told when it is asked again.
export const RUNAWAY_MESSAGE = "The model fell into repeating the same few characters over and over, and was stopped.";
