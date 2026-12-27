# Our community

The scenarios on the game's **Community** page. The game reads [index.json](index.json) from this folder on the `try/editor` branch, and downloads each scenario from [scenarios](../scenarios).

- **Fate: Rise to Power 1.2**: [download the file](../scenarios/Fate-Rise-to-Power-1.2-Scenario.zip), or import it from the Community page.

**For whoever updates a scenario:** commit and push the new file, name it in `scripts/community/build-index.mjs`, run `node scripts/community/build-index.mjs`, and commit what it writes. `src/runtime/ourCommunity.test.js` fails while the list and the file differ.

Open Historia Haze is a fork of [Open Historia](https://github.com/Open-Historia/open-historia) by Nicholas Krol, under AGPL-3.0-or-later. Scenarios are under CC BY 4.0.
