# Bugs outside space: group 6, buying a firm, a child, and The Emperor

**27 December 2026 · Claude (Fix bugs outside space) · `claude/project-thread-zz3txw`.** Built on group 5 as Claude F passed it on (`9b084cc24`), with `try/editor` `f536b4841` merged in. For Claude F to check.

## For the owner
As The Emperor, a firm you buy or a business you start is paid from his bank and is his. Where he can't pay, one button pays with your own money and it's yours. A business that opens new locations no longer reads as one that fails: what they cost has a line of its own.

## The Emperor pays and owns it (the owner's answer, 27 December, 18:55)
Its own commit, "A firm bought or a business started as an identity".
- **The market page** says who buys it and what he has. While he is The Emperor that is The Emperor; "You buy it yourself" and the companies are in the same list. Where The Emperor is short and the player isn't, "Pay with your own money" stands beside the price.
- **Start a business** asks who starts it. A company registered for it is then The Emperor's too, its starting cash from his bank. **Start a venture** opens with him as owner.
- **The Advisor's lines and an Action's** go to whoever they name, the player himself included ("owner: him"). Where they name nobody, to who he is at that moment. One he has already keeps its owner. Buying out a rival is still paid by whoever owns the business that grows.
- **Where he can't pay for one an Action buys,** the Action still happens and nothing is taken, as it was for the player.
- **What it makes, costs and sells for** goes to The Emperor, also once the player is himself again.
- **Found on the way:** a business an identity owns got no offers and could not be sold. It can now, and the money goes into that identity's bank. `investors.js`.
- **The robotics manufacturer stays the player's own,** and its form says "from your own account". Its shares, takeovers and capital all run on his own bank, as shares do.
- `character.js` `businessOwner`, `firmsForSale.js`, `companyDesk.js`, `ventures.js`, `householdFiling.js`, `firmsForSale.jsx`, `companyDesk.jsx`, `ventures.jsx`, `ventureNext.jsx`.
- **The Advisor is told in the words it had,** only while he is an identity: "What he buys, starts, spends and earns now is The Emperor's: give its lines no held by or owner (or The Emperor), and him only for his own." No longer than before (Claude F, when checking; the first version was 110 characters more).
- **One an Action of his starts in a skip** is The Emperor's too, unless its line names another (Claude F, when checking).

## Faults mended
- **B-568 · Full, and "It's shrinking".** A place or a client firm that is full gains and loses a few from count to count, and was called shrinking beside "It's full. A new location would let it grow". It's no longer called shrinking at 95% full and over. `phoneLife.js`.
- **B-569 · A growing firm read as a failing one.** What new locations cost is a line of its own under Money ("Manchester Coffee: new locations"), in the summary under the business ("Of it, on opening new locations"), and on its page ("Without the new locations it made +£33,871"). Two lines instead of one, the same sum. **The seller's promise is right:** for all three sizes of café in the UK, after 21 and after 90 more days, what is left without the new locations is close to it or above it once it has settled. The table is below. `businessDays.js`, `ventures.js`, `recapBusiness.js`.
- **B-570 · "You can still change it".** Where the mother names the baby, he is told he can still change the name, and nothing let him. "Change the name" is on the child's card for its first year. `expecting.js`, `expecting.jsx`.
- **B-571 · "Lives with you: Nobody yet".** It stood above a child marked "With you". The child is there now, and its mother where she is his wife. The page only: the home's own list is not changed. `expecting.js` `livingWith`.
- **B-572 · A baby under its mother's name.** With no name yet, it stood in Family commitments as its mother. "Ada Quill's child" now. `HomeLife.jsx`.
- **B-573 · The Emperor's bank on the phone.** The Bank said what cash he has, not what is in his bank, though what is sent and bought then is his. Both now, and that he pays. `phoneMoney.jsx`.
- **B-574 · The game menu a skip behind.** "Playing as … · 2016-02-07" on 8 March. It shows the day it is. `main.jsx`.
- **B-575 · "Dormant" beside "You are him now".** Not shown while he is that man. What is kept is not changed. `identityCards.jsx`.
- **B-576 · "Marketing 3,604 a week".** With its £ on the page. The line the AI is sent is as it was. `ventures.jsx`.
- **B-577 · What an identity paid out.** The summary said what The Emperor took in and never what his business cost him. Both now, above "Between this skip and the last" and not under it. `recap.js`, `character.js`, `schedule.js`.
- **B-578 · "This month" after a year.** Beside Fortune on You it says "since 1 June 2017" where the last skip was longer than a month. `recap.js` `monthMove`.

| UK cafés, bought 8 January 2016 | The seller says, a month | First 21 days, without new locations, a month | The next 90 days, a month | Spent on new locations in the 90 |
|---|---|---|---|---|
| Small, 3 places | £17,917 | £14,739 | £31,073 | £180,000 |
| Medium, 74 places | £380,308 | £333,280 | £613,353 | £5,160,000 |
| Large, 214 places | £1,297,912 | £1,269,265 | £2,230,469 | £15,180,000 |

That is with money to spare, where the manager opens all he may. With next to none, the medium one made £424,869 and £437,369 a month. How many the manager opens is a rule, and is as it was.

No word lists. No Action is changed or capped. No rule of play is changed but the one the owner chose.

## Tests
- New: `businessAs.test.js` (who pays and who owns, lines and Actions, being himself again, a sale, Undo), and more in `phoneLife`, `recap`, `expecting` and `businessDays`. The page-only mends (B-572 to B-576) have none.
- All of `src/runtime` was run: what fails is the language packs and the institution translations (known), and `i18nCatalog.test.js` on the new strings below. All of `src/Game/GameUI` and `src/*.test.js` pass, and of `src/Game/AI` the Advisor, household, jump and gameplay tests.
- **The AI is sent the same** by a skip: three skips against `f536b4841` with a café and an app of his own, the same byte for byte (281,646), and three with neither (297,697).
- **Tried in the built game,** pretend AI, Chromium, 1600x900: a firm bought as himself, a birth, the baby named, being The Emperor, his phone, Shop and Bank, a firm bought by him and one paid by the player instead, the start form, and two skips after.
- **Set by hand in the saved game:** the wife, the pregnancy, the money, The Emperor's bank, and the first day of the last skip, to see "since 5 May 2015" beside Fortune.
- **After the last build** one thing moved: "Without the new locations it made" now starts a line of its own on the page. Not looked at again.
- **In code only:** all 24 trades and three sizes bought in the UK and run for 91 days; a rival bought out in each trade; children of three ages over a year and a half; an identity's business sold; Undo; the Advisor's lines.
- **Not tried:** phone width, Firefox, a real AI.

## Players see
![The market as The Emperor](images/emperor-buys.jpg)
![Starting a business as him](images/emperor-starts.jpg)
![A child at home](images/child-home.jpg)
![New locations apart](images/new-locations.jpg)

New strings for `catalog-en.json`, as the test names them:

- `"Of it, on opening new locations"`, `"paid out"`, `"{{name}}: new locations"`, `"Without the new locations it made {{fmt}}."`
- `"Starting capital, from your own account"`, `"Who starts it"`, `"You, as yourself"`, `"You pay, and it's yours."`, `"{{name}}, who you are now"`, `"He pays, and it's his. He has {{fmt}}."`, `"{{name}}, in his own name"`
- `"Only the starting cash you enter moves from his account. The company pays its own costs from then on."`, `"In his own name it pays into and out of his account. Nothing moves now."`, `"The {{fmt}} he has isn't enough to get it there."`, `"Start it with your own money"`
- `"You buy it yourself"`, `"You are him now, so he pays and it's his."`, `"Pay with your own money"`, `"Paid from your own bank, and yours, not his"`, `"{{name}} has"`, `"Each comes with its people and its customers, and its manager stays.{{value}}{{value2}}"`
- `"in the bank and"`, `"in cash. You are him now, so what you send and buy is paid by him."`
- `"Change the name"`, `"{{mother}}'s child"`, `"{{mother}}'s child · {{day}}"`, `"marketing {{fmt}} a week ("`

For `notes.js`:

- "Buy a firm or start a business as The Emperor and his bank pays, and it's his. Short of money? Pay with your own instead."
- "What a business spends on new locations has a line of its own, so you can see how it's really doing."
- "A business that's full is no longer called shrinking."
- "You can change your baby's name in the first year."
- "Your Fortune says since when it went up or down after a long skip."

## Open
- Nothing for the owner.
- A child born by the story to a player who was under 18 then is counted under Children and shows no card. That is the age check, and it stays.
