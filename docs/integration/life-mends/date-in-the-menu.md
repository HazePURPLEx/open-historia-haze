# The date in the menu (30 December 2026)

- **The game menu and Settings** said "Playing as" and no date, and "Date" with nothing beside it. `main.jsx` gave Settings the date already in words, and since 40bc7743a Settings puts it in words itself: words put in words again come out as nothing. Settings is given the plain date now.
- **Where you live** (the player's own card, Move) offered JAX among the countries. Power leaves out whoever is a contact and no country (`contacts.js` `isContactNotCountry`); this list does so now too (`stats.jsx`).

The AI is told nothing new.

Checked: the tests that touch these files and one new one; the date seen in the game at computer and phone width. The list of countries was checked by running it on two saved games: of 204 names only JAX goes, and the player's own name, which was left out before.

Searched for the same mistake elsewhere: no other page is given a date in words that it puts in words again.

![The date in Settings and in the menu on a phone](date-in-the-menu.jpg)
