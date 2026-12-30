# Starting and editing a game (branch worlds/life-mends-4, not sent yet)

Mended:
- Back from the difficulty step wiped the name, colour and "Who you are". The new-game window now keeps them until it is closed or opened anew (`FactionCreator.jsx` `drafts`, `libraryBar.jsx` `creatorDrafts`).
- The game editor: Save was white on a pale colour, never said it had saved, and Escape did nothing.
- "Unarchive" broke in two on an archived game's row.

Checked: the 335 tests that touch these files (only the known failures; one test's pattern for Save was brought up to date), and the notice, catalog and gradient tests. Seen in the browser: Save, Escape, the archived row at two widths. Back was seen working with an earlier way of keeping the draft (a ref).

Next:
1. See Back and Cancel once more in the browser: the draft is now kept in a Map, and that has not been seen on the screen.
2. Merge the newest try/editor, open the pull request with pictures (before and after).
3. Then wars on the screen, and the list of faults in testing.md (58 and on).
