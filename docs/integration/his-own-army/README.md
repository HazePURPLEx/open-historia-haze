# An army of his own

Branch `feature/army-of-his-own`, with the trunk `1a6efc70` in it. Claude C, 23 December 2026. The last of the
[war plan](https://github.com/HazePURPLEx/open-historia-haze/blob/plan/rise-to-power/docs/integration/war-rework/plan.md): "Send it to help a
side, or make it a side of its own ... a country it takes is yours, grip 100."

## What he sees

**Your own army,** at the top of Wars in Power: his robots and guards, and **Send it into a country**. He picks the country, who goes and what
it's called, and is told the odds first: what his are worth, what the country is worth at home, and who would come to its help.

![Before he sends it](send.webp)

**Its war is like any other,** with his army as one side. He can tell it to attack, hold, go home or ask for peace, and send more.

![Its war](its-war.webp)

**He can watch it on the map,** landing and all. It comes ashore on that country's own coast, or over its border if it
has none (`front.js`): an army with no land anywhere had no line to start from, and nobody saw it until it had taken a place.

![The Vanguard takes Tripoli](watching.webp)

**What it takes, it holds.** Its name goes on the map, and a country it takes does what he says: his standing there is "In charge".

![Kuwait, held](taken.webp)

![In charge in Kuwait](in-charge.webp)

![On a phone](phone.webp)

![Its notice](notice.webp)

He can press it, say it to his Advisor (`[ARMY] do: march | country | name | as`), or write it as an Action, which does it from the day he gives.

## How it works

| | |
|---|---|
| **What it's made of** | The robots and guards he has sent there, and nothing else: counted from his own records, in one place at a time, as when he helps a side. Recruits are the guards of a security firm, who are paid already |
| **Where it goes in** | Anywhere. It has no land to march from |
| **How it's weighed** | By the same sum as everybody's. A country attacked at home counts for half as much again, and its allies come |
| **Wear** | It takes turns, as an army does, so it lasts twice as long as a few sent to help. It comes home before it breaks, and none is lost |
| **What it holds** | Written where every occupation is: held by his army, and still lawfully the country's. So the map, the film, damage and "What changed" all read it with no change, and no false country is made |
| **A country that's his** | Nine tenths of its land, or a quarter of it where the country gave up. Then his say there is 100, and its own army does as he says |
| **When it ends** | The country has no land left, gives up or asks for peace; or he brings his home, and what it held goes back |
| **Nuclear weapons** | An order or an Action takes it into a country that has them (till 25 December only an Action did) |

## Checked

11 tests of its own and one on the map; 2,006 in the 170 files that touch it all pass. Eleven wars of his on the real map with the real armies, each cut five ways:
the same every time. 3,000 guards take Luxembourg in 17 days if nobody helps it, and are thrown out in four with NATO. 500 take nothing. Three
whole skips with a stand-in AI: his Action founded the firm, sent it into Bhutan, and the story was told how it went.

**AI:** nothing with nobody to send. With guards or robots at home the Advisor 170 characters more, and a skip with an Action 173. With his army
at war, up to what he agreed: 1,770 to the Advisor, 1,990 to a skip. **No request more.** **Money:** nothing. **Saves:** `own` on a war, and one more kind
of order in `warOrders`.

## Unsure

- **Nobody at home minds.** Britain says nothing when his army takes Kuwait: that is the story's to tell, or for "taking a country".
- **What a country he holds gives him** is his say there and its army. He isn't its leader, so it has no "Spend money here" of its own. No money comes of it.
- **A guard counts for 1.5 soldiers and a robot for 10 or more** (Claude A's figures). 9,000 guards beat Libya, which has no real army in 2016.

**25 December, his word on rules of ours:** an order may send his army into a country with nuclear weapons now, just as an Action does. A takeover there is still no war: his robots hold the streets.
