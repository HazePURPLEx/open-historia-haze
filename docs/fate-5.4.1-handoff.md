# Fate London Roboticist development handoff · 18 December 2026

**Superseded:** the current scenario is **Fate: London, Roboticist 5.6** (owner, 21 December 2026). All of its prompt passages are within their limits, so the 5.4.1 shortening described at the end is not needed there.

**Follow-up, 18 December:** The pending parser repair described below has now been implemented in `space-layer`. It only accepts a single exact echo proven to be an event's direct `impacts.storylineUpdates`; duplicate keys, ambiguous locations, marker collisions and incomplete JSON are rejected by this repair. The regression and mocked manual/automatic jump pipeline tests pass, including the retry of invalid replies and preservation of each accepted event and record. The player-facing notice and its four English catalogue strings are included. The draft and original resume steps below are retained for historical context, not instructions to apply a second patch. Full-build, live-provider and browser verification are separate checks; the branch already had 286 unrelated missing catalogue strings before this change.

Work on `space-layer` in HazePURPLEx/open-historia-haze. The last verified gameplay commit before the original handoff was `e0bbaa4a4fd232f02c70aa12970fe58fefbb1b88`. The original draft is retained below to explain the investigation; the implemented repair supersedes it.

## Original resume plan (before the follow-up)

1. Read AGENTS.md and docs/update-notices.md. Check for an existing fix with `git log -5 --oneline` and search for `single empty storyline echo`.
2. Append the regression test below to `src/Game/AI/jsonSalvage.test.js`. Run it before changing the parser.
3. Review the draft, apply it locally, run the tests and check the normal jump validation path in `src/Game/AI/gameplay.js`. Keep the existing retry for unusable answers.
4. Include the update notice and catalogue strings described below. Review the diff, build, and verify the branch after committing. Keep personal saves, AI transcripts and credentials out of Git.

## What happened

During a seven-day skip from 1 to 8 January 2016, GLM-5.4 returned a malformed final field inside an event's impacts object. The first request took 46 seconds. The retry took 19.8 seconds and succeeded. The week advanced. A failed attempt in the debug console does not by itself mean the turn failed.

The model repeated the field name in place of an empty string. The closing brace belongs to impacts. Removing it also breaks the event. The original parser recovered no events on replay. With the draft, the parsed response matched the manually corrected JSON, including all four events and trailing records. Full gameplay validation and a live provider call remain unverified. The fixture below is synthetic.

## Regression test

```js

test("a single empty storyline echo keeps the entire skip and its trailing records", () => {
  const raw = '{"events":[{"title":"First"},{"impacts":{"puppetUpdates":"","storylineUpdates":"storylineUpdates":"},"scriptedBeat":"","tags":["News"]}],"characterUpdates":"record"}';
  const expected = JSON.parse(raw.replace(':"storylineUpdates":"}', ':""}'));
  assert.deepEqual(extractJsonPayload(raw), expected);
  assert.deepEqual(extractJsonPayload(raw, { prefer: value => value.events?.length }), expected);
  assert.equal(parseLooseJson(raw.slice(0, -5)), null);
  assert.equal(parseLooseJson(raw.replace('"title":"First"', '"title":"First","title":"Other"')), null);
  expected.events[1].impacts.storylineUpdates = "keep this";
  assert.deepEqual(extractJsonPayload(JSON.stringify(expected)), expected);
});
```

## Draft parser change

In `src/Game/AI/jsonSalvage.js`, inside `lenientJsonParse`, insert this after `if (direct) return direct;` and before the general repairs.

```js
  // A jump can echo the final empty field of impacts before scriptedBeat.
  // Repair only that exact echo, once, without guessing any missing value.
  const echo = ',"storylineUpdates":"storylineUpdates":"},"scriptedBeat":';
  if (value.includes(echo)) {
    const fixed = value.replace(echo, ',"storylineUpdates":""},"scriptedBeat":');
    const jump = maybeJsonParse(fixed);
    if (Array.isArray(jump?.events) && uniqueJsonObjectKeys(fixed)
      && jump.events.some(event => event?.impacts?.storylineUpdates === "" && Object.hasOwn(event, "scriptedBeat"))) {
      return jump;
    }
  }
```

Before shipping, strengthen the location check. The draft checks whether **any** event has an empty storyline field. Test an unrelated malformed object alongside a valid event and ensure it cannot trigger this repair. One option is to substitute a unique temporary marker into the malformed slot, strictly parse, and confirm that exact marker is the direct impacts.storylineUpdates value of an event with scriptedBeat before replacing it with an empty string. Reject marker collisions, multiple echoes, duplicate keys and incomplete documents on this repair path. Preserve legitimate nonempty updates. Keep ordinary strict parsing first and the normal schema checks afterwards.

## Notice and verification

Add a minor card at the top of NEW_UPDATES in `src/Game/GameUI/updates/notes.js` and add the title and three lines to the sorted `public/lang/catalog-en.json`. Proposed card follows.

```js
  {
    id: "2026-12-timeskip-storyline",
    kind: "minor",
    date: "2026-12-18",
    banners: [{
      title: "Fewer retries during time skips",
      items: [
        "A repeated field name could make the game ask for the same week twice.",
        "The game can now read that answer when the rest is complete.",
        "The events still go through the usual checks.",
      ],
    }],
  },
```

Run with project dependencies installed.

```powershell
node --test src/Game/AI/jsonSalvage.test.js src/Game/GameUI/updates/updateNotices.test.js src/noGradients.test.js src/runtime/i18nCatalog.test.js
npm run build
$env:PORT = "3001"
$env:OH_HOST = "127.0.0.1"
$env:OH_ALLOW_CROSS_ORIGIN = "1"
node server/server.js
```

Preview the card with `?updateNotice=2026-12-timeskip-storyline`. The combined local run had 69 passes and one blocked catalogue suite because @babel/parser was missing. No full build or browser check was completed. Use a mocked provider to confirm that the repaired fixture with a complete valid game payload avoids a retry and that an invalid payload still retries. Check that each event and character update applies once.

## Already completed

- [bf903be](https://github.com/HazePURPLEx/open-historia-haze/commit/bf903be5c02afd5f15280f2806f3ea40c3eb3281) fixed standalone Advisor ledger and Mirror routing, Mirror date persistence, and false change reports in Three Forms and Dick's Book.
- [e0bbaa4](https://github.com/HazePURPLEx/open-historia-haze/commit/e0bbaa4a4fd232f02c70aa12970fe58fefbb1b88) made the press test deterministic without changing gameplay odds.
- Fate 5.4.1 scenario and save ZIPs were delivered separately. Both manual and automatic skip scope passages were shortened from 1,294 to 1,030 characters, below their respective 1,134 and 1,090 limits. Bypass was disabled. The editor length checks passed. These ZIPs are outside the repo and are unnecessary for the parser unit test.
- Earlier broad testing found 952 passes and 14 blocked results in a partial checkout. Recheck with full dependencies. Later priorities are long skips, save and reload, Advisor filing and ledger consistency across alternate life paths in one scenario.
