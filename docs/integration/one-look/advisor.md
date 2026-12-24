# The Advisor's window, in the one look

`feature/one-look-advisor`, on top of `feature/one-look-rostra`. The board: "its look and ease only, not a character more to the AI." The plan: "The Advisor keeps its
own window", so it stands where it stood and does what it did.

**On a computer: before, then now, twice.**
![](advisor/computer.jpg)
**On a phone: before, then now.**
![](advisor/phone.jpg)

(The form at the top is the scenario's own, there only till it is sent. The talk is made up.)

- **Room to read.** Two rows of heads are one: whoever he is talking to, and beside it Start a scene, Clear and the way out. A new contact and a group are in the list
  under the name. The scenario's commands are one row, not three, with All to see the rest. Together about 110 pixels more of the talk.
- **To read.** The game's face, the answer at 15 pixels and not 13.7, nothing under 12. 400 wide where he hasn't dragged it, not 320. Whoever has keeps his own width.
- **The colours of the other screens,** in a game played as one person. In a country's game it has its theme's, as before; the sizes, the commands and the width are the same there.
- **No little pictures from another set** (🧭 🗑 📋): a bin drawn like the bar's, and words.
- While a new contact is written in, the message box no longer goes off the bottom.

`advisorLook.css` has all of the look, and every line of it only for `[data-one-look]`. Nothing sent, saved or read changes. 3,429 tests around it pass. Tried in the
running game at both sizes: the talk, the commands, the list, a new contact, Open Actions (Plan), Clear, and shut. **Not tried:** a real AI's answer coming in, his
save, a scene (its screen is untouched), a shared game.
