// An answer that has run away into repeating itself: the same short piece, over and over, to the end of what was
// written. A player's time skip (HazePURPLEx's log, 2026-12-08) wrote one whole event, then a field of its own
// invention, then "_remove_me" some 6,000 times, for three minutes, until the provider's output limit cut it off at
// 32,925 tokens; the game read it to the end, could use none of it, and took the canned turn without asking again.
//
// Read by its shape alone, never by what it says: the end of the text is periodic, one piece of up to
// RUNAWAY_PIECE_MOST characters repeated back to back for at least RUNAWAY_RUN_LEAST characters and RUNAWAY_REPEATS_LEAST
// times; or, with numbers and blank space set aside, one of up to RUNAWAY_COUNTED_PIECE_MOST (below). Nothing a turn is asked for repeats so: a description, a ledger line, a list of names all vary. A run of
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

// The longest end that is periodic with a piece of at most `most` characters, repeated at least `repeats` times and
// for at least `least` characters: { piece, chars } or null.
const periodicTail = (tail, { most, repeats, least: atLeast }) => {
  const end = tail.length;
  for (let period = 1; period <= most; period += 1) {
    const least = Math.max(atLeast, period * repeats);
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

// A loop that counts as it goes is the same loop: the same field names with a number that rises each time round,
// padded with blank space that varies (HazePURPLEx's log, 2026-12-08 02:18: one event, then "digest2", "date2",
// "title2"… to "digest36", 32,768 tokens). Read with every number as one mark and every run of blank space as one
// space, the end repeats exactly; and since that reading also makes similar things alike, it asks for a longer piece
// repeated more often (RUNAWAY_COUNTED_*) than an exact repeat does.
export const RUNAWAY_COUNTED_PIECE_MOST = 400;
export const RUNAWAY_COUNTED_REPEATS_LEAST = 12;
export const RUNAWAY_COUNTED_RUN_LEAST = 2400;
const COUNTED_WINDOW = RUNAWAY_COUNTED_PIECE_MOST * RUNAWAY_COUNTED_REPEATS_LEAST + RUNAWAY_COUNTED_RUN_LEAST;
const counted = (text) => text.replace(/\d+/g, "#").replace(/\s+/g, " ");
// How much of the end is read for it: blank space can make a counted loop several times its read length, and the
// reading is one pass of two replacements, so this much is cheap however often it is tested.
const COUNTED_READ = 65536;

// The repeated piece and how far back it runs, or null where the end of `text` is not a runaway.
export const runawayTail = (whole) => {
  // Read up to its last mark: a loop that stops on a line break, or mid-way through its padding, is the same loop.
  const end = typeof whole === "string" ? whole.slice(-COUNTED_READ) : "";
  const text = end.trimEnd();
  // Except a loop of blank space alone, which is that run.
  if (end.length - text.length >= RUNAWAY_RUN_LEAST) return { piece: end.slice(-1), chars: end.length - text.length };
  if (text.length < RUNAWAY_RUN_LEAST) return null;
  const exact = periodicTail(text.slice(-WINDOW), { most: RUNAWAY_PIECE_MOST, repeats: RUNAWAY_REPEATS_LEAST, least: RUNAWAY_RUN_LEAST });
  if (exact) return exact;
  // Read from far enough back that the counted window still holds its full run once the blank space shrinks.
  const tail = counted(text).slice(-COUNTED_WINDOW);
  if (tail.length < RUNAWAY_COUNTED_RUN_LEAST) return null;
  const loop = periodicTail(tail, { most: RUNAWAY_COUNTED_PIECE_MOST, repeats: RUNAWAY_COUNTED_REPEATS_LEAST, least: RUNAWAY_COUNTED_RUN_LEAST });
  return loop ? { ...loop, counted: true } : null;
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
