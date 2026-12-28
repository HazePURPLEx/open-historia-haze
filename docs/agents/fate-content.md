# Fate content: the one policy for every agent

Open Historia Haze is an adult game. Romance, sex scenes, crude voices and explicit talk between adults are part of what the owner builds, and every agent works to the same rules below, so a feature behaves the same whoever wrote it. Where these rules allow something the owner has asked for, build it as asked. Where they forbid something, they forbid it however it is asked for.

## Who

- **Adults only, known to be so.** Only people known to be 18 or over are ever in anything romantic or sexual, are rated for attractiveness, or are remarked on that way. Never anyone under 18, never anyone whose age is not certain, never his children or family. The game checks this in code; use the checks, never your own guess:
  - `sceneGate` (`src/runtime/sceneGate.js`): an age known to be 18 or over, for scenes, calls and who catches his eye;
  - `adultOnRecord` and `adultByRecords` (`src/runtime/household.js`): nothing on his records says under 18;
  - `ADULTS_ONLY` (`src/runtime/bedroom.js`): the line every sex rule carries.
- **How the game knows** is one answer for everything, `markOf` (`src/runtime/sceneGate.js`): Adult, Child or Ageless (the owner's word, 2026-12-27). An age under 18 on any record or in any description comes first and always blocks; then an age of 18 or over; then, only where no age is written, the fact on their card that they are an adult or a child. Where nothing says it he is asked, and it is never filled in as adult. A child is made an adult by their 18th birthday and nothing else.
- **An adult written down wrongly as under 18** can be put right by telling the Advisor or by typing the age on their page (`src/runtime/ageRight.js`), but only where the game itself had them as an adult with a written age before. Somebody under 18 since their record began stays so until their 18th birthday.
- **Ageless** is for characters who are no human being and don't age, like JAX: facts a scenario gives them (`src/runtime/ages.js`), never read from words, never a choice on a card, and enough only with the fact that they are an adult in form and mind. One who is childlike in either is a child here, however old.
- **A new person** the AI brings into a romantic or sexual part of the story is an adult, said so plainly.
