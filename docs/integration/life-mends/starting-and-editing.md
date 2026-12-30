# Starting and editing a game

Mended:
- Back from the difficulty step wiped the name, colour and "Who you are". The new-game window now keeps them until it is closed or opened anew (`FactionCreator.jsx` `drafts`, `libraryBar.jsx` `creatorDrafts`).
- The game editor: Save was white on a pale colour, never said it had saved, and Escape did nothing.

Checked: the 335 tests that touch these files (only the known failures; one test's pattern for Save was brought up to date), and the notice, catalog and gradient tests. Seen in the browser: Save and Escape. Back keeps the draft and Cancel clears it, also in a full build of the newest try/editor.

Not tried: a group or a faction of one's own (the same form and the same keeping, but only the person was played), and a phone.

The archived game's buttons in the picture were mended by another branch, which is in; nothing of that is here any more.

![Before and after](starting-and-editing.jpg)
