# Long test games of 0.0.30: the faults

Played by the Worlds team, branch `worlds/testing`. Nothing is mended here. Newest state: 29 December 2026, 14:26 London.

- **Commit played:** `f547e7197` of `try/editor` (`74c325d17` and Linnea's head). Built with `npx vite build`, in Chromium at 1600 by 900, with the pretend AI, no graphics card.
- **Game A:** a new game of Rise to Power from the start form, 1 January 2016, strength "Full power".
- **Game B:** the same game with an empire of 2041 put in by `long-game.mjs --who=steady` and `make-game.mjs` (14 colonies, 4 stars, 9 fleets), played on from there.
- **How bad:** 1 stops play or loses a save, 2 wrong and a player will notice, 3 small or only looks.

**Nothing of kind 1 so far.**

## Faults, worst first

### 1. A captain loses the fleet without a word when made governor (2)
- **Did (B, 1 January 2042):** on the Earth's card, "Who leads First Fleet?": chose Yara Hansen. Then "Who governs Barnard's Star d?": the list offers the same person ("You know them. Good at people"). Chose them.
- **Happened:** First Fleet has no captain any more. Nothing said so beforehand. "Your last order" says "First Fleet: nobody leads it" and not that somebody governs Barnard's Star d now.
- **Expected:** the row says that this person leads First Fleet and would leave it, and the last order names what was ordered.
- "Take it back" puts both right.

### 2. A fleet's card says two opposite things (2)
- **Did (B):** Fleets, First Fleet (trades between the Earth and the asteroids), Play for about twenty seconds, Pause. Seen on 19 January 2042.
- **Happened:** the top of the card says "On its way to the Earth", the line under the buttons "First Fleet is on its way to the asteroids. Time is paused: press play and it flies". A moment later the top said "Over the Earth, loading", leaving on 23 January, and the line still that it is on its way to the asteroids.
- **Expected:** both lines say the same.

### 3. The three who could lead a fleet come from somewhere else each time (2)
- **Did (B):** left "Who leads First Fleet?" unanswered for a year.
- **Happened:** the same three people, a year older, have another home. On 1 January 2041: Sami Farah from Mogadishu, Yara Hansen from Tau Ceti I, Jamal Tanaka from Ahuna. On 1 January 2042: from Moon Base, Alpha Centauri IV and Copernicus.
- **Expected:** where somebody comes from stays.

### 4. A finished world is still "being made green", and the fleet is paid for it (2)
- **Did (B):** Mars has been "A second Earth" since April 2040, all four bars full. Looked at Third Fleet (4 Builders) in February 2042.
- **Happened:** its order and the words under it on the map still say "Making Mars green". It costs £620,000 a month and burns fuel, and nothing tells that its work is done.
- **Expected:** told once that Mars is finished, and the fleet waits for an order.

### 5. "Living up 2 to 69, as prices rose" (2)
- **Did (B):** a skip of a year, 2041.
- **Happened:** under "What changed for you", "The country", life gets better because prices rose.
- **Expected:** a reason that fits, or none.

### 6. Research moves on without being paid (2)
- **Did (A, 31 January 2016, about £2,100 in the bank):** Research, Rocketry, "Research it now" (£1m a year, £178,082 in all). The page says "Your research stands still till you can pay for it". Skipped a week.
- **Happened:** "1% done", and £175,342 left to pay, £2,740 less. "Your week" shows £207 out, all of it for living, and no word of research.
- **Expected:** either nothing done, or the money taken and shown.

### 7. "Your last order: What you have in space changed" (3)
- **Did (B):** bought the Orionis, flew a little, left the ship at the launch site.
- **Happened:** the last order reads "What you have in space changed", with "Take it back". The player gave no order and can't tell what would be taken back.

### 8. A new body with the old head, for a moment (3)
- **Did (B):** Menu, Aliens, the Liss. The picture shows one of their council after another.
- **Happened:** when it changes, the head changes before the body: a red head with white hair on a green body. Seen for up to three seconds on this slow machine; on a real one it may be a blink.

### 9. The space tree doesn't fit beside the Events (3)
- **Did (A):** opened Research, skipped a week, so the Events stand at the left.
- **Happened:** the tree is squeezed: "Far Laboratories", "Great Telescope", "First Wormhole" and "A Thousand Doors" lose their first or last letters, and the column of Worldships and Worldmaker is cut off at the right.

### 10. Small words (3)
- Mars, "What you have found there": two full stops after each find ("clay that only water makes.. Ice under the dust, a spade's depth down.. A volcano").
- Trust, level 5: "Loans and mortgages cost 50% less" and, as its extra, "Loans and mortgages at half the interest". Twice the same.

### 11. Labels under or over other things in Space (3)
- A moving fleet's card lies over the fleet's own name on the map (First Fleet, the Sun's system).
- "To Proxima Centauri d, there in 5 months" is cut by the top of the screen and lies behind the date.

### 12. The Moon's south pole is smeared (3)
- **Did (B):** flew to Moon Base. From about 30 km up the ground round it is drawn out in rays that meet in one point, where the base stands. Lower down, when the real ground is there, it is right.

## Not the game: the tools
- `make-game.mjs` doesn't take over the money of the script's player (`person.values.fortune`), so the game of 2041 opens with £2,052. It also says the base has to be begun as "Alex Carter", but `play-money.mjs` plays under another name.

## Played, and right
- Starting a game from the form. Skips of a week, a month and a year in both games.
- **Undo:** compared the whole save before a skip and after its Undo: the same, for a week and a month in A (once from Space) and a month in B.
- **Leaving and coming back:** left the game, ended the server, started it again, resumed: the save was the same.
- From the Earth's map to the whole galaxy by the wheel and home by the menu.
- Buying a ship, flying it, hyperdrive to the Moon, coming down and landing by hand.
- Giving a Cruiser at another star the order to guard a country.
- The Liss: a trade, a present and asking for a treaty, which they signed a month later. What they think of you adds up.
