# What people want: gameplay plan

**22 December 2026 · Claude C · a plan only, nothing is built.** Building starts when the owner says "begin".

Everyone who matters in your life gets one thing they are after, saved on their card. Time skips move it along, and you can back it, bargain over it, block it or ignore it.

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
   - **Bargain.** You help, and she owes you a favour, which goes on her card.
   - **Block her.** She loses, and may find out it was you.
   - **Ignore her.** She wins or loses by herself, and nothing bad comes to you.
5. It ends for good. Her job and how she feels about you change, and later she wants something new.

**Marcus, who runs one of your companies.** He wants to open an office in Berlin. He is your own man, so he brings it to you first. Say yes and he gets on with it. Say no and he may sulk, but he does not do it behind your back.

**Dominic, a rival who dislikes you.** He wants to hire your best engineer away. In a skip he makes her an offer, and she tells you about it. Now two people's wants pull against each other, and you decide how it goes.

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
- **Has none:** people you have not met, the dead, and anyone marked "Nothing of their own", like JAX.
- **One each.** A new one only comes after the last is over.
- **It is their own.** It is never about you unless your story made it so.

### How it moves

- **Two or three people move in a month**, and about one in a week. The rest carry on quietly.
- **At most one person a month asks you for help**, so your phone does not fill up with favours.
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

## What you see and what you can say

A person's page gets two new lines, and everything else is done by talking to your Advisor or writing an Action. There is no new screen, no bar and no score.

| Line on the card | Example |
| --- | --- |
| Wants | To be picked as a candidate for Parliament |
| So far | On the shortlist, against a man with rich backers |
| Small note, until they tell you | You've worked this out. She hasn't said it. |

The small note matters in conversation: until someone tells you, they do not know that you know.

**Things you can say**

- "What does Imogen want?" or "Who needs something from me?"
- "Give Imogen £20,000 for her campaign." The money leaves your account as any payment does.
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
| Business | A director with a card can want something for the company or for themselves. Company figures still come from the business system. |
| Texts and calls | A person talks with their want in mind, and keeps quiet about it if they haven't told you. |
| Money | Nothing is paid unless you say so. |
| "Their ambition" box | Becomes the same thing as Wants, so there is one answer and not two. |

## What it sends the AI

At its fullest it adds about 2,000 characters to a skip and 1,300 to an Advisor message, with no extra requests.

| People with a want | Added to a skip | Added to an Advisor message |
| --- | --- | --- |
| None yet | 1,050 | 360 |
| 4 | 1,520 | 830 |
| 8 (the most it is ever told) | 1,990 | 1,300 |

These were counted from the draft wording below on 22 December 2026. A skip is about 133,000 characters today and an Advisor message about 187,000, so the most is 1.5% and 0.7%. A long skip is sent in parts, and each part carries it. A text or chat with one person grows by about 280.

With more than eight people, it is told the ones you have seen or dealt with most recently. The others keep their want on their card and wait their turn.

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
- An Action about that person still happens exactly as written.
- Another player in a shared game never sees the host's people's wants.

## What could go wrong

| Risk | What the plan does about it |
| --- | --- |
| The AI writes dull wants, like "to make a difference" | It is asked for one plain thing they would really be after. You can change any want by saying so. |
| The AI moves someone but forgets to update the card | The card stays as it was and the next skip tries again. Nothing breaks. |
| One of your own people goes behind your back anyway | The AI is told not to, but the game can't catch it for certain without judging the story's words. |
| Too many people asking you for things | One person a month at most, and storylines you let go stay gone. |
| It feels like a second storylines page | Wants stay on people's cards only. |
| 6.6's own rules already say people chase ambitions | Leave 6.6 alone now, and note the overlap for 6.7 under B-32. |

It can't be tried with the real AI while it is being built, so whether the wants feel right only shows in a proper game.

## Left out on purpose

- Progress bars, loyalty scores, deadlines and penalties
- Named rival companies, which is its own idea for later
- Wants for countries, governments or people you have not met

## Still for the owner to decide

| Question | Suggestion |
| --- | --- |
| Is the extra text to the AI all right? | Yes, up to about 2,000 characters a skip |
| Build it before or after the proper game? | After, because that game shows how storylines really play |
| Is one person a month asking for help the right amount? | Yes to start with, as it is one number to change |
| Should every company director get a want? | Only those with a card. The Advisor already makes a card for anyone hired in the story. |

## For the builders and reviewers

### Where it goes in the code

| File | Change |
| --- | --- |
| `src/runtime/circle.js` | Card fields `wants`, `soFar`, `told` and `noWants`; the `circle update` / `[CIRCLE]` keys that change them; what `skipCircleBlock`, `advisorCircleBlock` and `speakerCircleBlock` say |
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
| Two or three a month, one asking | The number is worked out from the skip's length and told to the AI. It is asked for, not enforced. |
| His own people come to him first | Told to the AI. Not enforced: that would mean judging the story's words. |
| Eight told at most | Sorted by `lastSeen` and the latest deed |
| Nothing by keywords | The AI writes named fields, the game reads them |
| The skip's answer format | Unchanged: `characterUpdates` already carries these lines |

### Draft wording, as counted

Told to a skip, after the cards:

> WHAT PEOPLE WANT: anyone above with "wants" is after it for themselves, by the means their own life gives them. About 3 of them take a step this period, those with most reason to; the rest carry on and need no event. A step may gain ground, lose it, or (one person at most) bring them to him for help. It never waits for him, and leaving it brings him no harm. Those who work for him or are close to him bring him anything that touches him first; only someone cold or hostile to him works against him. His Actions and the orders he gave come before it. It gives a reason to the events you would write anyway, never more events. When an event moves one, write: circle update | name: \<name\> | so far: \<how it stands now, one line\>. When it is over for good: ended: \<got it or gave up\> | so far: \<what changed for them\>. When they tell him of it: told: yes.
>
> NO WANT YET: \<at most two names\>. Give each one with a line: wants: \<one plain thing they would really be after, from what their card says; never him, unless the story made it so\>.

Added to the Advisor's card fields:

> wants: the one thing they are after for themselves, from their card and the story, never him unless the story made it so. so far: how it stands. ended: got it or gave up. told: yes once he has heard it from them or from anyone. wants: none, when he says they are to have none. Write these when this chat shows it or he says it, for anyone he has talked to.

### Questions a reviewer could press on

1. Is a want on the card the right home, or should it be a kind of storyline?
2. Does "one person a month asks" need the engine to hold it, or is telling the AI enough?
3. Company directors sit in the business records, not on cards. Is "only those with a card" good enough?
4. Does it repeat what 6.6's rule 1.6 (Life Around Him) says, and what could 6.7 then drop?
5. Is there a leaner version that gives most of the effect?
