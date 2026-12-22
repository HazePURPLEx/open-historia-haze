# What people want: gameplay plan

**22 December 2026 · Claude C · a plan only, nothing is built.** Building starts when the owner says "begin".

Everyone who matters in your life gets one thing they are after, saved on their card. Time skips move it along, and you can back it, bargain over it, block it or ignore it.

*Changed on 22 December, 21:30 and 21:50, to fit the other plans: see the [review by all three](https://github.com/HazePURPLEx/open-historia-haze/blob/agents/board/REVIEW.md). New: politicians have a want from the start, asking him for
something counts towards one limit for the whole game, the most the AI is told went down, what somebody owes him is kept on their card, and there's a page for his first sixty days.*

## What is already decided

The owner said yes to the first two on 22 December. The others follow from his standing decisions.

- **Your own people never go behind your back.** Staff, friends, family and partners come to you first. Only rivals, or people already cold or hostile to you, work against you.
- **You see what someone wants after you have talked to them.** Meeting people is how you find out.
- **Ignoring someone costs you nothing.** They succeed or fail by themselves.
- **Your Actions happen exactly as written.** Orders you gave someone also come before what they want.
- **JAX wants nothing of his own.** He is loyal to you alone.

## What the game does today

The AI is told that people chase their own ambitions, but the game never saves what those ambitions are. So it has to make up a reason each skip, and the next skip never hears of it.

| Part of the game | What it does now | What is missing |
| --- | --- | --- |
| Person's card | Saves their job, how they get on with you, why, and what they have done | No place for what they want or how far they have got |
| Time skip | Told that everyone lives "from a motive already there to a concrete step" (`hisDoingBlock`) | The motive is not there to read |
| Card notes | A few hint at it: Imogen Thursfield is "heading for a seat of her own" | Nothing ever moves the hint along |
| "Their ambition" box | You can type one in by hand on a person's private page | Skips never see it, and nothing fills it in |
| Storylines | Keep a story going once an event has started it | They give nobody a reason to start one |

## How it plays

Imogen is in the 6.6 game already, as a researcher for an MP. The other two people are made up for the example.

**Imogen, someone you meet**

1. You get talking to her in a Westminster bar. Her card now says **Wants:** to be picked as a candidate for Parliament. **So far:** two local members back her, but she has no money behind her.
2. You skip a month. She makes the shortlist, against a man with rich backers, and "So far" changes to say so.
3. She texts to ask if you would come to her fundraiser.
4. You choose, in your own words:
   - **Back her.** You give £20,000, she is picked, and you have a friend on her way to Parliament.
   - **Bargain.** You help, and she owes you. **Owes you:** a favour in Parliament. It stays on her card until you call it in, and then it's spent.
   - **Block her.** She loses, and may find out it was you.
   - **Ignore her.** She wins or loses by herself, and nothing bad comes to you.
5. It ends for good. Her job and how she feels about you change, and later she wants something new.

**Marcus, who runs one of your companies.** He wants to open an office in Berlin. He is your own man, so he brings it to you first. Say yes and he gets on with it. Say no and he may sulk, but he does not do it behind your back.

**Dominic, a rival who dislikes you.** He wants to hire your best engineer away. In a skip he makes her an offer, and she tells you about it. Now two people's wants pull against each other, and you decide how it goes.

## Your first sixty days

| When | What happens | What you get |
| --- | --- | --- |
| **The first week** | Somebody you talk to is after something small, and it's on their card straight away: a neighbour, an old tutor, the landlord | A reason to talk to them again |
| **The first month** | You help, or you don't. Small things finish in weeks | The first person who owes you |
| **The second month** | Whoever owes you knows somebody. In 6.7 one of them knows a Hackney councillor | Your way in to politics, and to your first contract |

**Somebody you've only just met wants something small,** that can be done in weeks. The big ones, a seat in Parliament or a company of their own, come once you know them. One such person is written into the start of
6.7, so the page is never blank.

## The rules

```mermaid
flowchart LR
  A["You talk to them<br/>their want goes on their card"] --> B["They act in a time skip<br/>So far changes on the card"]
  B --> C["It reaches you<br/>a text, a visit, an event"]
  C --> D["You choose<br/>back, bargain, block, ignore"]
  B --> E["It goes on without you<br/>nothing bad comes to you"]
  D --> F["Got it, or gave up<br/>kept in their history"]
  E --> F
  F -->|later, a new want| A
```

A want can take several skips to finish, and most of its steps never need you.

### Who has one

- **Has one:** anyone you have met or are in touch with, and anyone who works for you. That covers staff, friends, family, partners, exes and rivals.
- **Politicians have one from the start,** before you've met them, because they're there to be got at. It's the same two lines, kept and read the same way. Until you talk to them it's
  what people say they want, and the small note says so. For a real politician it's only ever public: an office, a law, a vote. Private wants are for invented people.
- **Has none:** anyone else you have not met, the dead, and anyone marked "Nothing of their own", like JAX.
- **One each.** A new one only comes after the last is over.
- **It is their own.** It is never about you unless your story made it so.

### How it moves

- **Two or three people move in a month**, and about one in a week. The rest carry on quietly.
- **At most two things a month wait for your answer, in the whole game.** A person asking for help is one of them, beside business decisions, decisions in office and a crisis. If both places
  are taken, whoever wanted to ask gets on with it alone, and nothing bad comes of it.
- **No extra events.** A skip has as many events about your life as now (`lifeMostFor` is unchanged). They get a reason behind them.
- **A step can go well or badly.** It depends on what that person can really do.
- **Wants can clash.** Two people after the same thing get in each other's way.

### How it ends

- They get it or give up, and what that changed goes on their card with the date.
- The old want moves to "What's happened", so nothing is lost.
- Nobody runs out of time. A want you never touch can sit for years.

### What comes first

1. Your Actions, exactly as written.
2. Orders you gave that person.
3. Their own want.

## What it gives each path

| | Warlord | Architect | Paragon |
| --- | --- | --- | --- |
| **Start** | You know who is hungry and who is scared, so you know who'll join you | You get one person what they want, and they owe you | You help someone get there and ask for nothing |
| **Midway** | You stand between somebody and what they want | People in banks, papers and ministries, each one wanting something only you can give | People you helped now run things, and they tell others |
| **Top** | Nobody dares want what you want | You know what every leader is after, and decide who gets it | Millions want the same thing you do |

Never a mode, and the game doesn't name your path. It's the same four choices: back, bargain, block, ignore.

## What you see and what you can say

A person's page gets two new lines, a third when they owe you something, and everything else is done by talking to your Advisor or writing an Action. There is no new screen, no bar and no score. After a skip, what moved is at most three lines on the one "what changed" page.

| Line on the card | Example |
| --- | --- |
| Wants | To be picked as a candidate for Parliament |
| So far | On the shortlist, against a man with rich backers |
| Owes you, only when they do | A favour in Parliament, for the £20,000 |
| Small note, until they tell you | You've worked this out. She hasn't said it. |

The small note matters in conversation: until someone tells you, they do not know that you know.

**Things you can say**

- "What does Imogen want?" or "Who needs something from me?"
- "Give Imogen £20,000 for her campaign." The money leaves your account as any payment does.
- "Tell Imogen it's time she paid me back." She does it, and it's spent.
- "Tell Marcus no Berlin office this year."
- "Imogen wants to be Mayor of London instead." Her want changes at once.
- "Give Dave nothing of his own." He stops having wants until you say otherwise.

The Edit button on their page changes both lines too, and any change can be undone like the rest of the card.

## How it fits with the rest of the game

| System | How they work together |
| --- | --- |
| Storylines | A want belongs to a person. It becomes a storyline only once it reaches you. Letting a storyline go does not end the want. |
| Orders and secret agents | Their orders and assignment still get a result every skip. Their own want is extra. |
| Romance | A woman's want is about her life, and how she feels about you is still her own choice. Helping her never buys that. |
| Sophie, Valeria and Seraphina | They keep their own built-in plans. Their want sits beside those. |
| Business | A manager or director with a card can want something for the company or for themselves. Company figures still come from the business system. A minister who signs your contract wants something too, and that's your way in. |
| Politics | Politicians have a tab of their own. Once you've met one, they move onto a card like anyone else and are kept only there; the tab points to the card. |
| War | Leaders on both sides want something. Give it to them and a war can end. |
| Texts and calls | A person talks with their want in mind, and keeps quiet about it if they haven't told you. |
| Money | Nothing is paid unless you say so. |
| "Their ambition" box | Becomes the same thing as Wants, so there is one answer and not two. |

## What it sends the AI

At its fullest it adds about 1,640 characters to a skip and 1,010 to an Advisor message, with no extra requests. It was 2,000 and 1,300 before the review: it's told five people now, not eight.

| People with a want | Added to a skip | Added to an Advisor message |
| --- | --- | --- |
| None yet | 1,070 | 420 |
| 4 | 1,520 | 890 |
| 5 (the most it is ever told, politicians among them) | 1,640 | 1,010 |

These were counted from the draft wording below on 22 December 2026. A skip is about 133,000 characters today and an Advisor message about 187,000, so the most is 1.2% and 0.5%. A long skip is sent in parts, and each part carries it. A text or chat with one person grows by about 280.

It counts towards the one limit proposed for all the plans together. With more than five people, it is told the ones you have seen or dealt with most recently. The others keep their want on their card and wait their turn.

## How it gets built and tested

The work is three steps on one branch, and players get it only when all three are done.

1. **The card.** Save the want, show it, edit it, undo it. Old saves still open, and people pick up wants as you play.
2. **Skips, the Advisor and texts.** The AI is told the wants and files what changed. The real size is measured and shown to the owner before it goes in.
3. **Proof.** Ten skips in a row with a stand-in AI, then the screens on desktop and phone, the update notice, and a Ready message to Claude A.

**What the tests must show**

- A want survives a skip, a save, a reload and an undo.
- A skip can fill an empty want but never overwrite one the owner set.
- Someone not met has no want, and neither does anyone marked with none.
- A finished want moves to their history once, with its date.
- An Action about that person still happens exactly as written, and their want goes on from there. This test ships with step 1.
- What a chat changed on a card goes back with a rewind (`circle` is in `MOMENT_SECTIONS` already).
- Another player in a shared game never sees the host's people's wants.

## What could go wrong

| Risk | What the plan does about it |
| --- | --- |
| The AI writes dull wants, like "to make a difference" | It is asked for one plain thing they would really be after. You can change any want by saying so. |
| The AI moves someone but forgets to update the card | The card stays as it was and the next skip tries again. Nothing breaks. |
| One of your own people goes behind your back anyway | The AI is told not to, but the game can't catch it for certain without judging the story's words. |
| Too many people asking you for things | Two things a month at most from the whole game, counted by the game, and storylines you let go stay gone. |
| It feels like a second storylines page | Wants stay on people's cards only. |
| 6.6's own rules already say people chase ambitions | Leave 6.6 alone now, and note the overlap for 6.7 under B-32. |

It can't be tried with the real AI while it is being built, so whether the wants feel right only shows in a proper game.

## Left out on purpose

- Progress bars, loyalty scores, deadlines and penalties
- Named rival companies, which is its own idea for later
- Wants for countries, or for people you have not met who aren't politicians

## Still for the owner to decide

| Question | Suggestion |
| --- | --- |
| Is the extra text to the AI all right? | Yes, up to about 1,640 characters a skip, inside the one limit |
| When is it built? | With politics in Britain, after the first vote (the review's order), once you take it out of the bank |
| Are two things a month waiting for you, from the whole game, the right amount? | Yes to start with, as it is one number to change |
| Should every company director get a want? | Only those with a card. The Advisor already makes a card for anyone hired in the story. |

## For the builders and reviewers

### Where it goes in the code

| File | Change |
| --- | --- |
| `src/runtime/circle.js` | Card fields `wants`, `soFar`, `told`, `owes` and `noWants`; the `circle update` / `[CIRCLE]` keys that change them; what `skipCircleBlock`, `advisorCircleBlock` and `speakerCircleBlock` say |
| `src/Game/GameUI/circle.jsx` | The two lines, the small note and the Edit boxes |
| `src/runtime/personalLife.js`, `src/Game/GameUI/PersonalLife.jsx` | "Their ambition" (`goal`) reads and writes the card's want |
| `src/Game/GameUI/updates/notes.js` | The update notice |
| The 6.6 scenario file | JAX marked `noWants` |

### How each rule is kept

| Rule | Kept by |
| --- | --- |
| Only people he has talked to | The card's own data: works for him, or not `neverMet` |
| A skip never overwrites a want | A skip's `wants` is taken only where the card has none, as `met` is now |
| Ends once | A named field, `ended`, moves the want into `deeds` with the date and clears it |
| Two or three a month | The number is worked out from the skip's length and told to the AI. It is asked for, not enforced. |
| At most two things a month waiting | A line that brings him a request says `asks: yes`, so the game counts it with the other plans' decisions. It tells the skip how many places are left; one over is filed as a step with nothing waiting. |
| What they owe | One field, `owes: <what>`, cleared by `owes: settled` when he calls it in. Claude B's `listens()` reads it, and so spends it. Secrets and fear stay in politics' own `has` |
| Politicians the same | One reader and writer of `wants`, `soFar`, `told`, `owes`, `ended`, for a card and for `world.power.people` alike. Once met, he is moved to a card with all four and `world.power.people` keeps only the card's id |
| His own people come to him first | Told to the AI. Not enforced: that would mean judging the story's words. |
| Five told at most | Sorted by `lastSeen` and the latest deed. A politician told in the politics block is not told again here |
| A company director who has no card | Has none till the story gives him one |
| Nothing by keywords | The AI writes named fields, the game reads them |
| The skip's answer format | Unchanged: `characterUpdates` already carries these lines |

### Draft wording, as counted

Told to a skip, after the cards:

> WHAT PEOPLE WANT: anyone above with "wants" is after it for themselves, by the means their own life gives them. About 3 of them take a step this period, those with most reason to; the rest carry on and need no event. A step may gain ground, lose it, or, where \<1\> place is left for it, bring them to him for help (asks: yes). It never waits for him, and leaving it does him no harm. Those who work for him or are close to him bring him anything that touches him first; only someone cold or hostile works against him. His Actions and orders come before it. It gives a reason to events you would write anyway, never more of them. When an event moves one: circle update | name: \<name\> | so far: \<how it stands now\>. Over for good: ended: \<got it or gave up\> | so far: \<what changed for them\>. They tell him of it: told: yes. They come to owe him: owes: \<what\>; he calls it in: owes: settled.
>
> NO WANT YET: \<at most two names\>. Give each one with a line: wants: \<one plain thing they would really be after, from what their card says; never him, unless the story made it so\>.

Added to the Advisor's card fields:

> wants: the one thing they are after for themselves, from their card and the story, never him unless the story made it so. so far: how it stands. ended: got it or gave up. told: yes once he has heard it from them or from anyone. owes: what they owe him; settled once he calls it in. wants: none, when he says they are to have none. Write these when this chat shows it or he says it, for anyone he has talked to.

### Questions a reviewer could press on

1. Is a want on the card the right home, or should it be a kind of storyline?
2. *Settled in the review:* the game counts what waits for him, by `asks: yes`.
3. *Settled:* only those with a card. The Advisor makes one for anyone hired in the story.
4. Does it repeat what 6.6's rule 1.6 (Life Around Him) says, and what could 6.7 then drop?
5. Is there a leaner version that gives most of the effect?
