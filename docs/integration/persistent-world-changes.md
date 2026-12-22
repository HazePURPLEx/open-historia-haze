# Persistent world changes

Written for branch `persistent-world-changes` (from `567e2d47`). Ported onto the trunk as `persistent-world-changes-2`, reviewed and fixed: see [persistent-world-changes/review.md](persistent-world-changes/review.md).
Integrate this branch as one feature. No new scenario, migration, scheduler, provider request or national statistics are required.

## Try it

Use a single-person campaign with Life-sim time skips on and a recorded home country. Fate: London, Roboticist 6.5 (and the older 5.4.1) has both. In the ordinary chief Advisor conversation send `World changes`. This reads the current timeline locally. The forty newest are listed. (There was a search by word, `World changes > rail`; it was taken out on 22 December: the owner wants no keywording.)

For a reproducible demonstration without a provider, run from the repository root after installing project dependencies with Node 24.

```sh
node --test src/runtime/worldChanges.test.js
```

The tests use the actual 6.5 and 5.4.1 archives, mock skip answers, the normal event reader and the local Advisor command. A UK report says London rail opened a new line. A later report closes it. Before the closure date, only the opening is current. After it, only the closure is current. Restore the opening timeline and the line is open again. The briefing stays scoped to the countries in play. A private or unrelated report contributes nothing.

## Integration points

- The existing manual and automatic life-sim event schemas accept one optional string, `changeSubject`. A lasting UK event can carry `{"life":"country","concerns":["United Kingdom"],"title":"London rail opens a new orbital line","changeSubject":"London rail"}` alongside its normal date, description and impacts. Use the same subject on a later closure. No new top-level response keys.
- The event normaliser saves a qualifying subject with its source event. There is no duplicate world ledger. Keep the field on event copies, save/load, event editing and any future history compaction. Rejected events do not create lasting state. The event log, not the condensed history prompt, is the source of truth.
- The next skip segment reads dated reports from the segment bundle, including earlier segments. The normal life Advisor uses the visible timeline and recorded home. Both use the same projection, capped at 1,200 characters for the report block. The schema and short tagging instruction also add a fixed cost. No extra event slots or daily work.
- Public country news and explicitly public personal events qualify. The subject must occur in a headline of at most 200 characters, with one named country and no restricted audience. Private activities, roundups and multi-country news are excluded. No event body or private identity is copied. The Paragon ledger also supplies active released, spreading or world-changing adoptions from free, patented or licensed gifts. Adoption alone does not imply universal availability.
- Keep the chief query on the local command path in advisor.jsx, passing the already visible events. The update notice is `2026-12-world-changes` (three lines, in the catalog).

## Limits and follow-up

The provider chooses whether to tag a report. A missing tag leaves ordinary event history alone. The code checks structure and visibility, not the truth of a headline. A changed subject spelling or renamed country can break continuity. No retroactive inference from untagged prose. Removing an event removes its contribution. Existing adoption records remain authoritative for adoption and do not measure current deployment.

The new facts guide later AI decisions and are directly searchable without AI. They do not grant legal power, move borders, modify prices or transfer cash. The prompt cap prioritises recent facts and may omit older ones. A provider may still contradict the briefing. Browser gameplay, actual provider quality, server rollback and the full application build need integration checks. Test an interrupted long jump and returning home after travel.

On the trunk, lifeSimTuneUp.test.js and lifeSkipSlim.test.js pass with this change.
