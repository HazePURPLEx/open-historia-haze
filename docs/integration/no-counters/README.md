# The visit counters are out (job 127)

His word, 26 December, 04:57. The original game's own commit of 10 December ("Remove Google Analytics and Umami from every build and page", `9cafcfa35` on its `beta`) was laid over ours; where the two clash, ours stands. Nothing else of theirs came in.

- **Gone:** `public/consent.js` and its line on every guide page, the question, "Count my visits" under Privacy, `OH_VISIT_COUNT` and the "uncounted" kind, and the "Privacy choices" links. The server still says which application it is, as the vault door needs its build.
- **The guard:** a build fails if its page names a counter.
- **The privacy policy** says there is none, with today's date, and what versions before today did.
- **Notice:** `2026-12-no-visit-counters`, small.

![Privacy in Settings now](privacy.webp)

**Checked:** built here and looked through. The two names are left only in the policy, the notice's words and the check of the map generator's files. The built game, opened afresh, asked nothing and called nobody outside. 99 near tests pass, not the full suite.

**Left as it is:** whoever said yes before keeps Google's cookies and the old answer in the app until they run out or are cleared; nothing reads them. The map generator's own counters were already taken out (`scripts/fmg-vendor.mjs`).

## The install counter is out too

He said yes to it on 26 December. At its first start the desktop app, and the Android app by a copy of its own, downloaded one small file from GitHub, which counted the install. Both are gone, with the box for it in the Windows installer: nothing is fetched. An older `install-options.json` that still has `countInstall` is read without it, and the mark an app left behind (`app-file.json`) is read by nothing. Update checks and the Discord switch are as they were.

**Left as it is:** the files themselves, on the `app-files` release, for apps from before today; and the hub's count of how often a scenario was imported.
