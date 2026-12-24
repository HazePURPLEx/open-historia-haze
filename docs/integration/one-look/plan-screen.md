# Plan, in the one look

Left is the picture he said yes to, right is the game (a made-up one). It takes the Week Planner's place on the bar, and has a button on a phone held upright, where the Week Planner didn't open at all.

| This week | Actions |
|---|---|
| ![](plan-screen/week.jpg) | ![](plan-screen/actions.jpg) |

| Promised | Coming up |
|---|---|
| ![](plan-screen/promised.jpg) | ![](plan-screen/coming.jpg) |

![On a phone](plan-screen/phone.jpg)

## What he sees
- **This week:** a row to a day instead of a grid of 28 boxes. What he has planned, his routines, his appearances, votes and nights, each person's name a link to them. "+ Plan" adds to a day: his own words first, then a few of each thing he does.
- **Actions:** what happens on the next skip, numbered, in his words, and the box for the next one. Edit, Remove, Improve it, It happened, Brainstorm, AI Suggestions and the standing goal are all here. What he was half way through writing is still there when he comes back.
- **Promised:** his word (his plans with people, and what his log has for a day to come), what he has told the Advisor to keep doing, what he has settled for good, and what is still open in his life.
- **Coming up:** every day ahead that the game already knows: plans, votes, birthdays, a baby due, research and builds nearly done, a course that ends, a launch he has planned, a deal's next step, days away. A year ahead, the first twenty first.
- **Your days:** home, places, routines, appearances, days away and the diary, as they were.

## Where it differs from the picture, and why
- A fifth page, **Your days**: the old Schedule had to go somewhere, and nothing may be lost.
- "+ Plan" and "Change" stand beside the days: in the picture there was nothing to press to plan anything.
- An Action's words are not searched for names, so none in it is a link.

## Nothing is lost
From the Week Planner: this week and next, Copy my last week, Clear week (plans, or routines too), a routine stopped, Every week, what to wear, Start the night, a time of its own, catching the clock up with the story, a plan asked for from somebody's page, what came of the last ones. From Character: Schedule, Decisions, Storylines, which open here from anywhere that opened them there.
**The Actions button stays on the bar** for its Projects, till those are under Science.

## For the builder
- `GameUI/plan/`: `PlanScreen.jsx`, `WeekPage.jsx` (was `weekPlanner.jsx`), `ActionsPage.jsx`, `ComingUp.jsx`, `YourWord.jsx`, `plan.js` (`openPlan(tab)`), `plan.css`. `runtime/comingUp.js` makes the list from the records as they are.
- `actions.jsx` draws `Page` in place of its panel where it is given one: one set of orders, one set of handlers.
- The panel is `plan` (it was `week`), and so are its door and its spot. `openCharacterTab("schedule" | "decisions" | "storylines")` leads here.
- Nothing new is saved. The AI is sent nothing more: no prompt was touched.
- Stands on `feature/one-look-events` and Claude B's `feature/one-look-you`.
