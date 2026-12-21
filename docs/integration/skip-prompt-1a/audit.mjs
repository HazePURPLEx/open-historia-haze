// Usage: see run.py. Request sizes are JS string lengths at the mock boundary.
import assert from 'node:assert/strict';
import { readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { guards } from './guards.mjs';
import { compact, hash } from './compact.mjs';
import { personStatsText } from '../../../src/runtime/person.js';

const root = process.argv[2];
const read = (...parts) => JSON.parse(readFileSync(join(root, ...parts), 'utf8'));
const size = obj => JSON.stringify(obj).length;
const scenarios = { day: 1, week: 1, month: 1, year: 1, split: 4, travel: 1, gift: 1, july: 1 };
const sections = ['case,request,part,heading,original,compact'];
const results = [];
// A conservative duplication check for repeated, unchanged long lines.
// Do not use this to delete text. Repetition can be intentional.
function repeatedChars(prompt) {
  const seen = new Set();
  let count = 0;
  for (const line of prompt.split('\n')) {
    if (line.length <= 100) continue;
    if (seen.has(line)) count += line.length;
    seen.add(line);
  }
  return count;
}
function blocks(prompt, player) {
  const starts = [...prompt.matchAll(/^\[[^\]\n]+\]/gm)];
  const rows = [['Opening', starts[0]?.index ?? prompt.length]];
  starts.forEach((m, i) => {
    const name = m[0].slice(1, -1).replaceAll(player, 'Player');
    const chars = (starts[i + 1]?.index ?? prompt.length) - m.index;
    rows.push([name.startsWith('PRIORITY - ') ? 'Priority boundary' : name, chars]);
  });
  assert.equal(rows.reduce((sum, row) => sum + row[1], 0), prompt.length);
  return rows;
}
function section(label, i, kind, name, before, after) {
  sections.push([label, i + 1, kind, '"' + name.replaceAll('"', '""') + '"', before, after].join(','));
}
function state(folder, id) {
  const get = file => read(folder, 'games', id, file + '.json');
  const world = get('world'), events = get('storage/events');
  for (const change of world.recordChanges || []) {
    delete change.at;
    delete change.id;
  }
  for (const event of events) delete event.createdAt;
  return { game: get('game'), world, events, actions: get('storage/actions'),
    chat: get('storage/chat'), advisor: get('storage/advisor'), colors: get('colors') };
}
for (const [label, count] of Object.entries(scenarios)) {
  const base = label + '-control', test = label + '-compact';
  const control = read(base, 'sample.json'), candidate = read(test, 'sample.json');
  const id = label === 'travel' ? 'paris' : label === 'split' ? 'base-65-seg' : 'base-65';
  const seed = ({ travel: 'trip', split: 'segmented', july: 'summer' })[label] || 'fresh';
  const start = state(seed, id);
  if (label === 'week') guards(control.calls[0], start.world);
  const saved = state(test, id);
  const original = state(base, id);
  // Avoid printing a whole campaign if comparison fails.
  for (const key of Object.keys(saved)) {
    assert.equal(hash(JSON.stringify(saved[key])), hash(JSON.stringify(original[key])), label + ': ' + key);
  }
  assert.equal(saved.game.round, start.game.round + 1);
  if (label === 'travel') {
    assert.equal(saved.world.schedule.plans.find(p => p.id === 'plan-8').status, 'missed');
    assert.equal(saved.world.schedule.diary.find(d => d.date === '2016-01-08').where, 'Paris');
  }
  if (label === 'gift') {
    const keys = saved.world.character.possessions.filter(p => p.name === 'Brass workshop key');
    assert.deepEqual(keys.map(k => k.quantity), [1]);
    assert.equal(saved.world.person.values.fortune, state('week-control', 'base-65').world.person.values.fortune);
  }
  assert.equal(control.calls.length, count);
  assert.equal(candidate.calls.length, count);
  const row = { label, calls: count, original: 0, compact: 0, map: 0, stats: 0, repeated: 0 };
  if (count > 1) {
    const first = control.calls[0].prompt;
    let n = 0;
    while (n < first.length && control.calls.every(c => c.prompt[n] === first[n])) n++;
    row.sharedPrefix = n;
  }
  for (const [i, a] of control.calls.entries()) {
    const b = candidate.calls[i];
    row.repeated += repeatedChars(a.prompt);
    const check = label + ' #' + (i + 1);
    assert.equal(hash(a.prompt), hash(b.original), check + ' control');
    assert.deepEqual(a.scope, b.scope);
    for (const key of ['tool', 'history', 'answer']) {
      assert.equal(hash(JSON.stringify(a[key])), hash(JSON.stringify(b[key])), check + ' ' + key);
    }
    assert.equal(hash(compact(a.prompt, { world: start.world, schema: a.tool.schema, scope: a.scope }).prompt),
      hash(b.prompt), check + ' replay');
    const player = start.game.country;
    const left = blocks(a.prompt, player), right = blocks(b.prompt, player);
    assert.deepEqual(left.map(r => r[0]), right.map(r => r[0]));
    left.forEach(([name, n], j) => {
      const m = right[j][1];
      if (m !== n) assert.ok(['Game Map Description', "Player's Home and Personal Stats"].includes(name), name);
      section(label, i, 'system', name, n, m);
    });
    // Allocate JSON punctuation, escaping and metadata separately so totals
    // reconcile without counting any heading or nested field twice.
    let envelope = size(a.history);
    for (const message of a.history) {
      for (const part of message.parts) {
        for (const [name, n] of blocks(part.text, player)) {
          section(label, i, 'history', name, n, n);
          envelope -= n;
        }
      }
    }
    section(label, i, 'history', 'JSON and metadata', envelope, envelope);
    let wrapper = size(a.tool);
    for (const [key, field] of Object.entries(a.tool.schema.properties)) {
      section(label, i, 'tool', key, size(field), size(field));
      wrapper -= size(field);
    }
    section(label, i, 'tool', 'Keys and envelope', wrapper, wrapper);
    for (const cue of ['The Emperor: fame 90/100.', 'JAX', 'How people take him:', 'The New Year Storm', 'London']) {
      assert.ok(b.prompt.includes(cue), check + ' ' + cue);
    }
    if (label === 'travel') assert.ok(b.prompt.includes('Paris') && b.prompt.includes('Dinner 8'));
    for (const line of personStatsText(start.world, { reasons: false }).split('\n')) {
      // strip only generated ownership notes, keep the stat key, label, value and unit
      assert.ok(b.prompt.includes(line.split(' (the game')[0].split(' (counted by')[0]), check + ' ' + line.slice(0, 45));
    }
    assert.ok(b.prompt.length <= a.prompt.length);
    const common = size(a.history) + size(a.tool);
    row.original += a.prompt.length + common;
    row.compact += b.prompt.length + common;
    for (const [part, delta] of b.edits) row[part] += delta;
  }
  assert.equal(row.original - row.compact, row.map + row.stats);
  assert.ok(row.stats > 0);
  assert.equal(row.map > 0, label !== 'travel', 'travel must keep the full map: ' + label);
  results.push(row);
  console.log(JSON.stringify(row));
}
writeFileSync(join(root, 'sections.csv'), sections.join('\n') + '\n');
writeFileSync(join(root, 'totals.json'), JSON.stringify(results, null, 2) + '\n');
