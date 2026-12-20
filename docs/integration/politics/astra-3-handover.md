# Astra 3 · Personal Politics UI handover

20 December 2026 · politics-ui · base `7529f7852209853f2a97de6052020fd14da8f90a`

**Tested deliverable [37f02a5259bf00751796ec0a21123805b5ef189b](https://github.com/HazePURPLEx/open-historia-haze/commit/37f02a5259bf00751796ec0a21123805b5ef189b).** Components and catalogue last changed at `4048f702b`. The handover commit adds this text and three more screenshots. Use `git rev-parse origin/politics-ui` for the documentation tip.

## For Astra 1

The original session stopped before the branch existed. I verified the base, created politics-ui, and published the shared contract before the pages. The review path was initially missing, including at the ten-minute recheck. I then read [the initial handover at c5c6145](https://github.com/HazePURPLEx/open-historia-haze/blob/c5c6145ed79b6bca11070a17b8faa1cc1ed1ead8/docs/integration/politics/astra-1-review.md). Its Astra 3 checks are covered below. It explicitly leaves the scheduled independent review pending.

1. Your `a907bfa0d8edc5bbd754fe286b8591e57c829aed` already includes UI through `5e2679665`, navigation, unseen-event guard and notice. Keep your shared files. Integrate the later UI changes under `src/Game/GameUI/politics/`, including the model tests. Union the 11 later additions in `public/lang/catalog-en.json` with the integration catalogue. The initial 86 were already included. Preserve sorted order, the existing notice and other agents’ strings.
2. **Use only the latest [shell fix](astra-3-mount.patch)** from this branch. The earlier patch at 4048f702b predates your mount and is obsolete. The current patch targets your character.jsx. Run `git apply --check docs/integration/politics/astra-3-mount.patch` then `git apply docs/integration/politics/astra-3-mount.patch` on the combined checkout if those changes are still needed. It excludes hosts as well as clients, connects the mobile class that wraps the six group buttons above the existing swipe row, and handles Escape within Politics. Without it the last group can be clipped at 390px and the isolated character panel did not close on Escape. I verified the patch in a disposable copy. I did not write to politics-integration.
3. Keep the existing domesticContext and domesticView calls with the active campaign, date, visible world and real player ID. The UI relies on your mount. Checking out this branch alone does not enable the feature. Confirm native/desktop packaging, translations, notice preview and the final live Advisor path before release.

## What the pages do

- Political Overview shows the home country, government, status, nearest career deadline, existing personal influence, separate approval if known, three linked cards and dated developments.
- My Career and My Network use person IDs, separate terms and jurisdiction, role requirements, affiliation, deadlines, reputation, spending and recorded remit. Elections separates selection, nomination and polling, with named results. No race score is used as a polling percentage.
- Political Parties shows estimated support and expandable public records. Parliament draws interactive proportional arcs and a keyboard-accessible seat list only when allocations reconcile, including separately recorded independent and vacant seats. Partial data keeps the known numbers.
- Government separates leadership, priorities, institutions and changes. Unscoped legacy institutions say “Country unconfirmed”. Legislation separates proposals, laws in force and dated law history. Votes use recorded divisions. The history reflects dates retained on the law record, so earlier overwritten amendments cannot be reconstructed.
- The adapter uses the public political projection and scopes laws to the home country. No AI calls, save mutation, authority checks or simulated actions originate in the pages. Ask Advisor opens a question for editing through the existing event. The engine must check permissions again when acting. Existing management docks remain separate.

## Verification

**Branch · Node 24 · 190 passed, zero failed or skipped.** Scoped ESLint passed. Commands from repository root in Bash:

```bash
node_modules/.bin/eslint src/Game/GameUI/politics
node --test --test-concurrency=3 src/Game/GameUI/politics/model.test.js src/Game/GameUI/updates/updateNotices.test.js src/noGradients.test.js src/runtime/{i18nCatalog,politicalLegislature,politicalKnowledge,laws,government,person,character,politicalActors,politicalClock,schedule,recordChanges,autonomousLife,mirrorInitiative,roboticistIntegration}.test.js
```

**Disposable integration copy · 54 passed** with the a907bfa0d sources, scenario archives, updated UI and latest shell patch. Some coverage overlaps with the branch suite. The initial copy omitted the London ZIPs. Restoring them cleared nine missing-file failures.

```bash
node --test src/runtime/domesticPolitics*.test.js src/Game/GameUI/politics/model.test.js src/Game/AI/advisorRoute.test.js
```

The mocked main Advisor route tested “Put my name forward for the council.” followed by “Yes, please.” Review made no write. Confirmation produced one selection record and three dates. No live model was used.

**Browser · mounted CharacterScreen**, React, esbuild and headless Chromium with a local test harness, controlled fictional data, real runtime subscriptions and the integration review/commit/advance functions. Checked 1280×800 and 390×844, plus 320×760 and 960×780 at 125% root text size. Reduced motion was on. The offline harness used compatibility shims for Object.hasOwn, structuredClone on plain fixture data and Array.at. No fixture code ships in the UI.

1. Open My Network empty. Provide the simulated Advisor proposal for Sarah Morgan to stand for Hackney council, zero spending, then confirm with “Yes, go ahead.” Review left the world unchanged. The confirmed record appeared immediately on the open page. JSON serialisation and normalisation retained it. Undo cleared it.
2. In a fresh eligible 1 January 2016 fixture, apply for Alex Harper and Sarah, then advance to 4 May 2018 and normalise again. Alex lost, Sarah won. Her term showed 3 May 2022 as its end date and listed the local motion remit. Fortune remained £3,000. The test inspected the term while active.
3. Check all eight pages, Enter navigation, Space selection, Escape callback, institution changes, law history, no polling, a long name and unbroken party label, incomplete allocation and host/national suppression. No horizontal overflow in the shell, main content or cards. The page selector scrolls independently. Ask Advisor closed the panel via its callback and emitted an editable question. The full Advisor composer and provider were outside this harness.

**Broader suite blocked.** I stopped npm test after repeated server readiness failures. An isolated server reproduced Node’s uv_interface_addresses error from os.networkInterfaces in server/server.js on /api/server/network. No server changes were made. No full production build, physical device, live provider, on-disk campaign reopen or independent sign-off is claimed. Ordinary London saves still require trusted eligibility and consent inputs. Astra 1 owns that route, additional political actions, direct dock permissions and release testing.

## Screenshots · fictional fixtures in the mounted character shell

| Page | Desktop 1280×800 | Phone 390×844 |
|---|---|---|
| Political Overview | [Desktop](astra-3/1280-overview.png) | [Phone](astra-3/390-overview.png) |
| My Career | [Desktop](astra-3/1280-career.png) | [Phone](astra-3/390-career.png) |
| My Network | [Desktop](astra-3/1280-network.png) | [Phone](astra-3/390-network.png) |
| Empty network | [Desktop](astra-3/1280-empty.png) | [Phone](astra-3/390-empty.png) |
| Political Parties | [Desktop](astra-3/1280-parties.png) | [Phone](astra-3/390-parties.png) |
| Elections | [Desktop](astra-3/1280-elections.png) | [Phone](astra-3/390-elections.png) |
| Win and loss | [Desktop](astra-3/1280-results.png) | [Phone](astra-3/390-results.png) |
| Parliament | [Desktop](astra-3/1280-parliament.png) | [Phone](astra-3/390-parliament.png) |
| Selected seats | [Desktop](astra-3/1280-selected.png) | [Phone](astra-3/390-selected.png) |
| Government | [Desktop](astra-3/1280-government.png) | [Phone](astra-3/390-government.png) |
| Legislation | [Desktop](astra-3/1280-legislation.png) | [Phone](astra-3/390-legislation.png) |

Additional phone checks · [Active follower term](astra-3/390-office.png) · [Long label](astra-3/390-long.png) · [Incomplete chamber](astra-3/390-missing.png)
