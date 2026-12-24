# The phone's apps

`feature/phone-apps`, on top of `feature/phone-upright`. The job from the board: "do they know what the game now knows, and does each do what its buttons say?"

**On a computer above, on a phone held upright below:**
![Calendar, News, a contact and a conversation](the-apps.jpg)

## What each knows now
| App | Before | Now |
|---|---|---|
| **Calendar** | His plans, birthdays, votes, a baby due within the fortnight | Everything with a day, as Plan's "Coming up" has it (`runtime/comingUp.js`, the one list): deals, launches, research, builds, courses, what he has promised. Each once (`calendarWith`), and what is after the fortnight under "After that" |
| **Contacts** | How they feel, how they met, looks in words | How attractive they are too, what they want, and a child on the way |
| **Messages, Groups** | A name was only a name | Their name opens their page. Under it "your girlfriend", not the AI's "his girlfriend" |
| **News** | A headline was only a headline | It opens the event |
| **Maps** | The phone went away and that was that | Back on the map is Maps again. On the Political map one card opens, not two on top of each other |
| **Bank** | An account's tab for each company, however many | Past two companies, a list to pick from. A company's name opens its page |
| **Memories** | | Their name opens their page |
| **Rostra** | Two × one above the other | "‹ Home", as every app has |
| **Dating, Gifts, Calls, Business, Settings** | | Read through, and right as they were. Only their sizes changed |

## The way there and back
The phone is a place on the trail now (`window/trail.js`), as Power, People and Plan are. From somebody's page, Text or Ring, and Back is their page. From the
phone, any name, and Back is the same app, on the same contact. A Back never rings anybody and never writes over what he has typed since.

## Sizes
61 small texts are 12 px or more now (only the red counts and the Calendar's own icon are smaller). At phone width every field and button is at least 40 high.

## Tests
`runtime/comingUp.test.js` and `GameUI/plan/plan.test.js` have the new rules; 2,001 around it pass. Looked at in the running game at 1366 by 850 and 390 by 780, with
two different lives. **The AI is sent nothing more, and nothing is saved.** **Not tried:** a real AI (a text's answer, a call, a search for dates), his save, a real phone.
