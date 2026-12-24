# You and Business, built

`feature/one-look-you`, from `feature/one-look-people`, with `feature/expecting` and `feature/business-and-rostra` joined in. "One look for every
screen", step 4, the second and third screens. They take the place of Character. Made-up people and figures; 1366 by 850 and 390 by 780.

**A company's page.** Left is what he said yes to, right is the game:
![A company](business-1-a-company.jpg)
![Your companies, and a café](business-2-the-list-and-a-cafe.jpg)
![The market, and Money](business-3-market-and-money.jpg)
![You: Overview and Things](you-1-overview-and-things.jpg)
![On a phone](you-business-on-a-phone.jpg)
**A factory waiting for him**, its panel in the look too (it was the old teal), on both sizes:
![A factory](business-4-a-factory.jpg)

## What it is
- **You:** Overview, Body and looks, Powers, Things (possessions, properties), Work and study, Who you are, The Mirrors, The ledgers, Your days
  (schedule, storylines, decisions), Settings.
- **Business:** Your companies, The market, Money, Deals (and investors), Press, What you make (workshop, robots, AIs).
- **Every company, shop and app has a page of its own:** how it is doing, what needs his word, what it leads to, its books and people, who owns it,
  what it sells, who runs it and on what terms. It was in three places on two long pages.
- **Every name is a link** where the game keeps something of it: directors, owners, deals, premises, lovers and members in the ledgers. Back goes
  where it was pressed, across all four screens.
- **On a phone** You opens from the phone's You app, and Business from its Business app, till the six buttons are along the bottom.
- Escape no longer throws away a form he has begun to fill in, on any screen on the one window.

## Different from the picture, and why
- The menu has Money and Press too: they were pages of Character, and nothing is lost.
- "What you make" is the workshop, the robots and the AIs till Science is on the window, which has them in the plan.
- "The books" goes down to the company's account on the same page, "Give an order" puts the first words in the Advisor's box for him to finish.

## What he should know
- **A renamed company keeps everything that is its.** Until now its ventures, its buildings, its deals, its shares, how it was run, its factory and its
  Rostra account stayed under the old name, and it owned nothing. The old screen did it too. `src/runtime/companyNames.js`: whatever points at a business
  by its name follows it, from the form and from the Advisor's own line. What was written of it stays as it was written.
- **Nothing else in a save changes**, and nothing more is sent to the AI: these are the same records, written by the same code.
- A record of a change made here says "You (Your page)" or "You (Business)", not "You (Character sheet)".

## B2's round
She listed every button and field of the old pages (two have a new name, none is missing), did the same thing in the old and the new and compared the
saves, pressed every gold name on 24 pages and came back, tried odd worlds, and opened every page of the whole game at both sizes. **18 faults, 17 put
right:** the renaming · a name another company has is refused, and two of one name each have a page · a company's gold name no longer opens what it
sells · an amount he has typed holds the first Escape · what stopped him is said once, at the top, in sight (moving a product and giving shares said
nothing) · a page this game hasn't got · the same need told twice · a factory waiting for his word is under "Waiting for you" and on its page · what is
worth so much "without the bank" says so · the Workshop fits a phone, and every button on the window is tall enough for a thumb · "his" where it should
say "your" · tabs that are gone · dates as days · on the phone's Business app each name opens its page, and the whole screen opens on a computer too ·
a business on the map's card opens its own page.
**Left:** no box to find one among sixty companies (the list is quick, and nobody asked). The three ledgers' words and one wide box on a phone are with
Claude C, who is on them.

## Tests
813 around it pass (business, companies, character, people, phone, the map's parts, windows). Looked at in the running game at 1366 by 850 and 390 by
780, no page errors. **Not tried:** his save, his computer, a real AI, a shared game, a real skip.
