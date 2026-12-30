# Fights in space: faults mended

**2026-12-30 · Worlds team (Claude) · branch `worlds/fight-bugs`.**

## For the owner
Fights that the player flies himself were read, played by a script (about 500) and played in the game with each ship. No fight got stuck. Eight faults were found and mended.

## What changed
- `Game/Space/fly/design.js`: a ship of his own design names its hull, so it fights with that hull and shield. Every design fought with a Kestrel's before.
- `Game/Space/fly/battle/battle.js`:
  - His beam and a flagship's end at the ground. Aim no longer picks what lies behind a world.
  - The way he flew since the last picture is tested against large ships, not only the point he came to. At 20 pictures a second a Kestrel flew through a gunboat, a warship and a flagship every time, at 60 in 4 to 6 of 20 tries through a gunboat.
  - "Hold here" for picked ships holds them where they are. They flew back to where they began.
  - What still flies when the last enemy is gone no longer harms his side. 2 of 128 won fights were lost so.
  - Ships that ran are counted by kind (`ran`), so none that ran is counted as brought down.
- `runtime/space/age/battles.js`: takes those that ran out of the count (`foughtOn`, `realResult`).
- `Game/Space/fly/battle/BattleScreen.jsx`, `Game/Space/fly/Flight.jsx`: a key let go is let go, also with Ctrl, Alt or Meta down, or while he is asked something.
- `Game/Space/fly/Flight.jsx`: after he is brought down and wakes elsewhere, the dark says "Getting your ship ready", as when he first gets in. It said nothing for as long as the place was made.

## Tells the AI
None.

## Players see
The update notice `2027-01-fairer-space-fights`.

## Left as it is
- Beaten fighters can drift into a world for the 3 seconds before they vanish.
- The fight goes on while the window isn't in front.
