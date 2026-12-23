/*! Open Historia: what several lines of a prompt say word for word, said once. AGPL-3.0-or-later (see LICENSE). */
// A line for each of his firms ended with the same four notes, so ten firms sent them ten times over (HazePURPLEx, 23 Dec 2026,
// a limit on what everything new may add to a message). Nothing is left out: a note two lines or more carry goes under them,
// once, and each keeps the word that points to it. A note only one line carries stays where it is.

// `notes`: { long, short, once }: the words as each line has them, what stands in their place, and the line that says them for all.
export const toldOnce = (lines, notes) => {
  let out = [...lines];
  const under = [];
  for (const { long, short = "", once } of notes) {
    if (out.filter((line) => line.includes(long)).length < 2) continue;
    out = out.map((line) => line.replaceAll(long, short));
    under.push(once);
  }
  return under.length ? [...out, under.join(" ")] : out;
};

// A scenario's own words may name the player as ${PLAYER_POLITY}, as the game's templates do. They reach a prompt as a value, which
// no template fills, and were sent with the gap in them.
export const withHisName = (text, player) => (player ? String(text ?? "").replaceAll("${PLAYER_POLITY}", () => player) : String(text ?? ""));
