# Roboticist integration candidate · 19 December 2026

This combines People 7eb42b02, Paths 6280831c, Delegation 2f8fa34c and the original Roboticist 5.4.1 scenario on rework-candidate. The three proposed patches in the handovers have been applied. Do not apply them a second time.

## Try it

Import [the unchanged 5.4.1 bundle](../../scenarios/Fate-London-Roboticist-5.4.1-Scenario.zip) and start a new single-person campaign. All three Mirrors start away. Once Sophie has returned and knows the player, try asking the chief to “Keep my evenings free for family and coordinate Sophie's event”. Check Home, the planner, personal history and standing orders after a month.

After recruitment, try these direct chief instructions. Use the actual name of an existing chapter in the last one.

- Assign Valeria to open confidential access to Guild
- Assign Seraphina to escort Office
- Assign Sophie to hold weekly meetings for Guild

These are local commands. A question about an assignment does not issue it. A model-generated order cannot issue these private assignments. The chief can read recent assignments in private. A named separate gala remains separate from the foundation open day.

## Verification

- The production build passed with a 7400 MB Node heap. The isolated source copy lacked some static images and fonts. Vite warned about fonts and large bundles.
- 396 selected checks passed including the catalogue, notices, planner retention and journal undo. Reproduce the combined fixture with `node --test src/runtime/roboticistIntegration.test.js docs/integration/paths-undo.mjs docs/people-integration/longSkip.fixture.mjs`.
- The new test reads the real ZIP without a fallback. It checks the year 2115, recruitment gates, one month versus a stop and reload, retained family time, one shared open day, five gatherings, access, an escort, replay and journal undo. Recruitment and a group are supplied in a disposable fixture.
- A separate local Node server imported the scenario and created a disposable campaign. Runtime modules advanced the month. HTTP world save, reload and undo restored the tested records. This does not exercise a full model-generated turn or the in-game whole-turn restore UI.
- With 500 extra issuers the two annual stress runs gave 4,048 customers, £65,504.02 company cash and £498,113,020.96 personal funds. Each run recorded 28 and 36 successful mandate trades. The old 20-entry log was a truncated history. Timings were about 0.69 seconds monthly and 0.48 seconds annually. These are fixture timings without a provider.
- A manager now reviews cash and staffing monthly during long skips, capped at 60 windows. Mandate review dates follow the creation date at 91-day intervals. Ordinary trading job pay remains separate from managed portfolio gains. The stress fixture excludes that job pay.

## Further review

Check a full provider-backed skip and whole-turn rollback before promotion. Test separate named fundraisers, changes to recruitment during a skip, cancelled or moved commitments, long windows with mid-period business changes, and conflicts with manually edited routines. Wider world events do not universally consult guard posts. Confidential access does not yet confer real institution ownership. Unrelated personal decisions and original player permissions remain with their existing writers. No paid calls were made. No change to space-layer or the scenario archive.
