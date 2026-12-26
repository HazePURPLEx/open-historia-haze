# What she did this month, and one thing at once a month

**26 December 2026 · Claude G · `game/eight-yeses`.** Claude C's design asked for these; the owner said yes to them on 26 December 2026. **The figures below are Claude G's, not the owner's:** each is one line in `onceAMonth.js` or `fourDoors.js`.

## For the owner
- **This month.** On her card, under what she does for you: what her open door did in the last 30 days, by the game's own sums ("Lamplight sold 30% more"), or that there was nothing for it to do ("Nobody came for you there"). Nothing of it is kept, and your AI isn't told.
- **One thing at once.** Six doors have a button. She says yes, and it happens that day. Then not again for 30 days. Nothing of it ever happens unless you press it, and Undo takes it back.
- **Her army discount** is on every unit of yours, made or kept.
- **All Europe yours:** no member arrests you, puts sanctions on you, or comes to another's help against you.

![Her card: asked, done, another door, and the army](once-a-month.webp)
![The line on Europe](europe-his.webp)

## What she does, by how high she is

| Door | Local | Regional | National | The world |
|---|---|---|---|---|
| **Money:** a loan, back over three years with 10% on top | £10,000 | £50,000 | £250,000 | £1,000,000 |
| **Business:** a contract for one of his where her word counts, six months | 5% of its takings a month, £500 at least | 10%, £2,000 | 15%, £8,000 | 20%, £30,000 |
| **Media:** a piece out that day, and it goes well | local paper | local website | national | the world's |
| **Politics:** a push for a side he picks, in a vote she reaches | small | medium | large | huge |
| **Crime:** of a drug he picks, among his things, hidden | 20 | 60 | 200 | 600 |
| **Police:** what is against him in her country is gone, or he is let out | yes | yes | yes | in every country |

**Army:** 10, 20, 30 and 30% off, by the highest of his army women, wherever they are; half as much again with a second.

## Where it is
- `runtime/onceAMonth.js`: `canAsk`, `askHer`, `AGAIN`. What she did last is `favour: { date, what }` on her record.
- `runtime/webMonth.js`: `thisMonth`.
- `runtime/fourDoors.js` `armyCheaper`; `runtime/units.js` `keepPart`.
- `GameUI/web/WebWoman.jsx`: `Month`, `Ask`.
- Tests: `onceAMonth.test.js`.

## What his AI is sent
Nothing for the month or the button. One line of 123 characters while all Europe is his, and none while it isn't.
