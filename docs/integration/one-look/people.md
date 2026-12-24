# People, built

`feature/one-look-people`, from `feature/one-window` `0ada335a`. "One look for every screen", step 4, the first screen. Left in each picture is
what he said yes to, right is the game, with made-up people. 1366 by 850 and 390 by 780.

![The circle](people-1-circle.jpg)
![Somebody's page](people-2-a-person.jpg)
![People you know](people-3-you-know.jpg)
![Haven't met](people-4-havent-met.jpg)
![Somebody he hasn't met](people-5-somebody-new.jpg)
![On a phone](people-6-on-a-phone.jpg)

## What it is
- **People** takes the place of Inner Circle and Household. Everything either had is on it: Your circle, People you know, Haven't met, Home and
  family, Your followers, Memories, The log, The bedroom (as it was), Settings. On a phone too, where neither was.
- **One page each**: what they want, how they feel, what is between you, what has happened, what they lead to. Gold names lead there, Back comes back.
- **How they look** (his word, 24 Dec 00:42: keep "appreance and attraciivness indicator"): the number on every card of somebody rated, its word
  beside it on their page, and their appearance right under the name.
- **Haven't met** is read from what the game keeps already. **Somebody new, who fits this** asks his AI, one request a press.

- **A child on the way** (`feature/expecting`, joined in): on her page under Children with you, and for all of them under Home and family, in the
  same look. Looked at at both sizes.

## Different from the pictures, and why
- The bar still has its old buttons. The six with names under them come when all six screens exist.
- The menu has more pages than the drawing: the Household's own, so that nothing is lost.
- Who is in power is said by the game's records, so nobody is under "In power" by their job's name alone.

## What he should know
- **Sent to the AI:** a skip and an Advisor message are letter for letter what the trunk sends (`scripts/prompt-size.mjs`). Somebody new is a
  request of its own, about 2,000 characters, only when he presses it, and it is never asked twice for one press.
- **One new thing in a save:** `foundPeople`, only once he has found somebody. An old save opens as it was; nothing already in it changes.
- **Real people** he finds, and real politicians, have no scenes: only their public life is in the game.

## Tried
- B2 tried to break it and found 16 faults. Put right: his writing was thrown away when an answer landed; two requests for a bad answer; a
  newspaper and "her husband" listed as people; a lover with a card not shown as one; himself, a child or an enemy "found"; it worked during a
  time skip; no search on the long lists; missing people not marked; one person listed twice for an accent; Escape losing an edit. Left: no Back
  from Character or the Week Planner, which come onto the window next.
- She compared the save after every change, old screens against new: the same records. Power's pictures match dot for dot but one, put right since.
- With a stand-in AI in the running game: an answer landing while he writes on another page leaves his writing alone, and waits under Somebody new;
  a child is refused with no second request; himself is refused; an enemy opens their page.
- 2,894 tests of what this touches: all pass but one that fails on `feature/one-window` too, for six keys of the world this doesn't add
  (`projection.test.js`). Not the full suite, not the build.
- **Not tried:** his save, his machine, his real AI (a stand-in answered), a shared game.
