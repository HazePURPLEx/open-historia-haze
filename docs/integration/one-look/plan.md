# One look for every screen

*His words, 23 December: "feels a bit disconnected now between all the features … we need to redesign some of the other patches to match the same system" (19:30); yes, it's both how they look and that nothing leads to anything else (19:35); "Do you have a job for C for the redesign of all the screens (except the intimacy we can do that later once B is done)" (21:28).*

**Who:** Claude A draws and decides, and joins it into the game. Claude C built steps 1 to 3. **Claude B builds step 4 from 24 December, 01:33, and B2 tries it** (his word: "B is totally free now can you give him the Job of C"); Claude C takes a screen Claude B hasn't claimed when he is back. The scene screen is left alone here.

## For him
1. **One window.** Everything opens in the same place, at the same size, in the look of Power: cards, gold for what is chosen, tabs down the side (along the top on a phone).
2. **Six buttons, not a row of odd ones:** You · People · Business · Power · Science · Plan. The Advisor and the phone keep their own.
3. **Everything leads somewhere.** A person's name opens their page, a company its page, a place the map, an event the event. Back takes you where you were.
4. **Nothing is lost.** Every part of every screen has a place before anything is moved.
5. **The map is home.** A game opens on it, where you left it, and it never zooms out by itself.

| Button | What goes in it |
|---|---|
| **You** | Character: looks, body, powers, stats, things you own, identities, Mirrors, the ledgers |
| **People** | Inner Circle and Household as one: everybody on one list, one page each (what they are to you, how they feel, their record, your nights, what they want) |
| **Business** | Companies, deals, the market, money, what they make |
| **Power** | As it is |
| **Science** | Research, inventions, AIs, robots, projects |
| **Plan** | The week, Actions, what you've promised, what's coming |

## The pictures. He said yes: "thats perfect" (21:36, 23 December)
A page he can press, every link on it working: [page/](page/) (open `index.html` through any small web server). Names and figures are made up.

![People](1-people.png)
![A person](2-a-person.png)
![A company](3-a-company.png)
![On a phone](4-on-a-phone.png)

![People you know](5-people-you-know.png)
![People you haven't met](6-havent-met.png)
![Somebody you haven't met](7-somebody-new.png)

**People has two more pages, his words, 21:36:** "we also need one for "random" people we haven't met, people we know etc".
- **Your circle:** close, in power with you, at work, against you. **People you know:** anybody on his records who is none of those: a neighbour, somebody he met once, an old friend. **Haven't met:** people the world has and he hasn't: near him, in the news, in power, and whom his Talent Eye has noticed, where he has it.
- **Nobody is made up to fill it, and the AI is not asked.** They come from what is kept already: the politicians and who is within reach (`inPower/known.js`), who posts on Rostra, the people named on the records of his companies, deals, laws and events. A list with nobody in it says so.
- **A page of somebody he hasn't met says only what he could know,** and what he doesn't yet as a question mark; it fills in as he meets them. "Meet them" goes on his week or is an Action; what comes of it is the story's.
- **"Somebody new, who fits this": he said yes (21:42, 23 December).** One request to his AI each time he presses it, and none otherwise. He types what he is after ("a chef in Paris"), or nothing. Sent: those words, the date, where he is, and the names already taken; not his records, so it stays small (say how many characters in your Ready message). Back comes one person: name, age (18 or over), job, place, what anybody could know of them, how he could meet them, and what they want, which the page keeps to itself till he has met them. It can be a real person of that time, as the politicians are: his words, 21:44, "dont add it rules like its never a real person adult is fine because there are politians". Somebody the game has already is opened, not made twice. They go in Haven't met, and can be taken out again. Nothing of them is sent with a skip or an Advisor message till he meets them or names them.
- Anybody new is an adult with a known age before anything romantic, as everywhere (`docs/agents/adult-content.md`). Moving somebody from one list to another loses nothing of theirs.

- A page of one thing is the same everywhere: who or what it is with what he can do to it, what it wants or needs, how it stands, and **what it leads to**.
- **Back** says where it goes ("Back to Tom Ashby"). A place closes the window, goes to it on the map and has the same Back.
- On a phone the six are along the bottom, the window fills the rest, and the Advisor and the phone float over the map.

## In this order. Go from one to the next without waiting (steps 1 to 3 are done)
**Steps 1 to 3 change the look of nothing but the two things he asked for.**
1. **B-61 and B-62** ([BUGS.md](https://github.com/HazePURPLEx/open-historia-haze/blob/agents/board/BUGS.md)): a game opens on the new map where he left it, and only "Whole world" goes to the whole world. On a branch of their own, `fix/map-stays`, Ready by itself: he meets these every time he plays.
2. **The list of everything**, `docs/integration/one-look/every-screen.md`: each screen, each part and button in it, what it reads and what it does, how he gets to it now, and which of the six it goes in. Mark what is shown in two places, what he can't get to on a phone, and what nobody could find. C2 walks the built game against it: what is on a screen and not on the list is a find. The Bedroom and the scene screen are listed and left alone.
3. **The parts they all use**, `feature/one-window`: Power's window taken out so any screen can use it (Power itself on it, not a pixel different, pictures side by side), and one kind of link for a person, a company, a place, a law, a vote and an event, with Back. By the records' ids and names as they are kept, never by searching prose for names. No other screen on it yet.
4. **He has said yes, so go on to it:** one screen at a time, each Ready by itself: **People first**, then You, Business, Science, Plan; then the events and What changed; the Advisor and the phone last. B2 checks each against the list.

## What holds
- **A picture he has seen is a promise.** Both sizes, side by side with mine, in each Ready message.
- **The AI is sent nothing more, at all:** 4,986 of the 5,000 are used. These are screens; nothing it reads or files changes. The Advisor's own commands and what they open still work, old names too.
- **Saves:** nothing in them changes. What is remembered of a screen (its tab, the map's place) is kept for each game on his device.
- No gradients, no purple. Reduce motion holds. English words sorted into the catalog. A notice with each step he'd notice.
