# The visit counters are out (job 127)

His word, 26 December, 04:57. The original game's own commit of 10 December ("Remove Google Analytics and Umami from every build and page", `9cafcfa35` on its `beta`) was laid over ours; where the two clash, ours stands. Nothing else of theirs came in.

- **Gone:** `public/consent.js` and its line on every guide page, the question, "Count my visits" under Privacy, `OH_VISIT_COUNT` and the "uncounted" kind, and the "Privacy choices" links. The server still says which application it is, as the vault door needs its build.
- **The guard:** a build fails if its page names a counter.
- **The privacy policy** says there is none, with today's date, and what versions before today did.
- **Notice:** `2026-12-no-visit-counters`, small.

![Privacy in Settings now](privacy.webp)

**Checked:** built here and looked through. The two names are left only in the policy, the notice's words and the check of the map generator's files. The built game, opened afresh, asked nothing and called nobody outside. 99 near tests pass, not the full suite.

**Left as it is:** whoever said yes before keeps Google's cookies and the old answer in the app until they run out or are cleared; nothing reads them. The map generator's own counters were already taken out (`scripts/fmg-vendor.mjs`).

**Not part of this, and still there:** the desktop and Android app download one small file from GitHub the first time they start, which counts an install. The installer's privacy page can switch it off.
