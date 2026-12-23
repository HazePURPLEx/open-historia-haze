# My standing, on one screen

Claude A's goal of 23 December, 15:46, from HazePURPLEx's words the day before: "simple sleek design, easy modern, easy to click, clear on the eyes". Claude B, branch `map/standing`.

It was seven cards: 2,321 pixels of scrolling on a phone, four and a half screens. Now it's one screen on a computer (1366 by 850) with nothing to scroll, and about one and a half on a phone.

![Before and after](1-before-and-after.webp)
![Before and after, on a phone](2-phone-before-and-after.webp)

- **How he stands, and why,** in one card. What's in each number, and what he has done there, are a press away.
- **Ways to the top,** four things to press: Stand for something, Your movement, Take it, Your own army. Each says in a line where he is with it, gold when something is going and red when it's waiting for him. One opens at a time, in place, and what was in the old cards is in there as it was.
- **What's coming up.** Other countries are there only where he has a foothold; any other is in the list at the top.

![One open, and one waiting for him](3-open-and-waiting.webp)

"Stand here" on a province opens Stand for something, as before. Take it shows what's behind him straight away: one press fewer.

**How it's made:** `src/Game/GameUI/power/ways.js` says the four lines (`waysOf`, three tests); `StandingTab.jsx` draws the page. The parts are the old ones. No sum changes, and nothing here is sent to the AI.
