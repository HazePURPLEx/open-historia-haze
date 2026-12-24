# Rostra, looked at again

*"SEE IF rostra requires any changes" (HazePURPLEx, 24 December). Done that night by A-5 for Claude A, on `feature/business-and-rostra`. Not yet
looked at in the running game.*

It did, in one place above all: Rostra was made before he could hold an office, before votes could go another way, and before he could own sixty
companies. It didn't know.

## What was wrong, and is put right

| What happened | Now |
|---|---|
| **He was Prime Minister, and Rostra had him as "one private person" with 480 followers whom strangers had never heard of.** Hardly anybody was asked to answer him | His account has his office, and so do his posts. His followers grow towards a Prime Minister's (about 900,000), a tenth of the way a week. Everybody has heard of him, and people he has never met can follow him. A seat in Parliament, a council or a party counts too, for less |
| An office he holds under another name | Is that man's account's, and nothing links the two |
| **His own followers were lost at the forty-first account.** Only the newest forty were kept, and his own is the oldest: 2 million, and he began again from his fame | 160 are kept, and his own always |
| **People went on posting as what they no longer were.** The request wasn't told who leads now | It is told who leads where that has changed in this game, and a post by somebody who has lost it is a former one's, whatever the AI wrote. So is their page, Explore and a private message to them. An old post keeps what they were that day |
| A company of his abroad had an account of its own, one for each country | It speaks on its parent's, unless he or somebody he pays has posted from its own |
| Those who post about his companies knew only how many follow them | They know how each is doing: how many customers, whether it is losing them, whether it can't pay its bills |

## How it works

`rostraNow.js`: who somebody is comes from the country's own record (`leadersChanged.js`), by name, never from the words of a post. Whoever stops
leading a country is noted as it happens, in `rostra.left`. The Queen and ministers are left alone: the record says only who leads.

## What needed no change

Votes that were counted, his wars and what he does in public reach it already, as the period's public events. The Search tab reads who is in
office from the record. Polls, private messages, stories, looks and the social media managers are sound.

## The AI is sent less

The request after a skip, in characters, on the 6.7 scenario:

| | Before | Now |
|---|---|---|
| Nobody yet, nothing posted | 4,152 | 4,034 |
| One post | 5,037 | 4,919 |
| Twelve companies | 6,043 | 5,754 |
| Prime Minister | 5,037 | 4,825 |
| Unknown, five countries with new leaders | 5,037 | 5,005 |
| What the skip itself is told of his posts | 423 | 380, or 422 as Prime Minister |

A private message he writes while he holds an office says so, about 36 more, with one fewer of their old posts sent. No new calls.

## Money and saves

No money. Old saves open as they were: his kept followers stay, and only grow. Who lost office before this isn't known, so that starts now.

## His to decide

- **Should winning an office raise his Public profile?** Rostra treats a Prime Minister as known to all; the stat itself stays where it was.
- The prompt still opens "The player leads Rowan Marsh", which is a country game's sentence. The lines after it put it right.

## Checks

7 tests of their own (`rostraNow.test.js`, `GameUI/rostraPages.test.js`), and the 396 in the 30 files that touch Rostra or who leads a country.
**Not done:** the full suite, a build, a browser or phone, pictures, the real AI. Whether real posts read better is for him to see.
