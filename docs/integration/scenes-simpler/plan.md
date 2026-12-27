# A simpler scenes screen, and ages that fill themselves in

A plan, handed to Claude B for the review of the whole scenes side. **Nothing here is built.** The owner has been shown the picture and the outline and has not said yes or no to the screen. The part about ages is a question of its own, still with the owner.

![How it is now, beside the suggestion](now-and-suggested.jpg)

Left is the running game (`try/editor` `958715398`, 1440 by 900); the words on the bed controls are blanked for the picture. Right is a drawing, not a working screen.

## What is wrong now

1. **It starts with a form.** "Start a scene" opens `SceneStart` (`GameUI/scene.jsx`): who with, an age for each person who has none, how they look, where, and twelve ways to begin. The chat mostly knows who and where already.
2. **The screen has 94 buttons** on the first exchange, on a page about 2,200 pixels long: nearly two and a half screens. The story and its three choices are under a tenth of it.
3. **It looks like another game.** Its own colours, its own type, its own typing box. The chat it came from is out of sight.
4. **Four or five ways to leave** stand side by side: play the rest, end, end with both agreed, cancel, back to chat.
5. **It ends on a page of its own** (`sceneEnding.jsx`) before the card in the chat, which says much of the same.

## The simpler way

1. **The chat offers the scene.** A card under the reply: who, their age, where, then Start and Change. Change opens what the form has now. A question is asked only for what the game does not know.
2. **The scene is the chat, with a picture.** The moving picture on top, the story below it in the chat's own look, the three or four choices, one box to type in. Every other control stays, behind one "More" button.
3. **One "End scene".** Play the rest, cancel and back to chat go into More.
4. **Straight back to the chat.** The result card says what happened in a line or two, and opens to the details that are on the ending page now.

It stays a screen of its own: sex is not played in the Advisor's chat (`docs/agents/adult-content.md`). Scenes already saved must open as before.

**What it needs from the AI.** For the chat to offer a scene by itself, the Advisor has to say so in a record line, never by a search for words in the reply. That is a sentence or two more in its rules. The owner has been told that it adds text, and is to see the exact words and their size before it goes in. Without it, the card can still come up when the player presses "Start a scene".

**What Lust touches here.** A row for the form taken goes into `SceneStart`, and the night's counts into the ending. In this plan the row sits behind Change, and the counts show when the result card is opened.

## Ages

**Why the game asks.** `runtime/sceneGate.js` trusts only an age on the person's card (`born`) or in the household's records. The rules for the cards (`ADVISOR_GRAMMAR` in `runtime/circle.js`) let the Advisor write an age but tell it to leave out what the story has not given, so many people come without one. The one reminder (`runtime/settingUp.js`) is only for those the player is talking to or dating.

**Where the player is asked:** the start form, putting someone on the web (`web/AskAge.jsx`), and as a refusal in the bedroom, the wardrobe and the phone's shop. On a person's card the box is optional and easy to miss.

**Where an age is known by itself already:** people from the dating app, people found or introduced, and gang bosses.

**The plan:**

1. Whoever brings a new person into the story writes their true age on the card at the same time, whatever it is. One sentence more in the card rules. **Waits for the owner's yes.**
2. For people already there, the reminder covers everyone with no age, not only those the player is dating, and is answered only from what the story has said. **Waits for the same yes.**
3. For people the player makes by hand, the age box moves up beside the name.
4. One age serves everywhere, as a typed one does now (`runtime/saidAge.js`).

**The adult check stays as strict as it is:**

- `sceneGate` is not changed, and is still what decides.
- An age is never filled in to get past the check, and none is worked out at the moment a scene is asked for.
- Anyone the story shows as under 18 stays out.
- Unknown or unclear is still asked.
- The scene maker's age slider is only how old someone looks. It never counts as an age.
- One gap to close: a later Advisor line can now write over an age already on a card (`circle.js`, `if (born) next.born = born`), even from under 18 to over. An age that is there should be changed only by the player's own hand.

## Small fixes, whichever way it goes

- The opening the player picked is lost when the start is refused for an age: `startScene` in `advisor.jsx` opens the form again without `opener`.
- The ways to leave can be one button and a menu.
- The age box beside the name, as above.
- The gap about ages being written over, as above. It makes the check stronger and sends the AI nothing.

## Not checked

- Phone width.
- The screen with several people, and the later parts of a scene.
- The buttons were counted on one scene with one person; the number changes with who is there and how far it has got.
