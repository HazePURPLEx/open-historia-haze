// Regression checks for the mock provider boundary, independent of narrative quality.
import assert from 'node:assert/strict';
import { compact, mapPair, statPair } from './compact.mjs';

export function guards(call, world) {
  const { prompt, scope, tool: { schema } } = call;
  const options = { scope, schema, world };
  for (const gate of [null, { ...scope, life: false }, { ...scope, calm: false },
    { ...scope, orders: true }, { ...scope, amend: true }]) {
    assert.equal(compact(prompt, { ...options, scope: gate }).edits.length, 0);
  }
  assert.equal(compact(prompt, { ...options, schema: {} }).edits.length, 0);
  const transfer = structuredClone(schema);
  transfer.properties.events.items.properties.impacts.properties.regionTransfers = { type: 'array' };
  assert.equal(compact(prompt, { ...options, schema: transfer }).edits.length, 0);
  const { prompt: candidate } = compact(prompt, options);
  assert.equal(compact(candidate, options).edits.length, 0, 'idempotence');
  assert.equal(mapPair(prompt, []), null);
  assert.equal(mapPair(prompt + '\n' + prompt, scope.countries), null);
  assert.equal(mapPair(prompt.replace('[Game Map Description]\n', '[Unknown]\n'), scope.countries), null);
  assert.equal(mapPair(prompt, ['Unknown home']), null);
  const [full, focused] = mapPair(prompt, ['United Kingdom', 'Taiwan']);
  for (const line of full.split('\n').filter(s => s.startsWith('- '))) {
    const label = line.split(']: ')[0] + ']';
    assert.ok(focused.includes(label));
    if (line.startsWith('- Taiwan ') || line.startsWith('- United Kingdom ')) assert.ok(focused.includes(line));
    if (line.includes('; territories: ')) assert.ok(focused.includes(line.slice(line.indexOf('; territories: '))));
  }
  assert.ok(focused.includes('Taipei'));
  const custom = structuredClone(world);
  custom.person.stats[1].description += ' Custom scenario rule.';
  assert.equal(statPair(custom), null);
  const changed = structuredClone(world);
  changed.person.values.stress = 87;
  const [a, b] = statPair(changed);
  assert.ok(a.includes('(stress) 87/100') && b.includes('(stress) 87/100'));
  assert.ok(!compact(prompt, { ...options, world: changed }).edits.some(e => e.name === 'stats'));
  const away = { ...world, schedule: { away: [{ date: '2016-01-08', where: 'Paris' }] } };
  assert.deepEqual(compact(prompt, { ...options, world: away }).edits.map(e => e.name), ['stats']);
  console.log('Passed scope, transfer, map, travel, idempotence and stat guards.');
}
