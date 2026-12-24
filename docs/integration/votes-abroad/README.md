# Votes abroad are recorded, and the notes say what was lost

His word, 24 December 15:28, with two screenshots of "What the game changed" and his log. Four of his games had it: Tsai Ing-wen won Taiwan's presidency three times and Marcelo Rebelo de Sousa Portugal's once. Each time the event was told, the records kept the man before, and every skip after said the country "should have voted".

**Why.** The AI gave the result and left a field out ("electionResolution requires obligation id, …") or put the name under another ("replace-leader requires a non-empty leader name"). The records refused the lot. A life's skips ask no second time (that is deliberate: it cost him a minute a skip), so nothing put it right.

**Now**, read off the operation's own fields and the country's record, never the story:

- `politicalClaimRepair.js` `politicalOperationAsMeant`: only where an operation was refused, and only when the answer is taken (`asMeant`). The vote it is about is the country's own that is due; the name is taken from the field the AI put it in. If the vote still can't be read, who took office is kept without it. What the AI is asked to put right, and what its look-ups say, are as strict as before.
- `electionClosed`: a new holder of the office a vote is due for, in its days or once it's overdue, closes that vote. Not months before, not after a death.
- `politicalKeyNamed`: "Republic of China (Taiwan)" is Taiwan. It made a second country before.
- A claim that a presidential election was held is met by who won it. It has no seats to write.

**The notes** ("What the game changed"):

- A change that was refused stood under "Events kept off the timeline", which was untrue, and again under the right heading. It is there once now.
- "A malformed part of the answer was left out" names the part. A label's loss (a tag, a reason) isn't told at all: nothing was lost.
- In one person's life these go to the AI and the log only: how many events were about his country, how many were asked for, votes abroad still to be told, and the AI's own notes.
- The log now has what was cut from an answer and why, with Detailed logging off too.

**Tried**: played in the built game with a stand-in AI answering in those shapes, from a save on 15 March 2016 with both votes overdue. After one week both presidents hold office and neither vote is owed. 4,707 tests around it pass. Prompt sizes are the same to the character. **Not tried**: his real AI, his save. What exactly was cut from his car and New Hampshire events isn't known: his log ends before that skip.

**Seen and left**: a line about "England" as one place moves nothing, as the map has its regions and not the whole.

![The notes now](notes-now.jpg)
