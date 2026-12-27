# Bug fixing, group 1: Power and Europe

**2026-12-27 · Claude (game helper) · `fix/power-europe`.** Built on `try/editor` `3b96c3715`. B-186 and B-196.

## For the owner
Power now counts your own people who hold office. A woman of yours in the Senate, in a parliament, near the top in China or leading a country shows under "Your people in power", and the Chancellor who is yours is marked "Yours" among Germany's politicians. Britain now leaves the European Union on 31 January 2020 if Leave won the vote in your game.

## What changed
- **Who counts** (`src/runtime/inPower/known.js`, `hisInOffice`): anybody who works for him, or is a woman of his web and his, and holds an office on the country's record, a seat, a place near the top or the lead of a party. Each once, by their highest post.
- **What a post is worth** goes by the weights the written politicians already had: whoever leads the country 5, head of government besides 4, near the top 4, senator 3, party leader 3, "runs something" 3, a seat in any other house 2, head of state 2, "on the inside" 2, a council 1. In grip that is 20, 13, 9, 6 and 4 of the 30.
- **An open door counts for nothing held,** as decided. "What you hold over them" is as it was.
- **The bottom step's wording** (`grip.js`): with people inside and no name there it reads "Well connected in the United States. You have somebody on the inside. The rest of the country hardly knows you.", where it said "Nobody yet". Points and steps are the same. Only the Power screen reads it; the AI is never told it.
- **The Power screen** (`power/model.js`) marks such a person as his in Politicians.
- **The map's gold edge** (`gripsWorth`) shows those countries too.
- **Britain** (`src/runtime/theUnion.js`, `unionDay`, a step in `countryDays.js`): on any day of a skip from 31 January 2020, if the kept result of the vote is Leave and Britain is still a member, it leaves, dated 31 January 2020. A record of its joining or being let back in after the vote stops that. No event and no news is written.

## Tests
- 391 tests near the change passed. After the last small changes (the wording, and a note left out), those that touch them were run again and passed. The new wording was not looked at in the built game.
- New tests: women in both US houses (15 of 30), a Chancellor of Germany (20, once, also if she sits in the Bundestag), one near the top in China, one who isn't his any more; one long skip against four short ones, an old save already in 2022, Remain, no vote, and Britain let back in before and after the day.
- Played in the built game with a pretend AI: both on Power, and a month's skip from 20 January 2020 (Britain out, 27 members). The short skips were tested in code, not played.
- **What the AI is sent:** `scripts/demo/nativeEvents.sh` before and after is the same to the byte. With the three women in the save, the Advisor's army, votes and diplomacy text is also the same. With Britain out, the Advisor's diplomacy text for a British player is 1,322 characters shorter.
- The full suite was not run: that is Alpha's.

## Players see
Screens: `/mnt/project-files/bugs/power-after.png`. The picture is from before the new wording. **New strings, not in the catalog yet, so `i18nCatalog.test.js` fails until they are:** "Well connected" and "You have somebody on the inside. The rest of the country hardly knows you." Notice lines, for Claude F:
- "Power counts your own people who hold office: a senator, a member of parliament or a Chancellor who is yours."
- "Britain leaves the European Union on 31 January 2020 if Leave won the vote."

## Open
- The higher grip counts wherever grip already did: standing for office, and the people inside when he demands a country. From 60 of 100 a country's army does as he says, and then the Advisor is told that country's name in a war, as with any other way of getting there.
- A Chancellor who is his girlfriend but not in his circle does not yet give him Germany's army. It would add her country to what the Advisor is told, so it stays as it was (Claude F, 27 Dec).
- If the story keeps Britain in without writing any record of it, the game can't tell, and Britain leaves on the day. Asking the Advisor to have it join again puts it back.
- A game that starts after June 2016 has no kept result of the vote, so nothing happens in it.
