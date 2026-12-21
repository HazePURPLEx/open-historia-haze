// Run ONLY as a preload of the existing Phase 1B offline fixture (see run.py).
import '../phase-1b/env.mjs';
import assert from 'node:assert/strict';
import { registerHooks } from 'node:module';
import { writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { compact } from './compact.mjs';

const folder = process.env.OH_DATA_DIR;
const mode = process.env.OH_PROBE;
assert.ok(folder?.includes('phase1b-') && ['control', 'compact'].includes(mode));
assert.equal(process.argv[2], 'jump');

// Observe the real game gate. Do not infer peace, orders or the player's
// country from prompt text. A moved hook fails the experiment explicitly.
let scope;
globalThis.noteLife = (text, v) => {
  scope = { life: !!v.lifeMix, calm: !!v.lifeCalm, orders: v.lifeOrders,
    amend: !!v.amendRetry, countries: v.lifeCountries };
  return text;
};
function insertOnce(source, marker, replacement) {
  assert.equal(source.split(marker).length, 2, 'Check hook against trunk: ' + marker);
  return source.replace(marker, () => replacement);
}
registerHooks({
  load(url, context, next) {
    const result = next(url, context);
    if (url.endsWith('/src/Game/AI/gameplay.js')) {
      return { ...result, source: insertOnce(String(result.source),
        'systemPrompt = lightLifePrompt(systemPrompt);',
        'systemPrompt = globalThis.noteLife(lightLifePrompt(systemPrompt), variables);') };
    }
    if (url.endsWith('/phase-1b/step.mjs')) {
      return { ...result, source: insertOnce(String(result.source),
        'await simulateTimelineJump({days:+param,cannedTurn:false});',
        'await globalThis.measure(b,simulateTimelineJump,+param);') };
    }
    return result;
  }
});

// The only consumer of the experimental prompt is the original fixed-answer
// mock. Both arms see the same history, output schema and mock responses.
globalThis.measure = async (bundle, jump, days) => {
  const mock = globalThis.provider;
  const calls = [], phases = [];
  const started = performance.now();
  const elapsed = () => Math.round(performance.now() - started);
  globalThis.provider = async (original, history, opts) => {
    assert.equal(opts.taskKey, 'jumpForward');
    assert.ok(!opts.lookups?.tools?.length, 'count lookup tools before extending this fixture');
    const args = { scope, schema: opts.tool.schema, world: bundle.world };
    const at = elapsed();
    const { prompt, edits } = mode === 'compact' ? compact(original, args) : { prompt: original, edits: [] };
    let restored = prompt;
    for (const edit of [...edits].reverse()) {
      const { index, before, after } = edit;
      assert.equal(restored.slice(index, index + after.length), after);
      restored = restored.slice(0, index) + before + restored.slice(index + after.length);
    }
    assert.equal(restored, original, 'unexpected change outside reviewed blocks');
    const answer = await mock(prompt, history, opts);
    if (process.env.OH_GIFT === '1') {
      answer.toolInput.summary = 'A parcel arrived at the workshop.';
      answer.toolInput.characterUpdates = ['item add | name: Brass workshop key | category: Gear | quantity: 1'];
    }
    calls.push({ at, scope, original, prompt, history, tool: opts.tool, answer,
      edits: edits.map(e => [e.name, e.before.length - e.after.length]) });
    scope = undefined;
    return answer;
  };
  await jump({ days, cannedTurn: false, onProgress: p => phases.push([p.phase, elapsed()]) });
  const ms = elapsed();
  writeFileSync(join(folder, 'sample.json'), JSON.stringify({ calls, ms, phases }));
};
